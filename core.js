(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.OrdemCertaCore = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const STATUS = Object.freeze({
    received: { label: "Recebido", tone: "slate" },
    diagnosing: { label: "Em análise", tone: "blue" },
    awaiting_approval: { label: "Aguardando aprovação", tone: "amber" },
    repairing: { label: "Em reparo", tone: "violet" },
    ready: { label: "Pronto para retirada", tone: "green" },
    delivered: { label: "Entregue", tone: "gray" },
    canceled: { label: "Cancelado", tone: "red" },
  });

  const NEXT = Object.freeze({
    received: ["diagnosing", "canceled"],
    diagnosing: ["awaiting_approval", "repairing", "canceled"],
    awaiting_approval: ["repairing", "canceled"],
    repairing: ["ready", "canceled"],
    ready: ["delivered"],
    delivered: [],
    canceled: [],
  });

  const money = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;

  function normalizeText(value) {
    return String(value ?? "").trim().replace(/\s+/g, " ");
  }

  function makeCode(orders, now = new Date()) {
    const year = String(now.getFullYear()).slice(-2);
    const max = (orders || []).reduce((value, order) => {
      const found = String(order.code || "").match(/(\d+)$/);
      return found ? Math.max(value, Number(found[1])) : value;
    }, 1040);
    return `OC-${year}-${String(max + 1).padStart(4, "0")}`;
  }

  function createOrder(input, orders = [], now = new Date()) {
    const customerId = normalizeText(input.customerId);
    const type = normalizeText(input.type);
    const brand = normalizeText(input.brand);
    const model = normalizeText(input.model);
    const issue = normalizeText(input.issue);
    const errors = {};
    if (!customerId) errors.customerId = "Escolha um cliente.";
    if (!type) errors.type = "Informe o tipo de equipamento.";
    if (!brand) errors.brand = "Informe a marca.";
    if (!model) errors.model = "Informe o modelo.";
    if (!issue) errors.issue = "Descreva o problema relatado.";
    if (Object.keys(errors).length) return { ok: false, errors };

    const createdAt = now.toISOString();
    const dueAt = input.dueAt ? new Date(`${input.dueAt}T12:00:00`).toISOString() : null;
    const quoteAmount = Math.max(0, money(input.quoteAmount));
    const order = {
      id: `ord_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
      code: makeCode(orders, now),
      customerId,
      device: { type, brand, model, serial: normalizeText(input.serial) },
      issue,
      diagnosis: "",
      status: "received",
      quote: { amount: quoteAmount, status: quoteAmount ? "draft" : "pending" },
      payment: { status: "pending", method: "" },
      createdAt,
      updatedAt: createdAt,
      dueAt,
      assignedTo: normalizeText(input.assignedTo) || "Rafael Mendes",
      observations: normalizeText(input.observations),
      attachments: [],
      timeline: [{ at: createdAt, title: "Equipamento recebido", detail: "Ordem aberta e aguardando análise." }],
    };
    return { ok: true, order };
  }

  function transitionOrder(order, nextStatus, now = new Date()) {
    if (!STATUS[nextStatus]) return { ok: false, error: "Esse status não existe." };
    if (!(NEXT[order.status] || []).includes(nextStatus)) return { ok: false, error: `Não é possível mudar de “${STATUS[order.status]?.label || order.status}” para “${STATUS[nextStatus].label}”.` };
    if (nextStatus === "repairing" && order.quote?.amount > 0 && order.quote?.status !== "approved") {
      return { ok: false, error: "Aprove o orçamento antes de iniciar o reparo." };
    }
    if (nextStatus === "delivered" && order.payment?.status !== "paid") {
      return { ok: false, error: "Registre o pagamento antes de marcar a entrega." };
    }
    const updated = { ...order, status: nextStatus, updatedAt: now.toISOString(), timeline: [...(order.timeline || [])] };
    const details = {
      diagnosing: "Equipamento encaminhado para análise técnica.",
      awaiting_approval: "Orçamento enviado ao cliente para aprovação.",
      repairing: "Serviço técnico iniciado.",
      ready: "Serviço concluído. Equipamento liberado para retirada.",
      delivered: "Equipamento entregue ao cliente.",
      canceled: "Ordem cancelada.",
      received: "Equipamento recebido.",
    };
    updated.timeline.push({ at: now.toISOString(), title: STATUS[nextStatus].label, detail: details[nextStatus] });
    if (nextStatus === "awaiting_approval" && updated.quote) updated.quote = { ...updated.quote, status: "sent" };
    return { ok: true, order: updated };
  }

  function approveQuote(order, now = new Date()) {
    if (order.status !== "awaiting_approval" || order.quote?.status !== "sent") return { ok: false, error: "Este orçamento ainda não está aguardando aprovação." };
    const updated = { ...order, quote: { ...order.quote, status: "approved" }, updatedAt: now.toISOString(), timeline: [...(order.timeline || []), { at: now.toISOString(), title: "Orçamento aprovado", detail: "Cliente aprovou o valor do serviço." }] };
    const transition = transitionOrder(updated, "repairing", now);
    return transition.ok ? transition : { ok: true, order: updated };
  }

  function markPaid(order, method = "Pix", now = new Date()) {
    if (["canceled", "delivered"].includes(order.status) && order.status === "canceled") return { ok: false, error: "Uma ordem cancelada não pode receber pagamento." };
    if (order.payment?.status === "paid") return { ok: false, error: "Este pagamento já está registrado." };
    const updated = { ...order, payment: { status: "paid", method }, updatedAt: now.toISOString(), timeline: [...(order.timeline || []), { at: now.toISOString(), title: "Pagamento registrado", detail: `Pagamento confirmado via ${method}.` }] };
    return { ok: true, order: updated };
  }

  function matchesQuery(order, customer, query) {
    const q = normalizeText(query).toLocaleLowerCase("pt-BR");
    if (!q) return true;
    return [order.code, order.device?.brand, order.device?.model, order.device?.type, order.issue, customer?.name, customer?.phone]
      .some((item) => String(item || "").toLocaleLowerCase("pt-BR").includes(q));
  }

  function getMetrics(orders, now = new Date()) {
    const month = now.getMonth();
    const year = now.getFullYear();
    const active = orders.filter((order) => !["delivered", "canceled"].includes(order.status));
    const paidThisMonth = orders.filter((order) => {
      const date = new Date(order.updatedAt || order.createdAt);
      return order.payment?.status === "paid" && order.status !== "canceled" && date.getMonth() === month && date.getFullYear() === year;
    });
    const pendingQuotes = orders.filter((order) => order.status === "awaiting_approval");
    const ready = orders.filter((order) => order.status === "ready");
    const durations = orders.filter((order) => order.status === "delivered").map((order) => {
      return (new Date(order.updatedAt).getTime() - new Date(order.createdAt).getTime()) / 86400000;
    }).filter((days) => days >= 0);
    const avgDays = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;
    return {
      activeCount: active.length,
      pendingQuoteCount: pendingQuotes.length,
      readyCount: ready.length,
      revenue: paidThisMonth.reduce((sum, order) => sum + money(order.quote?.amount), 0),
      avgDays,
      paidCount: paidThisMonth.length,
      attention: [...pendingQuotes, ...ready],
    };
  }

  function safeId(prefix = "id") {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  return Object.freeze({ STATUS, NEXT, normalizeText, makeCode, createOrder, transitionOrder, approveQuote, markPaid, matchesQuery, getMetrics, safeId });
});
