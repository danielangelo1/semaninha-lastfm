// Drawing primitives shared by the dark, shareable images (Wrapped and
// Compatibility): fonts, text, rules, the grainy red-glow background and
// round photos.
import { WRAPPED_COLORS, WRAPPED_TYPOGRAPHY } from '../constants/wrapped';
import { loadImage } from './canvasUtils';

export type Ctx = CanvasRenderingContext2D;

const FONT = WRAPPED_TYPOGRAPHY.FONT_FAMILY;

/** Creates a canvas of the given size, failing loudly if 2D isn't available */
export const createStoryCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas context not found');
  }
  ctx.textBaseline = 'alphabetic';
  return { canvas, ctx };
};

/** Truncates text with an ellipsis so it fits within maxWidth */
export const truncateText = (ctx: Ctx, text: string, maxWidth: number): string => {
  if (ctx.measureText(text).width <= maxWidth) return text;

  let truncated = text;
  while (truncated.length > 0 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated.trimEnd()}…`;
};

/** Breaks text into lines no wider than maxWidth; a single word that is too long is cut */
export const wrapText = (ctx: Ctx, text: string, maxWidth: number): string[] => {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = truncateText(ctx, word, maxWidth);
  }
  if (line) lines.push(line);
  return lines;
};

interface FitTextOptions {
  maxWidth: number;
  maxHeight: number;
  /** Font sizes to try, largest first */
  sizes: readonly number[];
  /** As a multiple of the font size */
  lineHeight: number;
  applyFont: (size: number) => void;
}

/**
 * Wraps text at the largest size that fits the box, leaving that font set. If
 * even the smallest doesn't fit, the last line that does ends in an ellipsis.
 */
export const fitText = (
  ctx: Ctx,
  text: string,
  { maxWidth, maxHeight, sizes, lineHeight, applyFont }: FitTextOptions,
): { lines: string[]; size: number; lineHeight: number } => {
  let lines: string[] = [];
  let size = 0;
  for (size of sizes) {
    applyFont(size);
    lines = wrapText(ctx, text, maxWidth);
    if (lines.length * size * lineHeight <= maxHeight) {
      return { lines, size, lineHeight: size * lineHeight };
    }
  }

  const maxLines = Math.max(1, Math.floor(maxHeight / (size * lineHeight)));
  const rest = lines.slice(maxLines - 1).join(' ');
  return {
    lines: [...lines.slice(0, maxLines - 1), truncateText(ctx, rest, maxWidth)],
    size,
    lineHeight: size * lineHeight,
  };
};

export const setFont = (ctx: Ctx, weight: number, size: number, tracking = 0): void => {
  ctx.font = `${weight} ${size}px ${FONT}`;
  // Not supported everywhere; older browsers just draw without tracking
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = `${tracking}px`;
};

export const drawText = (
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'left',
): void => {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
};

/** Thin horizontal divider */
export const drawRule = (ctx: Ctx, x: number, y: number, width: number): void => {
  ctx.fillStyle = WRAPPED_COLORS.RULE;
  ctx.fillRect(x, y, width, 2);
};

/** Small uppercase, letter-spaced label */
export const drawEyebrow = (
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'left',
): void => {
  setFont(ctx, 500, 24, 4);
  drawText(ctx, text.toUpperCase(), x, y, color, align);
};

/** The canvas only sees fonts that finished loading, so wait for the weights we use */
export const ensureFonts = async (): Promise<void> => {
  try {
    await Promise.all(
      [400, 500, 600, 700].map((weight) => document.fonts.load(`${weight} 32px Poppins`)),
    );
  } catch {
    // Falls back to the next font in the stack
  }
};

/** Near-black background with a red glow in the top right and a fine grain */
export const drawStoryBackground = (ctx: Ctx, width: number, height: number): void => {
  ctx.fillStyle = WRAPPED_COLORS.BACKGROUND;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width * 0.9, 120, 0, width * 0.9, 120, 1000);
  glow.addColorStop(0, WRAPPED_COLORS.GLOW);
  glow.addColorStop(1, 'rgba(195, 0, 13, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Fine grain so the flat dark areas don't band
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  const grains = Math.round((width * height) / 230);
  for (let i = 0; i < grains; i++) {
    ctx.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
  }
};

/** A photo cover-cropped into a circle, with a thin ring around it */
export const drawCircularImage = (
  ctx: Ctx,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number,
): void => {
  const radius = size / 2;

  ctx.save();
  ctx.beginPath();
  ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
  ctx.clip();
  // Cover-crop non-square photos
  const scale = Math.max(size / img.width, size / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, x + (size - w) / 2, y + (size - h) / 2, w, h);
  ctx.restore();

  ctx.strokeStyle = WRAPPED_COLORS.RULE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + radius, y + radius, radius + 8, 0, Math.PI * 2);
  ctx.stroke();
};

/** Stand-in for a missing photo: a dark circle with the name's first letter */
export const drawInitialCircle = (
  ctx: Ctx,
  name: string,
  x: number,
  y: number,
  size: number,
): void => {
  const radius = size / 2;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
  ctx.fill();

  setFont(ctx, 600, Math.round(size * 0.42));
  ctx.textBaseline = 'middle';
  drawText(ctx, name.charAt(0).toUpperCase(), x + radius, y + radius, WRAPPED_COLORS.TEXT_SECONDARY, 'center');
  ctx.textBaseline = 'alphabetic';
};

/** Loads an image whose URL may be missing or fail to resolve; null instead of throwing */
export const loadOptionalImage = async (
  getUrl: () => Promise<string | null | undefined>,
): Promise<HTMLImageElement | null> => {
  try {
    const url = await getUrl();
    return url ? await loadImage(url) : null;
  } catch {
    return null;
  }
};
