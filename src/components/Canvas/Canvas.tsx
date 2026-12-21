import { useEffect, useRef, useState, memo, SyntheticEvent } from "react";
import { scrollToResult } from "../../utils/scroll";
import { UserRequest } from "../../types/userRequest";
import { Audio } from "react-loader-spinner";
import "./canvas.css";
import { toast } from "react-toastify";
import { AlbumApiResponse, ArtistApiResponse, TrackApiResponse } from "../../types/apiResponse";
import {
  createAlbumImage,
  createSpotifyImage,
  createTrackImage,
} from "../../utils/generateCanvas";
import { getGridDimensions, parseGridSize } from "../../helpers/grid.helper";
import { getErrorKey } from "../../helpers/errors.helper";
import { useTranslation } from "react-i18next";

type CollageData = ArtistApiResponse | AlbumApiResponse | TrackApiResponse;

interface ImageRendererProps {
  /** Null while it's being fetched */
  data: CollageData | null;
  userInput: UserRequest;
}

const ImageRenderer = ({
  data,
  userInput,
}: ImageRendererProps) => {
  // The last drawing and what it was made from; imageSrc is null when it failed
  const [drawing, setDrawing] = useState<{
    data: CollageData;
    userInput: UserRequest;
    imageSrc: string | null;
  } | null>(null);
  const { t } = useTranslation();
  const { columns, rows } = parseGridSize(userInput.limit);
  const gridLabel = `${columns}x${rows}`;
  // Scroll only for a new collage, not when a language change redraws it
  const scrollPending = useRef(false);

  useEffect(() => {
    scrollPending.current = true;
  }, [data, userInput]);

  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    if (!scrollPending.current) return;
    scrollPending.current = false;
    scrollToResult(event.currentTarget);
  };

  useEffect(() => {
    if (!data) return;
    // A newer collage wins over one still being drawn
    let current = true;

    const draw = async () => {
      let imageSrc: string | null = null;
      try {
        if ("topalbums" in data) {
          imageSrc = await createAlbumImage(data, userInput);
        } else if ("topartists" in data) {
          imageSrc = await createSpotifyImage(data, userInput);
        } else if ("toptracks" in data) {
          imageSrc = await createTrackImage(data, userInput);
        }
      } catch (error) {
        if (current) toast.error(t(`errors.${getErrorKey(error)}`));
      }
      if (current) setDrawing({ data, userInput, imageSrc });
    };

    draw();
    return () => {
      current = false;
    };
  }, [data, userInput, t]);

  const isDrawn = data !== null && drawing?.data === data && drawing.userInput === userInput;
  const imageSrc = isDrawn ? drawing.imageSrc : null;
  if (isDrawn && !imageSrc) return null;

  const { displayWidth, displayHeight } = getGridDimensions(userInput.limit);

  // Takes the collage's exact space from the click on, so nothing below moves when it arrives
  return (
    <div
      className={`canvas-slot${imageSrc ? "" : " canvas-slot-empty"}`}
      style={{ maxWidth: displayWidth, aspectRatio: `${displayWidth} / ${displayHeight}` }}
    >
      {data && !imageSrc && (
        <div
          role="status"
          aria-live="polite"
          aria-label={t("canvas.loading")}
        >
          <Audio
            height={80}
            width={80}
            color="red"
            ariaLabel={t("canvas.loadingAria")}
            wrapperClass="loading"
          />
        </div>
      )}
      {imageSrc && (
        <img
          src={imageSrc}
          alt={t("canvas.altText", {
            grid: gridLabel,
            type: t(`types.${userInput.type ?? "album"}`).toLocaleLowerCase(),
            user: userInput.user,
            period: t(`periods.${userInput.period}`).toLocaleLowerCase(),
          })}
          decoding="async"
          role="img"
          className="canvas-result"
          onLoad={handleImageLoad}
        />
      )}
    </div>
  );
};

export default memo(ImageRenderer);
