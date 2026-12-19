import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../../hooks/useLanguage";
import { LANGUAGES, localizePath } from "../../i18n/languages";
import { saveLanguage } from "../../i18n/preference";
import "./LanguageSwitcher.css";

// Plain links: each language is a separate set of pages, and crawlers follow them
const LanguageSwitcher = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const current = useLanguage();

  return (
    <div className="language-switcher" role="group" aria-label={t("language.label")}>
      {LANGUAGES.map(({ code, name, htmlLang }) => (
        <a
          key={code}
          href={localizePath(pathname, code)}
          hrefLang={code}
          lang={htmlLang}
          aria-label={name}
          aria-current={code === current ? "true" : undefined}
          onClick={() => saveLanguage(code)}
        >
          {code.toUpperCase()}
        </a>
      ))}
    </div>
  );
};

export default LanguageSwitcher;
