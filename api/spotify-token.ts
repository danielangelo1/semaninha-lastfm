import type { IncomingMessage, ServerResponse } from "node:http";

// The parts of Vercel's Node helpers this function uses (see api/lastfm.ts)
type VercelResponse = ServerResponse & {
  status: (statusCode: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";

// How long Vercel's CDN reuses one token for every visitor. Taken off the
// lifetime we report, so a copy served at the last moment is still valid.
const CDN_CACHE_SECONDS = 1800;

/** Gives the browser a short-lived app token, keeping the client secret here */
export default async function handler(req: IncomingMessage, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return res.status(500).json({ error: "Spotify credentials are not configured" });
  }

  try {
    const response = await fetch(SPOTIFY_TOKEN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      },
      body: "grant_type=client_credentials",
    });
    if (!response.ok) {
      console.error(`Spotify refused the token request: ${response.status}`);
      return res.status(502).json({ error: "Failed to get a Spotify token" });
    }

    const { access_token, expires_in } = (await response.json()) as {
      access_token: string;
      expires_in: number;
    };
    const cacheSeconds = expires_in > CDN_CACHE_SECONDS * 1.5 ? CDN_CACHE_SECONDS : 0;
    if (cacheSeconds) {
      res.setHeader("Cache-Control", `public, max-age=0, s-maxage=${cacheSeconds}`);
    }
    return res.status(200).json({ access_token, expires_in: expires_in - cacheSeconds });
  } catch {
    return res.status(502).json({ error: "Failed to reach Spotify" });
  }
}
