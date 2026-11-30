// The frame and photo helpers every Lab image shares, on top of storyCanvas
import { LAB_CANVAS } from '../constants/lab';
import { WRAPPED_COLORS } from '../constants/wrapped';
import { getArtistImage } from '../services/SpotifyService';
import {
  Ctx,
  createStoryCanvas,
  drawCircularImage,
  drawEyebrow,
  drawInitialCircle,
  drawRule,
  drawStoryBackground,
  drawText,
  ensureFonts,
  loadOptionalImage,
  setFont,
} from './storyCanvas';

const { WIDTH, HEIGHT, PAD } = LAB_CANVAS;
export const LAB_CONTENT_WIDTH = WIDTH - PAD * 2;

/** A blank 4:5 Lab canvas, once the fonts it draws with are ready */
export const createLabCanvas = async () => {
  const [{ canvas, ctx }] = await Promise.all([createStoryCanvas(WIDTH, HEIGHT), ensureFonts()]);
  return { canvas, ctx };
};

/** Background, top bar and the footer that points back to the site */
export const drawLabFrame = (ctx: Ctx, { title, right, cta }: { title: string; right: string; cta: string }) => {
  drawStoryBackground(ctx, WIDTH, HEIGHT);

  drawEyebrow(ctx, title, PAD, 132, WRAPPED_COLORS.TEXT_SECONDARY);
  if (right.startsWith('@')) {
    // Usernames keep their own casing
    setFont(ctx, 500, 24, 4);
    drawText(ctx, right, WIDTH - PAD, 132, WRAPPED_COLORS.TEXT_SECONDARY, 'right');
  } else {
    drawEyebrow(ctx, right, WIDTH - PAD, 132, WRAPPED_COLORS.TEXT_SECONDARY, 'right');
  }
  drawRule(ctx, PAD, 172, LAB_CONTENT_WIDTH);

  drawRule(ctx, PAD, 1236, LAB_CONTENT_WIDTH);
  drawEyebrow(ctx, 'semaninha.net', PAD, 1290, WRAPPED_COLORS.TEXT_TERTIARY);
  drawEyebrow(ctx, cta, WIDTH - PAD, 1290, WRAPPED_COLORS.TEXT_TERTIARY, 'right');
};

/** An artist's photo from Spotify, or null when there's none */
export const loadArtistImage = (name: string) =>
  loadOptionalImage(async () => (await getArtistImage(name))?.url);

/** Round photo, or the name's initial when there's no photo */
export const drawRoundPhoto = (
  ctx: Ctx,
  img: HTMLImageElement | null,
  name: string,
  x: number,
  y: number,
  size: number,
): void => {
  if (img) {
    drawCircularImage(ctx, img, x, y, size);
  } else {
    drawInitialCircle(ctx, name, x, y, size);
  }
};

const roundedRectPath = (ctx: Ctx, x: number, y: number, width: number, height: number, radius: number) => {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
};

/** Filled rounded rectangle */
export const fillRoundedRect = (
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: string,
): void => {
  roundedRectPath(ctx, x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
};

/** Square photo with rounded corners; a dark tile with the initial when there's no photo */
export const drawSquarePhoto = (
  ctx: Ctx,
  img: HTMLImageElement | null,
  name: string,
  x: number,
  y: number,
  size: number,
  radius = 18,
): void => {
  if (!img) {
    fillRoundedRect(ctx, x, y, size, size, radius, 'rgba(255, 255, 255, 0.08)');
    setFont(ctx, 600, Math.round(size * 0.38));
    ctx.textBaseline = 'middle';
    drawText(ctx, name.charAt(0).toUpperCase(), x + size / 2, y + size / 2, WRAPPED_COLORS.TEXT_SECONDARY, 'center');
    ctx.textBaseline = 'alphabetic';
    return;
  }

  ctx.save();
  roundedRectPath(ctx, x, y, size, size, radius);
  ctx.clip();
  // Cover-crop non-square photos
  const scale = Math.max(size / img.width, size / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, x + (size - w) / 2, y + (size - h) / 2, w, h);
  ctx.restore();
};
