const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../core.js");

test("creates a well-formed service order and sequential code", () => {
  const result = core.createOrder({ customerId: "c1", type: "Celular", brand: "Samsung", model: "S23", issue: "Tela quebrada", quoteAmount: 350 }, [{ code: "OC-26-1044" }], new Date("2026-12-24T12:00:00Z"));
  assert.equal(result.ok, true);
  assert.equal(result.order.code, "OC-26-1045");
  assert.equal(result.order.quote.amount, 350);
  assert.equal(result.order.status, "received");
});

test("rejects incomplete orders with field-level errors", () => {
  const result = core.createOrder({ customerId: "", type: "", brand: "", model: "", issue: "" });
  assert.equal(result.ok, false);
  assert.ok(result.errors.customerId);
  assert.ok(result.errors.issue);
});

test("enforces approval before repair when a quote exists", () => {
  const order = { status: "awaiting_approval", quote: { amount: 200, status: "sent" }, timeline: [] };
  const denied = core.transitionOrder(order, "repairing", new Date("2026-12-24T12:00:00Z"));
  assert.equal(denied.ok, false);
  const approved = core.approveQuote(order, new Date("2026-12-24T12:00:00Z"));
  assert.equal(approved.ok, true);
  assert.equal(approved.order.quote.status, "approved");
  assert.equal(approved.order.status, "repairing");
});

test("blocks invalid status changes and records valid transitions", () => {
  const order = { status: "received", quote: { amount: 0, status: "pending" }, timeline: [] };
  assert.equal(core.transitionOrder(order, "delivered").ok, false);
  const result = core.transitionOrder(order, "diagnosing", new Date("2026-12-24T12:00:00Z"));
  assert.equal(result.ok, true);
  assert.equal(result.order.timeline.length, 1);
});

test("requires payment before delivery", () => {
  const order = { status: "ready", quote: { amount: 250, status: "approved" }, payment: { status: "pending" }, timeline: [] };
  assert.equal(core.transitionOrder(order, "delivered").ok, false);
  const paid = core.markPaid(order, "Pix");
  assert.equal(core.transitionOrder(paid.order, "delivered").ok, true);
});

test("records payment once and calculates current-month revenue", () => {
  const now = new Date("2026-12-24T12:00:00Z");
  const order = { id: "o1", status: "repairing", quote: { amount: 420 }, payment: { status: "pending" }, timeline: [], createdAt: now.toISOString() };
  const paid = core.markPaid(order, "Cartão", now);
  assert.equal(paid.ok, true);
  assert.equal(core.markPaid(paid.order, "Cartão", now).ok, false);
  const metrics = core.getMetrics([paid.order], now);
  assert.equal(metrics.revenue, 420);
  assert.equal(metrics.activeCount, 1);
});

test("searches by order, device, customer, and phone", () => {
  const order = { code: "OC-26-1041", device: { model: "iPhone 14", brand: "Apple", type: "Celular" }, issue: "Não carrega" };
  assert.equal(core.matchesQuery(order, { name: "Camila Alves", phone: "11999990000" }, "Camila"), true);
  assert.equal(core.matchesQuery(order, { name: "Camila Alves", phone: "11999990000" }, "iPhone"), true);
  assert.equal(core.matchesQuery(order, { name: "Camila Alves", phone: "11999990000" }, "inexistente"), false);
});
