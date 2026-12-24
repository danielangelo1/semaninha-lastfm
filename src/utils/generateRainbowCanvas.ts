import { RainbowCover, RainbowData } from '../types/lab';
import { createCanvasContext } from './canvasUtils';
import { getCaptionLines } from './generateCanvas';
import { getCoverColor, getFillOrder, getRainbowTileSize, sortCovers } from './rainbow';
import { drawTileCaption, ensureCaptionFont } from './tileCaption';

// Enough pixels to tell a cover's colours apart, few enough to read 400 covers quickly
const SAMPLE_SIZE = 24;

const withColors = (covers: RainbowCover[]) => {
  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas context not found');
  }

  return covers.map((cover) => {
    // Covers can be transparent: they show over black, as on the collage
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    ctx.drawImage(cover.image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    return { ...cover, color: getCoverColor(ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data) };
  });
};

/** Generate the rainbow collage: album covers in colour order, edge to edge */
export const generateRainbowCanvas = async ({
  covers,
  columns,
  rows,
  sort,
  fill,
  invert,
  showNames,
  showPlays,
}: RainbowData): Promise<HTMLCanvasElement> => {
  await ensureCaptionFont();

  const tileSize = getRainbowTileSize(columns, rows);
  const { canvas, context } = createCanvasContext(columns * tileSize, rows * tileSize);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';

  const sorted = sortCovers(withColors(covers), sort, invert);
  getFillOrder(columns, rows, fill).forEach(({ column, row }, index) => {
    const { image, artist, name, playcount } = sorted[index];
    const x = column * tileSize;
    const y = row * tileSize;
    context.fillStyle = '#000000';
    context.fillRect(x, y, tileSize, tileSize);
    context.drawImage(image, x, y, tileSize, tileSize);
    drawTileCaption(
      context,
      getCaptionLines({ showAlbum: showNames, showPlays }, [artist, name], playcount),
      x,
      y,
      tileSize,
    );
  });

  return canvas;
};
