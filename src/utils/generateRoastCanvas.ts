import { RoastCanvasLabels, RoastData } from '../types/lab';
import { LAB_CANVAS } from '../constants/lab';
import { WRAPPED_COLORS } from '../constants/wrapped';
import { drawEyebrow, drawText, fitText, setFont } from './storyCanvas';
import { LAB_CONTENT_WIDTH, createLabCanvas, drawLabFrame, drawRoundPhoto, loadArtistImage } from './labCanvas';

const { PAD } = LAB_CANVAS;
const PHOTO = 150;
const PHOTO_GAP = 36;
const PHOTO_Y = 226;
const HEADLINE_TOP = 440;
const NOTE_Y = 1190;

/** Generate the "roast" image (1080x1350, 4:5): top artists, a mocking title and the text */
export const generateRoastCanvas = async (
  data: RoastData,
  labels: RoastCanvasLabels,
): Promise<HTMLCanvasElement> => {
  const [{ canvas, ctx }, ...images] = await Promise.all([
    createLabCanvas(),
    ...data.artists.map((name) => loadArtistImage(name)),
  ]);

  drawLabFrame(ctx, { title: labels.title, right: `@${data.username}`, cta: labels.cta });

  data.artists.forEach((name, index) => {
    drawRoundPhoto(ctx, images[index] ?? null, name, PAD + 8 + index * (PHOTO + PHOTO_GAP), PHOTO_Y, PHOTO);
  });

  // The model is asked for short texts but may overshoot, so both shrink to fit
  const headline = fitText(ctx, data.headline, {
    maxWidth: LAB_CONTENT_WIDTH,
    maxHeight: 240,
    sizes: [76, 68, 60, 52, 44],
    lineHeight: 1.12,
    applyFont: (size) => setFont(ctx, 600, size, -2),
  });
  let y = HEADLINE_TOP + headline.size;
  for (const line of headline.lines) {
    drawText(ctx, line, PAD, y, WRAPPED_COLORS.TEXT_PRIMARY);
    y += headline.lineHeight;
  }

  const bodyTop = y - headline.lineHeight + 48;
  const body = fitText(ctx, data.roast, {
    maxWidth: LAB_CONTENT_WIDTH,
    maxHeight: NOTE_Y - 60 - bodyTop,
    sizes: [38, 36, 34, 32, 30, 28, 26, 24],
    lineHeight: 1.45,
    applyFont: (size) => setFont(ctx, 400, size),
  });
  y = bodyTop + body.size;
  for (const line of body.lines) {
    drawText(ctx, line, PAD, y, 'rgba(255, 255, 255, 0.82)');
    y += body.lineHeight;
  }

  drawEyebrow(ctx, labels.note, PAD, NOTE_Y, WRAPPED_COLORS.TEXT_TERTIARY);

  return canvas;
};
