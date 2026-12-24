// Pure helpers behind the rainbow collage: reading a cover's colour, putting
// covers in order and laying them out on the grid.
import { RAINBOW_CONFIG } from '../constants/lab';
import { RainbowFill, RainbowSort } from '../types/lab';

export interface CoverColor {
  /** Dominant hue in degrees, 0 to 360 */
  hue: number;
  /** Average brightness, 0 (black) to 1 (white) */
  brightness: number;
  /** Black, white and grey covers, whose hue means nothing */
  neutral: boolean;
}

const HUE_BINS = 24;
const BIN_SIZE = 360 / HUE_BINS;
// Pixels less colourful than this are paper, shadow or JPEG noise
const MIN_PIXEL_CHROMA = 0.12;
// Average colourfulness below which a cover reads as black and white
const MIN_COVER_CHROMA = 0.05;
// Hues from here on look red, so they open the rainbow instead of closing it
const RED_START = 345;

const getHue = (r: number, g: number, b: number, max: number, chroma: number): number => {
  if (max === r) return (60 * ((g - b) / chroma) + 360) % 360;
  if (max === g) return 60 * ((b - r) / chroma) + 120;
  return 60 * ((r - g) / chroma) + 240;
};

/**
 * The colour a cover is remembered by. Averaging every pixel turns a blue and
 * orange cover into mud, so this finds the hue most of its colour sits around.
 * Takes RGBA bytes, as getImageData returns them.
 */
export const getCoverColor = (pixels: ArrayLike<number>): CoverColor => {
  const bins = Array.from({ length: HUE_BINS }, () => ({ weight: 0, x: 0, y: 0 }));
  const count = Math.max(1, Math.floor(pixels.length / 4));
  let brightness = 0;
  let colorfulness = 0;

  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const r = pixels[i] / 255;
    const g = pixels[i + 1] / 255;
    const b = pixels[i + 2] / 255;
    brightness += 0.2126 * r + 0.7152 * g + 0.0722 * b;

    const max = Math.max(r, g, b);
    const chroma = max - Math.min(r, g, b);
    if (chroma < MIN_PIXEL_CHROMA) continue;

    colorfulness += chroma;
    const hue = getHue(r, g, b, max, chroma);
    const angle = (hue * Math.PI) / 180;
    const bin = bins[Math.floor(hue / BIN_SIZE) % HUE_BINS];
    bin.weight += chroma;
    bin.x += Math.cos(angle) * chroma;
    bin.y += Math.sin(angle) * chroma;
  }

  // Each bin counts with its neighbours: a hue on the edge of two isn't split
  const around = (index: number) =>
    [-1, 0, 1].map((offset) => bins[(index + offset + HUE_BINS) % HUE_BINS]);
  const sum = (index: number, key: 'weight' | 'x' | 'y') =>
    around(index).reduce((total, bin) => total + bin[key], 0);

  let peak = 0;
  for (let index = 1; index < HUE_BINS; index++) {
    if (sum(index, 'weight') > sum(peak, 'weight')) peak = index;
  }

  const degrees = (Math.atan2(sum(peak, 'y'), sum(peak, 'x')) * 180) / Math.PI;
  return {
    hue: (degrees + 360) % 360,
    brightness: brightness / count,
    neutral: colorfulness / count < MIN_COVER_CHROMA,
  };
};

const rainbowPosition = (hue: number): number => (hue >= RED_START ? hue - 360 : hue);

const compareColors = (a: CoverColor, b: CoverColor): number => {
  if (a.neutral !== b.neutral) return a.neutral ? -1 : 1;
  if (a.neutral) return a.brightness - b.brightness;
  return rainbowPosition(a.hue) - rainbowPosition(b.hue);
};

/**
 * Covers in the order they fill the grid. By colour: black to white first, then
 * red round to pink. By brightness: dark to light. By plays: as Last.fm ranks them.
 */
export const sortCovers = <T extends { color: CoverColor }>(
  covers: T[],
  sort: RainbowSort,
  invert: boolean,
): T[] => {
  const sorted = [...covers];
  if (sort === 'color') sorted.sort((a, b) => compareColors(a.color, b.color));
  if (sort === 'brightness') sorted.sort((a, b) => a.color.brightness - b.color.brightness);
  return invert ? sorted.reverse() : sorted;
};

export interface GridCell {
  column: number;
  row: number;
}

/** Every cell of the grid, in the order it gets filled */
export const getFillOrder = (columns: number, rows: number, fill: RainbowFill): GridCell[] => {
  const cells = Array.from({ length: columns * rows }, (_, index) => ({
    column: index % columns,
    row: Math.floor(index / columns),
  }));
  if (fill === 'vertical') cells.sort((a, b) => a.column - b.column || a.row - b.row);
  // From the top left corner to the bottom right one
  if (fill === 'diagonal') cells.sort((a, b) => a.column + a.row - (b.column + b.row) || a.row - b.row);
  return cells;
};

/** Tile size in pixels: whole covers on small grids, capped so phones can still draw big ones */
export const getRainbowTileSize = (columns: number, rows: number): number =>
  Math.min(RAINBOW_CONFIG.MAX_TILE_SIZE, Math.floor(RAINBOW_CONFIG.MAX_IMAGE_SIZE / Math.max(columns, rows)));

// Last.fm answers this image for albums without a cover
const LASTFM_BLANK_COVER = '2a96cbd8b46e442fc41c2b86b821562f';

export const hasCover = (url: string | undefined): url is string =>
  Boolean(url) && !url?.includes(LASTFM_BLANK_COVER);
