export interface WpPage {
  id: number;
  title: { rendered: string };
  content: { rendered: string };
}

export interface WpAmenityCard {
  title: string;
  description: string;
  imageUrl: string;
  alt: string;
}

export interface WpAmenitySection {
  id: string;
  label: string;
  cards: WpAmenityCard[];
}

export interface WpAmenitiesData {
  heroTitle: string;
  heroIntro: string;
  sections: WpAmenitySection[];
}

export interface WpFaqItem {
  question: string;
  answer: string;
}

export interface WpAboutCard {
  title: string;
  description: string;
  imageUrl?: string;
  alt?: string;
}

export interface WpAboutData {
  aboutTitle: string;
  aboutText: string;
  aboutImageUrl: string;
  leaderName: string;
  leaderCredential: string;
  leaderBio: string;
  leaderImageUrl: string;
  missionVision: WpAboutCard[];
  achievements: WpAboutCard[];
}

export interface WpGalleryImage {
  url: string;
  alt: string;
}

export interface WpGallerySection {
  id: string;
  title: string;
  images: WpGalleryImage[];
}

export interface WpGalleryData {
  heroTitle: string;
  heroImageUrl: string;
  upcomingSection: WpGallerySection | null;
  sections: WpGallerySection[];
}

export interface WpHomeLocationMetric {
  place: string;
  distance: string;
  note: string;
}

export interface WpHomeData {
  heroTitle: string;
  heroKicker: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  welcomeParagraphs: string[];
  welcomeImageUrl: string;
  communityHeading: string;
  communityLead: string;
  communityCards: WpAmenityCard[];
  wellnessQuote: string;
  wellnessTitle: string;
  wellnessDesc: string;
  wellnessImageUrl: string;
  highlightsHeading: string;
  highlightsCards: WpAmenityCard[];
  investmentHeading: string;
  investmentLead: string;
  investmentCards: WpAmenityCard[];
  buyBackTitle: string;
  buyBackDesc: string;
  videosHeading: string;
  videoEmbedUrls: string[];
  locationMetrics: WpHomeLocationMetric[];
}

export interface WpBlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  dateFormatted: string;
  featuredImageUrl: string;
  featuredImageAlt: string;
}

export interface WpContactData {
  heading: string;
  subtitle: string;
  company: string;
  address: string;
  phones: string[];
  email: string;
  postId: string;
  formId: string;
  refererTitle: string;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#8220;|&ldquo;/g, '“')
    .replace(/&#8221;|&rdquo;/g, '”')
    .replace(/&#039;|&#8217;|&rsquo;/g, '’')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8212;|&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const wpCache = new Map<string, { expiresAt: number; promise: Promise<unknown> }>();
const WP_CACHE_TTL_MS = 15_000;

async function wpFetchJson<T>(url: string, retries = 2): Promise<T> {
  const now = Date.now();
  const cached = wpCache.get(url);
  if (cached && cached.expiresAt > now) {
    return cached.promise as Promise<T>;
  }

  const fetchPromise = (async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const res = await fetch(url, {
          headers: {
            Connection: 'close',
            Accept: 'application/json',
          },
        });
        if (!res.ok) {
          throw new Error(`Failed to fetch WP URL ${url}: ${res.status}`);
        }
        return (await res.json()) as T;
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
        }
      }
    }
    wpCache.delete(url);
    throw lastError;
  })();

  wpCache.set(url, { expiresAt: now + WP_CACHE_TTL_MS, promise: fetchPromise });
  return fetchPromise;
}

export async function getWpPage(id: number): Promise<WpPage> {
  return wpFetchJson<WpPage>(`https://swarnadhama.com/wp-json/wp/v2/pages/${id}`);
}

