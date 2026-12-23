import { http, HttpResponse } from "msw";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { server } from "../../../tests/mocks/server";
import { fetchRoast } from "../RoastService";

const ANSWER = { year: 2026, headline: "Title", roast: "Text", scrobbles: 400, artists: ["A"] };

describe("fetchRoast", () => {
  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  it("asks in lower case, to share the CDN copy, and keeps the typed username", async () => {
    let params = new URLSearchParams();
    server.use(
      http.get("/api/roast", ({ request }) => {
        params = new URL(request.url).searchParams;
        return HttpResponse.json(ANSWER);
      }),
    );

    const data = await fetchRoast({ username: "SomeOne", language: "es" });

    expect(data).toEqual({ username: "SomeOne", ...ANSWER });
    expect(Object.fromEntries(params)).toEqual({ user: "someone", lang: "es" });
  });

  it.each([
    [400, "userNotFound"],
    [404, "userNotFound"],
    [422, "notEnoughScrobbles"],
    [500, "roastFailed"],
    [502, "roastFailed"],
  ])("turns a %i into %s", async (status, key) => {
    server.use(http.get("/api/roast", () => HttpResponse.json({ error: "x" }, { status })));

    await expect(fetchRoast({ username: "rj", language: "pt" })).rejects.toMatchObject({ key });
  });

  it("rejects an answer in another shape", async () => {
    server.use(http.get("/api/roast", () => HttpResponse.html("<html></html>")));

    await expect(fetchRoast({ username: "rj", language: "pt" })).rejects.toMatchObject({ key: "roastFailed" });
  });
});
