import { API_CONFIG } from "../constants";

let spotifyToken: string | null = null;
let tokenExpirationTime: number | null = null;
let pendingRequest: Promise<string> | null = null;

const requestToken = async (): Promise<string> => {
  const currentTime = Date.now();

  // The client secret stays on the server (see api/spotify-token.ts)
  const response = await fetch("/api/spotify-token");
  if (!response.ok) {
    throw new Error(`Failed to get a Spotify token: ${response.status}`);
  }

  const data = await response.json();
  spotifyToken = data.access_token;
  tokenExpirationTime =
    currentTime + data.expires_in * 1000 - API_CONFIG.SPOTIFY_TOKEN_BUFFER_MS;
  return data.access_token;
};

export const getSpotifyToken = async (): Promise<string> => {
  const isValid =
    spotifyToken && tokenExpirationTime && Date.now() < tokenExpirationTime;
  if (isValid) {
    return spotifyToken as string;
  }

  if (!pendingRequest) {
    pendingRequest = requestToken().finally(() => {
      pendingRequest = null;
    });
  }

  return pendingRequest;
};
