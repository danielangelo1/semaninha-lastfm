import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getLanguageFromPath, localizePath, stripLanguage } from "../languages";
import { LANGUAGE_KEY, getPreferredUrl, getSuggestedLanguage, saveLanguage } from "../preference";

const browserLanguages = (...languages: string[]) =>
  vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("language URLs", () => {
  it.each([
    ["/", "pt", "/"],
    ["/about", "pt", "/about"],
    ["/en", "en", "/"],
    ["/en/lab/group", "en", "/lab/group"],
    ["/es/about", "es", "/about"],
    ["/enough", "pt", "/enough"],
  ] as const)("%s is %s of %s", (url, language, path) => {
    expect(getLanguageFromPath(url)).toBe(language);
    expect(stripLanguage(url)).toBe(path);
    expect(localizePath(path, language)).toBe(url);
  });
});

describe("getPreferredUrl", () => {
  const at = (pathname: string) => ({ pathname, search: "?a=1", hash: "#b" });

  it("leaves visitors alone when they never picked a language, whatever their browser says", () => {
    browserLanguages("en-US");
    expect(getPreferredUrl(at("/about"))).toBeNull();
  });

  it("sends a root URL to the picked language, keeping query and hash", () => {
    saveLanguage("en");
    expect(getPreferredUrl(at("/about"))).toBe("/en/about?a=1#b");
  });

  it("respects the language of a prefixed URL and a Portuguese choice", () => {
    saveLanguage("en");
    expect(getPreferredUrl(at("/es/about"))).toBeNull();
    saveLanguage("pt");
    expect(getPreferredUrl(at("/about"))).toBeNull();
  });

  it("ignores an unknown saved value", () => {
    localStorage.setItem(LANGUAGE_KEY, "xx");
    expect(getPreferredUrl(at("/"))).toBeNull();
  });
});

describe("getSuggestedLanguage", () => {
  it("uses the first browser language the site supports", () => {
    browserLanguages("fr-FR", "es-AR", "en");
    expect(getSuggestedLanguage("pt")).toBe("es");
  });

  it("suggests nothing for the current language, unsupported ones or after a choice", () => {
    browserLanguages("pt-BR", "en");
    expect(getSuggestedLanguage("pt")).toBeNull();
    browserLanguages("fr-FR");
    expect(getSuggestedLanguage("pt")).toBeNull();
    browserLanguages("en-US");
    saveLanguage("pt");
    expect(getSuggestedLanguage("pt")).toBeNull();
  });
});
