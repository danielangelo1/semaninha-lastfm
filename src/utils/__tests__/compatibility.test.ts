import { describe, expect, it } from "vitest";
import { computeCompatibility, getCompatibilityTier } from "../compatibility";

const artists = (...entries: Array<[string, number]>) =>
  entries.map(([name, plays]) => ({ name, playcount: String(plays) }));

describe("computeCompatibility", () => {
  it("scores identical taste as 100", () => {
    const list = artists(["Radiohead", 300], ["Björk", 120], ["Portishead", 40]);
    const result = computeCompatibility(list, list);

    expect(result.score).toBe(100);
    expect(result.tier).toBe("super");
    expect(result.shared).toHaveLength(3);
  });

  it("scores no artists in common as 0", () => {
    const result = computeCompatibility(
      artists(["Radiohead", 300], ["Björk", 120]),
      artists(["Anitta", 500], ["Ludmilla", 200]),
    );

    expect(result.score).toBe(0);
    expect(result.tier).toBe("veryLow");
    expect(result.shared).toEqual([]);
  });

  it("compares proportions, so a heavy and a light listener of the same artists match", () => {
    const heavy = artists(["Radiohead", 3000], ["Björk", 1200]);
    const light = artists(["Radiohead", 30], ["Björk", 12]);

    expect(computeCompatibility(heavy, light).score).toBe(100);
  });

  it("ranks higher when the shared artist matters more to both", () => {
    const user = artists(["Radiohead", 400], ["Björk", 20], ["Anitta", 10]);

    const sharesTopArtist = computeCompatibility(user, artists(["Radiohead", 400], ["Ludmilla", 50]));
    const sharesMinorArtist = computeCompatibility(user, artists(["Anitta", 400], ["Ludmilla", 50]));

    expect(sharesTopArtist.score).toBeGreaterThan(sharesMinorArtist.score);
  });

  it("is symmetric", () => {
    const a = artists(["Radiohead", 300], ["Björk", 120], ["Anitta", 15]);
    const b = artists(["Anitta", 200], ["Radiohead", 30], ["Ludmilla", 90]);

    expect(computeCompatibility(a, b).score).toBe(computeCompatibility(b, a).score);
  });

  it("matches artist names regardless of case and lists the most relevant shared first", () => {
    const result = computeCompatibility(
      artists(["Radiohead", 400], ["björk", 50], ["Anitta", 10]),
      artists(["RADIOHEAD", 300], ["Björk", 80], ["Anitta", 5]),
    );

    expect(result.shared.map(({ name }) => name)).toEqual(["Radiohead", "björk", "Anitta"]);
    expect(result.shared[0]).toEqual({ name: "Radiohead", playsA: 400, playsB: 300 });
  });

  it("ignores empty input and zero plays", () => {
    expect(computeCompatibility([], artists(["Radiohead", 10])).score).toBe(0);
    expect(computeCompatibility(artists(["Radiohead", 0]), artists(["Radiohead", 10])).score).toBe(0);
  });
});

describe("getCompatibilityTier", () => {
  it.each([
    [100, "super"],
    [85, "super"],
    [84, "veryHigh"],
    [70, "veryHigh"],
    [50, "high"],
    [30, "medium"],
    [10, "low"],
    [9, "veryLow"],
    [0, "veryLow"],
  ])("puts %i in %s", (score, tier) => {
    expect(getCompatibilityTier(score)).toBe(tier);
  });
});
