import { RoastCanvasLabels, RoastData } from '../types/lab';
import { LAB_CANVAS } from '../constants/lab';
import { WRAPPED_COLORS } from '../constants/wrapped';
import { Ctx, drawEyebrow, drawText, fitText, setFont, truncateText, wrapText } from './storyCanvas';
import { LAB_CONTENT_WIDTH, createLabCanvas, drawLabFrame, drawRoundPhoto, loadArtistImage } from './labCanvas';

const { WIDTH, PAD } = LAB_CANVAS;
const PHOTO = 120;
const PHOTO_GAP = 32;
const PHOTO_Y = 218;
const VERDICT_TOP = 384;
const PERIOD_Y = 1196;
const BODY_COLOR = 'rgba(255, 255, 255, 0.82)';

/** The burns and the closing line, all at the largest size that fits between top and bottom */
const drawBurns = (ctx: Ctx, { burns, closing }: RoastData, top: number, bottom: number): void => {
  const layout = (size: number) => {
    setFont(ctx, 400, size);
    const jokes = burns.map(({ joke }) => wrapText(ctx, joke, LAB_CONTENT_WIDTH));
    setFont(ctx, 600, size);
    const closingLines = wrapText(ctx, closing, LAB_CONTENT_WIDTH);
    const line = size * 1.36;
    const gap = size * 0.85;
    // Each burn takes one extra line for its target
    const lineCount = jokes.reduce((total, lines) => total + lines.length + 1, closingLines.length);
    return { size, jokes, closingLines, line, gap, height: lineCount * line + burns.length * gap };
  };

  const sizes = [36, 34, 32, 30, 28, 26, 24, 22];
  const fitting = sizes.find((size) => layout(size).height <= bottom - top);
  const { size, jokes, closingLines, line, gap } = layout(fitting ?? sizes[sizes.length - 1]);

  let y = top + size;
  burns.forEach(({ target }, index) => {
    setFont(ctx, 600, size);
    drawText(ctx, truncateText(ctx, target, LAB_CONTENT_WIDTH), PAD, y, WRAPPED_COLORS.ACCENT);
    y += line;
    setFont(ctx, 400, size);
    for (const text of jokes[index]) {
      drawText(ctx, text, PAD, y, BODY_COLOR);
      y += line;
    }
    y += gap;
  });

  setFont(ctx, 600, size);
  for (const text of closingLines) {
    drawText(ctx, text, PAD, y, WRAPPED_COLORS.TEXT_PRIMARY);
    y += line;
  }
};

/** Generate the "roast" image (1080x1350, 4:5): grade, verdict and one joke per target */
export const generateRoastCanvas = async (
  data: RoastData,
  labels: RoastCanvasLabels,
  locale?: string,
): Promise<HTMLCanvasElement> => {
  const [{ canvas, ctx }, ...images] = await Promise.all([
    createLabCanvas(),
    ...data.artists.map((name) => loadArtistImage(name)),
  ]);

  drawLabFrame(ctx, { title: labels.title, right: `@${data.username}`, cta: labels.cta });

  data.artists.forEach((name, index) => {
    drawRoundPhoto(ctx, images[index] ?? null, name, PAD + 8 + index * (PHOTO + PHOTO_GAP), PHOTO_Y, PHOTO);
  });

  drawEyebrow(ctx, labels.score, WIDTH - PAD, PHOTO_Y + 22, WRAPPED_COLORS.TEXT_SECONDARY, 'right');
  setFont(ctx, 700, 96, -3);
  drawText(ctx, data.score.toLocaleString(locale, { minimumFractionDigits: 1 }), WIDTH - PAD, PHOTO_Y + 116, WRAPPED_COLORS.TEXT_PRIMARY, 'right');

  const verdict = fitText(ctx, data.verdict, {
    maxWidth: LAB_CONTENT_WIDTH,
    maxHeight: 170,
    sizes: [68, 62, 56, 50, 44],
    lineHeight: 1.12,
    applyFont: (size) => setFont(ctx, 600, size, -2),
  });
  let y = VERDICT_TOP + verdict.size;
  for (const line of verdict.lines) {
    drawText(ctx, line, PAD, y, WRAPPED_COLORS.TEXT_PRIMARY);
    y += verdict.lineHeight;
  }

  drawBurns(ctx, data, y - verdict.lineHeight + 52, PERIOD_Y - 56);

  drawEyebrow(ctx, labels.period, PAD, PERIOD_Y, WRAPPED_COLORS.TEXT_TERTIARY);

  return canvas;
};
