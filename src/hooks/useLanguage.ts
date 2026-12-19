import { useTranslation } from "react-i18next";
import { Language } from "../i18n/languages";

/** The language of the current page; i18n is always set from the URL */
export const useLanguage = (): Language => useTranslation().i18n.language as Language;
