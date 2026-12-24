// Data for the Lab experiments: the Last.fm calls each one needs, in parallel
// and retried, handed to the pure helpers in utils/ for the math.
import { COMPATIBILITY_CONFIG, FORGOTTEN_CONFIG, MONTHLY_CONFIG, RAINBOW_CONFIG } from '../constants/lab';
import { AppError } from '../helpers/errors.helper';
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
  RainbowCover,
  RainbowData,
  RainbowRequest,
} from '../types/lab';
import { loadImage } from '../utils/canvasUtils';
import { computeCompatibility, computeGroupCompatibility } from '../utils/compatibility';
import { findForgottenArtists, getRecentMonthRanges } from '../utils/labData';
import { getLastFmImageForTile } from '../utils/generateCanvas';
import { getRainbowTileSize, hasCover } from '../utils/rainbow';
import { getAvatarUrl, getUserTopAlbums, getUserTopArtists, getWeeklyArtistChart } from './LastFMService';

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

/** The user's most played albums that have a cover, as many as the grid has tiles */
export const fetchRainbow = async (request: RainbowRequest): Promise<RainbowData> => {
  const { username, period, columns, rows } = request;
  const count = columns * rows;
  const spares = Math.max(RAINBOW_CONFIG.MIN_SPARES, Math.ceil(count * RAINBOW_CONFIG.SPARE_RATIO));
  const { topalbums } = await withRetry(() => getUserTopAlbums(username, period, count + spares));

  const candidates = topalbums.album.flatMap(({ name, artist, playcount, image }) => {
    const url = image[image.length - 1]?.['#text'];
    return hasCover(url) ? [{ name, artist: artist.name, playcount, url }] : [];
  });

  const tileSize = getRainbowTileSize(columns, rows);
  const loadCover = async ({
    name,
    artist,
    playcount,
    url,
  }: (typeof candidates)[number]): Promise<RainbowCover | null> => {
    try {
      // Last.fm's CDN misses a resized cover now and then: fall back to the listed one
      const image = await loadImage(getLastFmImageForTile(url, tileSize)).catch(() => loadImage(url));
      return { name, artist, playcount, image };
    } catch {
      // The next album in the ranking takes its place
      return null;
    }
  };

  const covers: RainbowCover[] = [];
  let next = 0;
  while (covers.length < count) {
    const batch = candidates.slice(next, next + count - covers.length);
    if (!batch.length) throw new AppError('insufficientData');
    next += batch.length;
    const loaded = await Promise.all(batch.map(loadCover));
    covers.push(...loaded.filter((cover) => cover !== null));
  }

  return { ...request, covers };
};
