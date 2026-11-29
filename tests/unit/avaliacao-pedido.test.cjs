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
