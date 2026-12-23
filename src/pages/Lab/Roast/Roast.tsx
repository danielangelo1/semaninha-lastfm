import { FormEvent, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { ArrowRight } from "@phosphor-icons/react";
import { LabHero, LabPlaceholder, LabResult } from "../../../components/LabExperiment/LabExperiment";
import { useLabExperiment, useSavedUsername } from "../../../hooks/useLabExperiment";
import { useLanguage } from "../../../hooks/useLanguage";
import { fetchRoast } from "../../../services/RoastService";
import { generateRoastCanvas } from "../../../utils/generateRoastCanvas";
import { RoastData } from "../../../types/lab";

const Roast = () => {
  const { t } = useTranslation();
  const language = useLanguage();
  const [username, setUsername] = useSavedUsername();

  const draw = useCallback(
    (data: RoastData) =>
      generateRoastCanvas(data, {
        title: t("roast.canvas.title", { year: data.year }),
        note: t("roast.canvas.note"),
        cta: t("lab.canvasCta"),
      }),
    [t],
  );

  const { data, imageUrl, loading, preparing, run, handleImageLoad } = useLabExperiment({
    fetcher: fetchRoast,
    draw,
    successMessage: t("roast.success"),
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const user = username.trim();
    if (!user) {
      toast.error(t("errors.userRequired"));
      return;
    }
    await run({ username: user, language });
  };

  return (
    <main className="exp">
      <LabHero eyebrow={t("roast.eyebrow")} title={t("roast.title")} description={t("roast.description")} />

      <form className="exp-form" onSubmit={handleSubmit}>
        <div className="exp-actions">
          <div className="exp-field">
            <label htmlFor="roast-user">{t("lab.usernameLabel")}</label>
            <input
              id="roast-user"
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
            {loading ? t("lab.generating") : t("roast.submit")}
            {!loading && <ArrowRight size={16} weight="bold" aria-hidden="true" />}
          </button>
        </div>
        <p className="exp-hint">{t("roast.hint")}</p>
      </form>

      {imageUrl && data && (
        <LabResult
          imageUrl={imageUrl}
          // The whole text is in the image, so the alt has to carry it
          alt={t("roast.altText", { user: data.username, headline: data.headline, roast: data.roast })}
          fileName={`${data.username}-roast-${data.year}.png`}
          onImageLoad={handleImageLoad}
        />
      )}

      {preparing && !imageUrl && <LabPlaceholder>{t("roast.loading")}</LabPlaceholder>}
    </main>
  );
};

export default Roast;
