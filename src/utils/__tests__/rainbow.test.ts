import { describe, expect, it } from 'vitest';
import { getCoverColor, getFillOrder, getRainbowTileSize, hasCover, sortCovers } from '../rainbow';

type Rgb = [number, number, number];

/** RGBA bytes for a cover made of [color, pixel count] areas */
const cover = (...areas: Array<[Rgb, number]>) =>
  areas.flatMap(([rgb, count]) => Array.from({ length: count }, () => [...rgb, 255]).flat());

const solid = (...rgb: Rgb) => getCoverColor(cover([rgb, 10]));

describe('getCoverColor', () => {
  it('reads the hue of a solid cover', () => {
    expect(solid(255, 0, 0).hue).toBeCloseTo(0);
    expect(solid(0, 255, 0).hue).toBeCloseTo(120);
    expect(solid(0, 0, 255).hue).toBeCloseTo(240);
  });

  it('picks the dominant hue instead of the average', () => {
    const { hue } = getCoverColor(cover([[0, 0, 255], 60], [[255, 140, 0], 40]));
    expect(hue).toBeCloseTo(240);
  });

  it('sees the color of a mostly white cover', () => {
    const color = getCoverColor(cover([[255, 255, 255], 80], [[0, 0, 255], 20]));
    expect(color.neutral).toBe(false);
    expect(color.hue).toBeCloseTo(240);
  });

  it('calls black, grey, white and faintly tinted covers neutral', () => {
    for (const color of [solid(0, 0, 0), solid(128, 128, 128), solid(255, 255, 255), solid(120, 115, 110)]) {
      expect(color.neutral).toBe(true);
    }
  });

  it('measures brightness from black to white', () => {
    expect(solid(0, 0, 0).brightness).toBeCloseTo(0);
    expect(solid(255, 255, 255).brightness).toBeCloseTo(1);
  });
});

describe('sortCovers', () => {
  const covers = [
    { name: 'blue', color: solid(0, 0, 255) },
    { name: 'white', color: solid(255, 255, 255) },
    { name: 'pinkish red', color: solid(255, 0, 30) },
    { name: 'black', color: solid(0, 0, 0) },
    { name: 'yellow', color: solid(255, 255, 0) },
    { name: 'magenta', color: solid(255, 0, 200) },
  ];
  const names = (...args: [Parameters<typeof sortCovers>[1], boolean]) =>
    sortCovers(covers, ...args).map(({ name }) => name);

  it('goes from black and white through the rainbow', () => {
    expect(names('color', false)).toEqual(['black', 'white', 'pinkish red', 'yellow', 'blue', 'magenta']);
  });

  it('sorts by brightness, dark to light', () => {
    const sorted = names('brightness', false);
    expect(sorted[0]).toBe('black');
    expect(sorted[sorted.length - 1]).toBe('white');
  });

  it('keeps the ranking when sorting by plays, and can invert it', () => {
    const ranking = covers.map(({ name }) => name);
    expect(names('playcount', false)).toEqual(ranking);
    expect(names('playcount', true)).toEqual([...ranking].reverse());
    expect(covers.map(({ name }) => name)).toEqual(ranking);
  });
});

describe('getFillOrder', () => {
  const order = (...args: Parameters<typeof getFillOrder>) =>
    getFillOrder(...args).map(({ column, row }) => `${column},${row}`);

  it('fills row by row, column by column or in diagonals', () => {
    expect(order(3, 2, 'horizontal')).toEqual(['0,0', '1,0', '2,0', '0,1', '1,1', '2,1']);
    expect(order(3, 2, 'vertical')).toEqual(['0,0', '0,1', '1,0', '1,1', '2,0', '2,1']);
    expect(order(3, 2, 'diagonal')).toEqual(['0,0', '1,0', '0,1', '2,0', '1,1', '2,1']);
  });
});

describe('getRainbowTileSize', () => {
  it('keeps the image within 3000px and tiles within the cover size', () => {
    expect(getRainbowTileSize(20, 20)).toBe(150);
    expect(getRainbowTileSize(16, 9)).toBe(187);
    expect(getRainbowTileSize(2, 2)).toBe(600);
  });
});

describe('hasCover', () => {
  it("rejects missing covers and Last.fm's placeholder", () => {
    expect(hasCover('https://lastfm.freetls.fastly.net/i/u/300x300/abc.png')).toBe(true);
    expect(hasCover('')).toBe(false);
    expect(hasCover(undefined)).toBe(false);
    expect(hasCover('https://lastfm.freetls.fastly.net/i/u/300x300/2a96cbd8b46e442fc41c2b86b821562f.png')).toBe(false);
  });
});
