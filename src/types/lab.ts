import { z } from 'zod';
import { Language } from '../i18n/languages';
import { roastResponseSchema } from '../schemas/roastResponse.schema';
import { CompatibilityResult, GroupCompatibility } from '../utils/compatibility';

export interface LabUser {
  username: string;
  avatarUrl: string | null;
}

// --- Compatibility ---

export interface CompatibilityRequest {
  userA: string;
  userB: string;
  period: string;
}

export interface CompatibilityData extends CompatibilityResult {
  userA: LabUser;
  userB: LabUser;
  period: string;
}

// Translated strings drawn on the Compatibility image
export interface CompatibilityCanvasLabels {
  title: string;
  period: string;
  tier: string;
  sharedArtists: string;
  noShared: string;
  cta: string;
}

// --- Group compatibility ---

export interface GroupRequest {
  usernames: string[];
  period: string;
}

export interface GroupData extends GroupCompatibility {
  users: LabUser[];
  period: string;
}

export interface GroupCanvasLabels {
  title: string;
  period: string;
  bestPair: string;
  cta: string;
}

// --- Artist of each month ---

export interface MonthlyRequest {
  username: string;
}

export interface MonthlyArtist {
  /** First day of the month, local time */
  month: Date;
  /** Null when nothing was scrobbled that month */
  artist: { name: string; playcount: number } | null;
}

export interface MonthlyData {
  username: string;
  months: MonthlyArtist[];
}

export interface MonthlyCanvasLabels {
  title: string;
  plays: string;
  empty: string;
  cta: string;
}

// --- Forgotten artists ---

export interface ForgottenRequest {
  username: string;
  period: string;
}

export interface ForgottenData {
  username: string;
  period: string;
  artists: Array<{ name: string; playcount: number }>;
}

export interface ForgottenCanvasLabels {
  title: string;
  subtitle: string;
  plays: string;
  none: string;
  cta: string;
}

// --- Roast ---

export interface RoastRequest {
  username: string;
  period: string;
  /** The roast is written in this language */
  language: Language;
}

export interface RoastData extends z.infer<typeof roastResponseSchema> {
  username: string;
  period: string;
}

export interface RoastCanvasLabels {
  title: string;
  /** Above the grade */
  score: string;
  period: string;
  cta: string;
}
