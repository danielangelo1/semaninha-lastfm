import { GroupCanvasLabels, GroupData } from '../types/lab';
import { LAB_CANVAS } from '../constants/lab';
import { WRAPPED_COLORS } from '../constants/wrapped';
import { drawEyebrow, drawRule, drawText, loadOptionalImage, setFont, truncateText } from './storyCanvas';
import { LAB_CONTENT_WIDTH, createLabCanvas, drawLabFrame, drawRoundPhoto, fillRoundedRect } from './labCanvas';

const { WIDTH, PAD } = LAB_CANVAS;
// Area the matrix (with its avatar headers) is centered in
const MATRIX_TOP = 384;
const MATRIX_BOTTOM = 1212;
const MAX_CELL = 210;

/** Stronger red for more compatible pairs */
const cellColor = (score: number): string => `rgba(229, 38, 47, ${(0.1 + 0.75 * (score / 100)).toFixed(3)})`;

/**
 * Generate the group compatibility image (1080x1350, 4:5): who matches whom,
 * as a grid, with the best pair called out on top
 */
export const generateGroupCanvas = async (
  data: GroupData,
  labels: GroupCanvasLabels,
): Promise<HTMLCanvasElement> => {
  const [{ canvas, ctx }, ...avatars] = await Promise.all([
    createLabCanvas(),
    ...data.users.map(({ avatarUrl }) => loadOptionalImage(async () => avatarUrl)),
  ]);
  const size = data.users.length;

  drawLabFrame(ctx, { title: labels.title, right: labels.period, cta: labels.cta });

  // Best pair
  const { a, b, score } = data.bestPair;
  drawEyebrow(ctx, labels.bestPair, PAD, 236, WRAPPED_COLORS.ACCENT);
  setFont(ctx, 700, 96, -4);
  drawText(ctx, `${score}%`, WIDTH - PAD, 316, WRAPPED_COLORS.ACCENT, 'right');
  const scoreWidth = ctx.measureText(`${score}%`).width;
  setFont(ctx, 600, 40, -1);
  drawText(
    ctx,
    truncateText(ctx, `@${data.users[a].username} × @${data.users[b].username}`, LAB_CONTENT_WIDTH - scoreWidth - 32),
    PAD,
    300,
    WRAPPED_COLORS.TEXT_PRIMARY,
  );
  drawRule(ctx, PAD, 352, LAB_CONTENT_WIDTH);

  // Matrix, as large as fits: avatars and names on top, avatars on the left
  const fit = (cell: number) => {
    const avatarSize = Math.round(Math.min(88, cell * 0.46));
    return { cell, avatarSize, header: avatarSize + 32, headerRow: avatarSize + 64 };
  };
  let layout = fit(MAX_CELL);
  for (let attempt = 0; attempt < 3; attempt++) {
    layout = fit(
      Math.min(
        MAX_CELL,
        (LAB_CONTENT_WIDTH - layout.header) / size,
        (MATRIX_BOTTOM - MATRIX_TOP - layout.headerRow) / size,
      ),
    );
  }
  const { cell, avatarSize, header, headerRow } = layout;
  const top = MATRIX_TOP + (MATRIX_BOTTOM - MATRIX_TOP - (headerRow + size * cell)) / 2;
  const left = (WIDTH - (header + size * cell)) / 2;
  const gridLeft = left + header;
  const gridTop = top + headerRow;

  data.users.forEach(({ username }, index) => {
    // Column header: avatar and name
    const columnCenter = gridLeft + index * cell + cell / 2;
    drawRoundPhoto(ctx, avatars[index] ?? null, username, columnCenter - avatarSize / 2, top + 8, avatarSize);
    setFont(ctx, 500, 22);
    drawText(ctx, truncateText(ctx, username, cell - 12), columnCenter, top + avatarSize + 50, WRAPPED_COLORS.TEXT_SECONDARY, 'center');

    // Row header: avatar only, the names are on top
    const rowCenter = gridTop + index * cell + cell / 2;
    drawRoundPhoto(ctx, avatars[index] ?? null, username, left + (header - avatarSize) / 2 - 8, rowCenter - avatarSize / 2, avatarSize);
  });

  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const x = gridLeft + column * cell;
      const y = gridTop + row * cell;
      const centerX = x + cell / 2;
      const centerY = y + cell / 2;

      ctx.textBaseline = 'middle';
      if (row === column) {
        fillRoundedRect(ctx, x + 5, y + 5, cell - 10, cell - 10, 14, 'rgba(255, 255, 255, 0.04)');
        setFont(ctx, 400, 32);
        drawText(ctx, '—', centerX, centerY, WRAPPED_COLORS.TEXT_TERTIARY, 'center');
      } else {
        const value = data.matrix[row][column];
        fillRoundedRect(ctx, x + 5, y + 5, cell - 10, cell - 10, 14, cellColor(value));
        setFont(ctx, 700, Math.round(cell * 0.27), -1);
        drawText(ctx, `${value}%`, centerX, centerY, WRAPPED_COLORS.TEXT_PRIMARY, 'center');
      }
      ctx.textBaseline = 'alphabetic';
    }
  }

  return canvas;
};
