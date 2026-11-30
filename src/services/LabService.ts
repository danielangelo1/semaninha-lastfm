// Data for the Lab experiments: the Last.fm calls each one needs, in parallel
// and retried, handed to the pure helpers in utils/ for the math.
import { COMPATIBILITY_CONFIG, FORGOTTEN_CONFIG, MONTHLY_CONFIG } from '../constants/lab';
import { withRetry } from '../helpers/retry.helper';
import {
  CompatibilityData,
  CompatibilityRequest,
  ForgottenData,
  ForgottenRequest,
  GroupData,
  GroupRequest,
  MonthlyData,
  MonthlyRequest,
} from '../types/lab';
import { computeCompatibility, computeGroupCompatibility } from '../utils/compatibility';
import { findForgottenArtists, getRecentMonthRanges } from '../utils/labData';
import { getAvatarUrl, getUserTopArtists, getWeeklyArtistChart } from './LastFMService';

const fetchTopArtists = async (username: string, period: string, limit: number) =>
  (await withRetry(() => getUserTopArtists(username, period, limit))).topartists.artist;

export const fetchCompatibility = async ({
  userA,
  userB,
  period,
}: CompatibilityRequest): Promise<CompatibilityData> => {
  const { ARTIST_LIMIT } = COMPATIBILITY_CONFIG;

  const [artistsA, artistsB, avatarA, avatarB] = await Promise.all([
    fetchTopArtists(userA, period, ARTIST_LIMIT),
    fetchTopArtists(userB, period, ARTIST_LIMIT),
    getAvatarUrl(userA),
    getAvatarUrl(userB),
  ]);

  return {
    ...computeCompatibility(artistsA, artistsB),
    userA: { username: userA, avatarUrl: avatarA },
    userB: { username: userB, avatarUrl: avatarB },
    period,
  };
};

export const fetchGroupCompatibility = async ({ usernames, period }: GroupRequest): Promise<GroupData> => {
  const { ARTIST_LIMIT } = COMPATIBILITY_CONFIG;

  const [artistsByUser, avatars] = await Promise.all([
    Promise.all(usernames.map((username) => fetchTopArtists(username, period, ARTIST_LIMIT))),
    Promise.all(usernames.map(getAvatarUrl)),
  ]);

  return {
    ...computeGroupCompatibility(artistsByUser),
    users: usernames.map((username, index) => ({ username, avatarUrl: avatars[index] })),
    period,
  };
};

export const fetchMonthlyArtists = async ({ username }: MonthlyRequest): Promise<MonthlyData> => {
  const ranges = getRecentMonthRanges(new Date(), MONTHLY_CONFIG.MONTHS);

  // The weekly chart accepts any range; only its first entry is needed
  const charts = await Promise.all(
    ranges.map((range) => withRetry(() => getWeeklyArtistChart(username, range, 1))),
  );

  return {
    username,
    months: ranges.map(({ month }, index) => {
      const top = charts[index].weeklyartistchart.artist[0];
      return {
        month,
        artist: top ? { name: top.name, playcount: Number(top.playcount) || 0 } : null,
      };
    }),
  };
};

export const fetchForgottenArtists = async ({ username, period }: ForgottenRequest): Promise<ForgottenData> => {
  const [allTime, recent] = await Promise.all([
    fetchTopArtists(username, 'overall', FORGOTTEN_CONFIG.ALL_TIME_LIMIT),
    fetchTopArtists(username, period, FORGOTTEN_CONFIG.RECENT_LIMIT),
  ]);

  return {
    username,
    period,
    artists: findForgottenArtists(allTime, recent, FORGOTTEN_CONFIG.COUNT),
  };
};
