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

const attachReviewOrders = (reviews = [], customers = []) =>
  reviews.map((review) => {
    const customer = findCustomerForReview(review, customers);
    const phone = review.customerPhone || customer?.customerPhone || "";
    const orders = (customer?.orders || [])
      .slice()
      .sort((left, right) => toTime(right.createdAt) - toTime(left.createdAt));
    const reviewTime = toTime(review.createdAt);
    const related = orders.find((order) => toTime(order.createdAt) <= reviewTime) || null;
    return {
      ...review,
      linkedPhone: phone,
      linkedWhatsappUrl: buildWhatsappUrl(phone),
      linkedOrder: related ? summarizeOrder(related) : null,
      linkedOrders: orders.slice(0, MAX_LINKED_ORDERS).map(summarizeOrder),
      linkedOrdersCount: orders.length,
    };
  });

module.exports = { attachReviewOrders, findCustomerForReview, phoneKey };
