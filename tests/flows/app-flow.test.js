const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

class StubElement {
  constructor(id = "") {
    this.id = id;
    this.value = "";
    this.textContent = "";
    this.innerHTML = "";
    this.dataset = {};
    this.style = {};
    this.children = [];
    this.attributes = {};
    this.hidden = false;
    this.isConnected = true;
    this.handlers = new Map();
    this.queries = new Map();
    this.className = "";
    const classes = new Set();
    this.classList = {
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
      contains: (name) => classes.has(name),
      toggle: (name, force) => {
        const enable = force === undefined ? !classes.has(name) : Boolean(force);
        if (enable) classes.add(name); else classes.delete(name);
        return enable;
      },
    };
  }
  querySelector(selector) {
    if (!this.queries.has(selector)) this.queries.set(selector, new StubElement("modal-focus-target"));
    return this.queries.get(selector);
  }
  querySelectorAll(selector = "") { return this.queries.get(`all:${selector}`) || []; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  removeAttribute(name) { delete this.attributes[name]; }
  getAttribute(name) { return this.attributes[name] ?? null; }
  contains(node) { return node === this || this.children.includes(node); }
  setSelectionRange() {}
  focus() { this.focused = true; }
  appendChild(node) { this.children.push(node); }
  remove() {}
  click() {}
  addEventListener(name, fn) {
    if (!this.handlers.has(name)) this.handlers.set(name, []);
    this.handlers.get(name).push(fn);
  }
  dispatch(name, event = {}) { for (const fn of this.handlers.get(name) || []) fn(event); }
}

function loadApp({ demo = true } = {}) {
  const elements = new Map();
  const listeners = new Map();
  const storage = new Map();
  const downloads = [];
  let storageFailure = false;
  const getElementById = (id) => {
    if (!elements.has(id)) elements.set(id, new StubElement(id));
    return elements.get(id);
  };
  const document = {
    body: new StubElement("body"),
    getElementById,
    querySelectorAll: () => [],
    createElement: (tag) => new StubElement(tag),
    addEventListener: (name, fn) => {
      if (!listeners.has(name)) listeners.set(name, []);
      listeners.get(name).push(fn);
    },
  };
  class FakeFormData {
    constructor(form) { this.form = form; }
    entries() { return Object.entries(this.form.values || {}); }
  }
  const context = vm.createContext({
    document,
    window: { confirm: () => true },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => {
        if (storageFailure) throw new Error("Storage full");
        storage.set(key, String(value));
      },
    },
    FormData: FakeFormData,
    console: { warn() {}, error() {} },
    Date,
    Math,
    JSON,
    Blob,
    URL: { createObjectURL: (blob) => { downloads.push(blob); return "blob:test"; }, revokeObjectURL() {} },
    setTimeout: () => 1,
    clearTimeout: () => {},
  });
  const root = path.resolve(__dirname, "..", "..");
  const scripts = path.join(root, "public", "scripts");
  vm.runInContext(fs.readFileSync(path.join(scripts, "core.js"), "utf8"), context, { filename: "core.js" });
  vm.runInContext(fs.readFileSync(path.join(scripts, "data.js"), "utf8"), context, { filename: "data.js" });
  vm.runInContext(fs.readFileSync(path.join(scripts, "views.js"), "utf8"), context, { filename: "views.js" });
  vm.runInContext(fs.readFileSync(path.join(scripts, "dialogs.js"), "utf8"), context, { filename: "dialogs.js" });
  vm.runInContext(fs.readFileSync(path.join(scripts, "app.js"), "utf8"), context, { filename: "app.js" });

  const dispatchClick = (target) => {
    for (const listener of listeners.get("click") || []) listener({ target });
  };
  const dispatch = (name, event) => {
    for (const listener of listeners.get(name) || []) listener(event);
  };
  const click = (dataset, { isBackdrop = false } = {}) => {
    const target = new StubElement("click-target");
    target.dataset = dataset;
    if (isBackdrop) target.classList.add("modal-backdrop");
    target.closest = () => target;
    dispatchClick(target);
  };
  const submit = (id, values, dataset = {}) => {
    const form = new StubElement(id);
    form.values = values;
    form.dataset = dataset;
    for (const listener of listeners.get("submit") || []) listener({ target: form, preventDefault() {} });
  };
  const app = { context, elements, storage, downloads, click, dispatchClick, dispatch, submit, setStorageFailure: (value) => { storageFailure = value; } };
  if (demo) click({ action: "reset-demo" });
  return app;
}

