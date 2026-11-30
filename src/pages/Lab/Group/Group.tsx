import { FormEvent, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { ArrowRight, Plus, X } from "@phosphor-icons/react";
import { LabHero, LabPlaceholder, LabResult } from "../../../components/LabExperiment/LabExperiment";
import PeriodSelect from "../../../components/LabExperiment/PeriodSelect";
import { useLabExperiment, useSavedUsername } from "../../../hooks/useLabExperiment";
import { fetchGroupCompatibility } from "../../../services/LabService";
import { generateGroupCanvas } from "../../../utils/generateGroupCanvas";
import { GroupData } from "../../../types/lab";
import { COMPATIBILITY_CONFIG, GROUP_CONFIG } from "../../../constants/lab";

const Group = () => {
  const { t } = useTranslation();
  const [savedUser] = useSavedUsername();
  const [usernames, setUsernames] = useState<string[]>(() => [
    savedUser,
    ...Array<string>(GROUP_CONFIG.MIN_USERS - 1).fill(""),
  ]);
  const [period, setPeriod] = useState<string>(COMPATIBILITY_CONFIG.DEFAULT_PERIOD);

  // Re-created on language change, so the image text follows the UI
  const draw = useCallback(
    (data: GroupData) =>
      generateGroupCanvas(data, {
        title: t("group.canvas.title"),
        period: t(`periods.${data.period}`),
        bestPair: t("group.canvas.bestPair"),
        cta: t("lab.canvasCta"),
      }),
    [t],
  );

  const { data, imageUrl, loading, preparing, run, handleImageLoad } = useLabExperiment({
    fetcher: fetchGroupCompatibility,
    draw,
    successMessage: t("group.success"),
  });

  const setUsername = (index: number, value: string) =>
    setUsernames((current) => current.map((name, i) => (i === index ? value : name)));
  const addUser = () => setUsernames((current) => [...current, ""]);
  const removeUser = (index: number) => setUsernames((current) => current.filter((_, i) => i !== index));

  const filled = usernames.map((name) => name.trim()).filter(Boolean);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (filled.length < GROUP_CONFIG.MIN_USERS) {
      toast.error(t("group.notEnough", { count: GROUP_CONFIG.MIN_USERS }));
      return;
    }
    if (new Set(filled.map((name) => name.toLocaleLowerCase())).size !== filled.length) {
      toast.error(t("group.duplicate"));
      return;
    }
    await run({ usernames: filled, period });
  };

  return (
    <main className="exp">
      <LabHero eyebrow={t("group.eyebrow")} title={t("group.title")} description={t("group.description")} />

      <form className="exp-form" onSubmit={handleSubmit}>
        <div className="exp-list">
          {usernames.map((name, index) => (
            <div className="exp-list-item" key={index}>
              <div className="exp-field">
                <label htmlFor={`group-user-${index}`}>{t("group.userLabel", { number: index + 1 })}</label>
                <input
                  id={`group-user-${index}`}
                  type="text"
                  value={name}
                  onChange={(e) => setUsername(index, e.target.value)}
                  placeholder={t("lab.usernamePlaceholder")}
                  disabled={loading}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
              </div>
              {usernames.length > GROUP_CONFIG.MIN_USERS && (
                <button
                  type="button"
                  className="exp-remove"
                  onClick={() => removeUser(index)}
                  disabled={loading}
                  aria-label={t("group.remove", { number: index + 1 })}
                >
                  <X size={14} weight="bold" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>

        {usernames.length < GROUP_CONFIG.MAX_USERS && (
          <button type="button" className="exp-add" onClick={addUser} disabled={loading}>
            <Plus size={14} weight="bold" aria-hidden="true" />
            {t("group.add")}
          </button>
        )}

        <div className="exp-actions">
          <PeriodSelect id="group-period" value={period} onChange={setPeriod} disabled={loading} />
          <button
            type="submit"
            className="exp-generate"
            disabled={loading || filled.length < GROUP_CONFIG.MIN_USERS}
          >
            {loading ? t("compatibility.generating") : t("compatibility.generate")}
            {!loading && <ArrowRight size={16} weight="bold" aria-hidden="true" />}
          </button>
        </div>
        <p className="exp-hint">
          {t("group.hint", { min: GROUP_CONFIG.MIN_USERS, max: GROUP_CONFIG.MAX_USERS })}
        </p>
      </form>

      {imageUrl && data && (
        <LabResult
          imageUrl={imageUrl}
          alt={t("group.altText", { users: data.users.map(({ username }) => username).join(", ") })}
          fileName={`group-compatibility-${data.users.map(({ username }) => username).join("-")}.png`}
          onImageLoad={handleImageLoad}
        />
      )}

      {preparing && !imageUrl && <LabPlaceholder>{t("group.loading")}</LabPlaceholder>}
    </main>
  );
};

export default Group;
