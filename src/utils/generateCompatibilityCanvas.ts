import { CompatibilityCanvasLabels, CompatibilityData } from '../types/lab';
import { COMPATIBILITY_CONFIG, LAB_CANVAS } from '../constants/lab';
import { WRAPPED_COLORS } from '../constants/wrapped';
import { Ctx, drawEyebrow, drawRule, drawText, loadOptionalImage, setFont, truncateText } from './storyCanvas';
import {
  LAB_CONTENT_WIDTH,
  createLabCanvas,
  drawLabFrame,
  drawRoundPhoto,
  loadArtistImage,
} from './labCanvas';

const { WIDTH, PAD } = LAB_CANVAS;
const CENTER = WIDTH / 2;

/** The two users side by side, with their names underneath */
const drawUsers = (
  ctx: Ctx,
  users: Array<{ username: string; image: HTMLImageElement | null }>,
  top: number,
): void => {
  const size = 200;
  const offset = 170;

  users.forEach(({ username, image }, index) => {
    const cx = CENTER + (index === 0 ? -offset : offset);
    drawRoundPhoto(ctx, image, username, cx - size / 2, top, size);

    setFont(ctx, 600, 32, -0.5);
    drawText(ctx, truncateText(ctx, `@${username}`, 300), cx, top + size + 64, WRAPPED_COLORS.TEXT_PRIMARY, 'center');
  });

  setFont(ctx, 400, 52);
  ctx.textBaseline = 'middle';
  drawText(ctx, '×', CENTER, top + size / 2, WRAPPED_COLORS.TEXT_TERTIARY, 'center');
  ctx.textBaseline = 'alphabetic';
};

/** A centered row of round artist photos with their names */
const drawSharedArtists = (
  ctx: Ctx,
  artists: Array<{ name: string; image: HTMLImageElement | null }>,
  top: number,
): void => {
  const size = 136;
  const slots = COMPATIBILITY_CONFIG.SHARED_COUNT;
  const gap = (LAB_CONTENT_WIDTH - slots * size) / (slots - 1);
  const rowWidth = artists.length * size + (artists.length - 1) * gap;
  const left = (WIDTH - rowWidth) / 2;

  artists.forEach(({ name, image }, index) => {
    const x = left + index * (size + gap);
    drawRoundPhoto(ctx, image, name, x, top, size);

    setFont(ctx, 500, 24);
    drawText(ctx, truncateText(ctx, name, size + 36), x + size / 2, top + size + 52, WRAPPED_COLORS.TEXT_PRIMARY, 'center');
  });
};

/**
 * Generate the Compatibility image (1080x1350, 4:5)
 */
export const generateCompatibilityCanvas = async (
  data: CompatibilityData,
  labels: CompatibilityCanvasLabels,
): Promise<HTMLCanvasElement> => {
  const topShared = data.shared.slice(0, COMPATIBILITY_CONFIG.SHARED_COUNT);

  const [{ canvas, ctx }, avatarA, avatarB, ...artistImages] = await Promise.all([
    createLabCanvas(),
    loadOptionalImage(async () => data.userA.avatarUrl),
    loadOptionalImage(async () => data.userB.avatarUrl),
    ...topShared.map(({ name }) => loadArtistImage(name)),
  ]);

  drawLabFrame(ctx, { title: labels.title, right: labels.period, cta: labels.cta });

  drawUsers(
    ctx,
    [
      { username: data.userA.username, image: avatarA },
      { username: data.userB.username, image: avatarB },
    ],
    236,
  );

  // The score
  setFont(ctx, 700, 200, -8);
  drawText(ctx, `${data.score}%`, CENTER, 724, WRAPPED_COLORS.ACCENT, 'center');
  setFont(ctx, 500, 38, -0.5);
  drawText(ctx, labels.tier, CENTER, 800, WRAPPED_COLORS.TEXT_PRIMARY, 'center');

  // Shared artists
  drawRule(ctx, PAD, 868, LAB_CONTENT_WIDTH);
  drawEyebrow(ctx, labels.sharedArtists, PAD, 932, WRAPPED_COLORS.ACCENT);

  if (topShared.length > 0) {
    drawSharedArtists(
      ctx,
      topShared.map(({ name }, index) => ({ name, image: artistImages[index] ?? null })),
      976,
    );
  } else {
    setFont(ctx, 400, 32);
    drawText(ctx, labels.noShared, CENTER, 1090, WRAPPED_COLORS.TEXT_SECONDARY, 'center');
  }

  return canvas;
};
