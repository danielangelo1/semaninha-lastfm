// Shareable image: 4:5 works in the Instagram feed, in stories and on X
export const COMPATIBILITY_CANVAS_CONFIG = {
  WIDTH: 1080,
  HEIGHT: 1350,
} as const;

export const COMPATIBILITY_API_CONFIG = {
  // Top artists fetched per user. Enough to catch shared artists outside the
  // very top without making each request heavy.
  ARTIST_LIMIT: 200,
  // Shared artists drawn on the image
  SHARED_COUNT: 5,
} as const;

export const COMPATIBILITY_DEFAULT_PERIOD = '12month';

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
