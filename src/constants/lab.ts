// Experimental features, listed on /lab. Each one lives at /lab/<slug>; its
// title and description are translated under "lab.experiments.<slug>".
// To add one: an entry here, plus the usual route registration (pages.ts,
// Router.tsx, seo.ts and scripts/prerender.js).
export interface LabExperiment {
  slug: string;
  path: string;
  /** Shown as a "New" tag on the Lab page */
  isNew?: boolean;
}

export const LAB_EXPERIMENTS: LabExperiment[] = [
  { slug: 'rainbow', path: '/lab/rainbow', isNew: true },
  { slug: 'roast', path: '/lab/roast', isNew: true },
  { slug: 'monthly', path: '/lab/monthly', isNew: true },
  { slug: 'forgotten', path: '/lab/forgotten', isNew: true },
  { slug: 'compatibility', path: '/lab/compatibility', isNew: true },
  { slug: 'group', path: '/lab/group', isNew: true },
];

// Lab images are 4:5, except the rainbow collage: it works in the Instagram feed, in stories and on X
export const LAB_CANVAS = {
  WIDTH: 1080,
  HEIGHT: 1350,
  PAD: 96,
} as const;

// --- Compatibility (and group compatibility) ---

export const COMPATIBILITY_CONFIG = {
  // Top artists fetched per user. Enough to catch shared artists outside the
  // very top without making each request heavy.
  ARTIST_LIMIT: 200,
  // Shared artists drawn on the image
  SHARED_COUNT: 5,
  DEFAULT_PERIOD: '12month',
} as const;

export const GROUP_CONFIG = {
  MIN_USERS: 3,
  MAX_USERS: 5,
} as const;

export type CompatibilityTier = 'super' | 'veryHigh' | 'high' | 'medium' | 'low' | 'veryLow';

// Highest first; a score belongs to the first tier whose minimum it reaches
export const COMPATIBILITY_TIERS: ReadonlyArray<{ tier: CompatibilityTier; min: number }> = [
  { tier: 'super', min: 85 },
  { tier: 'veryHigh', min: 70 },
  { tier: 'high', min: 50 },
  { tier: 'medium', min: 30 },
  { tier: 'low', min: 10 },
  { tier: 'veryLow', min: 0 },
];

// --- Artist of each month ---

export const MONTHLY_CONFIG = {
  MONTHS: 12,
} as const;

// --- Forgotten artists ---

export const FORGOTTEN_CONFIG = {
  // How deep into the all-time chart to look for forgotten favourites
  ALL_TIME_LIMIT: 100,
  // How much of the recent chart counts as "still listening". Deep on purpose:
  // an artist anywhere in it was played recently, even if only a little.
  RECENT_LIMIT: 1000,
  COUNT: 5,
  // "Not played in the last ..." options; Last.fm period values
  PERIODS: ['3month', '6month', '12month'],
  DEFAULT_PERIOD: '6month',
} as const;

// --- Roast ---

export const ROAST_CONFIG = {
  DEFAULT_PERIOD: '12month',
} as const;

// --- Rainbow collage ---

export const RAINBOW_CONFIG = {
  // Tiles per side
  MIN_SIDE: 2,
  MAX_SIDE: 20,
  DEFAULT_SIDE: 10,
  DEFAULT_PERIOD: 'overall',
  SORTS: ['color', 'brightness', 'playcount'],
  FILLS: ['diagonal', 'horizontal', 'vertical'],
  // Longest side of the image. Safari on iPhones refuses canvases over 16 megapixels.
  MAX_IMAGE_SIZE: 3000,
  // Size of the largest cover Last.fm serves
  MAX_TILE_SIZE: 600,
  // Albums asked for beyond the grid, to replace the ones without a cover
  SPARE_RATIO: 0.25,
  MIN_SPARES: 10,
} as const;
