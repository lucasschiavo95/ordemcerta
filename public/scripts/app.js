(function () {
  "use strict";

  const Core = window.OrdemCertaCore;
  const Data = window.OrdemCertaData;
  const STORAGE_KEY = "ordemcerta-demo-v1";
  const viewNames = { home: "Visão geral", orders: "Ordens de serviço", customers: "Clientes", catalog: "Serviços", reports: "Relatórios", portal: "Consulta de reparo", settings: "Configurações" };
  const icons = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
    clipboard: '<rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 4.5v-1h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    users: '<path d="M16 20v-1.4a3.6 3.6 0 0 0-3.6-3.6H7.6A3.6 3.6 0 0 0 4 18.6V20M10 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM16 4.7a3.5 3.5 0 0 1 0 6.7M20 20v-1.4a3.6 3.6 0 0 0-2.5-3.4"/>',
    wrench: '<path d="M14.2 6.2a5 5 0 0 0-6.4 6.4l-5.1 5.1a2 2 0 0 0 2.8 2.8l5.1-5.1a5 5 0 0 0 6.4-6.4l-3.1 3.1-2.8-2.8 3.1-3.1Z"/>',
    chart: '<path d="M4 19.5h16M6.5 16V11M11.5 16V5M16.5 16V8"/>',
    external: '<path d="M13 5h6v6M19 5l-8 8"/><path d="M17 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.3 1-1.3 2.3-1.6-.5a8 8 0 0 1-1.6.9l-.3 1.7h-2.6l-.3-1.7a8 8 0 0 1-1.6-.9l-1.6.5-1.3-2.3 1.3-1a8 8 0 0 1 0-1.9l-1.3-1 1.3-2.3 1.6.5a8 8 0 0 1 1.6-.9l.3-1.7h2.6l.3 1.7a8 8 0 0 1 1.6.9l1.6-.5 1.3 2.3-1.3 1a8 8 0 0 1 0 1.9Z" transform="translate(-1 -1) scale(1.08)"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.6"/><path d="m16 16 4.5 4.5"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3"/>',
    phone: '<path d="M5 3h3l2 5-2 1.5a14 14 0 0 0 6 6L15.5 14l5 2v3c0 1-1 2-2 2A16 16 0 0 1 3 5c0-1 1-2 2-2Z"/>',
    laptop: '<rect x="4" y="4" width="16" height="12" rx="1.5"/><path d="M2.5 19h19l-1.5-3H4l-1.5 3Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    money: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M12 12v4M10 14h4"/>',
    box: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 8v9l9 5 9-5V8M12 13v9"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
    arrowUp: '<path d="m7 14 5-5 5 5"/>',
    spark: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3ZM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/>',
  };
  const icon = (name, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.spark}</svg>`;
  document.querySelectorAll("[data-icon]").forEach((node) => { node.innerHTML = icon(node.dataset.icon); });

  let persistenceAvailable = true;
  function loadData() {
    let stored = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      persistenceAvailable = false;
      console.warn("Dados locais indisponíveis; começando com dados vazios.", error);
    }
    if (stored) {
      try {
        const validated = Core.validateSnapshot(JSON.parse(stored));
        if (validated.ok) return validated.data;
        console.warn("Cópia local inválida; começando com dados vazios.", validated.error);
      } catch (error) {
        console.warn("Cópia local inválida; começando com dados vazios.", error);
      }
    }
    const emptyData = Data.createEmpty();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(emptyData)); }
    catch (error) { persistenceAvailable = false; console.warn("Armazenamento local indisponível.", error); }
    return emptyData;
  }

  const data = loadData();
  const state = { view: "home", filter: "all", query: "", activeOrderId: null, detailTab: "overview", portalOrder: null };
  const viewContainer = document.getElementById("view-container");
  const modalRoot = document.getElementById("modal-root");
  const toastStack = document.getElementById("toast-stack");

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); persistenceAvailable = true; updateBadge(); return true; }
    catch (error) { persistenceAvailable = false; console.error("Não foi possível gravar os dados locais.", error); toast("Não foi possível salvar", "Libere espaço no navegador ou baixe uma cópia de segurança.", "error"); return false; }
  }
  function replaceData(snapshot) {
    const restored = typeof snapshot === "string" ? JSON.parse(snapshot) : snapshot;
    Object.keys(data).forEach((key) => delete data[key]);
    Object.assign(data, restored);
    updateBadge();
  }
  function persistChange(change) {
    const previous = JSON.stringify(data);
    change();
    if (save()) return true;
    replaceData(previous);
    return false;
  }
  function esc(value) { return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]); }
  function currency(value) { return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function customerById(id) { return data.customers.find((customer) => customer.id === id); }
  function orderById(id) { return data.orders.find((order) => order.id === id); }
  function initials(name) { return String(name || "OC").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toLocaleUpperCase("pt-BR")).join(""); }
  function updateShopIdentity() {
    const shopName = Core.normalizeText(data.shop.name) || "Minha assistência";
    const owner = Core.normalizeText(data.shop.owner) || "Administrador";
    document.getElementById("workspace-name").textContent = shopName;
    document.getElementById("workspace-avatar").textContent = initials(shopName);
    document.getElementById("shop-breadcrumb").textContent = shopName;
    document.getElementById("profile-name").textContent = owner;
    document.getElementById("profile-avatar").textContent = initials(owner);
    document.getElementById("profile-button").setAttribute("aria-label", `Perfil de ${owner}`);
  }
  function formatDate(value, options = { day: "2-digit", month: "short" }) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("pt-BR", options).replace(" de ", " ").replace(".", "");
  }
  function formatDateTime(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return `${date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "")} às ${date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
  }
  function timeAgo(value) {
    const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
    if (minutes < 50) return minutes <= 1 ? "agora" : `há ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `há ${hours} h`;
    const days = Math.floor(hours / 24);
    return days === 1 ? "ontem" : `há ${days} dias`;
  }
  function statusBadge(status) {
    const item = Core.STATUS[status] || { label: status, tone: "gray" };
    return `<span class="status ${item.tone}">${esc(item.label)}</span>`;
  }
  function visibleOrders() {
    return [...data.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).filter((order) => {
      if (state.filter !== "all" && order.status !== state.filter) return false;
      return Core.matchesQuery(order, customerById(order.customerId), state.query);
    });
  }
  function updateBadge() {
    const count = data.orders.filter((order) => !["delivered", "canceled"].includes(order.status)).length;
    const badge = document.getElementById("nav-open-count");
    if (badge) badge.textContent = String(count).padStart(2, "0");
  }
  function updateDate() {
    const node = document.getElementById("topbar-date");
    if (node) node.textContent = new Date().toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" }).replace(".", "");
  }
  function setView(view) {
    state.view = viewNames[view] ? view : "home";
    state.filter = "all";
    state.query = "";
    document.getElementById("global-search").value = "";
    document.querySelectorAll(".nav-item[data-view]").forEach((node) => node.classList.toggle("active", node.dataset.view === state.view));
    document.getElementById("crumb-current").textContent = viewNames[state.view];
    closeSidebar();
    render();
  }

  function updateNavigation() {
    document.querySelectorAll(".nav-item[data-view]").forEach((node) => {
      const active = node.dataset.view === state.view;
      node.classList.toggle("active", active);
      if (active) node.setAttribute("aria-current", "page");
      else node.removeAttribute("aria-current");
    });
    document.getElementById("crumb-current").textContent = viewNames[state.view];
  }
  function closeSidebar() {
    const sidebar = document.getElementById("sidebar");
    const trigger = document.getElementById("mobile-menu");
    const backdrop = document.getElementById("sidebar-backdrop");
    sidebar.classList.remove("open");
    trigger.setAttribute("aria-expanded", "false");
    backdrop.classList.remove("visible");
    backdrop.hidden = true;
    document.body.style.overflow = modalRoot.innerHTML ? "hidden" : "";
  }
  function toggleSidebar() {
    const sidebar = document.getElementById("sidebar");
    const trigger = document.getElementById("mobile-menu");
    const backdrop = document.getElementById("sidebar-backdrop");
    const open = !sidebar.classList.contains("open");
    sidebar.classList.toggle("open", open);
    trigger.setAttribute("aria-expanded", String(open));
    backdrop.hidden = !open;
    backdrop.classList.toggle("visible", open);
    document.body.style.overflow = open || modalRoot.innerHTML ? "hidden" : "";
    if (open) sidebar.querySelector(".nav-item")?.focus();
  }
  function focusableWithin(container) {
    return [...container.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])")]
      .filter((node) => !node.hidden && node.getAttribute("aria-hidden") !== "true");
  }

  const views = window.OrdemCertaViews.create({
    Core, data, state, visibleOrders, icon, esc, currency, customerById, initials,
    formatDate, formatDateTime, timeAgo, statusBadge,
  });
  function render() {
    viewContainer.innerHTML = (views[state.view] || views.home)();
    updateShopIdentity();
    updateNavigation();
    updateBadge();
  }

  function showModal(content, size = "") {
    if (!modalRoot.innerHTML) state.returnFocus = document.activeElement;
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop"><section class="modal ${size}" role="dialog" aria-modal="true" aria-labelledby="dialog-title">${content}</section></div>`;
    document.body.style.overflow = "hidden";
    const focusable = modalRoot.querySelector("input:not([type=hidden]),select,textarea,button");
    if (focusable) setTimeout(() => focusable.focus(), 25);
  }
  function closeModal() {
    modalRoot.innerHTML = "";
    document.body.style.overflow = document.getElementById("sidebar").classList.contains("open") ? "hidden" : "";
    state.activeOrderId = null;
    const target = state.returnFocus;
    state.returnFocus = null;
    if (target && target.isConnected !== false) target.focus();
  }
  function toast(title, message = "", type = "success") {
    const node = document.createElement("div");
    node.className = `toast ${type === "error" ? "error" : ""}`;
    node.innerHTML = `<span class="toast-icon">${type === "error" ? "!" : "✓"}</span><span><strong>${esc(title)}</strong>${message ? `<span>${esc(message)}</span>` : ""}</span>`;
    toastStack.appendChild(node);
    setTimeout(() => { node.style.opacity = "0"; node.style.transform = "translateY(5px)"; setTimeout(() => node.remove(), 200); }, 3600);
  }

  const dialogs = window.OrdemCertaDialogs.create({
    data, state, showModal, closeModal, toast, render, icon, esc, currency,
    customerById, orderById, initials, formatDate, formatDateTime, timeAgo, statusBadge,
    quoteStatusLabel: views.quoteStatusLabel,
    quotePaymentBadge: views.quotePaymentBadge,
  });
  function saveOrderMutation(order) {
    const index = data.orders.findIndex((item) => item.id === order.id);
    if (index < 0) return false;
    return persistChange(() => { data.orders[index] = order; });
  }
  function transition(id, next) {
    const order = orderById(id);
    if (!order) return;
    const result = Core.transitionOrder(order, next);
    if (!result.ok) { toast("Não foi possível atualizar", result.error, "error"); return; }
    if (!saveOrderMutation(result.order)) return;
    toast("Status atualizado", `${order.code} agora está como ${Core.STATUS[next].label}.`);
    dialogs.openOrderDetail(id);
    render();
  }

  function handleAction(action, element) {
    const id = element.dataset.id;
    if (action === "new-order") { dialogs.openNewOrder(); return; }
    if (action === "new-customer") { dialogs.openNewCustomer(); return; }
    if (action === "new-order-for-customer") { const customerId = id; closeModal(); dialogs.openNewOrder(customerId); return; }
    if (action === "open-order") { dialogs.openOrderDetail(id); return; }
    if (action === "customer-detail") { dialogs.openCustomerDetail(id); return; }
    if (action === "detail-tab") { dialogs.openOrderDetail(state.activeOrderId, element.dataset.tab); return; }
    if (action === "close-modal") { closeModal(); return; }
    if (action === "backdrop" && element.classList.contains("modal-backdrop")) { closeModal(); return; }
    if (action === "transition") { transition(id, element.dataset.next); return; }
    if (action === "approve-quote") {
      const order = orderById(id);
      const result = order && Core.approveQuote(order);
      if (!result?.ok) { toast("Não foi possível aprovar", result?.error || "Ordem não encontrada.", "error"); return; }
      if (!saveOrderMutation(result.order)) return; toast("Orçamento aprovado", "O reparo foi iniciado."); dialogs.openOrderDetail(id); render(); return;
    }
    if (action === "decline-quote") {
      const order = orderById(id);
      if (!order || !window.confirm("Registrar que o cliente recusou o orçamento? A ordem será cancelada e o histórico atualizado.")) return;
      const result = Core.declineQuote(order);
      if (!result.ok) { toast("Não foi possível registrar a recusa", result.error, "error"); return; }
      if (!saveOrderMutation(result.order)) return;
      toast("Orçamento recusado", "A ordem foi encerrada e o histórico atualizado.");
      dialogs.openOrderDetail(id);
      render();
      return;
    }
    if (action === "open-quote") {
      const order = orderById(id);
      if (!order) return;
      if (!["diagnosing", "awaiting_approval"].includes(order.status)) { toast("Orçamento indisponível", "Inicie a análise antes de enviar um orçamento.", "error"); return; }
      dialogs.openQuote(order); return;
    }
    if (action === "open-diagnosis") {
      const order = orderById(id);
      if (!order || order.status !== "diagnosing") { toast("Diagnóstico indisponível", "Inicie a análise da ordem antes de registrar o diagnóstico.", "error"); return; }
      dialogs.openDiagnosis(order); return;
    }
    if (action === "open-payment") { const order = orderById(id); if (order && ["repairing", "ready"].includes(order.status) && order.quote.amount && order.payment.status !== "paid") dialogs.openPayment(order); return; }
    if (action === "cancel-order") {
      const order = orderById(id);
      if (!order || !window.confirm(`Cancelar a ordem ${order.code}?`)) return;
      transition(id, "canceled"); return;
    }
    if (action === "new-service") { dialogs.openServiceForm(); return; }
    if (action === "edit-service") { const service = data.services.find((item) => item.id === id); if (service) dialogs.openServiceForm(service); return; }
    if (action === "edit-customer") { dialogs.openEditCustomer(id); return; }
    if (action === "delete-customer") {
      const count = data.orders.filter((item) => item.customerId === id).length;
      if (count) { toast("Cliente tem histórico", "Clientes com ordens precisam continuar no cadastro.", "error"); return; }
      if (!window.confirm("Excluir este cliente?")) return;
      if (!persistChange(() => { data.customers = data.customers.filter((item) => item.id !== id); })) return; closeModal(); render(); toast("Cliente removido"); return;
    }
    if (action === "clear-search") { state.query = ""; state.filter = "all"; render(); return; }
    if (action === "export-csv") { exportCsv(); return; }
    if (action === "backup") { exportBackup(); return; }
    if (action === "import") { document.getElementById("import-file").click(); return; }
    if (action === "reset-demo") {
      const hasSavedData = data.customers.length || data.orders.length || data.services.length || data.shop.owner;
      if (hasSavedData && !window.confirm("Carregar os dados de demonstração? Os dados salvos neste navegador serão substituídos.")) return;
      const replacement = Data.createDemo();
      if (!persistChange(() => { data.shop = replacement.shop; data.customers = replacement.customers; data.services = replacement.services; data.orders = replacement.orders; })) return;
      render(); toast("Demonstração carregada", "Os exemplos ficam salvos somente neste navegador."); return;
    }
    if (action === "notifications") { toast("Tudo em dia", "Você verá aqui alertas de ordens e aprovações."); return; }
    if (action === "help") { dialogs.openHelp(); return; }
    if (action === "profile") { const owner = Core.normalizeText(data.shop.owner) || "Administrador"; showModal(`<div class="modal-header"><div><h2 id="dialog-title">${esc(owner)}</h2><p>Responsável · ${esc(data.shop.name)}</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><div class="modal-body"><div class="notice-box">Esta é uma experiência local. Os dados ficam neste navegador; este perfil não usa autenticação de servidor.</div></div><div class="modal-footer"><div class="modal-footer-right"><button class="button button-primary" data-action="close-modal">Fechar</button></div></div>`, "modal-small"); return; }
    if (action === "clear-portal") { state.portalOrder = null; render(); return; }
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest?.("[data-action], [data-view], [data-filter]");
    if (!target) return;
    if (target.dataset.action === "backdrop" && event.target !== target) return;
    if (target.dataset.view && viewNames[target.dataset.view]) { setView(target.dataset.view); return; }
    if (target.dataset.filter) { state.filter = target.dataset.filter; render(); return; }
    handleAction(target.dataset.action, target);
  });
  document.getElementById("mobile-menu").addEventListener("click", toggleSidebar);
  document.getElementById("sidebar-backdrop").addEventListener("click", closeSidebar);
  document.getElementById("notifications-button").addEventListener("click", () => handleAction("notifications", {}));
  document.getElementById("help-button").addEventListener("click", () => dialogs.openHelp());
  document.getElementById("profile-button").addEventListener("click", () => handleAction("profile", {}));
  window.addEventListener?.("storage", (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const validated = Core.validateSnapshot(JSON.parse(event.newValue));
      if (!validated.ok) return;
      replaceData(validated.data);
      render();
      toast("Dados atualizados", "Outra aba salvou alterações nesta assistência.");
    } catch (error) { console.warn("Não foi possível sincronizar a cópia local.", error); }
  });

  document.addEventListener("input", (event) => {
    if (event.target.id === "global-search") {
      state.query = event.target.value;
      state.view = "orders";
      state.filter = "all";
      viewContainer.innerHTML = views.orders();
      updateNavigation();
      updateBadge();
      return;
    }
    if (event.target.id === "orders-search" || event.target.id === "customers-search") {
      state.query = event.target.value;
      const cursor = event.target.selectionStart;
      render();
      const again = document.getElementById(state.view === "orders" ? "orders-search" : "customers-search");
      if (again) { again.focus(); again.setSelectionRange(cursor, cursor); }
    }
  });

  document.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const values = Object.fromEntries(new FormData(form).entries());
    if (form.id === "create-order-form") {
      const result = Core.createOrder({ ...values, assignedTo: data.shop.owner }, data.orders);
      if (!result.ok) { toast("Confira os campos", Object.values(result.errors)[0], "error"); return; }
      if (!persistChange(() => { data.orders.push(result.order); })) return; closeModal(); setView("orders"); toast("Ordem criada", `${result.order.code} já está no acompanhamento.`); dialogs.openOrderDetail(result.order.id); return;
    }
    if (form.id === "create-customer-form") {
      const phone = String(values.phone || "").trim();
      if (!Core.normalizeText(values.name)) { toast("Confira o nome", "Informe o nome do cliente.", "error"); return; }
      if (phone.replace(/\D/g, "").length < 10 || phone.replace(/\D/g, "").length > 13) { toast("Confira o telefone", "Informe DDD e número com até 13 dígitos.", "error"); return; }
      const customer = { id: Core.safeId("cus"), name: Core.normalizeText(values.name), phone, email: Core.normalizeText(values.email), createdAt: new Date().toISOString() };
      if (!persistChange(() => { data.customers.push(customer); })) return; closeModal(); render(); toast("Cliente cadastrado", `${customer.name} já pode receber uma ordem.`); return;
    }
    if (form.id === "edit-customer-form") {
      const customer = customerById(form.dataset.id);
      if (!customer) return;
      const phone = Core.normalizeText(values.phone);
      if (phone.replace(/\D/g, "").length < 10 || phone.replace(/\D/g, "").length > 13) { toast("Confira o telefone", "Informe DDD e número com até 13 dígitos.", "error"); return; }
      const updatedCustomer = { ...customer, name: Core.normalizeText(values.name), phone, email: Core.normalizeText(values.email) };
      if (!persistChange(() => { Object.assign(customer, updatedCustomer); })) return; dialogs.openCustomerDetail(customer.id); render(); toast("Contato atualizado", customer.name); return;
    }
    if (form.id === "diagnosis-form") {
      const order = orderById(form.dataset.id);
      if (!order) return;
      const result = Core.recordDiagnosis(order, values.diagnosis);
      if (!result.ok) { toast("Não foi possível registrar", result.error, "error"); return; }
      if (!saveOrderMutation(result.order)) return;
      dialogs.openOrderDetail(order.id); render(); toast("Diagnóstico salvo", `${order.code} foi atualizado.`); return;
    }
    if (form.id === "quote-form") {
      const order = orderById(form.dataset.id);
      if (!order) return;
      const amount = Number(values.amount);
      if (!Number.isFinite(amount) || amount <= 0) { toast("Valor inválido", "Informe um valor maior que zero.", "error"); return; }
      const selectedService = data.services.find((service) => service.id === values.serviceId);
      const quote = { amount, status: "sent" };
      if (selectedService) Object.assign(quote, { serviceId: selectedService.id, serviceName: selectedService.name });
      else if (values.serviceId === undefined && order.quote.serviceName) Object.assign(quote, { serviceId: order.quote.serviceId, serviceName: order.quote.serviceName });
      const servicePrefix = quote.serviceName ? `${quote.serviceName} · ` : "";
      const updated = { ...order, quote, observations: Core.normalizeText(values.note), updatedAt: new Date().toISOString(), timeline: [...order.timeline, { at: new Date().toISOString(), title: "Orçamento enviado", detail: `${servicePrefix}valor de ${currency(amount)} encaminhado para aprovação.` }] };
      if (order.status === "diagnosing") updated.status = "awaiting_approval";
      if (!saveOrderMutation(updated)) return; dialogs.openOrderDetail(updated.id); render(); toast("Orçamento enviado", "A ordem aguarda a aprovação do cliente."); return;
    }
    if (form.id === "payment-form") {
      const order = orderById(form.dataset.id);
      if (!order) return;
      const result = Core.markPaid(order, values.method);
      if (!result.ok) { toast("Não foi possível registrar", result.error, "error"); return; }
      if (!saveOrderMutation(result.order)) return; dialogs.openOrderDetail(order.id); render(); toast("Pagamento registrado", `${currency(order.quote.amount)} via ${values.method}.`); return;
    }
    if (form.id === "note-form") {
      const order = orderById(state.activeOrderId);
      const note = Core.normalizeText(values.note);
      if (!order || !note) return;
      const updated = { ...order, updatedAt: new Date().toISOString(), timeline: [...order.timeline, { at: new Date().toISOString(), title: "Observação interna", detail: note }] };
      if (!saveOrderMutation(updated)) return; dialogs.openOrderDetail(order.id, "history"); toast("Observação adicionada"); return;
    }
    if (form.id === "portal-form") {
      const code = Core.normalizeText(values.code).toLocaleUpperCase("pt-BR");
      const phone = String(values.phone || "").replace(/\D/g, "");
      const order = data.orders.find((item) => item.code.toLocaleUpperCase("pt-BR") === code);
      const customer = order && customerById(order.customerId);
      if (!order || String(customer?.phone || "").replace(/\D/g, "").slice(-4) !== phone) { state.portalOrder = null; document.getElementById("portal-result").innerHTML = `<div class="notice-box" style="border-color:#f1dfd8;color:#a76757;background:#fff8f6">Não encontramos uma ordem com esses dados. Confira o código e os quatro últimos dígitos do telefone.</div>`; return; }
      state.portalOrder = order; document.getElementById("portal-result").innerHTML = views.portalResult(order); return;
    }
    if (form.id === "service-form") {
      const price = values.price === "" ? 0 : Number(values.price);
      if (!Number.isFinite(price) || price < 0) { toast("Preço inválido", "Informe um valor igual ou maior que zero.", "error"); return; }
      const service = { name: Core.normalizeText(values.name), description: Core.normalizeText(values.description), price, duration: Core.normalizeText(values.duration) || "A combinar" };
      const id = form.dataset.id;
      const saved = persistChange(() => {
        if (id) Object.assign(data.services.find((item) => item.id === id), service);
        else data.services.push({ id: Core.safeId("srv"), ...service });
      });
      if (!saved) return; closeModal(); render(); toast(id ? "Serviço atualizado" : "Serviço adicionado", service.name); return;
    }
    if (form.id === "shop-form") {
      const shop = { name: Core.normalizeText(values.name), owner: Core.normalizeText(values.owner), phone: Core.normalizeText(values.phone) };
      if (!shop.name || !shop.owner) { toast("Confira os dados", "Informe o nome da assistência e o responsável.", "error"); return; }
      if (!persistChange(() => { data.shop = shop; })) return; render(); toast("Dados da oficina salvos"); return;
    }
  });

  document.addEventListener("change", async (event) => {
    if (event.target.id === "quote-service-template") {
      const service = data.services.find((item) => item.id === event.target.value);
      if (!service) return;
      document.getElementById("quote-amount").value = Number(service.price).toFixed(2);
      document.getElementById("quote-note").value = Core.normalizeText(service.description);
      return;
    }
    if (event.target.id === "import-file") {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      try {
        if (file.size > 25 * 1024 * 1024) { toast("Arquivo muito grande", "Escolha uma cópia JSON de até 25 MB.", "error"); return; }
        const parsed = JSON.parse(await file.text());
        const validated = Core.validateSnapshot(parsed);
        if (!validated.ok) { toast("Cópia inválida", validated.error, "error"); return; }
        if (!persistChange(() => { Object.assign(data, validated.data); })) return;
        render(); toast("Cópia restaurada", `${data.orders.length} ordens carregadas.`);
      } catch (error) { toast("Arquivo não reconhecido", "Escolha uma cópia JSON válida gerada pelo OrdemCerta.", "error"); }
      return;
    }
    if (event.target.matches("input[data-action='add-photo']")) {
      const file = event.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) { toast("Arquivo inválido", "Escolha uma imagem.", "error"); return; }
      if (file.size > 15 * 1024 * 1024) { toast("Imagem muito grande", "Escolha uma foto de até 15 MB.", "error"); return; }
      try {
        const dataUrl = await compressImage(file);
        const order = orderById(event.target.dataset.id);
        if (!order) return;
        if (!persistChange(() => { order.attachments = [dataUrl]; })) return;
        dialogs.openOrderDetail(order.id); toast("Foto anexada", "Imagem reduzida para caber na cópia local.");
      } catch (error) { toast("Não foi possível carregar a foto", "Tente uma imagem menor.", "error"); }
    }
  });

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const image = new Image();
        image.onerror = reject;
        image.onload = () => {
          const scale = Math.min(1, 1100 / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
          const context = canvas.getContext("2d"); context.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", .66));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function exportCsv() {
    const lines = [["Ordem", "Cliente", "Telefone", "Equipamento", "Modelo", "Serviço de referência", "Diagnóstico", "Status", "Entrada", "Previsão", "Orçamento", "Pagamento"], ...data.orders.map((order) => {
      const customer = customerById(order.customerId);
      return [order.code, customer?.name || "", customer?.phone || "", `${order.device.brand} ${order.device.type}`, order.device.model, order.quote.serviceName || "", order.diagnosis || "", Core.STATUS[order.status]?.label || order.status, formatDate(order.createdAt, { day: "2-digit", month: "2-digit", year: "numeric" }), formatDate(order.dueAt, { day: "2-digit", month: "2-digit", year: "numeric" }), Number(order.quote.amount || 0).toFixed(2), order.payment.status === "paid" ? "Pago" : "Pendente"];
    })];
    const csv = "\uFEFF" + lines.map((line) => line.map((value) => {
      const safeValue = /^[\s]*[=+\-@]/.test(String(value)) ? `'${value}` : value;
      return `"${String(safeValue).replace(/"/g, '""')}"`;
    }).join(";")).join("\r\n");
    downloadBlob(csv, `ordemcerta-ordens-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8");
    toast("Arquivo exportado", "A planilha das ordens foi baixada.");
  }
  function exportBackup() {
    downloadBlob(JSON.stringify(data, null, 2), `ordemcerta-backup-${new Date().toISOString().slice(0, 10)}.json`, "application/json");
    toast("Cópia de segurança pronta", "Guarde o arquivo em um lugar seguro.");
  }
  function downloadBlob(content, filename, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a"); link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modalRoot.innerHTML) { closeModal(); return; }
    if (event.key === "Escape" && document.getElementById("sidebar").classList.contains("open")) { closeSidebar(); document.getElementById("mobile-menu").focus(); return; }
    if (event.key === "Tab" && modalRoot.innerHTML) {
      const dialog = modalRoot.querySelector(".modal");
      const focusable = focusableWithin(dialog);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first) { event.preventDefault(); modalRoot.querySelector(".modal")?.focus(); return; }
      if (!dialog.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    if (event.key === "Tab") {
      const sidebar = document.getElementById("sidebar");
      if (!sidebar.classList.contains("open")) return;
      const focusable = focusableWithin(sidebar);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first) { event.preventDefault(); document.getElementById("mobile-menu").focus(); return; }
      if (!sidebar.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLocaleLowerCase() === "k") { event.preventDefault(); document.getElementById("global-search").focus(); }
  });
  updateDate();
  render();
  if (!persistenceAvailable) toast("Armazenamento indisponível", "As alterações só ficam nesta sessão até o navegador liberar o armazenamento local.", "error");
})();