test("new user flow: starts empty, configures the shop, and creates the first order", () => {
  const app = loadApp({ demo: false });
  const view = app.elements.get("view-container");
  const modal = app.elements.get("modal-root");
  const initial = JSON.parse(app.storage.get("ordemcerta-demo-v1"));
  assert.match(view.innerHTML, /Bem-vindo ao OrdemCerta/);
  assert.doesNotMatch(view.innerHTML, /Camila Alves|Rafael Mendes/);
  assert.deepEqual(JSON.parse(JSON.stringify(initial.customers)), []);
  assert.deepEqual(JSON.parse(JSON.stringify(initial.orders)), []);

  app.click({ action: "new-order" });
  assert.match(modal.innerHTML, /create-customer-form/);
  app.submit("create-customer-form", { name: "Ana Ribeiro", phone: "(11) 98888-1122", email: "ana@example.com" });
  assert.equal(modal.innerHTML, "");
  assert.match(view.innerHTML, /Criar primeira ordem/);

  app.click({ view: "settings" });
  app.submit("shop-form", { name: "Oficina Horizonte", owner: "Ana Ribeiro", phone: "(11) 3333-4444" });
  assert.equal(app.elements.get("workspace-name").textContent, "Oficina Horizonte");
  assert.equal(app.elements.get("profile-name").textContent, "Ana Ribeiro");
  assert.equal(app.elements.get("shop-breadcrumb").textContent, "Oficina Horizonte");

  app.click({ view: "home" });
  app.click({ action: "new-order" });
  assert.match(modal.innerHTML, /create-order-form/);
  const savedCustomer = JSON.parse(app.storage.get("ordemcerta-demo-v1")).customers[0];
  app.submit("create-order-form", {
    customerId: savedCustomer.id,
    type: "Celular",
    brand: "Samsung",
    model: "Galaxy A55",
    serial: "SN-A55-019",
    issue: "Não carrega depois de molhar.",
    dueAt: "",
    quoteAmount: "",
  });

  const saved = JSON.parse(app.storage.get("ordemcerta-demo-v1"));
  assert.equal(saved.orders.length, 1);
  assert.equal(saved.orders[0].customerId, savedCustomer.id);
  assert.equal(saved.orders[0].assignedTo, "Ana Ribeiro");
  assert.equal(saved.orders[0].status, "received");
  assert.match(modal.innerHTML, /Galaxy A55/);
  assert.match(app.elements.get("toast-stack").children.at(-1).innerHTML, /Ordem criada/);
});

