"use strict";

// Liga cada avaliação aos pedidos do mesmo cliente (mesmo restaurante), para
// o Gestor mostrar em "Detalhes" o número do pedido e o telefone.
// Procura pela conta do cliente (customerKey), depois pelo telefone e por fim
// pelo e-mail. O pedido "da avaliação" é o último feito antes de avaliar.

const MAX_LINKED_ORDERS = 5;

const phoneKey = (value) => {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  return digits.length >= 10 ? digits : "";
};

const emailKey = (value) => String(value || "").trim().toLowerCase();

const buildWhatsappUrl = (phone) => {
  const digits = phoneKey(phone);
  return digits ? `https://wa.me/55${digits}` : "";
};

const toTime = (value) => {
  const time = new Date(value || 0).getTime();
  return Number.isFinite(time) ? time : 0;
};

const findCustomerForReview = (review, customers) => {
  const byKey = review.customerKey && customers.find((customer) => customer.customerKey === review.customerKey);
  if (byKey) return byKey;
  const phone = phoneKey(review.customerPhone || review.customerContact);
  const byPhone = phone && customers.find((customer) => phoneKey(customer.customerPhone) === phone);
  if (byPhone) return byPhone;
  const email = emailKey(review.customerEmail);
  return (email && customers.find((customer) => emailKey(customer.customerEmail) === email)) || null;
};

const summarizeOrder = (order) => ({
  publicId: String(order.publicId || ""),
  createdAt: order.createdAt || "",
  totalAmount: Number(order.totalAmount || 0),
  status: String(order.status || ""),
  orderType: String(order.orderType || ""),
  fulfillmentMode: String(order.fulfillmentMode || ""),
});

const isCancelledOrder = (order) => /cancel/i.test(String(order?.status || ""));

// Avaliação nova: só com pedido feito no sistema, do mesmo cliente e do mesmo
// restaurante (customers já vem só do restaurante da requisição). Se o site
// mandar um pedido, ele precisa ser deste cliente; senão, o último pedido
// (não cancelado) do cliente.
const findOrderForNewReview = (customers = [], session = {}, requestedOrderId = "") => {
  const customer = findCustomerForReview(
    { customerKey: session.customerKey, customerPhone: session.phone, customerEmail: session.email },
    customers
  );
  const orders = (customer?.orders || [])
    .filter((order) => !isCancelledOrder(order))
    .sort((left, right) => toTime(right.createdAt) - toTime(left.createdAt));
  const wanted = String(requestedOrderId || "").replace(/^#/, "").trim();
  if (wanted) return orders.find((order) => order.publicId === wanted || order.id === wanted) || null;
  return orders[0] || null;
};

const attachReviewOrders = (reviews = [], customers = []) =>
  reviews.map((review) => {
    const customer = findCustomerForReview(review, customers);
    const phone = review.customerPhone || customer?.customerPhone || "";
    const orders = (customer?.orders || [])
      .slice()
      .sort((left, right) => toTime(right.createdAt) - toTime(left.createdAt));
    const reviewTime = toTime(review.createdAt);
    // O pedido gravado junto com a avaliação vale mais que o palpite pela data.
    const storedId = String(review.metadata?.orderPublicId || "");
    const stored = storedId ? orders.find((order) => order.publicId === storedId) : null;
    const related =
      stored ||
      (storedId
        ? { publicId: storedId, createdAt: review.metadata?.orderCreatedAt || "", totalAmount: Number(review.metadata?.orderTotal || 0), status: "" }
        : orders.find((order) => toTime(order.createdAt) <= reviewTime) || null);
    return {
      ...review,
      linkedPhone: phone,
      linkedWhatsappUrl: buildWhatsappUrl(phone),
      linkedOrder: related ? summarizeOrder(related) : null,
      linkedOrders: orders.slice(0, MAX_LINKED_ORDERS).map(summarizeOrder),
      linkedOrdersCount: orders.length,
    };
  });

module.exports = { attachReviewOrders, findCustomerForReview, findOrderForNewReview, phoneKey };
