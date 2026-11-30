import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { ArrowRight, DownloadSimple } from "@phosphor-icons/react";
import "./Compatibility.css";
import LabCrumb from "../../../components/LabCrumb/LabCrumb";
import { useCompatibilityData } from "../../../hooks/useCompatibilityData";
import useLocalStorage from "../../../hooks/useLocalStorage";
import { generateCompatibilityCanvas } from "../../../utils/generateCompatibilityCanvas";
import { scrollToResult } from "../../../utils/scroll";
import { getErrorKey } from "../../../helpers/errors.helper";
import { TIME_PERIODS } from "../../../constants";
import {
  COMPATIBILITY_API_CONFIG,
  COMPATIBILITY_DEFAULT_PERIOD,
} from "../../../constants/compatibility";

const Compatibility = () => {
  const { t, i18n } = useTranslation();
  const { getLocalStorage } = useLocalStorage();
  // Whoever already made a collage here doesn't need to type their name again
  const savedUser = useMemo(() => getLocalStorage().user ?? "", [getLocalStorage]);

  const [userA, setUserA] = useState(savedUser);
  const [userB, setUserB] = useState("");
  const [period, setPeriod] = useState<string>(COMPATIBILITY_DEFAULT_PERIOD);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const { data, loading, fetchCompatibility } = useCompatibilityData();

  // Set by a new comparison and consumed by the first image that loads, so
  // redrawing on a language change doesn't toast or scroll again
  const announcePending = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setImageUrl(null);
    announcePending.current = true;
    await fetchCompatibility({ userA, userB, period });
  };

  useEffect(() => {
    if (!data) return;

    // Re-runs on language change so the image text follows the UI
    generateCompatibilityCanvas(data, {
      title: t("compatibility.canvas.title"),
      period: t(`periods.${data.period}`),
      tier: t(`compatibility.tiers.${data.tier}`),
      sharedArtists: t("compatibility.canvas.sharedArtists"),
      noShared: t("compatibility.canvas.noShared"),
      cta: t("compatibility.canvas.cta"),
    })
      .then((canvas) => setImageUrl(canvas.toDataURL("image/png")))
      .catch((error) => {
        console.error("Error generating compatibility canvas:", error);
        toast.error(t(`errors.${getErrorKey(error)}`));
      });
  }, [data, t, i18n.language]);

  const handleImageLoad = useCallback(() => {
    if (!announcePending.current) return;
    announcePending.current = false;
    toast.success(t("compatibility.success"));
    scrollToResult(resultRef.current);
  }, [t]);

  const handleDownload = useCallback(() => {
    if (!imageUrl || !data) return;

    const link = document.createElement("a");
    link.download = `${data.userA.username}-${data.userB.username}-compatibility.png`;
    link.href = imageUrl;
    link.click();
  }, [imageUrl, data]);

  // Covers both the API calls and drawing the canvas (artist photos load there)
  const isPreparing = loading || (data !== null && imageUrl === null);
  const canSubmit = !loading && userA.trim() !== "" && userB.trim() !== "";

  return (
    <main className="compat">
      <div className="compat-hero">
        <LabCrumb />
        <span className="compat-eyebrow">{t("compatibility.eyebrow")}</span>
        <h1>{t("compatibility.title")}</h1>
        <p>{t("compatibility.description")}</p>
      </div>

      <form className="compat-form" onSubmit={handleSubmit}>
        <div className="compat-users">
          <div className="compat-field">
            <label htmlFor="compat-user-a">{t("compatibility.userALabel")}</label>
            <input
              id="compat-user-a"
              type="text"
              value={userA}
              onChange={(e) => setUserA(e.target.value)}
              placeholder={t("compatibility.userAPlaceholder")}
              disabled={loading}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </div>
          <span className="compat-versus" aria-hidden="true">
            ×
          </span>
          <div className="compat-field">
            <label htmlFor="compat-user-b">{t("compatibility.userBLabel")}</label>
            <input
              id="compat-user-b"
              type="text"
              value={userB}
              onChange={(e) => setUserB(e.target.value)}
              placeholder={t("compatibility.userBPlaceholder")}
              disabled={loading}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </div>
        </div>

        <div className="compat-actions">
          <div className="compat-field compat-period">
            <label htmlFor="compat-period">{t("compatibility.period")}</label>
            <select
              id="compat-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              disabled={loading}
            >
              {TIME_PERIODS.map(({ value }) => (
                <option key={value} value={value}>
                  {t(`periods.${value}`)}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="compat-generate" disabled={!canSubmit}>
            {loading ? t("compatibility.generating") : t("compatibility.generate")}
            {!loading && <ArrowRight size={16} weight="bold" aria-hidden="true" />}
          </button>
        </div>

        <p className="compat-hint">
          {t("compatibility.hint", { count: COMPATIBILITY_API_CONFIG.ARTIST_LIMIT })}
        </p>
      </form>

      {imageUrl && data && (
        <div className="compat-result" ref={resultRef}>
          <figure className="compat-figure">
            <img
              src={imageUrl}
              alt={t("compatibility.altText", {
                userA: data.userA.username,
                userB: data.userB.username,
                score: data.score,
              })}
              onLoad={handleImageLoad}
            />
          </figure>
          <button
            type="button"
            className="compat-download"
            onClick={handleDownload}
            aria-label={t("compatibility.downloadAria")}
          >
            <DownloadSimple size={16} weight="bold" aria-hidden="true" />
            {t("compatibility.download")}
          </button>
        </div>
      )}

      {isPreparing && !imageUrl && (
        <div className="compat-placeholder" role="status">
          <span>{t("compatibility.loading")}</span>
        </div>
      )}
    </main>
  );
};

export default Compatibility;
