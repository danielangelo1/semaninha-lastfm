import { useState, useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import "./Wrapped.css";
import { getErrorKey } from "../../helpers/errors.helper";
import { scrollToResult } from "../../utils/scroll";
import { useWrappedData } from "../../hooks/useWrappedData";
import { generateWrappedCanvas } from "../../utils/generateWrappedCanvas";
import WrappedInput from "../../components/WrappedInput/WrappedInput";
import WrappedResult from "../../components/WrappedResult/WrappedResult";
import { WRAPPED_YEAR } from "../../constants/wrapped";

const Wrapped = () => {
  const { t, i18n } = useTranslation();
  const [username, setUsername] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const { wrappedData, loading, fetchWrappedData } = useWrappedData();
  // Set by a new generation and consumed by the first image that loads, so
  // redrawing the image on a language change doesn't toast or scroll again
  const announcePending = useRef(false);

  const handleGenerateWrapped = useCallback(async () => {
    setImageUrl(null);
    announcePending.current = true;
    await fetchWrappedData(username);
  }, [username, fetchWrappedData]);

  const handleImageLoad = useCallback(
    (container: HTMLDivElement | null) => {
      if (!announcePending.current) return;
      announcePending.current = false;
      toast.success(t("wrapped.success"));
      scrollToResult(container);
    },
    [t],
  );

  useEffect(() => {
    if (wrappedData) {
      // Re-runs on language change so the image text follows the UI
      generateWrappedCanvas(
        wrappedData,
        {
          subtitle: t("wrapped.canvas.subtitle"),
          scrobbles: t("wrapped.canvas.scrobbles"),
          artists: t("wrapped.canvas.artists"),
          albums: t("wrapped.canvas.albums"),
          topArtist: t("wrapped.canvas.topArtist"),
          plays: t("wrapped.canvas.plays"),
          dailyAverage: t("wrapped.canvas.dailyAverage"),
          topTracks: t("wrapped.canvas.topTracks"),
          topAlbums: t("wrapped.canvas.topAlbums"),
        },
        i18n.language,
      )
        .then((canvas) => {
          const url = canvas.toDataURL("image/png");
          setImageUrl(url);
        })
        .catch((error) => {
          console.error("Error generating canvas:", error);
          toast.error(t(`errors.${getErrorKey(error)}`));
        });
    }
  }, [wrappedData, t, i18n.language]);

  const handleDownload = useCallback(() => {
    if (!imageUrl) return;

    const link = document.createElement("a");
    link.download = `${username}-wrapped-${WRAPPED_YEAR}.png`;
    link.href = imageUrl;
    link.click();
  }, [imageUrl, username]);

  // Covers both the API calls and drawing the canvas (artist photos load there)
  const isPreparing = loading || (wrappedData !== null && imageUrl === null);

  return (
    <main className="wrapped">
      <div className="wrapped-hero">
        <span className="wrapped-eyebrow">
          {t("wrapped.eyebrow", { year: WRAPPED_YEAR })}
        </span>
        <h1>{t("wrapped.title")}</h1>
        <p>{t("wrapped.description", { year: WRAPPED_YEAR })}</p>
      </div>

      <WrappedInput
        username={username}
        loading={loading}
        onUsernameChange={setUsername}
        onGenerate={handleGenerateWrapped}
      />

      {imageUrl && (
        <WrappedResult
          imageUrl={imageUrl}
          username={username}
          onDownload={handleDownload}
          onImageLoad={handleImageLoad}
        />
      )}

      {isPreparing && !imageUrl && (
        <div className="wrapped-placeholder" role="status">
          <span>{t("wrapped.loading")}</span>
        </div>
      )}
    </main>
  );
};

export default Wrapped;
