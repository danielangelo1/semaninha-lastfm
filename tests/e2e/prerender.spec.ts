import { expect, test } from "@playwright/test";
import { getAlternates, getCanonicalUrl, PAGE_META, SITE_URL } from "../../src/constants/seo";
import { LANGUAGES, localizePath } from "../../src/i18n/languages";

// Checks the raw HTML (no JavaScript), which is what crawlers and the AdSense
// review read first. Locally `vite preview` doesn't serve clean URLs, so ask for
// the .html file; on a deployment, Vercel's cleanUrls serves the clean path.
const isDeployed = !!process.env.E2E_BASE_URL;
const htmlPath = (path: string) => (path === "/" || isDeployed ? path : `${path}.html`);

test.describe("HTML pré-renderizado @smoke", () => {
  for (const { code, htmlLang } of LANGUAGES) {
    for (const page of PAGE_META) {
      const path = localizePath(page.path, code);

      test(`${path} já vem com conteúdo e metadados próprios`, async ({ request }) => {
        const response = await request.get(htmlPath(path));
        expect(response.status()).toBe(200);
        const html = await response.text();

        expect(html).toContain(`<html lang="${htmlLang}">`);
        expect(html).toContain(`<title>${page[code].title}</title>`);
        expect(html).toContain(`<link rel="canonical" href="${getCanonicalUrl(page.path, code)}"`);
        for (const { hreflang, href } of getAlternates(page.path)) {
          expect(html).toContain(`<link rel="alternate" hreflang="${hreflang}" href="${href}">`);
        }
        // The app markup is in the file, not an empty root
        expect(html).not.toContain('<div id="root"></div>');
        expect(html).toMatch(/<div id="root">(<!--\$-->)?<header>/);
      });
    }
  }

  test("sitemap e llms.txt listam todas as páginas e o robots.txt aponta para o sitemap", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const llms = await (await request.get("/llms.txt")).text();
    expect(llms).toMatch(/^# Semaninha\n/);
    for (const { code } of LANGUAGES) {
      for (const page of PAGE_META) {
        const url = getCanonicalUrl(page.path, code);
        expect(sitemap).toContain(`<loc>${url}</loc>`);
        expect(llms).toContain(`](${url})`);
      }
    }

    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });
});
