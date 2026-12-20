import { expect, test, type Page } from "@playwright/test";
import { getCanonicalUrl, getPageMeta } from "../../src/constants/seo";
import { mockLastFm, seedStorage } from "./fixtures/lastfm";

const languageLink = (page: Page, name: string) =>
  page.getByRole("banner").getByRole("link", { name, exact: true });

test.describe("Idiomas", () => {
  test.beforeEach(async ({ page }) => {
    await mockLastFm(page);
    await seedStorage(page);
  });

  test("a URL define o idioma, inclusive nos links internos", async ({ page }) => {
    await page.goto("/es");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveTitle(getPageMeta("/", "es").title);

    await page.getByRole("banner").getByRole("link", { name: "Cómo usar" }).click();

    await expect(page).toHaveURL(/\/es\/how-to-use$/);
    await expect(page).toHaveTitle(getPageMeta("/how-to-use", "es").title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      getCanonicalUrl("/how-to-use", "es"),
    );
  });

  test("trocar o idioma mantém a página e é lembrado ao voltar", async ({ page }) => {
    await page.goto("/about");
    await languageLink(page, "English").click();
    await expect(page).toHaveURL(/\/en\/about$/);
    await expect(page).toHaveTitle(getPageMeta("/about", "en").title);

    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByLabel("Username")).toBeVisible();

    // And it's possible to go back to Portuguese
    await languageLink(page, "Português").click();
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect(page.getByLabel("Nome do usuário")).toBeVisible();
  });

  test.describe("navegador em espanhol", () => {
    test.use({ locale: "es-MX" });

    test("recebe só uma sugestão, sem ser redirecionado", async ({ page }) => {
      await page.goto("/about");

      // Redirecting would send Googlebot away from the Portuguese pages
      await expect(page).toHaveTitle(getPageMeta("/about", "pt").title);
      await expect(page).toHaveURL(/\/about$/);

      await page.getByRole("complementary").getByRole("link").click();
      await expect(page).toHaveURL(/\/es\/about$/);
    });
  });
});
