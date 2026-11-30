import { FormEvent, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { ArrowRight } from "@phosphor-icons/react";
import { LabHero, LabPlaceholder, LabResult } from "../../../components/LabExperiment/LabExperiment";
import PeriodSelect from "../../../components/LabExperiment/PeriodSelect";
import { useLabExperiment, useSavedUsername } from "../../../hooks/useLabExperiment";
import { fetchForgottenArtists } from "../../../services/LabService";
import { generateForgottenCanvas } from "../../../utils/generateForgottenCanvas";
import { ForgottenData } from "../../../types/lab";
import { FORGOTTEN_CONFIG } from "../../../constants/lab";

const Forgotten = () => {
  const { t, i18n } = useTranslation();
  const [username, setUsername] = useSavedUsername();
  const [period, setPeriod] = useState<string>(FORGOTTEN_CONFIG.DEFAULT_PERIOD);

  // Re-created on language change, so the image text follows the UI
  const draw = useCallback(
    (data: ForgottenData) =>
      generateForgottenCanvas(
        data,
        {
          title: t("forgotten.canvas.title"),
          subtitle: t(`forgotten.since.${data.period}`),
          plays: t("forgotten.canvas.plays"),
          none: t("forgotten.canvas.none"),
          cta: t("lab.canvasCta"),
        },
        i18n.language,
      ),
    [t, i18n.language],
  );

  const { data, imageUrl, loading, preparing, run, handleImageLoad } = useLabExperiment({
    fetcher: fetchForgottenArtists,
    draw,
    successMessage: t("forgotten.success"),
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const user = username.trim();
    if (!user) {
      toast.error(t("errors.userRequired"));
      return;
    }
    await run({ username: user, period });
  };

  return (
    <main className="exp">
      <LabHero
        eyebrow={t("forgotten.eyebrow")}
        title={t("forgotten.title")}
        description={t("forgotten.description")}
      />

      <form className="exp-form" onSubmit={handleSubmit}>
        <div className="exp-field">
          <label htmlFor="forgotten-user">{t("lab.usernameLabel")}</label>
          <input
            id="forgotten-user"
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

        <div className="exp-actions">
          <PeriodSelect
            id="forgotten-period"
            value={period}
            onChange={setPeriod}
            disabled={loading}
            options={FORGOTTEN_CONFIG.PERIODS}
            label={t("forgotten.periodLabel")}
            optionLabel={(value) => t(`forgotten.periods.${value}`)}
          />
          <button type="submit" className="exp-generate" disabled={loading || !username.trim()}>
            {loading ? t("lab.generating") : t("lab.generate")}
            {!loading && <ArrowRight size={16} weight="bold" aria-hidden="true" />}
          </button>
        </div>
        <p className="exp-hint">{t("forgotten.hint", { count: FORGOTTEN_CONFIG.ALL_TIME_LIMIT })}</p>
      </form>

      {imageUrl && data && (
        <LabResult
          imageUrl={imageUrl}
          alt={t("forgotten.altText", { user: data.username })}
          fileName={`${data.username}-forgotten-artists.png`}
          onImageLoad={handleImageLoad}
        />
      )}

      {preparing && !imageUrl && <LabPlaceholder>{t("forgotten.loading")}</LabPlaceholder>}
    </main>
  );
};

export default Forgotten;
