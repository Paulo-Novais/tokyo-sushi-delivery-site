const test = require("node:test");
const assert = require("node:assert/strict");
const { attachReviewOrders } = require("../../lib/review-order-link.cjs");

const customers = [
  {
    customerKey: "c1",
    customerPhone: "(16) 98184-3555",
    customerEmail: "leo@x.com",
    orders: [
      { publicId: "A100", createdAt: "2026-11-20T20:00:00Z", totalAmount: 50, status: "Entregue" },
      { publicId: "A200", createdAt: "2026-11-25T21:00:00Z", totalAmount: 80, status: "Entregue" },
      { publicId: "A300", createdAt: "2026-11-27T21:00:00Z", totalAmount: 30, status: "Recebido" },
    ],
  },
  { customerKey: "c2", customerPhone: "11 95555-0000", customerEmail: "", orders: [{ publicId: "B1", createdAt: "2026-11-01T10:00:00Z" }] },
];

test("avaliação acha o pedido pelo telefone (com ou sem 55) e pega o último antes de avaliar", () => {
  const [review] = attachReviewOrders([{ id: "r1", customerPhone: "5516981843555", createdAt: "2026-11-26T01:01:00Z" }], customers);
  assert.equal(review.linkedOrder.publicId, "A200");
  assert.equal(review.linkedOrdersCount, 3);
  assert.deepEqual(review.linkedOrders.map((order) => order.publicId), ["A300", "A200", "A100"]);
  assert.equal(review.linkedWhatsappUrl, "https://wa.me/5516981843555");
});

test("avaliação acha pelo contato digitado ou pelo e-mail; sem cliente fica sem pedido", () => {
  const [byContact, byEmail, none] = attachReviewOrders(
    [
      { id: "r2", customerContact: "16 981843555", createdAt: "2026-11-30T00:00:00Z" },
      { id: "r3", customerEmail: "LEO@x.com", createdAt: "2026-11-30T00:00:00Z" },
      { id: "r4", customerPhone: "(21) 90000-0000", createdAt: "2026-11-30T00:00:00Z" },
    ],
    customers
  );
  assert.equal(byContact.linkedOrder.publicId, "A300");
  assert.equal(byEmail.linkedOrder.publicId, "A300");
  assert.equal(none.linkedOrder, null);
  assert.deepEqual(none.linkedOrders, []);
  assert.equal(none.linkedPhone, "(21) 90000-0000");
});

const { findOrderForNewReview } = require("../../lib/review-order-link.cjs");

test("avaliação nova: pega o último pedido não cancelado do cliente; pedido de outro cliente não vale", () => {
  const session = { customerKey: "c1", phone: "(16) 98184-3555", email: "leo@x.com" };
  const withCancel = [
    { ...customers[0], orders: [...customers[0].orders, { publicId: "A400", createdAt: "2026-11-28T21:00:00Z", status: "Cancelado" }] },
    customers[1],
  ];
  assert.equal(findOrderForNewReview(withCancel, session).publicId, "A300");
  assert.equal(findOrderForNewReview(withCancel, session, "#A100").publicId, "A100");
  assert.equal(findOrderForNewReview(withCancel, session, "B1"), null, "pedido de outra pessoa");
  assert.equal(findOrderForNewReview(withCancel, { customerKey: "zz", phone: "(21) 90000-0000" }), null, "sem pedido");
});

test("site só publica avaliação ligada a pedido; dados vêm da sessão, não do navegador", () => {
  const { __test__ } = require("../../lib/review-store.cjs");
  const base = { id: "r", rating: 5, message: "ok", customerName: "a", publishUntil: "2099-01-01T00:00:00Z", createdAt: "2026-11-29T00:00:00Z" };
  assert.equal(__test__.decorateReviewRecord({ ...base, metadata: {} }).status, "unlinked");
  assert.equal(__test__.decorateReviewRecord({ ...base, metadata: {} }).isVisibleNow, false);
  assert.equal(__test__.decorateReviewRecord({ ...base, metadata: { orderPublicId: "A1" } }).status, "published");

  const session = { customerKey: "c1", name: "Leandro", phone: "(16) 98184-3555", email: "leo@x.com", identityId: "id1" };
  assert.throws(() => __test__.buildServerReviewPayload({ rating: 5, message: "m" }, {}), (error) => error.statusCode === 401);
  assert.throws(() => __test__.buildServerReviewPayload({ rating: 5, message: "m" }, { session }), (error) => error.statusCode === 409);
  const payload = __test__.buildServerReviewPayload(
    { name: "Outro nome", contact: "999", rating: 4, message: "m", metadata: { orderPublicId: "FALSO" }, profile: { phone: "000" } },
    { session, linkedOrder: { publicId: "A300", id: "o3", createdAt: "2026-11-27T21:00:00Z", totalAmount: 30 } }
  );
  assert.equal(payload.name, "Leandro");
  assert.equal(payload.profile.phone, "(16) 98184-3555");
  assert.equal(payload.profile.customerKey, "c1");
  assert.equal(payload.metadata.orderPublicId, "A300");
});
