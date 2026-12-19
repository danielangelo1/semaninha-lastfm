import { useTranslation } from "react-i18next";
import { LANGUAGES } from "../../i18n";
import "./LanguageSwitcher.css";

const LanguageSwitcher = () => {
  const { t, i18n } = useTranslation();

  return (
    <select
      className="language-switcher"
      value={i18n.resolvedLanguage}
      onChange={(event) => i18n.changeLanguage(event.target.value)}
      aria-label={t("language.label")}
    >
      {LANGUAGES.map(({ code, name }) => (
        <option key={code} value={code} aria-label={name}>
          {code.toUpperCase()}
        </option>
      ))}
    </select>
  );
};

export default LanguageSwitcher;
