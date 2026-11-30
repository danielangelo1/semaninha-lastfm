// Pure helpers behind the "artist of each month" and "forgotten artists" experiments
import { DateRange } from '../services/LastFMService';
import { ArtistPlays } from './compatibility';

export interface MonthRange extends DateRange {
  /** First day of the month, local time */
  month: Date;
}

const toUnix = (date: Date): number => Math.floor(date.getTime() / 1000);

/**
 * The last `count` calendar months up to and including the current one, oldest
 * first. The current month ends now rather than at its last day.
 */
export const getRecentMonthRanges = (now: Date, count: number): MonthRange[] =>
  Array.from({ length: count }, (_, index) => {
    const offset = count - 1 - index;
    const month = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    const end = nextMonth < now ? nextMonth : now;
    return { month, from: toUnix(month), to: toUnix(end) };
  });

// Last.fm spells the same artist with different casing now and then
const artistKey = (name: string): string => name.toLocaleLowerCase().trim();

/**
 * All-time favourites missing from the recent chart, in all-time order.
 * Expects the recent chart to be deep enough that "missing" means "not played".
 */
export const findForgottenArtists = (
  allTime: ArtistPlays[],
  recent: ArtistPlays[],
  count: number,
): Array<{ name: string; playcount: number }> => {
  const recentKeys = new Set(recent.map(({ name }) => artistKey(name)));

  return allTime
    .filter(({ name }) => !recentKeys.has(artistKey(name)))
    .slice(0, count)
    .map(({ name, playcount }) => ({ name, playcount: Number(playcount) || 0 }));
};
