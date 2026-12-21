import { getArtistImage } from "../services/SpotifyService";
import { AlbumApiResponse, ArtistApiResponse, TrackApiResponse } from "../types/apiResponse";
import { UserRequest } from "../types/userRequest";
import { processImages } from "./canvasUtils";
import { ensureFonts } from "./storyCanvas";
import { CaptionLine, drawTileCaption } from "./tileCaption";

/** Size of Last.fm's "extralarge" image, the one the API lists */
const LASTFM_IMAGE_SIZE = 300;

/**
 * Last.fm's CDN serves each cover at other sizes too: tiles bigger than the
 * listed 300px image ask for the 600px one, so they aren't upscaled.
 */
export const getLastFmImageForTile = (url: string, tileSize: number): string =>
  tileSize > LASTFM_IMAGE_SIZE ? url.replace("/i/u/300x300/", "/i/u/600x600/") : url;

/** Caption lines for a tile, following the "show names" and "show plays" options */
export const getCaptionLines = (
  userInput: UserRequest,
  names: string[],
  playcount: string | number,
): CaptionLine[] => {
  const lines: CaptionLine[] = [];
  if (userInput.showAlbum) {
    const [first, ...rest] = names;
    lines.push({ text: first, weight: 600 });
    rest.forEach((text) => lines.push({ text, weight: 400 }));
  }
  if (userInput.showPlays) {
    lines.push({ text: `Plays: ${playcount}`, weight: 500, scale: 0.85, muted: true });
  }
  return lines;
};

export const createSpotifyImage = async (
  data: ArtistApiResponse,
  userInput: UserRequest,
) => {
  const [imgs] = await Promise.all([
    Promise.all(
      data.topartists.artist.map((artist) =>
        getArtistImage(artist.name).then((res) => res?.url ?? ""),
      ),
    ),
    ensureFonts(),
  ]);

  return processImages(
    data.topartists.artist,
    userInput,
    () => imgs.shift() || "",
    (context, item, x, y, tileSize) =>
      drawTileCaption(
        context,
        getCaptionLines(userInput, [item.name], item.playcount),
        x,
        y,
        tileSize,
      ),
  );
};

export const createAlbumImage = async (
  data: AlbumApiResponse,
  userInput: UserRequest,
) => {
  await ensureFonts();
  return processImages(
    data.topalbums.album,
    userInput,
    (album, tileSize) => getLastFmImageForTile(album.image[3]["#text"], tileSize),
    (context, item, x, y, tileSize) =>
      drawTileCaption(
        context,
        getCaptionLines(userInput, [item.artist.name, item.name], item.playcount),
        x,
        y,
        tileSize,
      ),
  );
};

export const createTrackImage = async (
  data: TrackApiResponse,
  userInput: UserRequest,
) => {
  await ensureFonts();
  return processImages(
    data.toptracks.track,
    userInput,
    (track, tileSize) => getLastFmImageForTile(track.image[3]["#text"], tileSize),
    (context, item, x, y, tileSize) =>
      drawTileCaption(
        context,
        getCaptionLines(userInput, [item.artist.name, item.name], item.playcount),
        x,
        y,
        tileSize,
      ),
  );
};
