const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../../public/scripts/core.js");

test("creates a well-formed service order and sequential code", () => {
  const result = core.createOrder({ customerId: "c1", type: "Celular", brand: "Samsung", model: "S23", issue: "Tela quebrada", quoteAmount: 350 }, [{ code: "OC-26-1044" }], new Date("2026-12-24T12:00:00Z"));
  assert.equal(result.ok, true);
  assert.equal(result.order.code, "OC-26-1045");
  assert.equal(result.order.quote.amount, 350);
  assert.equal(result.order.status, "received");
  assert.equal(result.order.assignedTo, "Equipe da oficina");
});

test("rejects incomplete orders with field-level errors", () => {
  const result = core.createOrder({ customerId: "", type: "", brand: "", model: "", issue: "" });
  assert.equal(result.ok, false);
  assert.ok(result.errors.customerId);
  assert.ok(result.errors.issue);
});

test("rejects negative and non-numeric initial quotes", () => {
  const input = { customerId: "c1", type: "Celular", brand: "Samsung", model: "S23", issue: "Tela quebrada" };
  assert.equal(core.createOrder({ ...input, quoteAmount: "-20" }).errors.quoteAmount, "Informe um orçamento igual ou maior que zero.");
  assert.equal(core.createOrder({ ...input, quoteAmount: "inválido" }).ok, false);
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

test("declining a sent quote cancels the order and records the reason in history", () => {
  const now = new Date("2026-12-24T12:00:00Z");
  const order = { status: "awaiting_approval", quote: { amount: 200, status: "sent" }, timeline: [] };
  const declined = core.declineQuote(order, now);
  assert.equal(declined.ok, true);
  assert.equal(declined.order.status, "canceled");
  assert.equal(declined.order.quote.status, "declined");
  assert.equal(declined.order.timeline.at(-1).title, "Orçamento recusado");
  assert.equal(order.status, "awaiting_approval");
  assert.equal(core.declineQuote({ ...order, status: "repairing" }, now).ok, false);
});

test("blocks invalid status changes and records valid transitions", () => {
  const order = { status: "received", quote: { amount: 0, status: "pending" }, timeline: [] };
  assert.equal(core.transitionOrder(order, "delivered").ok, false);
  const result = core.transitionOrder(order, "diagnosing", new Date("2026-12-24T12:00:00Z"));
  assert.equal(result.ok, true);
  assert.equal(result.order.timeline.length, 1);
});

test("records and updates a diagnosis only while an order is in analysis", () => {
  const now = new Date("2026-12-24T12:00:00Z");
  const order = { status: "diagnosing", diagnosis: "", timeline: [] };
  const recorded = core.recordDiagnosis(order, "  Conector   USB-C danificado. ", now);
  assert.equal(recorded.ok, true);
  assert.equal(recorded.order.diagnosis, "Conector USB-C danificado.");
  assert.equal(recorded.order.timeline[0].title, "Diagnóstico registrado");
  const updated = core.recordDiagnosis(recorded.order, "Trocar conector e testar carga.", now);
  assert.equal(updated.order.timeline[1].title, "Diagnóstico atualizado");
  assert.equal(core.recordDiagnosis(order, "   ", now).ok, false);
  assert.equal(core.recordDiagnosis({ ...order, status: "ready" }, "Diagnóstico", now).ok, false);
});

test("requires payment before delivery", () => {
  const order = { status: "ready", quote: { amount: 250, status: "approved" }, payment: { status: "pending" }, timeline: [] };
  assert.equal(core.transitionOrder(order, "delivered").ok, false);
  const paid = core.markPaid(order, "Pix");
  assert.equal(core.transitionOrder(paid.order, "delivered").ok, true);
});

test("allows delivery without payment for a zero-value order", () => {
  const order = { status: "ready", quote: { amount: 0 }, payment: { status: "pending" }, timeline: [] };
  assert.equal(core.transitionOrder(order, "delivered").ok, true);
});

test("records payment once and calculates current-month revenue", () => {
  const now = new Date("2026-12-24T12:00:00Z");
  const order = { id: "o1", status: "repairing", quote: { amount: 420 }, payment: { status: "pending" }, timeline: [], createdAt: now.toISOString() };
  const paid = core.markPaid(order, "Cartão", now);
  assert.equal(paid.ok, true);
  assert.equal(paid.order.payment.paidAt, now.toISOString());
  assert.equal(core.markPaid(paid.order, "Cartão", now).ok, false);
  const metrics = core.getMetrics([paid.order], now);
  assert.equal(metrics.revenue, 420);
  assert.equal(metrics.activeCount, 1);
});

test("blocks payment after delivery", () => {
  const order = { status: "delivered", quote: { amount: 100 }, payment: { status: "pending" }, timeline: [] };
  assert.equal(core.markPaid(order).ok, false);
});

test("searches by order, device, customer, and phone", () => {
  const order = { code: "OC-26-1041", device: { model: "iPhone 14", brand: "Apple", type: "Celular" }, issue: "Não carrega" };
  assert.equal(core.matchesQuery(order, { name: "Camila Alves", phone: "11999990000" }, "Camila"), true);
  assert.equal(core.matchesQuery(order, { name: "Camila Alves", phone: "11999990000" }, "iPhone"), true);
  assert.equal(core.matchesQuery(order, { name: "Camila Alves", phone: "11999990000" }, "inexistente"), false);
});

test("validates backup references, statuses, and numeric amounts", () => {
  const valid = {
    shop: { name: "Oficina" },
    customers: [{ id: "c1", name: "Cliente", phone: "11999990000" }],
    orders: [{ id: "o1", code: "OC-26-1041", customerId: "c1", status: "received", device: { type: "Celular", brand: "Apple", model: "iPhone" }, quote: { amount: 0 }, payment: { status: "pending" }, timeline: [], attachments: [] }],
    services: [{ id: "s1", name: "Diagnóstico", price: 0 }],
  };
  assert.equal(core.validateSnapshot(valid).ok, true);
  assert.equal(core.validateSnapshot({ ...valid, orders: [{ ...valid.orders[0], status: "canceled", quote: { amount: 200, status: "declined" } }] }).ok, true);
  assert.match(core.validateSnapshot({ ...valid, orders: [{ ...valid.orders[0], customerId: "missing" }] }).error, /sem um cliente/);
  assert.match(core.validateSnapshot({ ...valid, orders: [{ ...valid.orders[0], status: "unknown" }] }).error, /status desconhecido/);
});
