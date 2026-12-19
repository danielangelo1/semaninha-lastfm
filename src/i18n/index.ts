import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import pt from "./locales/pt.json";
import en from "./locales/en.json";
import es from "./locales/es.json";

// Names are written in their own language, so anyone can recognize theirs
export const LANGUAGES = [
  { code: "pt", name: "Português", htmlLang: "pt-BR" },
  { code: "en", name: "English", htmlLang: "en" },
  { code: "es", name: "Español", htmlLang: "es" },
] as const;

// Keeps <html lang> right for screen readers and the browser's translate prompt.
// There is no document during the prerender, where the template already says pt-BR.
i18n.on("languageChanged", () => {
  if (typeof document === "undefined") return;
  const language = LANGUAGES.find(({ code }) => code === i18n.resolvedLanguage);
  if (language) document.documentElement.lang = language.htmlLang;
});

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      pt: { translation: pt },
      en: { translation: en },
      es: { translation: es },
    },
    fallbackLng: "pt",
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["localStorage", "navigator", "htmlTag"],
      caches: ["localStorage"],
    },
  });

export default i18n;
