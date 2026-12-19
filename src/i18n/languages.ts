// Each language has its own URLs: Portuguese at the root, the others under a
// prefix ("/en/about"). The URL alone decides the language, so crawlers and
// visitors always see the same page in the same language.

// Names are written in their own language, so anyone can recognize theirs
export const LANGUAGES = [
  { code: "pt", name: "Português", htmlLang: "pt-BR" },
  { code: "en", name: "English", htmlLang: "en" },
  { code: "es", name: "Español", htmlLang: "es" },
] as const;

export type Language = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANGUAGE: Language = "pt";

/** The language of a full URL path: "/en/about" -> "en" */
export const getLanguageFromPath = (pathname: string): Language =>
  LANGUAGES.find(
    ({ code }) =>
      code !== DEFAULT_LANGUAGE && (pathname === `/${code}` || pathname.startsWith(`/${code}/`)),
  )?.code ?? DEFAULT_LANGUAGE;

/** The page without its language: "/en/about" -> "/about" */
export const stripLanguage = (pathname: string): string => {
  const language = getLanguageFromPath(pathname);
  return language === DEFAULT_LANGUAGE ? pathname : pathname.slice(language.length + 1) || "/";
};

/** The page in a language: "/about" -> "/en/about" */
export const localizePath = (path: string, language: Language): string => {
  if (language === DEFAULT_LANGUAGE) return path;
  return path === "/" ? `/${language}` : `/${language}${path}`;
};

/** Router basename, so every in-app link stays in the current language */
export const getBasename = (language: Language): string => localizePath("/", language);
