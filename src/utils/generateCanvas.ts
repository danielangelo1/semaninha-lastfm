import { getArtistImage } from "../services/SpotifyService";
import { AlbumApiResponse, ArtistApiResponse, TrackApiResponse } from "../types/apiResponse";
import { UserRequest } from "../types/userRequest";
import { processImages } from "./canvasUtils";
import { drawTileCaption, ensureCaptionFont } from "./tileCaption";

/** Size of Last.fm's "extralarge" image, the one the API lists */
const LASTFM_IMAGE_SIZE = 300;

/** And of the next one down, enough for the tiles of a very big grid */
const LASTFM_SMALL_IMAGE_SIZE = 174;

/**
 * Last.fm's CDN serves each cover at other sizes too: tiles bigger than the
 * listed 300px image ask for the 600px one, so they aren't upscaled, and small
 * tiles ask for a lighter one.
 */
export const getLastFmImageForTile = (url: string, tileSize: number): string => {
  if (tileSize > LASTFM_IMAGE_SIZE) return url.replace("/i/u/300x300/", "/i/u/600x600/");
  if (tileSize <= LASTFM_SMALL_IMAGE_SIZE) return url.replace("/i/u/300x300/", "/i/u/174s/");
  return url;
};

/** Caption lines for a tile, following the "show names" and "show plays" options */
export const getCaptionLines = (
  userInput: Partial<UserRequest>,
  names: string[],
  playcount: string | number,
): string[] => [
  ...(userInput.showAlbum ? names : []),
  ...(userInput.showPlays ? [`Plays: ${playcount}`] : []),
];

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
    ensureCaptionFont(),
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
  await ensureCaptionFont();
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
  await ensureCaptionFont();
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
