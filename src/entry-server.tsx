/* eslint-disable react-refresh/only-export-components -- build-only module, never hot reloaded */
// Build-time entry: renders each page to HTML so crawlers get real content
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import i18n from "./i18n";
import { Language, getBasename, localizePath } from "./i18n/languages";
import { AppRoutes } from "./router/Router";
import { preloadPage } from "./router/pages";

export { LANGUAGES, localizePath } from "./i18n/languages";
export { PAGE_META, SITE_URL, getAlternates, getCanonicalUrl, getPageMeta } from "./constants/seo";

export const render = async (path: string, language: Language): Promise<string> => {
  await i18n.changeLanguage(language);
  await preloadPage(path);

  return renderToString(
    <QueryClientProvider client={new QueryClient()}>
      <StaticRouter basename={getBasename(language)} location={localizePath(path, language)}>
        <AppRoutes />
      </StaticRouter>
    </QueryClientProvider>,
  );
};
