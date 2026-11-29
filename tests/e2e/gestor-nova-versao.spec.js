const { test, expect } = require("@playwright/test");
const { loginMaster, onboardRestaurant, uniqueKey } = require("./helpers/v1.9-fixtures.cjs");

// Site publicado de novo: o Gestor (e o app PDV, que abre o Gestor) mostra o
// aviso "Nova versão do sistema" e atualiza sozinho — sem poder fechar. Se a
// pessoa estiver digitando, espera ela terminar.
// O servidor local não põe "?v=" nos arquivos; aqui a página carregada recebe
// ?v=antigo e a conferência seguinte vê ?v=novo (como depois de publicar).
test("Nova versão do sistema: aviso obrigatório e atualiza sozinho", async ({ page }) => {
  test.setTimeout(150_000);
  const master = await loginMaster();
  const restaurant = await onboardRestaurant(master.api, { key: uniqueKey("versao"), name: "Restaurante Versao", ownerPassword: "OwnerVersao123!" });
  await master.api.dispose();
  let published = "antigo";
  let documentLoads = 0;
  await page.route((url) => url.pathname === "/admin/", async (route) => {
    const response = await route.fetch();
    const isDocument = route.request().resourceType() === "document";
    if (isDocument) documentLoads += 1;
    const version = isDocument ? "antigo" : published;
    const html = (await response.text()).replace('href="/admin/gestor-shell.css"', `href="/admin/gestor-shell.css?v=${version}"`);
    await route.fulfill({ response, body: html });
  });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `127.35.${Math.floor(Math.random() * 200)}.9` });
  await page.goto("/admin/login.html?next=%2Fadmin%2F");
  await page.locator('input[name="identifier"]').fill(restaurant.ownerLogin);
  await page.locator('input[name="password"]').fill(restaurant.ownerPassword);
  await page.locator("[data-admin-login-submit]").click();
  await page.waitForURL(/\/admin\/(\?|$)/);
  await page.waitForLoadState("networkidle");
  const banner = page.locator("[data-site-update-banner]");

  // Nada publicado: sem aviso.
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await page.waitForTimeout(800);
  await expect(banner).toHaveCount(0);

  // Publicou: aviso com contagem, sem botão de fechar.
  published = "novo";
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(banner).toContainText("Nova versão do sistema");
  await expect(banner).toContainText(/atualiza sozinha em \d+ s/);
  await expect(banner.locator("button")).toHaveCount(1);
  await page.screenshot({ path: "test-results/nova-versao-aviso.png" });

  // Digitando: espera terminar.
  await page.evaluate(() => {
    const input = document.createElement("input");
    input.setAttribute("data-teste-digitando", "");
    input.value = "Sem cebolinha";
    document.body.appendChild(input);
    input.focus();
  });
  await expect(banner).toContainText("assim que você terminar", { timeout: 40_000 });
  const loadsBefore = documentLoads;
  await page.waitForTimeout(2500);
  expect(documentLoads).toBe(loadsBefore);

  // Terminou: atualiza sozinho.
  published = "antigo";
  await page.evaluate(() => document.querySelector("[data-teste-digitando]").blur());
  await expect.poll(() => documentLoads, { timeout: 10_000 }).toBeGreaterThan(loadsBefore);
  await page.waitForLoadState("networkidle");
  await expect(page.locator("[data-site-update-banner]")).toHaveCount(0);
});

test("Nova versão do sistema: botão Atualizar agora", async ({ page }) => {
  test.setTimeout(90_000);
  const master = await loginMaster();
  const restaurant = await onboardRestaurant(master.api, { key: uniqueKey("versao2"), name: "Restaurante Versao Dois", ownerPassword: "OwnerVersao123!" });
  await master.api.dispose();
  let documentLoads = 0;
  await page.route((url) => url.pathname === "/admin/", async (route) => {
    const response = await route.fetch();
    const isDocument = route.request().resourceType() === "document";
    if (isDocument) documentLoads += 1;
    const html = (await response.text()).replace('src="/admin/admin.js"', `src="/admin/admin.js?v=${isDocument ? "a1" : "b2"}"`);
    await route.fulfill({ response, body: html });
  });
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `127.36.${Math.floor(Math.random() * 200)}.9` });
  await page.goto("/admin/login.html?next=%2Fadmin%2F");
  await page.locator('input[name="identifier"]').fill(restaurant.ownerLogin);
  await page.locator('input[name="password"]').fill(restaurant.ownerPassword);
  await page.locator("[data-admin-login-submit]").click();
  await page.waitForURL(/\/admin\/(\?|$)/);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  const banner = page.locator("[data-site-update-banner]");
  await expect(banner).toBeVisible();
  const before = documentLoads;
  await banner.getByRole("button", { name: "Atualizar agora" }).click();
  await expect.poll(() => documentLoads, { timeout: 10_000 }).toBeGreaterThan(before);
});
