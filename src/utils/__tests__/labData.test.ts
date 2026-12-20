import { describe, expect, it } from "vitest";
import { findForgottenArtists, getRecentMonthRanges } from "../labData";
import { computeGroupCompatibility } from "../compatibility";

const unix = (date: Date) => Math.floor(date.getTime() / 1000);

describe("getRecentMonthRanges", () => {
  const now = new Date(2026, 10, 30, 15, 0); // 30 Nov 2026, 15:00

  it("returns the last N months, oldest first, ending with the current month", () => {
    const ranges = getRecentMonthRanges(now, 12);

    expect(ranges).toHaveLength(12);
    expect(ranges[0].month).toEqual(new Date(2025, 11, 1));
    expect(ranges[11].month).toEqual(new Date(2026, 10, 1));
  });

  it("covers each whole month, and the current one only until now", () => {
    const ranges = getRecentMonthRanges(now, 2);

    expect(ranges[0]).toMatchObject({ from: unix(new Date(2026, 9, 1)), to: unix(new Date(2026, 10, 1)) });
    expect(ranges[1]).toMatchObject({ from: unix(new Date(2026, 10, 1)), to: unix(now) });
  });

  it("crosses the year boundary", () => {
    const ranges = getRecentMonthRanges(new Date(2027, 0, 10), 3);
    expect(ranges.map(({ month }) => [month.getFullYear(), month.getMonth()])).toEqual([
      [2026, 10],
      [2026, 11],
      [2027, 0],
    ]);
  });
});

describe("findForgottenArtists", () => {
  const allTime = [
    { name: "Radiohead", playcount: "900" },
    { name: "Coldplay", playcount: "700" },
    { name: "Björk", playcount: "500" },
    { name: "Muse", playcount: "300" },
  ];

  it("keeps all-time favourites that are missing from the recent chart, in order", () => {
    const recent = [{ name: "Radiohead", playcount: "40" }, { name: "Anitta", playcount: "90" }];

    expect(findForgottenArtists(allTime, recent, 5)).toEqual([
      { name: "Coldplay", playcount: 700 },
      { name: "Björk", playcount: 500 },
      { name: "Muse", playcount: 300 },
    ]);
  });

  it("matches names regardless of case and respects the count", () => {
    const recent = [{ name: "COLDPLAY", playcount: "1" }];
    expect(findForgottenArtists(allTime, recent, 2).map(({ name }) => name)).toEqual(["Radiohead", "Björk"]);
  });

  it("returns nothing when every favourite is still played", () => {
    expect(findForgottenArtists(allTime, allTime, 5)).toEqual([]);
  });
});

describe("computeGroupCompatibility", () => {
  const rock = [{ name: "Radiohead", playcount: 100 }, { name: "Muse", playcount: 50 }];
  const pop = [{ name: "Anitta", playcount: 100 }, { name: "Ludmilla", playcount: 50 }];

  it("builds a symmetric matrix with 100 on the diagonal", () => {
    const { matrix } = computeGroupCompatibility([rock, pop, rock]);

    expect(matrix).toHaveLength(3);
    expect(matrix[0][0]).toBe(100);
    expect(matrix[0][1]).toBe(matrix[1][0]);
    expect(matrix[0][1]).toBe(0);
    expect(matrix[0][2]).toBe(100);
  });

  it("finds the most compatible pair", () => {
    expect(computeGroupCompatibility([pop, rock, rock]).bestPair).toEqual({ a: 1, b: 2, score: 100 });
  });

  it("still names a pair when nobody has anything in common", () => {
    const jazz = [{ name: "Miles Davis", playcount: 10 }];
    expect(computeGroupCompatibility([rock, pop, jazz]).bestPair).toEqual({ a: 0, b: 1, score: 0 });
  });
});