export async function getWpAmenitiesData(pageId = 723): Promise<WpAmenitiesData> {
  const page = await getWpPage(pageId);
  const html = page.content.rendered;

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const heroTitle = h1Match ? decodeEntities(h1Match[1].replace(/<[^>]+>/g, '')) : '';

  const introMatch = html.match(/<p[^>]*class="[^"]*leading-relaxed[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
  const heroIntro = introMatch ? decodeEntities(introMatch[1].replace(/<[^>]+>/g, '')) : '';

  const h2Regex = /<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/h2>/gi;
  const h2Matches: { title: string; index: number }[] = [];
  let match: RegExpExecArray | null;

  while ((match = h2Regex.exec(html)) !== null) {
    const headingText = decodeEntities(match[1].replace(/<[^>]+>/g, ''));
    if (headingText) {
      h2Matches.push({ title: headingText, index: match.index });
    }
  }

  const sections: WpAmenitySection[] = [];
  const cardRegex =
    /<div[^>]*class="[^"]*elementor-widget-image-box[^"]*"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>[\s\S]*?<h3[^>]*class="[^"]*elementor-image-box-title[^"]*"[^>]*>([\s\S]*?)<\/h3>[\s\S]*?(?:<p[^>]*class="[^"]*elementor-image-box-description[^"]*"[^>]*>([\s\S]*?)<\/p>)?/gi;

  for (let i = 0; i < h2Matches.length; i++) {
    const start = h2Matches[i].index;
    const end = i + 1 < h2Matches.length ? h2Matches[i + 1].index : html.length;
    const chunk = html.slice(start, end);

    const cards: WpAmenityCard[] = [];
    let cardMatch: RegExpExecArray | null;
    cardRegex.lastIndex = 0;

    while ((cardMatch = cardRegex.exec(chunk)) !== null) {
      const imageUrl = cardMatch[1];
      const alt = decodeEntities(cardMatch[2] || '');
      const title = decodeEntities(cardMatch[3].replace(/<[^>]+>/g, ''));
      const description = cardMatch[4]
        ? decodeEntities(cardMatch[4].replace(/<[^>]+>/g, ''))
        : '';

      if (title && imageUrl) {
        cards.push({ title, description, imageUrl, alt: alt || title });
      }
    }

    if (cards.length > 0) {
      sections.push({
        id: slugify(h2Matches[i].title),
        label: h2Matches[i].title,
        cards,
      });
    }
  }

  return {
    heroTitle,
    heroIntro,
    sections,
  };
}

export async function getWpFaqsData(pageId = 905): Promise<WpFaqItem[]> {
  const page = await getWpPage(pageId);
  const html = page.content.rendered;

  const itemRegex =
    /<details[^>]*class="[^"]*e-n-accordion-item[^"]*"[^>]*>[\s\S]*?<h2[^>]*class="[^"]*e-n-accordion-item-title-text[^"]*"[^>]*>([\s\S]*?)<\/h2>[\s\S]*?<div[^>]*class="[^"]*elementor-widget-text-editor[^"]*"[^>]*>([\s\S]*?)<\/div>[\s\S]*?<\/details>/gi;

  const faqs: WpFaqItem[] = [];
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(html)) !== null) {
    const rawQuestion = decodeEntities(match[1].replace(/<[^>]+>/g, ''));
    const question = rawQuestion.replace(/^\d+\s*\.\s*/, '').trim();
    const answer = decodeEntities(match[2].replace(/<[^>]+>/g, ''));

    if (question && answer) {
      faqs.push({ question, answer });
    }
  }

  return faqs;
}

