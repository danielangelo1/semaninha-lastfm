import { describe, expect, it } from "vitest";
import { getGridDimensions, getGridItemCount, parseGridSize } from "../grid.helper";

describe("grid helper", () => {
  it("parses square sizes", () => {
    expect(parseGridSize("5")).toEqual({ columns: 5, rows: 5 });
    expect(getGridItemCount("5")).toBe(25);
  });

  it("parses columns by rows sizes", () => {
    expect(parseGridSize("2x6")).toEqual({ columns: 2, rows: 6 });
    expect(getGridItemCount("2x6")).toBe(12);
  });

  it("keeps small square grids at the full canvas size", () => {
    expect(getGridDimensions("4")).toMatchObject({ width: 1300, height: 1300, tileSize: 325 });
  });

  it("never shrinks tiles below the cover art size, growing the image instead", () => {
    expect(getGridDimensions("5")).toMatchObject({ width: 1500, height: 1500, tileSize: 300 });
    expect(getGridDimensions("10")).toMatchObject({
      width: 3000,
      height: 3000,
      tileSize: 300,
      displayWidth: 1300,
      displayHeight: 1300,
    });
  });

  it("makes rectangular grids follow their longest side with square tiles", () => {
    const { width, height, tileSize, displayWidth, displayHeight } = getGridDimensions("2x6");
    expect(tileSize).toBe(300);
    expect([width, height]).toEqual([600, 1800]);
    expect([displayWidth, displayHeight]).toEqual([433, 1300]);
  });
});
