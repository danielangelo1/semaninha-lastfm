import { expect, test } from "@playwright/test";
import { mockLastFm, seedStorage } from "./fixtures/lastfm";

// External scripts are blocked here, so the SDK falls back to its fixed IDs:
// this checks the wiring, not whether ads are filled
const slots = (page: import("@playwright/test").Page) =>
  page.locator('.ad-slot > [id^="ezoic-pub-ad-placeholder-"]');

test.describe("Anúncios", () => {
  test.beforeEach(async ({ page }) => {
    await mockLastFm(page);
    await seedStorage(page);
  });

  test("carrega o consentimento antes dos anúncios, uma vez só", async ({ page }) => {
    const requested: string[] = [];
    page.on("request", (request) => requested.push(request.url()));
    await page.goto("/");
    await expect(slots(page)).toHaveCount(1, { timeout: 15_000 });

    const sources = await page
      .locator("script[src]")
      .evaluateAll((scripts) => scripts.map((script) => (script as HTMLScriptElement).src));
    const ads = sources.filter((src) => /gatekeeperconsent|ezojs|ezoicanalytics/.test(src));
    expect(ads).toHaveLength(4);
    expect(ads[0]).toContain("cmp.gatekeeperconsent.com");
    expect(ads[1]).toContain("the.gatekeeperconsent.com");
    expect(ads.findIndex((src) => src.includes("sa.min.js"))).toBeGreaterThan(1);
    expect(requested.filter((url) => url.includes("adsbygoogle"))).toEqual([]);
  });

  test("troca os espaços ao navegar e não mostra nenhum na privacidade", async ({ page }) => {
    await page.goto("/about");
    await expect(slots(page)).toHaveCount(2, { timeout: 15_000 });

    const footer = page.getByRole("contentinfo");
    await footer.locator('a[href$="/privacy"]').click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(slots(page)).toHaveCount(0);

    await footer.locator('a[href$="/about"]').click();
    await expect(slots(page)).toHaveCount(2, { timeout: 15_000 });
  });
});
