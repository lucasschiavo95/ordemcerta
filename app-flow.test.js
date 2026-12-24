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
  querySelector() { return new StubElement("modal-focus-target"); }
  setSelectionRange() {}
  focus() {}
  appendChild(node) { this.children.push(node); }
  remove() {}
  click() {}
  addEventListener() {}
}

function loadApp() {
  const elements = new Map();
  const listeners = new Map();
  const storage = new Map();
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
      setItem: (key, value) => storage.set(key, String(value)),
    },
    FormData: FakeFormData,
    console,
    Date,
    Math,
    JSON,
    Blob,
    URL,
    setTimeout: () => 1,
    clearTimeout: () => {},
  });
  const root = __dirname;
  vm.runInContext(fs.readFileSync(path.join(root, "..", "core.js"), "utf8"), context, { filename: "core.js" });
  vm.runInContext(fs.readFileSync(path.join(root, "..", "app.js"), "utf8"), context, { filename: "app.js" });

  const dispatchClick = (target) => {
    for (const listener of listeners.get("click") || []) listener({ target });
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
  return { context, elements, storage, click, dispatchClick, submit };
}

test("user flow: creates a customer and completes an order through payment and delivery", () => {
  const app = loadApp();
  const view = app.elements.get("view-container");
  const modal = app.elements.get("modal-root");
  assert.match(view.innerHTML, /Bom dia, Rafael/);

  app.click({ view: "customers" });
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
  app.click({ action: "open-quote", id: order.id });
  app.submit("quote-form", { amount: "275", note: "Peça e instalação inclusas." }, { id: order.id });
  assert.equal(JSON.parse(app.storage.get("ordemcerta-demo-v1")).orders.find((item) => item.id === order.id).status, "awaiting_approval");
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
