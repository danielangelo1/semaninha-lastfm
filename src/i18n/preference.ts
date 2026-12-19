// The language a visitor explicitly picked. Never set from the browser's
// language: that only drives a suggestion, because redirecting on it would also
// send crawlers (which browse in English) away from the Portuguese pages.
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  Language,
  getLanguageFromPath,
  localizePath,
} from "./languages";

export const LANGUAGE_KEY = "semaninha-language";

const toLanguage = (value: string | null): Language | null =>
  LANGUAGES.find(({ code }) => code === value)?.code ?? null;

// Storage can be unavailable (private mode, blocked site data)
export const getSavedLanguage = (): Language | null => {
  try {
    return toLanguage(localStorage.getItem(LANGUAGE_KEY));
  } catch {
    return null;
  }
};

export const saveLanguage = (language: Language): void => {
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // Not persisted: the visitor just picks again next time
  }
};

/** The browser's favorite language we support, when it isn't the current one */
export const getSuggestedLanguage = (current: Language): Language | null => {
  if (typeof window === "undefined" || getSavedLanguage()) return null;

  const preferred = navigator.languages
    .map((tag) => toLanguage(tag.split("-")[0].toLowerCase()))
    .find((language) => language !== null);
  return preferred && preferred !== current ? preferred : null;
};

/** Where to send someone who picked another language and came back through a root URL */
export const getPreferredUrl = ({
  pathname,
  search,
  hash,
}: Pick<Location, "pathname" | "search" | "hash">): string | null => {
  const saved = getSavedLanguage();
  if (!saved || saved === DEFAULT_LANGUAGE || getLanguageFromPath(pathname) !== DEFAULT_LANGUAGE) {
    return null;
  }
  return `${localizePath(pathname, saved)}${search}${hash}`;
};