test("user flow: creates a customer and completes an order through payment and delivery", async () => {
  const app = loadApp();
  const view = app.elements.get("view-container");
  const modal = app.elements.get("modal-root");
  assert.match(view.innerHTML, /(?:Bom dia|Boa tarde|Boa noite), Rafael Mendes/);

  app.click({ view: "customers" });
  assert.match(view.innerHTML, /class="customer-card"/);
  assert.match(view.innerHTML, /<button type="button" class="customer-card"/);
  app.click({ action: "new-customer" });
  assert.match(modal.innerHTML, /create-customer-form/);
  app.submit("create-customer-form", { name: "Marina Oliveira", phone: "(11) 98888-1122", email: "marina@example.com" });
  assert.match(view.innerHTML, /Marina Oliveira/);

  const saved = JSON.parse(app.storage.get("ordemcerta-demo-v1"));
  const customer = saved.customers.find((item) => item.name === "Marina Oliveira");
  assert.ok(customer);
  app.click({ action: "new-order" });
  assert.match(modal.innerHTML, /create-order-form/);
  app.submit("create-order-form", { customerId: customer.id, type: "Celular", brand: "Apple", model: "iPhone 15", serial: "SER-2026", issue: "Não liga após uma queda", dueAt: "", quoteAmount: "250" });

  const stateAfterCreate = JSON.parse(app.storage.get("ordemcerta-demo-v1"));
  const order = stateAfterCreate.orders.find((item) => item.customerId === customer.id);
  assert.ok(order);
  assert.equal(order.status, "received");
  assert.match(modal.innerHTML, new RegExp(order.code));

  app.click({ action: "transition", id: order.id, next: "diagnosing" });
  assert.equal(JSON.parse(app.storage.get("ordemcerta-demo-v1")).orders.find((item) => item.id === order.id).status, "diagnosing");
  app.click({ action: "open-diagnosis", id: order.id });
  assert.match(modal.innerHTML, /diagnosis-form/);
  app.submit("diagnosis-form", { diagnosis: "Conector USB-C danificado; troca recomendada." }, { id: order.id });
  let savedOrder = JSON.parse(app.storage.get("ordemcerta-demo-v1")).orders.find((item) => item.id === order.id);
  assert.equal(savedOrder.diagnosis, "Conector USB-C danificado; troca recomendada.");
  assert.equal(savedOrder.timeline.at(-1).title, "Diagnóstico registrado");
  assert.match(modal.innerHTML, /DIAGNÓSTICO TÉCNICO/);

  app.click({ action: "open-quote", id: order.id });
  assert.match(modal.innerHTML, /quote-service-template/);
  app.dispatch("change", { target: { id: "quote-service-template", value: "srv_screen" } });
  assert.equal(app.elements.get("quote-amount").value, "420.00");
  assert.equal(app.elements.get("quote-note").value, "Substituição de tela e teste de toque.");
  app.submit("quote-form", { amount: "275", serviceId: "srv_screen", note: "Peça e instalação inclusas." }, { id: order.id });
  savedOrder = JSON.parse(app.storage.get("ordemcerta-demo-v1")).orders.find((item) => item.id === order.id);
  assert.equal(savedOrder.status, "awaiting_approval");
  assert.equal(savedOrder.quote.serviceName, "Troca de tela");
  assert.match(savedOrder.timeline.at(-1).detail, /Troca de tela/);
  app.click({ action: "approve-quote", id: order.id });
  assert.equal(JSON.parse(app.storage.get("ordemcerta-demo-v1")).orders.find((item) => item.id === order.id).status, "repairing");
  app.click({ action: "transition", id: order.id, next: "ready" });
  app.click({ action: "open-payment", id: order.id });
  app.submit("payment-form", { method: "Pix" }, { id: order.id });
  const paid = JSON.parse(app.storage.get("ordemcerta-demo-v1")).orders.find((item) => item.id === order.id);
  assert.equal(paid.payment.status, "paid");
  app.click({ action: "transition", id: order.id, next: "delivered" });
  const delivered = JSON.parse(app.storage.get("ordemcerta-demo-v1")).orders.find((item) => item.id === order.id);
  assert.equal(delivered.status, "delivered");
  assert.equal(delivered.payment.status, "paid");

  app.click({ view: "portal" });
  app.submit("portal-form", { code: order.code, phone: "1122" });
  assert.match(app.elements.get("portal-result").innerHTML, new RegExp(order.code));
  assert.match(app.elements.get("portal-result").innerHTML, /iPhone 15/);
  assert.match(app.elements.get("portal-result").innerHTML, /Orçamento · Troca de tela/);
  assert.match(app.elements.get("portal-result").innerHTML, /Peça e instalação inclusas\./);
  app.click({ action: "export-csv" });
  assert.match(await app.downloads[0].text(), /Serviço de referência/);
  assert.match(await app.downloads[0].text(), /Troca de tela/);
  assert.match(await app.downloads[0].text(), /Conector USB-C danificado/);
});

test("user flow: order search and mobile navigation remain usable", () => {
  const app = loadApp();
  const search = new StubElement("global-search");
  search.value = "Camila";
  app.dispatch("input", { target: search });
  const view = app.elements.get("view-container").innerHTML;
  assert.match(view, /OC-26-1048/);
  assert.match(view, /id="orders-search"[^>]*value="Camila"/);
  assert.match(view, /Canceladas/);

  app.elements.get("mobile-menu").dispatch("click");
  assert.equal(app.elements.get("sidebar").classList.contains("open"), true);
  assert.equal(app.elements.get("mobile-menu").attributes["aria-expanded"], "true");
  assert.equal(app.elements.get("sidebar-backdrop").hidden, false);
  assert.equal(app.context.document.body.style.overflow, "hidden");
  app.elements.get("sidebar-backdrop").dispatch("click");
  assert.equal(app.elements.get("sidebar").classList.contains("open"), false);
  assert.equal(app.context.document.body.style.overflow, "");
});

