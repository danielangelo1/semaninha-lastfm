import { CANVAS_CONFIG } from "../constants";

export interface GridLayout {
  columns: number;
  rows: number;
}

/** Parses a grid size value: "5" is a 5x5 grid, "2x6" is 2 columns by 6 rows */
export const parseGridSize = (size: string): GridLayout => {
  const [columns, rows = columns] = size.split("x").map(Number);
  return { columns, rows };
};

export const getGridItemCount = (size: string): number => {
  const { columns, rows } = parseGridSize(size);
  return columns * rows;
};

/**
 * Square tiles sized so the longest side of the grid matches the canvas size,
 * but never smaller than the cover art (MIN_TILE_SIZE): big grids get a bigger
 * image instead of shrinking every cover and caption. displayWidth/Height is the
 * size it is shown at on the page, which stays within the canvas size.
 */
export const getGridDimensions = (size: string) => {
  const { columns, rows } = parseGridSize(size);
  const longestSide = Math.max(columns, rows);
  const tileSize = Math.max(CANVAS_CONFIG.WIDTH / longestSide, CANVAS_CONFIG.MIN_TILE_SIZE);
  const width = Math.round(columns * tileSize);
  const height = Math.round(rows * tileSize);
  const displayScale = Math.min(1, CANVAS_CONFIG.WIDTH / Math.max(width, height));
  return {
    columns,
    rows,
    tileSize,
    width,
    height,
    displayWidth: Math.round(width * displayScale),
    displayHeight: Math.round(height * displayScale),
  };
};
