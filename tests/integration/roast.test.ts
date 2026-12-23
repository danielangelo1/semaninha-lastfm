import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import handler from "../../api/roast";

const parse = vi.hoisted(() => vi.fn());
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    messages = { parse };
  },
}));

const call = async (query: Record<string, string>, method = "GET") => {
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
    { method, query } as unknown as Parameters<typeof handler>[0],
    res as unknown as Parameters<typeof handler>[1],
  );
  return res;
};

const charts = (plays: string) => (url: string) => {
  const entry = { name: "Song", playcount: plays, artist: { "#text": "Artist 1" } };
  switch (new URL(url).searchParams.get("method")) {
    case "user.getweeklyartistchart":
      return Response.json({
        weeklyartistchart: { artist: [1, 2, 3, 4].map((i) => ({ name: `Artist ${i}`, playcount: plays })) },
      });
    case "user.getweeklytrackchart":
      return Response.json({ weeklytrackchart: { track: [entry] } });
    default:
      return Response.json({ weeklyalbumchart: { album: [entry] } });
  }
};

const QUERY = { user: "someone-real", lang: "pt" };
const ROAST = { headline: "Title", roast: "Text" };

describe("api/roast", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-23T12:00:00Z"), shouldAdvanceTime: true, advanceTimeDelta: 500 });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("LASTFM_API_KEY", "lastfm-secret");
    vi.stubEnv("ANTHROPIC_API_KEY", "anthropic-secret");
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockReset().mockImplementation(async (url: string) => charts("100")(url));
    parse.mockReset().mockResolvedValue({ stop_reason: "end_turn", parsed_output: ROAST });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns the roast with the top artists, cached on the CDN for a day", async () => {
    const res = await call(QUERY);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      ...ROAST,
      year: 2026,
      scrobbles: 400,
      artists: ["Artist 1", "Artist 2", "Artist 3"],
    });
    expect(res.headers["Cache-Control"]).toBe("public, max-age=0, s-maxage=86400");
  });

  it("sends Haiku the listening data, but not the username", async () => {
    await call(QUERY);

    const request = parse.mock.calls[0][0];
    expect(request.model).toBe("claude-haiku-5-5");
    expect(request.messages[0].content).toContain('"Artist 1"');
    expect(request.messages[0].content).toContain("Brazilian Portuguese");
    expect(JSON.stringify(request)).not.toContain(QUERY.user);
  });

  it.each([
    ["2026-12-23T12:00:00Z", "2026-01-01T00:00:00Z", "2026-12-23T12:00:00Z"],
    ["2027-01-05T12:00:00Z", "2026-01-01T00:00:00Z", "2027-01-01T00:00:00Z"],
    ["2027-02-02T12:00:00Z", "2027-01-01T00:00:00Z", "2027-02-02T12:00:00Z"],
  ])("on %s asks for %s until %s", async (now, from, to) => {
    vi.setSystemTime(new Date(now));

    await call(QUERY);

    const params = new URL(fetchMock.mock.calls[0][0]).searchParams;
    expect(Number(params.get("from"))).toBe(Date.parse(from) / 1000);
    expect(Math.abs(Number(params.get("to")) - Date.parse(to) / 1000)).toBeLessThan(5);
  });

  it.each([
    ["no user", { lang: "pt" }],
    ["an invalid user", { user: "a b&c", lang: "pt" }],
    ["an unknown language", { user: "rj", lang: "constructor" }],
    ["a param that would dodge the cache", { ...QUERY, x: "1" }],
  ])("refuses %s without calling anyone", async (_, query) => {
    const res = await call(query as Record<string, string>);

    expect(res.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(parse).not.toHaveBeenCalled();
  });

  it("rejects non-GET methods", async () => {
    expect((await call(QUERY, "POST")).statusCode).toBe(405);
  });

  it("returns 500 when the Anthropic key is missing", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");

    expect((await call(QUERY)).statusCode).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 404 for a missing user, without retrying", async () => {
    fetchMock.mockImplementation(async () => Response.json({ error: 6, message: "User not found" }, { status: 404 }));

    expect((await call(QUERY)).statusCode).toBe(404);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(parse).not.toHaveBeenCalled();
  });

  it("doesn't pay for a roast when there's too little to go on", async () => {
    fetchMock.mockImplementation(async (url: string) => charts("2")(url));

    expect((await call(QUERY)).statusCode).toBe(422);
    expect(parse).not.toHaveBeenCalled();
  });

  it("retries when Last.fm answers 500", async () => {
    fetchMock.mockImplementationOnce(async () => Response.json({ error: 8 }, { status: 500 }));

    expect((await call(QUERY)).statusCode).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it.each([
    ["refuses", () => Promise.resolve({ stop_reason: "refusal", parsed_output: null })],
    ["is cut off", () => Promise.resolve({ stop_reason: "max_tokens", parsed_output: ROAST })],
    ["fails", () => Promise.reject(new Error("overloaded"))],
  ])("returns an uncached 502 when the model %s", async (_, answer) => {
    parse.mockImplementation(answer);

    const res = await call(QUERY);

    expect(res.statusCode).toBe(502);
    expect(res.headers["Cache-Control"]).toBe("no-store");
  });
});
