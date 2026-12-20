import { expect, test } from "@playwright/test";

// Runs only against a deployment (E2E_BASE_URL), with the real Last.fm behind
// the /api/lastfm proxy. Kept to checks that don't depend on any user's data.
test.describe("Deploy @deployed", () => {
  for (const path of ["/assets/nao-existe-123.js", "/nao-existe.txt", "/.well-known/nao-existe"]) {
    test(`${path} é 404, não o HTML da home`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(404);
    });
  }

  test("a função do Spotify devolve só um token temporário", async ({ request }) => {
    const response = await request.get("/api/spotify-token");
    expect(response.status()).toBe(200);
    const body = await response.json();
    // Compared as booleans, so a failure never prints the token in the CI log
    expect(Object.keys(body).sort()).toEqual(["access_token", "expires_in"]);
    expect(body.access_token.length > 0 && body.expires_in > 0).toBe(true);
  });

  test("o proxy do Last.fm responde e não aceita POST", async ({ request }) => {
    const missing = await request.get(
      "/api/lastfm/?method=user.getinfo&user=usuario-que-nao-existe-e2e-9x7&format=json",
    );
    expect(missing.status()).toBe(404);
    expect(await missing.json()).toMatchObject({ error: 6 });

    const post = await request.post("/api/lastfm/");
    expect(post.status()).toBe(405);
  });

  test("usuário inexistente mostra o aviso traduzido", async ({ page }) => {
    await page.goto("/");

    await page.getByLabel("Nome do usuário").fill("usuario-que-nao-existe-e2e-9x7");
    await page.getByRole("button", { name: "Gerar" }).click();

    await expect(page.getByRole("alert").filter({ hasText: "Usuário não encontrado" })).toBeVisible();
  });
});
