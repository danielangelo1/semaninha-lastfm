import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getAlternates, getCanonicalUrl, getPageMeta } from "../constants/seo";
import { useLanguage } from "./useLanguage";

const setAttribute = (selector: string, attribute: string, value: string) => {
  document.head.querySelector(selector)?.setAttribute(attribute, value);
};

/** Keeps the title, description, canonical and hreflang links in sync on client-side navigation */
export const usePageMeta = (): void => {
  const { pathname } = useLocation();
  const language = useLanguage();

  useEffect(() => {
    const { path, title, description } = getPageMeta(pathname, language);
    const url = getCanonicalUrl(path, language);

    document.title = title;
    setAttribute('meta[name="description"]', "content", description);
    setAttribute('link[rel="canonical"]', "href", url);
    setAttribute('meta[property="og:url"]', "content", url);
    getAlternates(path).forEach(({ hreflang, href }) =>
      setAttribute(`link[rel="alternate"][hreflang="${hreflang}"]`, "href", href),
    );
  }, [pathname, language]);
};
