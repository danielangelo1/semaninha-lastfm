import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("getSpotifyToken", () => {
  const fetchMock = vi.fn();
  let getSpotifyToken: () => Promise<string>;

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    vi.resetModules();
    ({ getSpotifyToken } = await import("../spotifyAuth"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const token = (access_token: string) => Response.json({ access_token, expires_in: 1800 });

  it("asks our own function once for simultaneous calls", async () => {
    fetchMock.mockResolvedValueOnce(token("a"));

    expect(await Promise.all([getSpotifyToken(), getSpotifyToken()])).toEqual(["a", "a"]);
    expect(await getSpotifyToken()).toBe("a");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/api/spotify-token");
  });

  it("gets a new token when the current one is about to expire", async () => {
    fetchMock.mockResolvedValueOnce(token("a")).mockResolvedValueOnce(token("b"));

    await getSpotifyToken();
    vi.advanceTimersByTime(1750 * 1000);

    expect(await getSpotifyToken()).toBe("b");
  });

  it("fails without keeping the bad answer, so the next call tries again", async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json({ error: "x" }, { status: 502 }))
      .mockResolvedValueOnce(token("a"));

    await expect(getSpotifyToken()).rejects.toThrow("502");
    expect(await getSpotifyToken()).toBe("a");
  });
});
