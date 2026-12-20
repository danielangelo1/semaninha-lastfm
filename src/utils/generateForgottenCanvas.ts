import { ForgottenCanvasLabels, ForgottenData } from '../types/lab';
import { LAB_CANVAS } from '../constants/lab';
import { WRAPPED_COLORS } from '../constants/wrapped';
import { drawRule, drawText, setFont, truncateText } from './storyCanvas';
import { LAB_CONTENT_WIDTH, createLabCanvas, drawLabFrame, drawRoundPhoto, loadArtistImage } from './labCanvas';

const { WIDTH, PAD } = LAB_CANVAS;
const PHOTO = 120;
const ROW_HEIGHT = 170;
const FIRST_ROW = 384;

/**
 * Generate the "forgotten artists" image (1080x1350, 4:5): all-time favourites
 * with no plays in the chosen period
 */
export const generateForgottenCanvas = async (
  data: ForgottenData,
  labels: ForgottenCanvasLabels,
  locale?: string,
): Promise<HTMLCanvasElement> => {
  const [{ canvas, ctx }, ...images] = await Promise.all([
    createLabCanvas(),
    ...data.artists.map(({ name }) => loadArtistImage(name)),
  ]);

  drawLabFrame(ctx, { title: labels.title, right: `@${data.username}`, cta: labels.cta });

  setFont(ctx, 600, 46, -1);
  drawText(ctx, truncateText(ctx, labels.subtitle, LAB_CONTENT_WIDTH), PAD, 282, WRAPPED_COLORS.TEXT_PRIMARY);
  drawRule(ctx, PAD, 324, LAB_CONTENT_WIDTH);

  if (data.artists.length === 0) {
    setFont(ctx, 400, 34);
    drawText(ctx, labels.none, WIDTH / 2, 720, WRAPPED_COLORS.TEXT_SECONDARY, 'center');
    return canvas;
  }

  const textX = PAD + PHOTO + 44;
  const textWidth = WIDTH - PAD - textX;

  data.artists.forEach(({ name, playcount }, index) => {
    const y = FIRST_ROW + index * ROW_HEIGHT;
    drawRoundPhoto(ctx, images[index] ?? null, name, PAD + 8, y, PHOTO);

    setFont(ctx, 600, 46, -1.5);
    drawText(ctx, truncateText(ctx, name, textWidth), textX, y + 58, WRAPPED_COLORS.TEXT_PRIMARY);

    setFont(ctx, 400, 28);
    drawText(
      ctx,
      `${playcount.toLocaleString(locale)} ${labels.plays}`,
      textX,
      y + 102,
      WRAPPED_COLORS.TEXT_SECONDARY,
    );
  });

  return canvas;
};
