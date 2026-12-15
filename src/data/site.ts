export interface NavItem {
  label: string;
  href: string;
}

export interface VillaType {
  id: string;
  title: string;
  plotRange: string;
  summary: string;
  highlights: string[];
}

export interface AmenityGroup {
  category: string;
  description: string;
  items: string[];
}

export interface DistanceMetric {
  place: string;
  distance: string;
  note: string;
}

export const SITE = {
  name: 'Swarna Dhama',
  tagline: 'Senior-Friendly Retirement Township',
  developer: 'Gruhalakshmi Housing Solutions Pvt. Ltd.',
  siteLocation: 'Kesargadde – Guddeangadi Road, Puttige Padavu, near Moodabidre, Dakshina Kannada, Karnataka',
  officeAddress: '#204, 2nd Floor, Lotus Galaxy Building, Capitanio Road, Pumpwell, Mangaluru – 575002, Karnataka',
  phones: ['0824-4059608', '+91 91106 89121'],
  email: 'gruhalakshmisolutions@gmail.com',
  website: 'https://swarnadhama.com',
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Amenities', href: '/amenities' },
  { label: 'FAQs', href: '/senior-living-faqs' },
  { label: 'About Us', href: '/housing-about-us' },
  { label: 'Contact Us', href: '/contact-us' },
  { label: 'Gallery', href: '/construction-gallery' },
  { label: 'Blog', href: '/blog' },
];

export const PHILOSOPHY_PILLARS = [
  {
    title: 'Independent Ownership',
    description:
      'Own your plot and custom-built villa in a peaceful residential community—not an institutional old-age home.',
  },
  {
    title: 'Zero-Stairs Ground Living',
    description:
      '100% single-level, Vastu-compliant architecture crafted for effortless mobility, natural light, and cross-ventilation.',
  },
  {
    title: 'Care & Quiet Security',
    description:
      'Regular doctor visits, on-call medical assistance, daily care attenders, and 24×7 CCTV-monitored gated security.',
  },
];

export const VILLA_TYPES: VillaType[] = [
  {
    id: '1bhk',
    title: '1 BHK Independent Villa',
    plotRange: '4 – 5 Cents Plot',
    summary:
      'Thoughtfully proportioned single-level home for solo residents or couples seeking low-maintenance comfort.',
    highlights: [
      'Zero-step entry & anti-skid flooring',
      'Spacious living area & sit-out veranda',
      '100% Vastu-compliant orientation',
    ],
  },
  {
    id: '2bhk',
    title: '2 BHK Independent Villa',
    plotRange: '6 – 8 Cents Plot',
    summary:
      'Balanced ground-floor layout with a guest bedroom for visiting family and a private garden setback.',
    highlights: [
      'Wide doorways & senior-friendly bath fittings',
      'Dedicated dining & customizable kitchen',
      'Private garden space & car porch',
    ],
  },
  {
    id: '3bhk',
    title: '3 BHK Independent Villa',
    plotRange: '8 – 10+ Cents Plot',
    summary:
      'Expansive retirement residence offering room for hobbies, caregivers, or extended family stays.',
    highlights: [
      'Customizable floor plan & finishes',
      'Wrap-around greenery & peaceful sit-out',
      'High-speed internet & uninterrupted power',
    ],
  },
];

export const AMENITY_GROUPS: AmenityGroup[] = [
  {
    category: 'Health & Wellness',
    description: 'Proactive medical attention and serene spaces for daily mindfulness.',
    items: [
      'Regular on-site health check-ups & scheduled doctor visits',
      'On-site clinical, nursing & first-aid support',
      'Daily care attenders & prompt on-call medical assistance',
      'Dedicated Yoga & Dhyana Mandira (meditation hall)',
      'Ayurvedic spa & senior-friendly wellness gym',
    ],
  },
  {
    category: 'Dining & Daily Convenience',
    description: 'Wholesome home-style meals, effortless mobility, and everyday support.',
    items: [
      'Community kitchen & dining hall serving fresh, home-cooked meals',
      'Customized diet options & convenient villa home delivery',
      'Free electric buggies for comfortable mobility within the township',
      'On-site departmental store, laundry & housekeeping assistance',
      'High-speed villa internet for video calls with loved ones',
    ],
  },
  {
    category: 'Community & Recreation',
    description: 'Active social spaces and guided outings among like-minded neighbours.',
    items: [
      'Clubhouse, cozy reading room & indoor games (carrom, chess)',
      'Landscaped parks, green gardens & dedicated walking tracks',
      'Weekly guided city & temple tours with accompanying attenders for shopping and banking',
    ],
  },
  {
    category: 'Infrastructure & Safety',
    description: 'Accessible, zero-stairs planning inside a secure gated township.',
    items: [
      '24×7 gated security with trained personnel & complete CCTV surveillance',
      '100% ground-floor, zero-stairs Vastu-compliant 1, 2 & 3 BHK villas on 4–10+ cent plots',
      '40 ft wide main road, 30 ft internal concrete roads & rainwater drainage',
      '24×7 water supply, uninterrupted electricity & eco-friendly waste management',
    ],
  },
];

export const LOCATION_METRICS: DistanceMetric[] = [
  { place: 'Moodabidre Town', distance: '5 km', note: 'Hospitals, markets & daily essentials' },
  { place: 'Karkala', distance: '8 km', note: 'Heritage town & regional connectivity' },
  { place: 'Mangaluru Airport', distance: '45 min', note: 'Domestic & international flights' },
  { place: 'Mangaluru City', distance: '60 min', note: 'Multi-specialty hospitals & city center' },
];
