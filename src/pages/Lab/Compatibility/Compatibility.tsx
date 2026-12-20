import { FormEvent, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { ArrowRight } from "@phosphor-icons/react";
import { LabHero, LabPlaceholder, LabResult } from "../../../components/LabExperiment/LabExperiment";
import PeriodSelect from "../../../components/LabExperiment/PeriodSelect";
import { useLabExperiment, useSavedUsername } from "../../../hooks/useLabExperiment";
import { fetchCompatibility } from "../../../services/LabService";
import { generateCompatibilityCanvas } from "../../../utils/generateCompatibilityCanvas";
import { CompatibilityData } from "../../../types/lab";
import { COMPATIBILITY_CONFIG } from "../../../constants/lab";

const Compatibility = () => {
  const { t } = useTranslation();
  const [userA, setUserA] = useSavedUsername();
  const [userB, setUserB] = useState("");
  const [period, setPeriod] = useState<string>(COMPATIBILITY_CONFIG.DEFAULT_PERIOD);

  // Re-created on language change, so the image text follows the UI
  const draw = useCallback(
    (data: CompatibilityData) =>
      generateCompatibilityCanvas(data, {
        title: t("compatibility.canvas.title"),
        period: t(`periods.${data.period}`),
        tier: t(`compatibility.tiers.${data.tier}`),
        sharedArtists: t("compatibility.canvas.sharedArtists"),
        noShared: t("compatibility.canvas.noShared"),
        cta: t("lab.canvasCta"),
      }),
    [t],
  );

  const { data, imageUrl, loading, preparing, run, handleImageLoad } = useLabExperiment({
    fetcher: fetchCompatibility,
    draw,
    successMessage: t("compatibility.success"),
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const a = userA.trim();
    const b = userB.trim();

    if (!a || !b) {
      toast.error(t("compatibility.usernamesRequired"));
      return;
    }
    if (a.toLocaleLowerCase() === b.toLocaleLowerCase()) {
      toast.error(t("compatibility.sameUser"));
      return;
    }
    await run({ userA: a, userB: b, period });
  };

  const canSubmit = !loading && userA.trim() !== "" && userB.trim() !== "";

  return (
    <main className="exp">
      <LabHero
        eyebrow={t("compatibility.eyebrow")}
        title={t("compatibility.title")}
        description={t("compatibility.description")}
      />

      <form className="exp-form" onSubmit={handleSubmit}>
        <div className="exp-row">
          <div className="exp-field">
            <label htmlFor="compat-user-a">{t("compatibility.userALabel")}</label>
            <input
              id="compat-user-a"
              type="text"
              value={userA}
              onChange={(e) => setUserA(e.target.value)}
              placeholder={t("lab.usernamePlaceholder")}
              disabled={loading}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </div>
          <span className="exp-versus" aria-hidden="true">
            ×
          </span>
          <div className="exp-field">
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

        <div className="exp-actions">
          <PeriodSelect id="compat-period" value={period} onChange={setPeriod} disabled={loading} />
          <button type="submit" className="exp-generate" disabled={!canSubmit}>
            {loading ? t("compatibility.generating") : t("compatibility.generate")}
            {!loading && <ArrowRight size={16} weight="bold" aria-hidden="true" />}
          </button>
        </div>

        <p className="exp-hint">{t("compatibility.hint", { count: COMPATIBILITY_CONFIG.ARTIST_LIMIT })}</p>
      </form>

      {imageUrl && data && (
        <LabResult
          imageUrl={imageUrl}
          alt={t("compatibility.altText", {
            userA: data.userA.username,
            userB: data.userB.username,
            score: data.score,
          })}
          fileName={`${data.userA.username}-${data.userB.username}-compatibility.png`}
          onImageLoad={handleImageLoad}
        />
      )}

      {preparing && !imageUrl && <LabPlaceholder>{t("compatibility.loading")}</LabPlaceholder>}
    </main>
  );
};

export default Compatibility;
