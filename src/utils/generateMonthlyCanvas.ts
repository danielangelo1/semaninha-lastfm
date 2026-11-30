import { MonthlyCanvasLabels, MonthlyData } from '../types/lab';
import { LAB_CANVAS } from '../constants/lab';
import { WRAPPED_COLORS } from '../constants/wrapped';
import { drawText, setFont, truncateText } from './storyCanvas';
import { LAB_CONTENT_WIDTH, createLabCanvas, drawLabFrame, drawSquarePhoto, fillRoundedRect, loadArtistImage } from './labCanvas';

const { PAD } = LAB_CANVAS;
const COLUMNS = 4;
const GAP = 24;
const TILE = (LAB_CONTENT_WIDTH - GAP * (COLUMNS - 1)) / COLUMNS;
const ROW_HEIGHT = TILE + 124;
const TOP = 232;

/** "DEZ 25" / "DEC 25"; some locales add a period to short month names */
const formatMonth = (month: Date, locale?: string): string =>
  `${month.toLocaleDateString(locale, { month: 'short' }).replace('.', '')} ${String(month.getFullYear()).slice(-2)}`.toUpperCase();

/**
 * Generate the "artist of each month" image (1080x1350, 4:5): a 4x3 grid of
 * the top artist of each of the last 12 months, oldest first
 */
export const generateMonthlyCanvas = async (
  data: MonthlyData,
  labels: MonthlyCanvasLabels,
  locale?: string,
): Promise<HTMLCanvasElement> => {
  // The same artist often tops several months; fetch each photo once
  const names = [...new Set(data.months.flatMap(({ artist }) => (artist ? [artist.name] : [])))];
  const [{ canvas, ctx }, ...images] = await Promise.all([createLabCanvas(), ...names.map(loadArtistImage)]);
  const imageByName = new Map(names.map((name, index) => [name, images[index]]));

  drawLabFrame(ctx, { title: labels.title, right: `@${data.username}`, cta: labels.cta });

  data.months.forEach(({ month, artist }, index) => {
    const x = PAD + (index % COLUMNS) * (TILE + GAP);
    const y = TOP + Math.floor(index / COLUMNS) * ROW_HEIGHT;
    const centerX = x + TILE / 2;

    if (artist) {
      drawSquarePhoto(ctx, imageByName.get(artist.name) ?? null, artist.name, x, y, TILE);
    } else {
      fillRoundedRect(ctx, x, y, TILE, TILE, 18, 'rgba(255, 255, 255, 0.04)');
    }

    setFont(ctx, 500, 20, 3);
    drawText(ctx, formatMonth(month, locale), centerX, y + TILE + 38, WRAPPED_COLORS.ACCENT, 'center');

    setFont(ctx, 600, 26, -0.3);
    drawText(
      ctx,
      truncateText(ctx, artist?.name ?? labels.empty, TILE),
      centerX,
      y + TILE + 72,
      artist ? WRAPPED_COLORS.TEXT_PRIMARY : WRAPPED_COLORS.TEXT_TERTIARY,
      'center',
    );

    if (artist) {
      setFont(ctx, 400, 20);
      drawText(
        ctx,
        `${artist.playcount.toLocaleString(locale)} ${labels.plays}`,
        centerX,
        y + TILE + 100,
        WRAPPED_COLORS.TEXT_SECONDARY,
        'center',
      );
    }
  });

  return canvas;
};
