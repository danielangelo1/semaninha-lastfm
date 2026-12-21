// Captions drawn over a collage tile: artist, album and plays in the top left,
// in Fira Sans Italic over a dark fade so they read on any cover, sized from
// the tile and cut with an ellipsis so a long name never spills onto the
// neighbouring tile.
import { truncateText, type Ctx } from "./storyCanvas";

const CAPTION_FONT = '"Fira Sans"';

/** The canvas only draws fonts that finished loading */
export const ensureCaptionFont = async (): Promise<void> => {
  try {
    await document.fonts.load(`32px ${CAPTION_FONT}`);
  } catch {
    // Falls back to the browser's default font
  }
};

/** Base font size, padding and line height for a tile of the given size */
export const getCaptionMetrics = (tileSize: number) => {
  const fontSize = Math.round(Math.min(Math.max(tileSize * 0.07, 14), 32));
  return {
    fontSize,
    padding: Math.round(fontSize * 0.6),
    lineHeight: Math.round(fontSize * 1.3),
  };
};

export const drawTileCaption = (
  ctx: Ctx,
  lines: string[],
  x: number,
  y: number,
  tileSize: number,
): void => {
  if (!lines.length) return;

  const { fontSize, padding, lineHeight } = getCaptionMetrics(tileSize);
  const textHeight = lines.length * lineHeight;
  const maxWidth = tileSize - padding * 2;

  ctx.save();
  // Nothing drawn here may leave the tile, whatever the text measures
  ctx.beginPath();
  ctx.rect(x, y, tileSize, tileSize);
  ctx.clip();

  const fadeHeight = Math.min(tileSize, padding * 2 + textHeight + fontSize * 1.5);
  const fade = ctx.createLinearGradient(0, y, 0, y + fadeHeight);
  fade.addColorStop(0, "rgba(0, 0, 0, 0.7)");
  fade.addColorStop(0.55, "rgba(0, 0, 0, 0.4)");
  fade.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = fade;
  ctx.fillRect(x, y, tileSize, fadeHeight);

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = `${fontSize}px ${CAPTION_FONT}`;
  ctx.fillStyle = "#ffffff";
  // Hard drop shadow, as the collage always had, scaled with the text
  const shadowOffset = Math.max(1, Math.round(fontSize * 0.07));
  ctx.shadowColor = "#2b2b2b";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = shadowOffset;
  ctx.shadowOffsetY = shadowOffset;

  lines.forEach((text, index) => {
    ctx.fillText(truncateText(ctx, text, maxWidth), x + padding, y + padding + index * lineHeight);
  });

  ctx.restore();
};
