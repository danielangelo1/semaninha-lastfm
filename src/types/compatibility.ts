import { CompatibilityResult } from '../utils/compatibility';

export interface CompatibilityUser {
  username: string;
  avatarUrl: string | null;
}

export interface CompatibilityRequest {
  userA: string;
  userB: string;
  period: string;
}

export interface CompatibilityData extends CompatibilityResult {
  userA: CompatibilityUser;
  userB: CompatibilityUser;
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
