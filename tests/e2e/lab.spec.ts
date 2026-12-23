import { expect, test } from "@playwright/test";
import { LAB_EXPERIMENTS } from "../../src/constants/lab";
import { mockLastFm, ROAST, seedStorage, USERS } from "./fixtures/lastfm";

test.describe("Lab", () => {
  test.beforeEach(async ({ page }) => {
    await seedStorage(page);
  });

  test("a página do Lab leva a cada experimento", async ({ page }) => {
    await mockLastFm(page);
    for (const { path } of LAB_EXPERIMENTS) {
      await page.goto("/lab");
      await page.getByRole("main").locator(`a[href="${path}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole("main").locator("form")).toBeVisible();
    }
  });

  test("gera a imagem de compatibilidade entre dois usuários", async ({ page }) => {
    await mockLastFm(page);
    await page.goto("/lab/compatibility");

    await page.getByLabel("Você", { exact: true }).fill(USERS.active);
    await page.getByLabel("Comparar com").fill(USERS.sparse);
    await page.getByRole("button", { name: "Comparar" }).click();

    const image = page.getByRole("img", { name: /Compatibilidade musical entre rj e pouco: \d+%/ });
    await expect(image).toBeVisible();
    expect(
      await image.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]),
    ).toEqual([1080, 1350]);
  });

  test("gera a imagem do roast, com o texto no alt", async ({ page }) => {
    await mockLastFm(page);
    await page.goto("/lab/roast");

    await page.getByLabel("Usuário do Last.fm").fill(USERS.active);
    await page.getByLabel("Período").selectOption("1month");
    const request = page.waitForRequest("**/api/roast?**");
    await page.getByRole("button", { name: "Me zoa" }).click();
    expect(new URL((await request).url()).searchParams.get("period")).toBe("1month");

    const image = page.getByRole("img", { name: ROAST.closing });
    await expect(image).toBeVisible();
    expect(
      await image.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]),
    ).toEqual([1080, 1350]);
  });

  test("avisa quando o usuário do roast não existe", async ({ page }) => {
    await mockLastFm(page);
    await page.goto("/lab/roast");

    await page.getByLabel("Usuário do Last.fm").fill(USERS.missing);
    await page.getByRole("button", { name: "Me zoa" }).click();

    await expect(page.getByText("Usuário não encontrado")).toBeVisible();
  });
});
