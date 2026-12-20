import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { DEFAULT_LANGUAGE, LANGUAGES, getLanguageFromPath } from "./languages";
import pt from "./locales/pt.json";
import en from "./locales/en.json";
import es from "./locales/es.json";

// The prerender already writes <html lang>; this covers dev and unknown URLs,
// which are served with the Portuguese home's HTML
i18n.on("languageChanged", (current) => {
  if (typeof document === "undefined") return;
  const language = LANGUAGES.find(({ code }) => code === current);
  if (language) document.documentElement.lang = language.htmlLang;
});

i18n.use(initReactI18next).init({
  resources: {
    pt: { translation: pt },
    en: { translation: en },
    es: { translation: es },
  },
  // No window during the prerender, which sets the language of each page itself
  lng: typeof window === "undefined" ? DEFAULT_LANGUAGE : getLanguageFromPath(window.location.pathname),
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