export async function getWpAboutData(pageId = 1118): Promise<WpAboutData> {
  const page = await getWpPage(pageId);
  const html = page.content.rendered;

  const h2AboutIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*About Us/i);
  const h2AchIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*Our Achievements/i);

  const heroChunk = h2AboutIdx > 0 ? html.slice(0, h2AboutIdx) : html;
  const aboutImgMatch = heroChunk.match(/<img[^>]*src="([^"]+)"[^>]*>/i);
  const aboutImageUrl = aboutImgMatch ? aboutImgMatch[1] : '';

  const aboutChunk =
    h2AboutIdx > 0
      ? html.slice(h2AboutIdx, h2AchIdx > h2AboutIdx ? h2AchIdx : html.length)
      : html;

  const aboutParagraphMatch = aboutChunk.match(/<p>([\s\S]*?)<\/p>/i);
  const aboutText = aboutParagraphMatch
    ? decodeEntities(aboutParagraphMatch[1].replace(/<[^>]+>/g, ''))
    : '';

  const leaderImgMatch = aboutChunk.match(/<img[^>]*src="([^"]+)"[^>]*>/i);
  const leaderImageUrl = leaderImgMatch ? leaderImgMatch[1] : '';

  const leaderBoxMatch = aboutChunk.match(
    /<div[^>]*class="[^"]*elementor-widget-icon-box[^"]*"[^>]*>[\s\S]*?<h3[^>]*class="[^"]*elementor-icon-box-title[^"]*"[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*class="[^"]*elementor-icon-box-description[^"]*"[^>]*>([\s\S]*?)<\/p>/i
  );
  const leaderName = leaderBoxMatch
    ? decodeEntities(leaderBoxMatch[1].replace(/<[^>]+>/g, ''))
    : '';
  const leaderCredential = leaderBoxMatch
    ? decodeEntities(leaderBoxMatch[2].replace(/<[^>]+>/g, ''))
    : '';

  let leaderBio = '';
  if (leaderBoxMatch && leaderBoxMatch.index !== undefined) {
    const afterLeader = aboutChunk.slice(leaderBoxMatch.index + leaderBoxMatch[0].length);
    const bioMatch = afterLeader.match(/<p>([\s\S]*?)<\/p>/i);
    if (bioMatch) {
      leaderBio = decodeEntities(bioMatch[1].replace(/<[^>]+>/g, ''));
    }
  }

  const mvRegex =
    /<div[^>]*class="[^"]*elementor-widget-image-box[^"]*"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>[\s\S]*?<h3[^>]*class="[^"]*elementor-image-box-title[^"]*"[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*class="[^"]*elementor-image-box-description[^"]*"[^>]*>([\s\S]*?)<\/p>/gi;
  const missionVision: WpAboutCard[] = [];
  let mvMatch: RegExpExecArray | null;

  while ((mvMatch = mvRegex.exec(aboutChunk)) !== null) {
    missionVision.push({
      imageUrl: mvMatch[1],
      alt: decodeEntities(mvMatch[2] || ''),
      title: decodeEntities(mvMatch[3].replace(/<[^>]+>/g, '')),
      description: decodeEntities(mvMatch[4].replace(/<[^>]+>/g, '')),
    });
  }

  const achChunk = h2AchIdx > 0 ? html.slice(h2AchIdx) : '';
  const achRegex =
    /<div[^>]*class="[^"]*elementor-widget-icon-box[^"]*"[^>]*>[\s\S]*?<h3[^>]*class="[^"]*elementor-icon-box-title[^"]*"[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*class="[^"]*elementor-icon-box-description[^"]*"[^>]*>([\s\S]*?)<\/p>/gi;
  const achievements: WpAboutCard[] = [];
  let achMatch: RegExpExecArray | null;

  while ((achMatch = achRegex.exec(achChunk)) !== null) {
    achievements.push({
      title: decodeEntities(achMatch[1].replace(/<[^>]+>/g, '')),
      description: decodeEntities(achMatch[2].replace(/<[^>]+>/g, '')),
    });
  }

  return {
    aboutTitle: 'About Us',
    aboutText,
    aboutImageUrl,
    leaderName,
    leaderCredential,
    leaderBio,
    leaderImageUrl,
    missionVision,
    achievements,
  };
}

const WP_IMAGE_OVERRIDES: Record<string, string> = {
  'https://swarnadhama.com/wp-content/uploads/2026/10/Retirement-villages.webp':
    '/images/retirement-villages.jpg',
  'https://swarnadhama.com/wp-content/uploads/2026/10/Community.webp':
    '/images/community.jpg',
  'https://swarnadhama.com/wp-content/uploads/2026/10/Retirement-community.webp':
    '/images/retirement-community.webp',
};

function extractCleanImages(chunk: string): WpGalleryImage[] {
  const urlRegex = /https:\/\/swarnadhama\.com\/wp-content\/uploads\/[^"'&\s\\<>]+?\.(?:webp|jpe?g|png)/gi;
  const matches = chunk.match(urlRegex) || [];
  const seen = new Set<string>();
  const images: WpGalleryImage[] = [];

  for (const rawUrl of matches) {
    if (/-\d+x\d+\.(?:webp|jpe?g|png)$/i.test(rawUrl)) continue;
    if (seen.has(rawUrl)) continue;
    seen.add(rawUrl);

    const filename = rawUrl.split('/').pop() || 'Swarna Dhama Gallery';
    const alt = filename
      .replace(/\.(?:webp|jpe?g|png)$/i, '')
      .replace(/(-\d+)+$/, '')
      .replace(/[-_]+/g, ' ')
      .trim();

    images.push({
      url: WP_IMAGE_OVERRIDES[rawUrl] ?? rawUrl,
      alt: alt || 'Swarna Dhama Gallery',
    });
  }

  return images;
}

export async function getWpGalleryData(pageId = 1041): Promise<WpGalleryData> {
  const page = await getWpPage(pageId);
  const html = page.content.rendered;

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const heroTitle = h1Match ? decodeEntities(h1Match[1].replace(/<[^>]+>/g, '')) : 'Our Gallery';

  const h2Regex = /<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/h2>/gi;
  const h2Matches: { title: string; index: number }[] = [];
  let match: RegExpExecArray | null;

  while ((match = h2Regex.exec(html)) !== null) {
    const title = decodeEntities(match[1].replace(/<[^>]+>/g, ''));
    if (title) {
      h2Matches.push({ title, index: match.index });
    }
  }

  const preChunk = h2Matches.length > 0 ? html.slice(0, h2Matches[0].index) : html;
  const preImages = extractCleanImages(preChunk);
  const heroImageUrl = preImages[0]?.url || '';

  const allSections: WpGallerySection[] = [];
  for (let i = 0; i < h2Matches.length; i++) {
    const start = h2Matches[i].index;
    const end = i + 1 < h2Matches.length ? h2Matches[i + 1].index : html.length;
    const chunk = html.slice(start, end);
    const images = extractCleanImages(chunk);

    if (images.length > 0) {
      allSections.push({
        id: slugify(h2Matches[i].title),
        title: h2Matches[i].title,
        images,
      });
    }
  }

  const upcomingIdx = allSections.findIndex((s) => /upcoming/i.test(s.title));
  const upcomingSection = upcomingIdx >= 0 ? allSections[upcomingIdx] : null;
  const sections = allSections.filter((_, idx) => idx !== upcomingIdx);

  return {
    heroTitle,
    heroImageUrl: upcomingSection?.images[0]?.url || heroImageUrl,
    upcomingSection,
    sections,
  };
}

export async function getWpHomeProjectsData(pageId = 10): Promise<WpGallerySection[]> {
  const page = await getWpPage(pageId);
  const html = page.content.rendered;

  const startIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*Foundation stone ceremony/i);
  const tailHtml = startIdx >= 0 ? html.slice(startIdx) : '';
  if (!tailHtml) return [];

  const h2Regex = /<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/h2>/gi;
  const h2Matches: { title: string; index: number }[] = [];
  let match: RegExpExecArray | null;

  while ((match = h2Regex.exec(tailHtml)) !== null) {
    const title = decodeEntities(match[1].replace(/<[^>]+>/g, ''));
    if (title) {
      h2Matches.push({ title, index: match.index });
    }
  }

  const sections: WpGallerySection[] = [];
  for (let i = 0; i < h2Matches.length; i++) {
    const start = h2Matches[i].index;
    const end = i + 1 < h2Matches.length ? h2Matches[i + 1].index : tailHtml.length;
    const chunk = tailHtml.slice(start, end);
    const images = extractCleanImages(chunk);

    if (images.length > 0) {
      sections.push({
        id: slugify(h2Matches[i].title),
        title: h2Matches[i].title,
        images,
      });
    }
  }

  return sections;
}

function parseImageBoxes(chunk: string): WpAmenityCard[] {
  const cardRegex =
    /<div[^>]*class="[^"]*elementor-widget-image-box[^"]*"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>[\s\S]*?<h3[^>]*class="[^"]*elementor-image-box-title[^"]*"[^>]*>([\s\S]*?)<\/h3>[\s\S]*?(?:<p[^>]*class="[^"]*elementor-image-box-description[^"]*"[^>]*>([\s\S]*?)<\/p>)?/gi;

  const cards: WpAmenityCard[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = cardRegex.exec(chunk)) !== null) {
    const imageUrl = match[1];
    const alt = decodeEntities(match[2] || '');
    const title = decodeEntities(match[3].replace(/<[^>]+>/g, ''));
    const description = match[4] ? decodeEntities(match[4].replace(/<[^>]+>/g, '')) : '';
    const key = title.toLowerCase();

    if (title && imageUrl && !seen.has(key)) {
      seen.add(key);
      cards.push({ title, description, imageUrl, alt: alt || title });
    }
  }

  return cards;
}

export async function getWpHomeData(pageId = 10): Promise<WpHomeData> {
  const page = await getWpPage(pageId);
  const html = page.content.rendered;

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const heroTitle = h1Match ? decodeEntities(h1Match[1].replace(/<[^>]+>/g, '')) : 'Swarna Dhama';

  const kickerMatch = html.match(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*(A New Beginning[^<]*)<\/h2>/i);
  const heroKicker = kickerMatch
    ? decodeEntities(kickerMatch[1].replace(/<[^>]+>/g, ''))
    : 'A New Beginning in the Evening of Life';

  const commIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*Community Living at Its Finest/i);
  const welIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*Welcome to Swarna Dhama/i);
  const preWelChunk = welIdx > 0 ? html.slice(0, welIdx) : '';
  const preWelImgs = extractCleanImages(preWelChunk);
  const welcomeImageUrl =
    preWelImgs[preWelImgs.length - 1]?.url ||
    'https://swarnadhama.com/wp-content/uploads/2026/11/OldAge-Home.webp';

  const welChunk =
    welIdx >= 0 ? html.slice(welIdx, commIdx > welIdx ? commIdx : html.length) : '';
  const welParagraphMatches = Array.from(welChunk.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi))
    .map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, '')))
    .filter((t) => t.length > 40 && !/^presented by/i.test(t));
  const yogaIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*Yoga and Dhyana Mandira/i);
  const highIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*Highlights and Amenities/i);
  const invIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*A Smart Investment/i);
  const locIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*Location/i);
  const watchIdx = html.search(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>\s*Watch Videos/i);

  const commChunk =
    commIdx >= 0 ? html.slice(commIdx, yogaIdx > commIdx ? yogaIdx : html.length) : '';
  const communityCards = parseImageBoxes(commChunk);
  const commLeadMatch = commChunk.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const communityLead = commLeadMatch
    ? decodeEntities(commLeadMatch[1].replace(/<[^>]+>/g, ''))
    : '';

  const yogaChunk =
    yogaIdx >= 0 ? html.slice(yogaIdx, highIdx > yogaIdx ? highIdx : html.length) : '';
  const yogaDescMatch = yogaChunk.match(/<p[^>]*class="[^"]*text-purple-100[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
  const wellnessDesc = yogaDescMatch
    ? decodeEntities(yogaDescMatch[1].replace(/<[^>]+>/g, ''))
    : '';
  const yogaImgs = extractCleanImages(yogaChunk);

  const highChunk =
    highIdx >= 0 ? html.slice(highIdx, invIdx > highIdx ? invIdx : html.length) : '';
  const highlightsCards = parseImageBoxes(highChunk);

  const invChunk =
    invIdx >= 0 ? html.slice(invIdx, locIdx > invIdx ? locIdx : html.length) : '';
  const invLeadMatch = invChunk.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const investmentLead = invLeadMatch
    ? decodeEntities(invLeadMatch[1].replace(/<[^>]+>/g, ''))
    : '';
  const investmentCards = parseImageBoxes(invChunk);
  const buyBackMatch = invChunk.match(
    /<div[^>]*class="[^"]*elementor-widget-icon-box[^"]*"[^>]*>[\s\S]*?<h3[^>]*class="[^"]*elementor-icon-box-title[^"]*"[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*class="[^"]*elementor-icon-box-description[^"]*"[^>]*>([\s\S]*?)<\/p>/i
  );
  const buyBackTitle = buyBackMatch
    ? decodeEntities(buyBackMatch[1].replace(/<[^>]+>/g, ''))
    : 'Buy Back Facility';
  const buyBackDesc = buyBackMatch
    ? decodeEntities(buyBackMatch[2].replace(/<[^>]+>/g, ''))
    : '';

  const vidChunk = watchIdx >= 0 ? html.slice(watchIdx) : '';
  const ytRegex = /youtube\.com(?:\\\/|\/)shorts(?:\\\/|\/)([A-Za-z0-9_-]+)|youtube\.com\/watch\?v=([A-Za-z0-9_-]+)|youtu\.be\/([A-Za-z0-9_-]+)/gi;
  const videoEmbedUrls: string[] = [];
  const seenYt = new Set<string>();
  let ytMatch: RegExpExecArray | null;

  while ((ytMatch = ytRegex.exec(vidChunk)) !== null) {
    const id = ytMatch[1] || ytMatch[2] || ytMatch[3];
    if (id && !seenYt.has(id)) {
      seenYt.add(id);
      videoEmbedUrls.push(`https://www.youtube.com/embed/${id}`);
    }
  }

  const locChunk =
    locIdx >= 0 ? html.slice(locIdx, watchIdx > locIdx ? watchIdx : html.length) : '';
  const locRegex =
    /<h3[^>]*class="[^"]*elementor-icon-box-title[^"]*"[^>]*>([\s\S]*?)<\/h3>/gi;
  const locationMetrics: WpHomeLocationMetric[] = [];
  let locMatch: RegExpExecArray | null;

  while ((locMatch = locRegex.exec(locChunk)) !== null) {
    const raw = decodeEntities(locMatch[1].replace(/<[^>]+>/g, ''));
    const parts = raw.split(':');
    if (parts.length >= 2) {
      const place = parts[0].trim();
      const rest = parts.slice(1).join(':').trim();
      const shortDist = rest.replace(/\s*drive$/i, '').replace(/\s*from project area$/i, '').trim();
      locationMetrics.push({
        place,
        distance: shortDist,
        note: rest,
      });
    }
  }

  return {
    heroTitle,
    heroKicker,
    welcomeTitle: 'Welcome to Swarna Dhama',
    welcomeSubtitle: heroKicker,
    welcomeParagraphs: welParagraphMatches,
    welcomeImageUrl,
    communityHeading: 'Community Living at Its Finest',
    communityLead,
    communityCards,
    wellnessQuote: communityLead,
    wellnessTitle: 'Yoga and Dhyana Mandira',
    wellnessDesc,
    wellnessImageUrl: yogaImgs[0]?.url || 'https://swarnadhama.com/wp-content/uploads/2026/11/Yoga-Dhyana-Mandira.webp',
    highlightsHeading: 'Highlights and Amenities',
    highlightsCards,
    investmentHeading: 'A Smart Investment for the Future',
    investmentLead,
    investmentCards,
    buyBackTitle,
    buyBackDesc,
    videosHeading: 'Watch Videos',
    videoEmbedUrls,
    locationMetrics,
  };
}

export async function getWpPosts(perPage = 20): Promise<WpBlogPost[]> {
  const rawPosts = await wpFetchJson<Array<{
    id: number;
    slug: string;
    date: string;
    title: { rendered: string };
    excerpt: { rendered: string };
    content: { rendered: string };
    _embedded?: {
      'wp:featuredmedia'?: Array<{
        source_url?: string;
        alt_text?: string;
      }>;
    };
  }>>(`https://swarnadhama.com/wp-json/wp/v2/posts?_embed&per_page=${perPage}`);

  return rawPosts.map((post) => {
    const media = post._embedded?.['wp:featuredmedia']?.[0];
    const title = decodeEntities(post.title.rendered.replace(/<[^>]+>/g, ''));
    const excerpt = decodeEntities(post.excerpt.rendered.replace(/<[^>]+>/g, ''));
    const dateFormatted = new Date(post.date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return {
      id: post.id,
      slug: post.slug,
      title,
      excerpt,
      contentHtml: post.content.rendered,
      dateFormatted,
      featuredImageUrl: media?.source_url || '',
      featuredImageAlt: decodeEntities(media?.alt_text || '') || title,
    };
  });
}

export async function getWpContactData(pageId = 1166): Promise<WpContactData> {
  const page = await getWpPage(pageId);
  const html = page.content.rendered;

  const h2Match = html.match(/<h2[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/h2>/i);
  const heading = h2Match ? decodeEntities(h2Match[1].replace(/<[^>]+>/g, '')) : 'Contact Us';

  const subMatch = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const subtitle = subMatch ? decodeEntities(subMatch[1].replace(/<[^>]+>/g, '')) : '';

  const findUsMatch = html.match(
    /<p[^>]*class="[^"]*elementor-image-box-description[^"]*"[^>]*>([\s\S]*?)<\/p>/i
  );
  const rawFindUs = findUsMatch ? findUsMatch[1] : '';
  const lines = rawFindUs
    .split(/<br\s*\/?>|\n/i)
    .map((l) => decodeEntities(l.replace(/<[^>]+>/g, '')))
    .filter(Boolean);

  const company = lines[0] || 'Gruhalakshmi Housing Solutions Pvt. Ltd.';
  const phoneLine = lines.find((l) => /^Phone:/i.test(l)) || '';
  const emailLine = lines.find((l) => /^Email:/i.test(l)) || '';
  const addressLines = lines.filter(
    (l, i) => i > 0 && !/^Phone:/i.test(l) && !/^Email:/i.test(l)
  );

  const phones = phoneLine
    .replace(/^Phone:\s*/i, '')
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
  const email = emailLine.replace(/^Email:\s*/i, '').trim();

  const postIdMatch = html.match(/name="post_id"\s+value="([^"]+)"/i);
  const formIdMatch = html.match(/name="form_id"\s+value="([^"]+)"/i);
  const refMatch = html.match(/name="referer_title"\s+value="([^"]+)"/i);

  return {
    heading,
    subtitle,
    company,
    address: addressLines.join(', '),
    phones: phones.length > 0 ? phones : ['0824-4059608', '+91 91106 89121'],
    email: email || 'gruhalakshmisolutions@gmail.com',
    postId: postIdMatch?.[1] || String(pageId),
    formId: formIdMatch?.[1] || 'e70c40e',
    refererTitle: decodeEntities(refMatch?.[1] || 'Contact Us'),
  };
}