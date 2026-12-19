import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { X } from "@phosphor-icons/react";
import { useLanguage } from "../../hooks/useLanguage";
import { localizePath } from "../../i18n/languages";
import { getSuggestedLanguage, saveLanguage } from "../../i18n/preference";
import "./LanguageSuggestion.css";

/** Offers the page in the browser's language, written in that language */
const LanguageSuggestion = () => {
  const { i18n } = useTranslation();
  const { pathname } = useLocation();
  const current = useLanguage();
  const [suggested, setSuggested] = useState(() => getSuggestedLanguage(current));

  if (!suggested) return null;

  const t = i18n.getFixedT(suggested);
  const dismiss = () => {
    saveLanguage(current);
    setSuggested(null);
  };

  return (
    <aside className="language-suggestion" lang={suggested} aria-label={t("language.label")}>
      <a
        href={localizePath(pathname, suggested)}
        hrefLang={suggested}
        onClick={() => saveLanguage(suggested)}
      >
        {t("language.suggestion")}
      </a>
      <button type="button" onClick={dismiss} aria-label={t("language.dismiss")}>
        <X size={14} weight="bold" aria-hidden="true" />
      </button>
    </aside>
  );
};

export default LanguageSuggestion;
