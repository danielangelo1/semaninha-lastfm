import { describe, expect, it, vi } from "vitest";
import { drawTileCaption, getCaptionMetrics } from "../tileCaption";
import { getCaptionLines, getLastFmImageForTile } from "../generateCanvas";

// Every character measures 10px, so a line's width is predictable
const createContext = () =>
  ({
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
  }) as unknown as CanvasRenderingContext2D;

describe("getCaptionMetrics", () => {
  it("sizes the text from the tile, within limits", () => {
    expect(getCaptionMetrics(300).fontSize).toBe(21);
    expect(getCaptionMetrics(650).fontSize).toBe(32);
    expect(getCaptionMetrics(100).fontSize).toBe(14);
  });
});

describe("drawTileCaption", () => {
  it("cuts long names with an ellipsis so they stay inside the tile", () => {
    const ctx = createContext();
    const name = "Black Panther: The Album Music From And Inspired By";
    drawTileCaption(ctx, [name], 300, 0, 300);

    const { padding } = getCaptionMetrics(300);
    const [[text, x]] = vi.mocked(ctx.fillText).mock.calls;
    expect(text).toMatch(/…$/);
    expect(x).toBe(300 + padding);
    expect(ctx.measureText(text as string).width).toBeLessThanOrEqual(
      300 - padding * 2,
    );
    expect(ctx.rect).toHaveBeenCalledWith(300, 0, 300, 300);
    expect(ctx.clip).toHaveBeenCalled();
  });

  it("keeps short names whole and draws nothing without lines", () => {
    const ctx = createContext();
    drawTileCaption(ctx, ["BK"], 0, 0, 300);
    expect(ctx.fillText).toHaveBeenCalledWith(
      "BK",
      expect.any(Number),
      expect.any(Number),
    );

    const empty = createContext();
    drawTileCaption(empty, [], 0, 0, 300);
    expect(empty.fillRect).not.toHaveBeenCalled();
  });
});

describe("getCaptionLines", () => {
  it("follows the names and plays options", () => {
    const names = ["Kendrick Lamar", "DAMN."];
    expect(
      getCaptionLines({ user: "", period: "", limit: "5" }, names, 10),
    ).toEqual([]);
    expect(
      getCaptionLines(
        { user: "", period: "", limit: "5", showAlbum: true, showPlays: true },
        names,
        10,
      ),
    ).toEqual(["Kendrick Lamar", "DAMN.", "Plays: 10"]);
  });
});

describe("getLastFmImageForTile", () => {
  const url = "https://lastfm.freetls.fastly.net/i/u/300x300/abc.png";

  it("asks for the 600px cover only when the tile is bigger than 300px", () => {
    expect(getLastFmImageForTile(url, 300)).toBe(url);
    expect(getLastFmImageForTile(url, 650)).toBe(
      "https://lastfm.freetls.fastly.net/i/u/600x600/abc.png",
    );
    expect(getLastFmImageForTile("", 650)).toBe("");
  });
});
