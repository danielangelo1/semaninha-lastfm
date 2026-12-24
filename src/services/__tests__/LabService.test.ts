import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RainbowRequest } from '../../types/lab';
import { loadImage } from '../../utils/canvasUtils';
import { getLastFmImageForTile } from '../../utils/generateCanvas';
import { fetchRainbow } from '../LabService';
import { getUserTopAlbums } from '../LastFMService';

vi.mock('../LastFMService');
vi.mock('../../utils/canvasUtils');
vi.mock('../../utils/generateCanvas');

const request: RainbowRequest = {
  username: 'rj',
  period: 'overall',
  columns: 2,
  rows: 2,
  sort: 'color',
  fill: 'diagonal',
  invert: false,
  showNames: false,
  showPlays: false,
};

/** One album per cover file; an empty name is an album without a cover */
const mockAlbums = (files: string[]) =>
  vi.mocked(getUserTopAlbums).mockResolvedValue({
    topalbums: {
      album: files.map((file, index) => ({
        name: `Album ${index}`,
        artist: { mbid: '', name: `Artist ${index}`, url: '' },
        image: [{ '#text': file && `https://covers/i/u/300x300/${file}.png`, size: 'extralarge' }],
        mbid: '',
        playcount: '10',
        url: '',
      })),
    },
  });

const names = async () => (await fetchRainbow(request)).covers.map(({ name }) => name);

describe('fetchRainbow', () => {
  beforeEach(() => {
    vi.mocked(loadImage).mockReset().mockImplementation(async (src) => {
      if (src.includes('broken')) throw new Error('404');
      return new Image();
    });
    vi.mocked(getLastFmImageForTile).mockImplementation((url) => url);
  });

  it('asks for spare albums and returns one cover per tile', async () => {
    mockAlbums(['a', 'b', 'c', 'd', 'e']);
    expect(await names()).toEqual(['Album 0', 'Album 1', 'Album 2', 'Album 3']);
    expect(getUserTopAlbums).toHaveBeenCalledWith('rj', 'overall', 14);
    expect(loadImage).toHaveBeenCalledTimes(4);
  });

  it('replaces albums whose cover is missing or fails to load', async () => {
    mockAlbums(['a', '', 'broken', 'd', 'broken', 'f', 'g', 'h']);
    expect(await names()).toEqual(['Album 0', 'Album 3', 'Album 5', 'Album 6']);
  });

  it('falls back to the listed size when the resized cover is missing', async () => {
    vi.mocked(loadImage).mockImplementation(async (src) => {
      if (!src.includes('300x300')) throw new Error('404');
      return new Image();
    });
    vi.mocked(getLastFmImageForTile).mockImplementation((url) => url.replace('300x300', '600x600'));
    mockAlbums(['a', 'b', 'c', 'd']);
    expect(await names()).toHaveLength(4);
  });

  it('fails when there are not enough covers for the grid', async () => {
    mockAlbums(['a', 'b', '', 'broken', 'e']);
    await expect(fetchRainbow(request)).rejects.toMatchObject({ key: 'insufficientData' });
  });
});
