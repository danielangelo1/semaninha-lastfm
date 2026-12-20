import { COMPATIBILITY_TIERS, CompatibilityTier } from '../constants/lab';

export interface ArtistPlays {
  name: string;
  playcount: string | number;
}

export interface SharedArtist {
  name: string;
  playsA: number;
  playsB: number;
}

export interface CompatibilityResult {
  /** 0–100 */
  score: number;
  tier: CompatibilityTier;
  /** Artists both users listen to, the ones that matter most to both first */
  shared: SharedArtist[];
}

// Last.fm spells the same artist with different casing now and then
const artistKey = (name: string): string => name.toLocaleLowerCase().trim();

/**
 * Each user's listening as a vector of artist weights. Square-rooting the plays
 * keeps one heavily played artist from deciding the whole score; the vector is
 * then normalized so a heavy and a light listener compare on equal terms.
 */
const toWeights = (artists: ArtistPlays[]) => {
  const weights = new Map<string, { name: string; plays: number; weight: number }>();
  for (const artist of artists) {
    const plays = Number(artist.playcount) || 0;
    const key = artistKey(artist.name);
    if (plays <= 0 || weights.has(key)) continue;
    weights.set(key, { name: artist.name, plays, weight: Math.sqrt(plays) });
  }

  const norm = Math.sqrt([...weights.values()].reduce((sum, { weight }) => sum + weight ** 2, 0));
  if (norm > 0) {
    for (const entry of weights.values()) entry.weight /= norm;
  }
  return weights;
};

export const getCompatibilityTier = (score: number): CompatibilityTier =>
  COMPATIBILITY_TIERS.find(({ min }) => score >= min)?.tier ?? 'veryLow';

/**
 * Taste match between two users' top artists: cosine similarity of their
 * weight vectors (0 = nothing in common, 1 = identical taste).
 *
 * Real pairs land mostly between 0.05 and 0.5, which reads as harsh on a 0–100
 * scale, so the score takes its square root: 0.25 shows as 50%, 0.5 as 71%.
 * The order between pairs is unchanged.
 */
export const computeCompatibility = (
  artistsA: ArtistPlays[],
  artistsB: ArtistPlays[],
): CompatibilityResult => {
  const weightsA = toWeights(artistsA);
  const weightsB = toWeights(artistsB);

  let similarity = 0;
  const shared: Array<SharedArtist & { relevance: number }> = [];

  for (const [key, a] of weightsA) {
    const b = weightsB.get(key);
    if (!b) continue;

    const product = a.weight * b.weight;
    similarity += product;
    shared.push({ name: a.name, playsA: a.plays, playsB: b.plays, relevance: product });
  }

  const score = Math.round(Math.sqrt(Math.min(1, Math.max(0, similarity))) * 100);

  return {
    score,
    tier: getCompatibilityTier(score),
    shared: shared
      .sort((x, y) => y.relevance - x.relevance)
      .map(({ name, playsA, playsB }) => ({ name, playsA, playsB })),
  };
};

export interface GroupCompatibility {
  /** Symmetric score matrix, indexed like the input; the diagonal is 100 */
  matrix: number[][];
  /** The two most compatible users (indexes into the input) */
  bestPair: { a: number; b: number; score: number };
}

/** Compatibility between every pair in a group (2+ users) */
export const computeGroupCompatibility = (artistsByUser: ArtistPlays[][]): GroupCompatibility => {
  const size = artistsByUser.length;
  const matrix = Array.from({ length: size }, () => Array<number>(size).fill(100));
  let bestPair = { a: 0, b: 1, score: -1 };

  for (let a = 0; a < size; a++) {
    for (let b = a + 1; b < size; b++) {
      const { score } = computeCompatibility(artistsByUser[a], artistsByUser[b]);
      matrix[a][b] = score;
      matrix[b][a] = score;
      if (score > bestPair.score) bestPair = { a, b, score };
    }
  }

  return { matrix, bestPair: { ...bestPair, score: Math.max(0, bestPair.score) } };
};
