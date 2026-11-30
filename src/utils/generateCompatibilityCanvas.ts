import { CompatibilityCanvasLabels, CompatibilityData } from '../types/compatibility';
import { COMPATIBILITY_API_CONFIG, COMPATIBILITY_CANVAS_CONFIG } from '../constants/compatibility';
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
  truncateText,
} from './storyCanvas';

const { WIDTH, HEIGHT } = COMPATIBILITY_CANVAS_CONFIG;
const PAD = 96;
const CONTENT_WIDTH = WIDTH - PAD * 2;
const CENTER = WIDTH / 2;

const drawPhoto = (ctx: Ctx, img: HTMLImageElement | null, name: string, x: number, y: number, size: number) => {
  if (img) {
    drawCircularImage(ctx, img, x, y, size);
  } else {
    drawInitialCircle(ctx, name, x, y, size);
  }
};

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
    drawPhoto(ctx, image, username, cx - size / 2, top, size);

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
  const gap = (CONTENT_WIDTH - COMPATIBILITY_API_CONFIG.SHARED_COUNT * size) / (COMPATIBILITY_API_CONFIG.SHARED_COUNT - 1);
  const rowWidth = artists.length * size + (artists.length - 1) * gap;
  const left = (WIDTH - rowWidth) / 2;

  artists.forEach(({ name, image }, index) => {
    const x = left + index * (size + gap);
    drawPhoto(ctx, image, name, x, top, size);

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
  const { canvas, ctx } = createStoryCanvas(WIDTH, HEIGHT);
  const topShared = data.shared.slice(0, COMPATIBILITY_API_CONFIG.SHARED_COUNT);

  const [, avatarA, avatarB, ...artistImages] = await Promise.all([
    ensureFonts(),
    loadOptionalImage(async () => data.userA.avatarUrl),
    loadOptionalImage(async () => data.userB.avatarUrl),
    ...topShared.map(({ name }) => loadOptionalImage(async () => (await getArtistImage(name))?.url)),
  ]);

  drawStoryBackground(ctx, WIDTH, HEIGHT);

  // Top bar
  drawEyebrow(ctx, labels.title, PAD, 132, WRAPPED_COLORS.TEXT_SECONDARY);
  drawEyebrow(ctx, labels.period, WIDTH - PAD, 132, WRAPPED_COLORS.TEXT_SECONDARY, 'right');
  drawRule(ctx, PAD, 172, CONTENT_WIDTH);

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
  drawRule(ctx, PAD, 868, CONTENT_WIDTH);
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

  // Footer: where to make your own
  drawRule(ctx, PAD, 1236, CONTENT_WIDTH);
  drawEyebrow(ctx, 'semaninha.net', PAD, 1290, WRAPPED_COLORS.TEXT_TERTIARY);
  drawEyebrow(ctx, labels.cta, WIDTH - PAD, 1290, WRAPPED_COLORS.TEXT_TERTIARY, 'right');

  return canvas;
};