test("user flow: records a rejected quote, cancels the order, and shows the result to the customer", () => {
  const app = loadApp();
  const orderId = "ord_demo_1046";
  const order = JSON.parse(app.storage.get("ordemcerta-demo-v1")).orders.find((item) => item.id === orderId);
  app.click({ action: "open-order", id: orderId });
  assert.match(app.elements.get("modal-root").innerHTML, /data-action="decline-quote"/);

  app.click({ action: "decline-quote", id: orderId });
  const savedOrder = JSON.parse(app.storage.get("ordemcerta-demo-v1")).orders.find((item) => item.id === orderId);
  assert.equal(savedOrder.status, "canceled");
  assert.equal(savedOrder.quote.status, "declined");
  assert.equal(savedOrder.timeline.at(-1).title, "Orçamento recusado");
  assert.match(app.elements.get("modal-root").innerHTML, /Recusado/);

  app.click({ action: "close-modal" });
  app.click({ view: "portal" });
  app.submit("portal-form", { code: order.code, phone: "8092" });
  assert.match(app.elements.get("portal-result").innerHTML, /A ordem foi encerrada após a recusa/);
  assert.match(app.elements.get("portal-result").innerHTML, /Cancelado/);
});

test("user flow: a failed local save does not keep unsaved customer data", () => {
  const app = loadApp();
  app.click({ action: "new-customer" });
  app.setStorageFailure(true);
  app.submit("create-customer-form", { name: "Cliente Temporário", phone: "(11) 98888-1122", email: "" });
  const saved = JSON.parse(app.storage.get("ordemcerta-demo-v1"));
  assert.equal(saved.customers.some((customer) => customer.name === "Cliente Temporário"), false);
  assert.match(app.elements.get("modal-root").innerHTML, /create-customer-form/);
});

test("user flow: dialogs keep keyboard focus inside until closed", () => {
  const app = loadApp();
  app.click({ action: "new-order" });
  let prevented = false;
  app.dispatch("keydown", { key: "Tab", shiftKey: false, preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(app.elements.get("modal-root").querySelector(".modal").focused, true);
});

test("user flow: mobile navigation traps keyboard focus while open", () => {
  const app = loadApp();
  const sidebar = app.context.document.getElementById("sidebar");
  const first = new StubElement("first-menu-item");
  const last = new StubElement("last-menu-item");
  sidebar.querySelectorAll = () => [first, last];
  sidebar.contains = (node) => node === first || node === last;
  app.elements.get("mobile-menu").dispatch("click");
  app.context.document.activeElement = last;

  let prevented = false;
  app.dispatch("keydown", { key: "Tab", shiftKey: false, preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(first.focused, true);
});

test("user flow: backdrop clicks do not close a dialog clicked inside", () => {
  const app = loadApp();
  app.click({ action: "new-order" });
  const before = app.elements.get("modal-root").innerHTML;
  const innerTarget = new StubElement("inside-dialog");
  innerTarget.closest = () => {
    const backdrop = new StubElement("backdrop");
    backdrop.dataset = { action: "backdrop" };
    backdrop.classList.add("modal-backdrop");
    return backdrop;
  };
  app.dispatchClick(innerTarget);
  assert.equal(app.elements.get("modal-root").innerHTML, before);
});
test("user flow: the order code is a keyboard-operable action", () => {
  const app = loadApp();
  const view = app.elements.get("view-container");
  assert.match(view.innerHTML, /<button type="button" class="order-link order-code"[^>]*aria-label="Abrir ordem OC-26-1048"/);
  const orderButton = new StubElement("order-link");
  orderButton.dataset = { action: "open-order", id: "ord_demo_1048" };
  orderButton.closest = (selector) => selector.includes("[data-action") ? orderButton : null;
  app.dispatchClick(orderButton);
  assert.match(app.elements.get("modal-root").innerHTML, /id="dialog-title"/);
  assert.match(app.elements.get("modal-root").innerHTML, /OC-26-1048/);
});
