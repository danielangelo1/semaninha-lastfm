import { FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { ArrowRight } from "@phosphor-icons/react";
import { LabHero, LabPlaceholder, LabResult } from "../../../components/LabExperiment/LabExperiment";
import PeriodSelect from "../../../components/LabExperiment/PeriodSelect";
import { useLabExperiment, useSavedUsername } from "../../../hooks/useLabExperiment";
import { fetchRainbow } from "../../../services/LabService";
import { generateRainbowCanvas } from "../../../utils/generateRainbowCanvas";
import { RainbowFill, RainbowSort } from "../../../types/lab";
import { RAINBOW_CONFIG } from "../../../constants/lab";

const { MIN_SIDE, MAX_SIDE, SORTS, FILLS } = RAINBOW_CONFIG;

const Rainbow = () => {
  const { t } = useTranslation();
  const [username, setUsername] = useSavedUsername();
  const [period, setPeriod] = useState<string>(RAINBOW_CONFIG.DEFAULT_PERIOD);
  // Kept as typed, so the fields can be cleared; the browser checks the range
  const [columns, setColumns] = useState(String(RAINBOW_CONFIG.DEFAULT_SIDE));
  const [rows, setRows] = useState(String(RAINBOW_CONFIG.DEFAULT_SIDE));
  const [sort, setSort] = useState<RainbowSort>("color");
  const [fill, setFill] = useState<RainbowFill>("diagonal");
  const [invert, setInvert] = useState(false);
  const [showNames, setShowNames] = useState(false);
  const [showPlays, setShowPlays] = useState(false);

  const { data, imageUrl, loading, preparing, run, handleImageLoad } = useLabExperiment({
    fetcher: fetchRainbow,
    draw: generateRainbowCanvas,
    successMessage: t("rainbow.success"),
    // Hundreds of photos: a PNG would weigh 10 MB or more
    imageType: "image/jpeg",
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const user = username.trim();
    if (!user) {
      toast.error(t("errors.userRequired"));
      return;
    }
    await run({
      username: user,
      period,
      columns: Number(columns),
      rows: Number(rows),
      sort,
      fill,
      invert,
      showNames,
      showPlays,
    });
  };

  const sides = [
    { id: "rainbow-columns", label: t("rainbow.columns"), value: columns, onChange: setColumns },
    { id: "rainbow-rows", label: t("rainbow.rows"), value: rows, onChange: setRows },
  ];
  const toggles = [
    { key: "invert", checked: invert, onChange: setInvert },
    { key: "showNames", checked: showNames, onChange: setShowNames },
    { key: "showPlays", checked: showPlays, onChange: setShowPlays },
  ];

  return (
    <main className="exp">
      <LabHero eyebrow={t("rainbow.eyebrow")} title={t("rainbow.title")} description={t("rainbow.description")} />

      <form className="exp-form" onSubmit={handleSubmit}>
        <div className="exp-field">
          <label htmlFor="rainbow-user">{t("lab.usernameLabel")}</label>
          <input
            id="rainbow-user"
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

        <div className="exp-row">
          {sides.map(({ id, label, value, onChange }) => (
            <div className="exp-field" key={id}>
              <label htmlFor={id}>{label}</label>
              <input
                id={id}
                type="number"
                inputMode="numeric"
                min={MIN_SIDE}
                max={MAX_SIDE}
                step={1}
                required
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={loading}
              />
            </div>
          ))}
        </div>

        <div className="exp-row">
          <div className="exp-field">
            <label htmlFor="rainbow-sort">{t("rainbow.sort")}</label>
            <select
              id="rainbow-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as RainbowSort)}
              disabled={loading}
            >
              {SORTS.map((value) => (
                <option key={value} value={value}>
                  {t(`rainbow.sorts.${value}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="exp-field">
            <label htmlFor="rainbow-fill">{t("rainbow.fill")}</label>
            <select
              id="rainbow-fill"
              value={fill}
              onChange={(e) => setFill(e.target.value as RainbowFill)}
              disabled={loading}
            >
              {FILLS.map((value) => (
                <option key={value} value={value}>
                  {t(`rainbow.fills.${value}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="exp-checks">
          {toggles.map(({ key, checked, onChange }) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                disabled={loading}
              />
              {t(`rainbow.${key}`)}
            </label>
          ))}
        </div>

        <div className="exp-actions">
          <PeriodSelect id="rainbow-period" value={period} onChange={setPeriod} disabled={loading} />
          <button type="submit" className="exp-generate" disabled={loading || !username.trim()}>
            {loading ? t("lab.generating") : t("lab.generate")}
            {!loading && <ArrowRight size={16} weight="bold" aria-hidden="true" />}
          </button>
        </div>
        <p className="exp-hint">{t("rainbow.hint", { max: MAX_SIDE })}</p>
      </form>

      {imageUrl && data && (
        <LabResult
          imageUrl={imageUrl}
          alt={t("rainbow.altText", { user: data.username })}
          fileName={`${data.username}-rainbow-${data.columns}x${data.rows}.jpg`}
          onImageLoad={handleImageLoad}
          wide
        />
      )}

      {preparing && !imageUrl && <LabPlaceholder wide>{t("rainbow.loading")}</LabPlaceholder>}
    </main>
  );
};

export default Rainbow;
