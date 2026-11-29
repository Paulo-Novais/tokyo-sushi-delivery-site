const path = require("node:path");
const fs = require("node:fs");
const { test, expect } = require("@playwright/test");
const {
  createApiContext,
  createPublicOrder,
  hostForKey,
  loginMaster,
  onboardRestaurant,
  uniqueKey,
} = require("./helpers/v1.9-fixtures.cjs");

// Avaliações no Gestor: estrelas da nota em amarelo e o resto em branco;
// cartão e "Detalhes" com o número do pedido e o telefone do cliente.
const outDir = process.env.SHOTS_DIR || path.join(process.cwd(), "test-results", "avaliacoes");
fs.mkdirSync(outDir, { recursive: true });

test("Avaliações: estrelas amarelas, pedido e telefone em Detalhes", async ({ page }) => {
  test.setTimeout(150_000);
  const master = await loginMaster();
  const restaurant = await onboardRestaurant(master.api, { key: uniqueKey("avaliar"), name: "Restaurante Avaliado", ownerPassword: "OwnerAvaliar123!" });
  await master.api.dispose();
  const host = hostForKey(restaurant.key);
  const order = await createPublicOrder({ host, label: `rv${Date.now().toString(36)}` });
  const orderId = order.publicId || order.id;

  const publicApi = await createApiContext({ host });
  const sent = await publicApi.post("/api/reviews", {
    data: { name: "Leandro Teste", contact: "(11) 96666-1111", rating: 3, message: "Demorou para responder no WhatsApp." },
  });
  expect(sent.status(), await sent.text()).toBe(200);
  await publicApi.dispose();

  const theme = process.env.AVALIACOES_TEMA || "dark";
  await page.addInitScript((value) => {
    try { localStorage.setItem("tokyo_admin_theme", value); } catch {}
  }, theme);
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `127.37.${Math.floor(Math.random() * 200)}.9` });
  await page.goto("/admin/login.html?next=%2Fadmin%2F");
  await page.locator('input[name="identifier"]').fill(restaurant.ownerLogin);
  await page.locator('input[name="password"]').fill(restaurant.ownerPassword);
  await page.locator("[data-admin-login-submit]").click();
  await page.waitForLoadState("networkidle");
  await page.goto("/admin/?section=reviews");
  const card = page.locator(".admin-review-card").filter({ hasText: "Leandro Teste" });
  await expect(card).toBeVisible();

  // 3 de 5: três amarelas e duas brancas.
  const stars = card.locator("[data-review-stars] .gx-rv-star");
  await expect(stars).toHaveCount(5);
  await expect(card.locator("[data-review-stars] .gx-rv-star.is-on")).toHaveCount(3);
  const colors = await stars.evaluateAll((list) => list.map((star) => getComputedStyle(star).color));
  expect(colors.slice(0, 3)).toEqual(Array(3).fill("rgb(250, 204, 21)"));
  expect(new Set(colors.slice(3)).size).toBe(1);
  expect(colors[3]).not.toBe("rgb(250, 204, 21)");

  // Cartão: telefone e pedido.
  await expect(card.locator("[data-review-contact]")).toContainText("(11) 96666-1111");
  await expect(card.locator("[data-review-order]")).toHaveText(`Pedido #${orderId}`);
  await page.screenshot({ path: path.join(outDir, `avaliacoes-lista-${theme}.png`) });

  // Detalhes: pedido da avaliação, telefone e WhatsApp.
  await card.getByRole("button", { name: "Detalhes" }).click();
  const detail = card.locator("[data-review-inline-detail] [data-review-order-card]");
  await expect(detail).toBeVisible();
  await expect(detail.locator("[data-review-detail-order]")).toHaveText(`#${orderId}`);
  await expect(detail.locator("[data-review-detail-phone]")).toHaveText("(11) 96666-1111");
  await expect(detail.getByRole("link", { name: "Chamar no WhatsApp" })).toHaveAttribute("href", "https://wa.me/5511966661111");
  await card.scrollIntoViewIfNeeded();
  await card.screenshot({ path: path.join(outDir, `avaliacoes-detalhes-${theme}.png`) });

  // Clicar de novo fecha.
  await card.getByRole("button", { name: "Fechar detalhes" }).click();
  await expect(card.locator("[data-review-inline-detail]")).toHaveCount(0);
});
