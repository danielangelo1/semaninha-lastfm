import { UserRequest } from "../types/userRequest";
import { CANVAS_CONFIG, ERROR_MESSAGES } from "../constants";
import { getGridDimensions } from "../helpers/grid.helper";
import { AppError } from "../helpers/errors.helper";

export const createCanvasContext = (
  width: number = CANVAS_CONFIG.WIDTH,
  height: number = CANVAS_CONFIG.HEIGHT,
) => {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error(ERROR_MESSAGES.CANVAS_CONTEXT_ERROR);
  }

  canvas.width = width;
  canvas.height = height;
  context.fillStyle = CANVAS_CONFIG.BACKGROUND_COLOR;
  context.fillRect(0, 0, canvas.width, canvas.height);

  return { canvas, context };
};

const imageCache = new Map<string, HTMLImageElement>();

export const loadImage = (src: string): Promise<HTMLImageElement> => {
  const cached = imageCache.get(src);
  if (cached) {
    imageCache.delete(src);
    imageCache.set(src, cached);
    return Promise.resolve(cached);
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load: ${src}`));
    img.src = src;
  });
};

export const drawImageOnCanvas = (
  context: CanvasRenderingContext2D,
  imgSrc: string,
  x: number,
  y: number,
  width: number,
  height: number,
  errorFill = "black",
) => {
  return loadImage(imgSrc)
    .then((img) => {
      context.drawImage(img, x, y, width, height);
    })
    .catch(() => {
      console.log("Error loading image", imgSrc);
      context.fillStyle = errorFill;
      context.fillRect(x, y, width, height);
    });
};

/**
 * Draws a collage: one square tile per item, in reading order. drawCaption runs
 * once a tile's image is drawn, to write over it.
 */
export const processImages = async <T>(
  dataItems: T[],
  userInput: UserRequest,
  getImageSrc: (item: T, tileSize: number) => string,
  drawCaption: (
    context: CanvasRenderingContext2D,
    item: T,
    x: number,
    y: number,
    tileSize: number,
  ) => void,
) => {
  const { columns, rows, tileSize, width, height } = getGridDimensions(
    userInput.limit,
  );

  if (dataItems.length < columns * rows) {
    throw new AppError("insufficientData");
  }

  const { canvas, context } = createCanvasContext(width, height);
  // Covers and photos are usually bigger than the tile: scale them down smoothly
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  const imagePromises = dataItems.map(async (item, index) => {
    const x = (index % columns) * tileSize;
    const y = Math.floor(index / columns) * tileSize;

    await drawImageOnCanvas(context, getImageSrc(item, tileSize), x, y, tileSize, tileSize);
    drawCaption(context, item, x, y, tileSize);
  });

  await Promise.all(imagePromises);

  return canvas.toDataURL(CANVAS_CONFIG.IMAGE_FORMAT, CANVAS_CONFIG.IMAGE_QUALITY);
};
