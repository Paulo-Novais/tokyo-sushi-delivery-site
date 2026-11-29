const path = require("node:path");
const fs = require("node:fs");
const { test, expect } = require("@playwright/test");
const {
  baseURL,
  createApiContext,
  createCustomerApiContext,
  hostForKey,
  loginMaster,
  loginTenantOwner,
  onboardRestaurant,
  orderPayload,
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
  const owner = await loginTenantOwner(restaurant);
  await owner.api.post("/api/admin/settings/save", { data: { settings: { businessSchedule: { acceptOrdersOutsideHours: true } } } });
  await owner.api.dispose();
  const label = `rv${Date.now().toString(36)}`;

  // Sem login: não avalia.
  const anonymous = await createApiContext({ host });
  expect((await anonymous.post("/api/reviews", { data: { name: "X", rating: 5, message: "sem login" } })).status()).toBe(401);
  await anonymous.dispose();

  // Logado mas sem pedido: não avalia.
  const customer = await createCustomerApiContext({ host, label, name: "Leandro Teste" });
  const noOrder = await customer.post("/api/reviews", { data: { name: "Leandro Teste", rating: 3, message: "ainda sem pedido" } });
  expect(noOrder.status(), await noOrder.text()).toBe(409);
  expect((await noOrder.json()).errorCode).toBe("review_order_required");

  // Faz o pedido e avalia: a avaliação fica ligada ao pedido.
  const created = await customer.post("/api/orders/create", {
    headers: { Origin: baseURL, Referer: `${baseURL}/` },
    data: orderPayload(label),
  });
  expect(created.status(), await created.text()).toBe(200);
  const order = (await created.json()).order;
  const orderId = order.publicId || order.id;
  const sent = await customer.post("/api/reviews", {
    data: { name: "Nome trocado no navegador", contact: "(21) 90000-0000", rating: 3, message: "Demorou para responder no WhatsApp.", metadata: { orderPublicId: "FALSO" } },
  });
  expect(sent.status(), await sent.text()).toBe(200);
  await customer.dispose();

  // No site: aparece, com o nome da conta (não o que o navegador mandou).
  const publicList = await createApiContext({ host });
  const listed = JSON.stringify(await (await publicList.get("/api/reviews")).json());
  await publicList.dispose();
  expect(listed).toContain("Demorou para responder no WhatsApp.");
  expect(listed).not.toContain("Nome trocado no navegador");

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
  const card = page.locator(".admin-review-card").filter({ hasText: "Demorou para responder" });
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
  await expect(card).toContainText("Publicada");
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
