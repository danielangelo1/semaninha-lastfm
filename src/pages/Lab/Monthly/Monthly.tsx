import { FormEvent, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { ArrowRight } from "@phosphor-icons/react";
import { LabHero, LabPlaceholder, LabResult } from "../../../components/LabExperiment/LabExperiment";
import { useLabExperiment, useSavedUsername } from "../../../hooks/useLabExperiment";
import { fetchMonthlyArtists } from "../../../services/LabService";
import { generateMonthlyCanvas } from "../../../utils/generateMonthlyCanvas";
import { MonthlyData } from "../../../types/lab";

const Monthly = () => {
  const { t, i18n } = useTranslation();
  const [username, setUsername] = useSavedUsername();

  // Re-created on language change, so the image text follows the UI
  const draw = useCallback(
    (data: MonthlyData) =>
      generateMonthlyCanvas(
        data,
        {
          title: t("monthly.canvas.title"),
          plays: t("monthly.canvas.plays"),
          empty: t("monthly.canvas.empty"),
          cta: t("lab.canvasCta"),
        },
        i18n.language,
      ),
    [t, i18n.language],
  );

  const { data, imageUrl, loading, preparing, run, handleImageLoad } = useLabExperiment({
    fetcher: fetchMonthlyArtists,
    draw,
    successMessage: t("monthly.success"),
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const user = username.trim();
    if (!user) {
      toast.error(t("errors.userRequired"));
      return;
    }
    await run({ username: user });
  };

  return (
    <main className="exp">
      <LabHero eyebrow={t("monthly.eyebrow")} title={t("monthly.title")} description={t("monthly.description")} />

      <form className="exp-form" onSubmit={handleSubmit}>
        <div className="exp-actions">
          <div className="exp-field">
            <label htmlFor="monthly-user">{t("lab.usernameLabel")}</label>
            <input
              id="monthly-user"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t("lab.usernamePlaceholder")}
              disabled={loading}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </div>
          <button type="submit" className="exp-generate" disabled={loading || !username.trim()}>
            {loading ? t("lab.generating") : t("lab.generate")}
            {!loading && <ArrowRight size={16} weight="bold" aria-hidden="true" />}
          </button>
        </div>
        <p className="exp-hint">{t("monthly.hint")}</p>
      </form>

      {imageUrl && data && (
        <LabResult
          imageUrl={imageUrl}
          alt={t("monthly.altText", { user: data.username })}
          fileName={`${data.username}-monthly-artists.png`}
          onImageLoad={handleImageLoad}
        />
      )}

      {preparing && !imageUrl && <LabPlaceholder>{t("monthly.loading")}</LabPlaceholder>}
    </main>
  );
};

export default Monthly;
