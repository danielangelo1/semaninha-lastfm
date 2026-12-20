import { useTranslation } from "react-i18next";
import { TIME_PERIODS } from "../../constants";

interface PeriodSelectProps {
  id: string;
  value: string;
  onChange: (period: string) => void;
  disabled?: boolean;
  /** Last.fm period values to offer; all of them by default */
  options?: readonly string[];
  /** Label above the select; "Period" by default */
  label?: string;
  /** Text for each option; the period's usual name by default */
  optionLabel?: (period: string) => string;
}

/** Labeled Last.fm period select, styled for Lab experiment forms */
const PeriodSelect = ({ id, value, onChange, disabled, options, label, optionLabel }: PeriodSelectProps) => {
  const { t } = useTranslation();
  const periods = options ?? TIME_PERIODS.map(({ value: period }) => period);

  return (
    <div className="exp-field">
      <label htmlFor={id}>{label ?? t("lab.period")}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        {periods.map((period) => (
          <option key={period} value={period}>
            {optionLabel ? optionLabel(period) : t(`periods.${period}`)}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PeriodSelect;
