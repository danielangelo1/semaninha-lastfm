// Captions drawn over a collage tile: artist, album and plays in the top left,
// over a dark fade so they read on any cover, sized from the tile and cut with
// an ellipsis so a long name never spills onto the neighbouring tile.
import { setFont, truncateText, type Ctx } from "./storyCanvas";

export interface CaptionLine {
  text: string;
  /** Poppins weight */
  weight: 400 | 500 | 600;
  /** Size relative to the caption's base font size */
  scale?: number;
  /** Drawn a bit dimmer than the main lines */
  muted?: boolean;
}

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
  lines: CaptionLine[],
  x: number,
  y: number,
  tileSize: number,
): void => {
  if (!lines.length) return;

  const { fontSize, padding, lineHeight } = getCaptionMetrics(tileSize);
  const lineHeights = lines.map(({ scale = 1 }) => Math.round(lineHeight * scale));
  const textHeight = lineHeights.reduce((sum, height) => sum + height, 0);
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
  ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
  ctx.shadowBlur = fontSize * 0.25;
  ctx.shadowOffsetY = Math.max(1, Math.round(fontSize * 0.06));

  let lineY = y + padding;
  lines.forEach(({ text, weight, scale = 1, muted }, index) => {
    setFont(ctx, weight, Math.round(fontSize * scale));
    ctx.fillStyle = muted ? "rgba(255, 255, 255, 0.85)" : "#ffffff";
    ctx.fillText(truncateText(ctx, text, maxWidth), x + padding, lineY);
    lineY += lineHeights[index];
  });

  ctx.restore();
};
