import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import handler from "../../api/spotify-token";

const call = async (method = "GET") => {
  const res = {
    statusCode: 0,
    headers: {} as Record<string, string>,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
    setHeader(key: string, value: string) {
      this.headers[key] = value;
      return this;
    },
  };
  await handler(
    { method } as Parameters<typeof handler>[0],
    res as unknown as Parameters<typeof handler>[1],
  );
  return res;
};

describe("api/spotify-token", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("SPOTIFY_CLIENT_ID", "id");
    vi.stubEnv("SPOTIFY_CLIENT_SECRET", "top-secret");
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns only the token, with the CDN time taken off its lifetime", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({ access_token: "token", token_type: "Bearer", expires_in: 3600 }),
    );

    const res = await call();

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ access_token: "token", expires_in: 1800 });
    expect(res.headers["Cache-Control"]).toBe("public, max-age=0, s-maxage=1800");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe(`Basic ${btoa("id:top-secret")}`);
  });

  it("doesn't cache a token that expires soon", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ access_token: "token", expires_in: 600 }));

    const res = await call();

    expect(res.body).toEqual({ access_token: "token", expires_in: 600 });
    expect(res.headers["Cache-Control"]).toBe("no-store");
  });

  it("rejects non-GET methods", async () => {
    const res = await call("POST");

    expect(res.statusCode).toBe(405);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 500 when the credentials are missing", async () => {
    vi.stubEnv("SPOTIFY_CLIENT_SECRET", "");

    expect((await call()).statusCode).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["refuses the credentials", () => Promise.resolve(Response.json({}, { status: 400 }))],
    ["is unreachable", () => Promise.reject(new Error("network down"))],
  ])("returns an uncached 502 when Spotify %s", async (_, answer) => {
    fetchMock.mockImplementationOnce(answer);

    const res = await call();

    expect(res.statusCode).toBe(502);
    expect(res.headers["Cache-Control"]).toBe("no-store");
  });
});
