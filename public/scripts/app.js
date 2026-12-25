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
  function quoteStatusLabel(order) {
    const labels = { sent: "Aguardando aprovação do cliente", approved: "Orçamento aprovado", declined: "Orçamento recusado" };
    return labels[order.quote.status] || "Estimativa de serviço";
  }
  function quotePaymentBadge(order) {
    if (order.quote.status === "declined") return `<span class="status red">Recusado</span>`;
    if (order.payment.status === "paid") return `<span class="status green">Pago · ${esc(order.payment.method || "")}</span>`;
    if (order.quote.amount) return `<span class="status amber">Pendente</span>`;
    return `<span class="status slate">Sem orçamento</span>`;
  }
  function portalQuoteTitle(order) {
    if (order.quote.status === "declined") return "Orçamento recusado";
    if (order.quote.serviceName) return `Orçamento · ${esc(order.quote.serviceName)}`;
    return `Orçamento ${order.quote.status === "approved" ? "aprovado" : "do serviço"}`;
  }
  function portalQuoteMessage(order) {
    if (order.quote.status === "declined") return "A ordem foi encerrada após a recusa.";
    return order.quote.status === "sent" ? "Aguardando sua aprovação." : "Valor informado pela assistência técnica.";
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

  function pageHeading(title, subtitle, actions = "", eyebrow = "") {
    return `<div class="page-heading"><div>${eyebrow ? `<div class="eyebrow"><i class="eyebrow-dot"></i>${esc(eyebrow)}</div>` : ""}<h1>${title}</h1><p class="page-subtitle">${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`;
  }
  function newOrderButton(label = "Nova ordem") { return `<button class="button button-primary" data-action="new-order"><span class="button-icon">${icon("plus")}</span>${label}</button>`; }
  function miniOrderRows(orders) {
    if (!orders.length) return `<tr><td colspan="5"><div class="empty-state"><div><span class="empty-icon">${icon("clipboard")}</span><h3>Nenhuma ordem por aqui</h3><p>Quando você receber um aparelho, a ordem aparece nesta lista.</p>${newOrderButton()}</div></div></td></tr>`;
    return orders.map((order) => {
      const customer = customerById(order.customerId);
      return `<tr class="order-row"><td><button type="button" class="order-link order-code" data-action="open-order" data-id="${esc(order.id)}" aria-label="Abrir ordem ${esc(order.code)}">${esc(order.code)}</button><span class="cell-secondary">${formatDate(order.createdAt)}</span></td><td><span class="cell-primary">${esc(customer?.name || "Cliente removido")}</span><span class="cell-secondary">${esc(order.device.brand)} ${esc(order.device.model)}</span></td><td>${statusBadge(order.status)}</td><td class="money">${order.quote.amount ? currency(order.quote.amount) : "A definir"}</td><td><span class="cell-secondary">${timeAgo(order.updatedAt)}</span></td></tr>`;
    }).join("");
  }

  function renderGettingStarted() {
    const hasCustomer = data.customers.length > 0;
    const configured = Boolean(data.shop.owner);
    const firstStep = configured ? "Concluído" : "Opcional";
    const secondStep = hasCustomer ? "Concluído" : "Próximo passo";
    return `${pageHeading("Bem-vindo ao OrdemCerta", "Comece com seus próprios dados. Esta sessão não vem misturada com clientes de exemplo.", "", "PRIMEIRO ACESSO")}
      <section class="panel onboarding-panel" aria-labelledby="onboarding-title">
        <div class="onboarding-heading"><span class="onboarding-mark">${icon("spark")}</span><div><h2 id="onboarding-title">Sua oficina, organizada em três passos</h2><p>As informações ficam salvas neste navegador. Você pode configurar os dados da oficina agora ou depois.</p></div></div>
        <div class="onboarding-steps">
          <article class="onboarding-step ${configured ? "complete" : ""}"><span class="onboarding-step-number">1</span><div class="onboarding-step-copy"><span class="onboarding-step-state">${firstStep}</span><h3>Personalize a oficina</h3><p>Defina o nome e o contato que aparecem na consulta do cliente.</p></div><button class="button small" data-view="settings">Configurar</button></article>
          <article class="onboarding-step ${hasCustomer ? "complete" : "current"}"><span class="onboarding-step-number">2</span><div class="onboarding-step-copy"><span class="onboarding-step-state">${secondStep}</span><h3>Cadastre seu cliente</h3><p>Informe o nome e telefone para abrir a primeira ordem.</p></div><button class="button small ${hasCustomer ? "" : "button-primary"}" data-action="new-customer">${hasCustomer ? "Adicionar cliente" : "Cadastrar cliente"}</button></article>
          <article class="onboarding-step ${hasCustomer ? "current" : ""}"><span class="onboarding-step-number">3</span><div class="onboarding-step-copy"><span class="onboarding-step-state">${hasCustomer ? "Próximo passo" : "Depois do cliente"}</span><h3>Abra a primeira ordem</h3><p>Registre o equipamento e o problema relatado.</p></div>${hasCustomer ? `<button class="button button-primary small" data-action="new-order">Criar primeira ordem</button>` : `<span class="onboarding-requirement">Cadastre um cliente primeiro</span>`}</article>
        </div>
        <div class="onboarding-footer"><span>Quer conhecer o fluxo antes de cadastrar seus dados?</span><button class="text-link" data-action="reset-demo">Carregar demonstração <span>→</span></button></div>
      </section>`;
  }

  function renderHome() {
    if (!data.orders.length) return renderGettingStarted();
    const metrics = Core.getMetrics(data.orders);
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
    const greetingIcon = hour < 12 ? "☀" : hour < 18 ? "🌤" : "🌙";
    const receivedCount = data.orders.filter((item) => item.status === "received").length;
    const latest = [...data.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    const attention = metrics.attention.filter((order) => order.status !== "canceled").sort((a, b) => {
      const rank = { awaiting_approval: 0, ready: 1 };
      return (rank[a.status] ?? 2) - (rank[b.status] ?? 2);
    }).slice(0, 4);
    const actions = `<button class="button" data-action="export-csv"><span class="button-icon">${icon("download")}</span>Exportar</button>${newOrderButton()}`;
    return `${pageHeading(`${greeting}, ${esc(data.shop.owner || "pessoal")} ${greetingIcon}`, "Aqui está o resumo da sua assistência técnica hoje.", actions, "RESUMO DA OFICINA")}
      <section class="metric-grid" aria-label="Resumo da oficina">
        <article class="metric-card"><div class="metric-top"><span>Ordens em andamento</span><span class="metric-icon">${icon("clipboard")}</span></div><div class="metric-value">${metrics.activeCount}<span class="metric-note">${metrics.activeCount === 1 ? "ordem" : "ordens"}</span></div><div class="metric-foot"><span class="up">${receivedCount} ${receivedCount === 1 ? "nova" : "novas"}</span> aguardando análise</div></article>
        <article class="metric-card"><div class="metric-top"><span>Aguardando cliente</span><span class="metric-icon orange">${icon("clock")}</span></div><div class="metric-value">${metrics.pendingQuoteCount}<span class="metric-note">${metrics.pendingQuoteCount === 1 ? "orçamento" : "orçamentos"}</span></div><div class="metric-foot">${metrics.pendingQuoteCount === 1 ? "Precisa" : "Precisam"} de aprovação para seguir</div></article>
        <article class="metric-card"><div class="metric-top"><span>Faturamento recebido</span><span class="metric-icon blue">${icon("money")}</span></div><div class="metric-value">${currency(metrics.revenue)}<span class="metric-note">no mês</span></div><div class="metric-foot">${metrics.paidCount} pagamentos confirmados</div></article>
        <article class="metric-card"><div class="metric-top"><span>Prontos para retirada</span><span class="metric-icon purple">${icon("box")}</span></div><div class="metric-value">${metrics.readyCount}<span class="metric-note">${metrics.readyCount === 1 ? "aparelho" : "aparelhos"}</span></div><div class="metric-foot">${metrics.readyCount === 1 ? "Avise o cliente para retirar" : "Avise os clientes para retirar"}</div></article>
      </section>
      <div class="dashboard-grid"><section class="panel"><div class="panel-header"><div><h2>Ordens recentes</h2><p>Acompanhe o que está acontecendo na oficina.</p></div><button class="text-link" data-view="orders">Ver todas <span>→</span></button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Ordem</th><th>Cliente / equipamento</th><th>Status</th><th>Orçamento</th><th>Atualizada</th></tr></thead><tbody>${miniOrderRows(latest)}</tbody></table></div></section>
        <section class="panel"><div class="panel-header"><div><h2>Precisa de atenção</h2><p>Pequenos próximos passos, oficina em dia.</p></div><span class="metric-icon orange">${icon("spark")}</span></div><div class="attention-list">${attention.length ? attention.map((order) => { const customer = customerById(order.customerId); const quote = order.status === "awaiting_approval"; return `<button class="attention-item" data-action="open-order" data-id="${esc(order.id)}"><span class="attention-symbol ${quote ? "" : "green"}">${quote ? "↗" : "✓"}</span><span class="attention-copy"><strong>${quote ? "Aguardando aprovação" : "Aparelho pronto"}</strong><span>${esc(customer?.name || "Cliente")} · ${esc(order.code)}</span></span><span class="attention-arrow">›</span></button>`; }).join("") : `<div class="empty-state"><div><span class="empty-icon">${icon("check")}</span><h3>Tudo em dia</h3><p>Nenhum orçamento ou equipamento precisa da sua atenção agora.</p></div></div>`}</div></section></div>
      <div class="mini-banner"><span class="mini-banner-icon">${icon("spark")}</span><div><strong>Menos mensagens perdidas. Mais serviço bem acompanhado.</strong><span>Atualize os status e deixe cada cliente sabendo o que vem depois.</span></div></div>`;
  }

  function renderOrders() {
    const orders = visibleOrders();
    const filters = ["all", "received", "diagnosing", "awaiting_approval", "repairing", "ready", "delivered", "canceled"];
    const labels = { all: "Todas", received: "Recebidas", diagnosing: "Em análise", awaiting_approval: "Aguardando cliente", repairing: "Em reparo", ready: "Prontas", delivered: "Entregues", canceled: "Canceladas" };
    return `${pageHeading("Ordens de serviço", "Do balcão à entrega: tudo que acontece com cada aparelho.", newOrderButton())}
      <div class="toolbar"><div class="filter-group">${filters.map((filter) => `<button class="filter-chip ${state.filter === filter ? "active" : ""}" data-filter="${filter}" aria-pressed="${state.filter === filter}">${labels[filter]}</button>`).join("")}</div><div class="toolbar-right"><label class="inline-search">${icon("search")}<input id="orders-search" type="search" placeholder="Buscar ordens..." value="${esc(state.query)}" aria-label="Buscar ordens" /></label><button class="button small" data-action="export-csv">${icon("download")} Exportar</button></div></div>
      <section class="panel table-panel"><div class="table-wrap" tabindex="0" aria-label="Tabela de ordens; deslize horizontalmente para ver todas as colunas"><table class="data-table"><thead><tr><th>Ordem</th><th>Cliente</th><th>Equipamento</th><th>Entrada</th><th>Status</th><th>Previsão</th><th>Valor</th></tr></thead><tbody>${orders.length ? orders.map((order) => { const customer = customerById(order.customerId); return `<tr class="order-row"><td><button type="button" class="order-link order-code" data-action="open-order" data-id="${esc(order.id)}" aria-label="Abrir ordem ${esc(order.code)}">${esc(order.code)}</button></td><td><span class="cell-primary">${esc(customer?.name || "Cliente removido")}</span><span class="cell-secondary">${esc(customer?.phone || "")}</span></td><td><span class="cell-primary">${esc(order.device.brand)} ${esc(order.device.model)}</span><span class="cell-secondary">${esc(order.device.type)}</span></td><td>${formatDate(order.createdAt)}</td><td>${statusBadge(order.status)}</td><td>${formatDate(order.dueAt)}</td><td class="money">${order.quote.amount ? currency(order.quote.amount) : "—"}</td></tr>`; }).join("") : `<tr><td colspan="7"><div class="empty-state"><div><span class="empty-icon">${icon("search")}</span><h3>Nenhuma ordem encontrada</h3><p>Tente outro termo ou mude o filtro selecionado.</p><button class="button" data-action="clear-search">Limpar busca e filtros</button></div></div></td></tr>`}</tbody></table></div><div class="table-footer"><span role="status" aria-live="polite">Mostrando ${orders.length} de ${data.orders.length} ordens</span></div></section>`;
  }

  function renderCustomers() {
    const q = state.query.toLocaleLowerCase("pt-BR");
    const customers = [...data.customers].filter((customer) => `${customer.name} ${customer.phone} ${customer.email}`.toLocaleLowerCase("pt-BR").includes(q)).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    return `${pageHeading("Clientes", "Um histórico organizado ajuda a atender melhor e com mais confiança.", `<button class="button" data-action="export-csv">${icon("download")} Exportar</button><button class="button button-primary" data-action="new-customer"><span class="button-icon">${icon("plus")}</span>Novo cliente</button>`)}
      <div class="toolbar"><span class="page-subtitle">${data.customers.length} clientes cadastrados</span><div class="toolbar-right"><label class="inline-search">${icon("search")}<input id="customers-search" type="search" placeholder="Buscar nome, telefone..." value="${esc(state.query)}" aria-label="Buscar clientes" /></label></div></div>
      <p class="search-summary" role="status" aria-live="polite">${customers.length} ${customers.length === 1 ? "cliente encontrado" : "clientes encontrados"}</p>
      ${customers.length ? `<section class="customer-grid">${customers.map((customer) => { const orders = data.orders.filter((order) => order.customerId === customer.id); const active = orders.filter((order) => !["delivered", "canceled"].includes(order.status)).length; return `<button type="button" class="customer-card" data-action="customer-detail" data-id="${esc(customer.id)}"><span class="customer-card-top"><span class="customer-avatar">${esc(initials(customer.name))}</span><span><strong class="customer-name">${esc(customer.name)}</strong><span class="email">${esc(customer.email || "Sem e-mail cadastrado")}</span></span></span><span class="customer-phone">${icon("phone")}${esc(customer.phone)}</span><span class="customer-details"><span><strong>${orders.length}</strong> ordens no histórico</span><span><strong>${active}</strong> em aberto</span></span></button>`; }).join("")}</section>` : `<section class="panel"><div class="empty-state"><div><span class="empty-icon">${icon("users")}</span><h3>Nenhum cliente encontrado</h3><p>Cadastre um cliente ou experimente outra busca.</p><button class="button button-primary" data-action="new-customer">Adicionar cliente</button></div></div></section>`}`;
  }

  function renderCatalog() {
    return `${pageHeading("Serviços", "Seu catálogo ajuda a manter orçamentos claros e consistentes.", `<button class="button button-primary" data-action="new-service"><span class="button-icon">${icon("plus")}</span>Novo serviço</button>`)}
      <div class="mini-banner" style="margin:0 0 16px"><span class="mini-banner-icon">${icon("wrench")}</span><div><strong>Um catálogo simples, do seu jeito.</strong><span>Use os valores como referência. Cada orçamento pode ser ajustado por ordem.</span></div></div>
      <section class="catalog-grid">${data.services.map((service) => `<article class="service-card"><span class="service-icon">${icon("wrench")}</span><h3>${esc(service.name)}</h3><p>${esc(service.description || "Serviço técnico da oficina.")}</p><div class="service-card-foot"><span><strong class="service-price">${currency(service.price)}</strong><span class="service-duration"> · ${esc(service.duration || "A combinar")}</span></span><button class="more-button" data-action="edit-service" data-id="${esc(service.id)}" aria-label="Editar ${esc(service.name)}">•••</button></div></article>`).join("")}${data.services.length ? "" : `<div class="panel empty-state"><div><span class="empty-icon">${icon("wrench")}</span><h3>Seu catálogo está vazio</h3><p>Adicione os serviços mais comuns da sua assistência.</p><button class="button button-primary" data-action="new-service">Adicionar serviço</button></div></div>`}</section>`;
  }

  function renderReports() {
    const totals = Object.keys(Core.STATUS).map((status) => ({ status, count: data.orders.filter((order) => order.status === status).length })).filter((item) => item.count).sort((a, b) => b.count - a.count);
    const total = data.orders.length || 1;
    const metrics = Core.getMetrics(data.orders);
    const paid = data.orders.filter((order) => order.payment.status === "paid" && order.status !== "canceled").reduce((sum, order) => sum + order.quote.amount, 0);
    const pending = data.orders.filter((order) => order.payment.status !== "paid" && order.quote.status === "approved" && order.status !== "canceled").reduce((sum, order) => sum + order.quote.amount, 0);
    const delivered = data.orders.filter((order) => order.status === "delivered").length;
    const completion = data.orders.length ? Math.round(delivered / data.orders.length * 100) : 0;
    return `${pageHeading("Relatórios", "Uma leitura rápida para entender a rotina da oficina.", `<button class="button" data-action="export-csv">${icon("download")} Exportar dados</button>`)}
      <section class="metric-grid"><article class="metric-card"><div class="metric-top"><span>Ordens registradas</span><span class="metric-icon">${icon("clipboard")}</span></div><div class="metric-value">${data.orders.length}<span class="metric-note">no total</span></div><div class="metric-foot">${metrics.activeCount} em andamento agora</div></article><article class="metric-card"><div class="metric-top"><span>Recebido</span><span class="metric-icon blue">${icon("money")}</span></div><div class="metric-value">${currency(paid)}</div><div class="metric-foot">Pagamentos registrados no histórico</div></article><article class="metric-card"><div class="metric-top"><span>A receber</span><span class="metric-icon orange">${icon("clock")}</span></div><div class="metric-value">${currency(pending)}</div><div class="metric-foot">Orçamentos aprovados e ainda pendentes</div></article><article class="metric-card"><div class="metric-top"><span>Ordens concluídas</span><span class="metric-icon purple">${icon("check")}</span></div><div class="metric-value">${completion}%</div><div class="metric-foot">${delivered} entregues de ${data.orders.length}</div></article></section>
      <div class="report-grid"><section class="panel chart-panel"><div class="panel-header"><div><h2>Ordens por etapa</h2><p>Distribuição do trabalho no momento.</p></div><span class="status slate">${data.orders.length} ordens</span></div><div class="report-stat-list">${totals.map((item) => `<div class="report-stat"><span>${statusBadge(item.status)}</span><strong>${item.count} <span style="color:#99a29d;font-size:9px;font-weight:500">(${Math.round(item.count / total * 100)}%)</span></strong></div>`).join("")}</div></section><section class="panel"><div class="panel-header"><div><h2>Saúde da operação</h2><p>Indicadores do cadastro atual.</p></div></div><div class="report-stat-list"><div class="report-stat"><span>Clientes cadastrados</span><strong>${data.customers.length}</strong></div><div class="report-stat"><span>Orçamentos pendentes</span><strong>${metrics.pendingQuoteCount}</strong></div><div class="report-stat"><span>Aparelhos prontos</span><strong>${metrics.readyCount}</strong></div><div class="report-stat"><span>Serviços no catálogo</span><strong>${data.services.length}</strong></div><div class="notice-box">Os valores refletem os dados cadastrados neste navegador. Não são projeções nem dados de uma conta conectada.</div></div></section></div>`;
  }

  function portalStatusIndex(status) {
    const map = { received: 0, diagnosing: 1, awaiting_approval: 1, repairing: 2, ready: 3, delivered: 4, canceled: -1 };
    return map[status] ?? 0;
  }
  function renderPortalResult(order) {
    const customer = customerById(order.customerId);
    const stageNames = ["Recebido", "Em análise", "Em reparo", "Pronto", "Entregue"];
    const index = portalStatusIndex(order.status);
    const safePhone = String(customer?.phone || "").replace(/\D/g, "");
    return `<div class="portal-order"><div class="portal-order-head"><div><h3>${esc(order.device.brand)} ${esc(order.device.model)}</h3><p>Ordem ${esc(order.code)} · ${esc(customer?.name || "Cliente")}</p></div>${statusBadge(order.status)}</div>${order.status === "canceled" ? `<p style="margin:14px 0 0;color:#af6151">Esta ordem foi cancelada. Fale com a oficina se precisar de ajuda.</p>` : `<div class="portal-progress" role="progressbar" aria-label="Progresso do reparo" aria-valuemin="0" aria-valuemax="4" aria-valuenow="${index}" aria-valuetext="${esc(stageNames[index])}">${stageNames.map((_, step) => `<span class="portal-step ${step <= index ? "done" : ""}"></span>`).join("")}</div><div class="portal-progress-labels">${stageNames.map((name, step) => `<span style="color:${step === index ? "#35765c" : ""}">${name}</span>`).join("")}</div>`}${order.quote.amount ? `<div class="portal-quote"><div><strong>${portalQuoteTitle(order)}</strong><span>${portalQuoteMessage(order)}</span>${order.observations ? `<span>${esc(order.observations)}</span>` : ""}</div><strong>${currency(order.quote.amount)}</strong></div>` : ""}<p class="portal-meta">Última atualização: ${formatDateTime(order.updatedAt)} · Para sua segurança, telefone final ${safePhone.slice(-4) || "—"}</p></div>`;
  }
  function renderPortal() {
    return `${pageHeading("Consulta de reparo", "Acompanhe uma ordem usando o código recebido na oficina.", "", "PORTAL DO CLIENTE")}
      <section class="portal-card"><div class="portal-brand"><svg viewBox="0 0 40 40"><path d="M20 3.5 33.5 9v9.8c0 8.5-5.7 14.5-13.5 18-7.8-3.5-13.5-9.5-13.5-18V9L20 3.5Z" fill="currentColor"/><path d="m12.8 20.2 4.7 4.5 9.8-10" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>ordemcerta</div><h2>Seu aparelho, sem mistério.</h2><p>Digite o código da ordem e os últimos quatro dígitos do telefone informado na assistência.</p><form id="portal-form" class="portal-form"><div class="form-field"><label for="portal-code">Código da ordem</label><input id="portal-code" name="code" required placeholder="Ex.: OC-26-1048" autocomplete="off" autocapitalize="characters" /></div><div class="form-field"><label for="portal-phone">Final do telefone</label><input id="portal-phone" name="phone" required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="Ex.: 1160" /></div><button class="button button-primary">Consultar ordem ${icon("arrow")}</button></form><div class="portal-result" id="portal-result" aria-live="polite">${state.portalOrder ? renderPortalResult(state.portalOrder) : ""}</div><p class="portal-contact-note">Dúvida? Entre em contato com ${esc(data.shop.name)} pelo telefone ${esc(data.shop.phone)}.</p></section>`;
  }

  function renderSettings() {
    return `${pageHeading("Configurações", "Dados da oficina e cuidados com o seu arquivo local.", "")}
      <div class="settings-grid"><section class="panel settings-section"><h2>Dados da oficina</h2><p>As informações aparecem no portal do cliente e nos detalhes dos serviços.</p><form id="shop-form"><div class="form-grid"><div class="form-field"><label for="shop-name">Nome da assistência</label><input id="shop-name" name="name" value="${esc(data.shop.name)}" required /></div><div class="form-field"><label for="shop-owner">Responsável</label><input id="shop-owner" name="owner" value="${esc(data.shop.owner)}" required /></div><div class="form-field"><label for="shop-phone">Telefone de contato</label><input id="shop-phone" name="phone" value="${esc(data.shop.phone)}" /></div><div class="form-field" style="align-self:end"><button class="button button-primary">Salvar dados</button></div></div></form></section><section class="panel settings-section"><h2>Seus dados</h2><p>Faça uma cópia de segurança ou carregue um arquivo exportado.</p><div class="settings-actions"><button class="button" data-action="backup">${icon("download")} Baixar cópia</button><button class="button" data-action="import">${icon("box")} Restaurar arquivo</button></div><div style="height:12px"></div><div class="notice-box">Este MVP salva as informações somente neste navegador. Use cópias de segurança antes de limpar os dados do navegador ou trocar de computador.</div><div style="height:12px"></div><button class="button button-danger small" data-action="reset-demo">Restaurar dados de demonstração</button></section></div>`;
  }

  function render() {
    const renderers = { home: renderHome, orders: renderOrders, customers: renderCustomers, catalog: renderCatalog, reports: renderReports, portal: renderPortal, settings: renderSettings };
    viewContainer.innerHTML = (renderers[state.view] || renderHome)();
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

  function openNewOrder(customerId = "") {
    if (!data.customers.length) {
      state.view = "home";
      render();
      openNewCustomer();
      toast("Cadastre um cliente primeiro", "Toda ordem precisa ficar vinculada a um cliente.", "error");
      return;
    }
    const options = data.customers.map((customer) => `<option value="${esc(customer.id)}" ${customer.id === customerId ? "selected" : ""}>${esc(customer.name)} · ${esc(customer.phone)}</option>`).join("");
    showModal(`<div class="modal-header"><div><h2 id="dialog-title">Nova ordem de serviço</h2><p>Registre o aparelho e o que o cliente relatou.</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><form id="create-order-form"><div class="modal-body"><div class="form-grid"><div class="form-field full"><label for="order-customer">Cliente <span class="required">*</span></label><select id="order-customer" name="customerId" required><option value="">Selecione um cliente</option>${options}</select>${!data.customers.length ? `<span class="field-hint">Cadastre um cliente primeiro.</span>` : ""}</div><div class="form-divider">Equipamento</div><div class="form-field"><label for="order-type">Tipo <span class="required">*</span></label><select id="order-type" name="type" required><option value="">Selecione</option><option>Celular</option><option>Notebook</option><option>Tablet</option><option>Desktop</option><option>Console</option><option>Outro</option></select></div><div class="form-field"><label for="order-brand">Marca <span class="required">*</span></label><input id="order-brand" name="brand" placeholder="Ex.: Apple" required /></div><div class="form-field"><label for="order-model">Modelo <span class="required">*</span></label><input id="order-model" name="model" placeholder="Ex.: iPhone 13" required /></div><div class="form-field"><label for="order-serial">Número de série</label><input id="order-serial" name="serial" placeholder="Opcional" /></div><div class="form-field full"><label for="order-issue">Problema relatado <span class="required">*</span></label><textarea id="order-issue" name="issue" placeholder="Descreva com as palavras do cliente..." required></textarea></div><div class="form-divider">Acompanhamento</div><div class="form-field"><label for="order-due">Previsão inicial</label><input id="order-due" name="dueAt" type="date" min="${new Date().toISOString().slice(0, 10)}" /></div><div class="form-field"><label for="order-quote">Orçamento inicial</label><input id="order-quote" name="quoteAmount" type="number" min="0" step="0.01" placeholder="Deixe em branco se ainda não souber" /></div><p class="form-note">O orçamento pode ser ajustado depois da análise. A ordem começa como “Recebido”.</p></div></div><div class="modal-footer"><span style="color:#a1aaa5;font-size:9px"><span class="required">*</span> Campos obrigatórios</span><div class="modal-footer-right"><button type="button" class="button" data-action="close-modal">Cancelar</button><button class="button button-primary">Criar ordem</button></div></div></form>`, "modal-wide");
  }

  function openNewCustomer() {
    showModal(`<div class="modal-header"><div><h2 id="dialog-title">Novo cliente</h2><p>Cadastre os dados para abrir e acompanhar ordens.</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><form id="create-customer-form"><div class="modal-body"><div class="form-grid"><div class="form-field full"><label for="customer-name">Nome completo <span class="required">*</span></label><input id="customer-name" name="name" required autocomplete="name" placeholder="Ex.: Marina Oliveira" /></div><div class="form-field"><label for="customer-phone">Telefone / WhatsApp <span class="required">*</span></label><input id="customer-phone" name="phone" required inputmode="tel" autocomplete="tel" placeholder="(11) 99999-9999" /></div><div class="form-field"><label for="customer-email">E-mail</label><input id="customer-email" name="email" type="email" autocomplete="email" placeholder="nome@email.com" /></div></div></div><div class="modal-footer"><div class="modal-footer-right"><button type="button" class="button" data-action="close-modal">Cancelar</button><button class="button button-primary">Salvar cliente</button></div></div></form>`, "modal-small");
  }

  function orderActionButtons(order) {
    const buttons = [];
    if (order.status === "received") buttons.push(`<button class="button button-primary small" data-action="transition" data-id="${esc(order.id)}" data-next="diagnosing">${icon("spark")} Iniciar análise</button>`);
    if (order.status === "diagnosing") {
      buttons.push(`<button class="button small" data-action="open-diagnosis" data-id="${esc(order.id)}">${order.diagnosis ? "Editar diagnóstico" : "Registrar diagnóstico"}</button>`);
      buttons.push(`<button class="button button-primary small" data-action="open-quote" data-id="${esc(order.id)}">Enviar orçamento</button>`);
      if (!order.quote.amount) buttons.push(`<button class="button small" data-action="transition" data-id="${esc(order.id)}" data-next="repairing">Iniciar sem orçamento</button>`);
    }
    if (order.status === "awaiting_approval") {
      buttons.push(`<button class="button button-primary small" data-action="approve-quote" data-id="${esc(order.id)}">Aprovar orçamento</button>`);
      buttons.push(`<button class="button button-danger small" data-action="decline-quote" data-id="${esc(order.id)}">Registrar recusa</button>`);
    }
    if (order.status === "repairing") buttons.push(`<button class="button button-primary small" data-action="transition" data-id="${esc(order.id)}" data-next="ready">Marcar pronto</button>`);
    if (order.status === "ready" && (!order.quote.amount || order.payment.status === "paid")) buttons.push(`<button class="button button-primary small" data-action="transition" data-id="${esc(order.id)}" data-next="delivered">Marcar entregue</button>`);
    if (order.quote.amount && order.payment.status !== "paid" && ["repairing", "ready"].includes(order.status)) buttons.push(`<button class="button small" data-action="open-payment" data-id="${esc(order.id)}">Registrar pagamento</button>`);
    if (["received", "diagnosing", "awaiting_approval", "repairing"].includes(order.status)) buttons.push(`<button class="button button-danger small" data-action="cancel-order" data-id="${esc(order.id)}">Cancelar</button>`);
    return buttons.join("");
  }

  function orderTimeline(order) {
    const events = [...(order.timeline || [])].reverse();
    if (!events.length) return `<div class="empty-state" style="min-height:120px"><div><h3>Ainda sem atualizações</h3><p>As mudanças de status aparecem nesta linha do tempo.</p></div></div>`;
    return `<div class="timeline">${events.map((event, index) => `<div class="timeline-item"><span class="timeline-track"></span><span class="timeline-dot"></span><span class="timeline-copy"><strong>${esc(event.title)}</strong><span>${esc(event.detail || "")}</span><time>${formatDateTime(event.at)}</time></span></div>`).join("")}</div>`;
  }
  function openOrderDetail(id, tab = "overview") {
    const order = orderById(id);
    if (!order) return;
    state.activeOrderId = id;
    state.detailTab = tab;
    const customer = customerById(order.customerId) || { name: "Cliente", phone: "", email: "" };
    const content = state.detailTab === "history" ? `<div class="detail-card" style="margin-top:14px"><h3>Histórico da ordem</h3>${orderTimeline(order)}<form class="note-form" id="note-form"><input name="note" placeholder="Adicionar uma observação interna..." aria-label="Adicionar observação" required /><button class="button button-primary small">Adicionar</button></form></div>` : `<div class="detail-grid"><div><section class="detail-card"><h3>Equipamento e relato</h3><div class="detail-info"><div><span>Equipamento</span><strong>${esc(order.device.type)}</strong></div><div><span>Marca e modelo</span><strong>${esc(order.device.brand)} ${esc(order.device.model)}</strong></div><div><span>Número de série</span><strong>${esc(order.device.serial || "Não informado")}</strong></div><div><span>Técnico responsável</span><strong>${esc(order.assignedTo || "Rafael Mendes")}</strong></div></div><div style="height:12px"></div><span class="detail-label">RELATO DO CLIENTE</span><div class="issue-copy">${esc(order.issue)}</div>${order.diagnosis ? `<div style="height:12px"></div><span class="detail-label">DIAGNÓSTICO TÉCNICO</span><div class="issue-copy">${esc(order.diagnosis)}</div>` : ""}<div class="photo-box">${order.attachments?.[0] ? `<img class="photo-thumb" src="${order.attachments[0]}" alt="Foto do equipamento na entrada" /><span>Foto de entrada anexada</span>` : `<span>${icon("image")} Nenhuma foto anexada</span>`}<label class="button small" style="cursor:pointer">${icon("plus")} Adicionar foto<input type="file" accept="image/*" data-action="add-photo" data-id="${esc(order.id)}" hidden /></label></div></section><section class="detail-card" style="margin-top:12px"><h3>Orçamento e pagamento</h3><div class="quote-summary"><div><strong>${order.quote.amount ? currency(order.quote.amount) : "A definir"}</strong><span>${quoteStatusLabel(order)}</span></div>${quotePaymentBadge(order)}</div>${order.quote.amount && order.quote.status === "sent" ? `<div style="margin-top:10px"><button class="button button-primary small" data-action="approve-quote" data-id="${esc(order.id)}">Confirmar aprovação</button></div>` : ""}${order.quote.amount && ["diagnosing", "awaiting_approval"].includes(order.status) && order.quote.status !== "approved" ? `<div style="margin-top:10px"><button class="text-link" data-action="open-quote" data-id="${esc(order.id)}">Editar orçamento</button></div>` : ""}</section></div><div><section class="detail-card"><h3>Cliente</h3><div class="customer-card-top" style="gap:8px;margin-bottom:12px"><span class="customer-avatar" style="width:30px;height:30px;flex-basis:30px">${esc(initials(customer.name))}</span><span><strong class="detail-customer-name">${esc(customer.name)}</strong><span class="detail-customer-phone">${esc(customer.phone)}</span></span></div><ul class="customer-detail-list"><li><span>E-mail</span><strong>${esc(customer.email || "Não informado")}</strong></li><li><span>Previsão</span><strong>${formatDate(order.dueAt, { day: "2-digit", month: "long", year: "numeric" })}</strong></li><li><span>Entrada</span><strong>${formatDateTime(order.createdAt)}</strong></li></ul></section><section class="detail-card" style="margin-top:12px"><h3>Histórico recente</h3>${orderTimeline(order)}<button class="text-link" style="margin-top:12px" data-action="detail-tab" data-tab="history">Ver histórico completo →</button></section></div></div>`;
    showModal(`<div class="modal-header" style="display:block"><div class="detail-header"><div><div class="detail-code">${esc(order.code)} · ABERTA ${formatDate(order.createdAt).toLocaleUpperCase("pt-BR")}</div><h2 id="dialog-title">${esc(customer.name)} <span style="color:#a0aaa4;font-weight:500">/</span> ${esc(order.device.brand)} ${esc(order.device.model)}</h2><div class="detail-subtitle">${esc(order.device.type)} · ${esc(order.device.serial || "Sem número de série")} · atualizado ${timeAgo(order.updatedAt)}</div></div><div class="detail-actions">${orderActionButtons(order)}<button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div></div><div class="detail-tabs"><button class="detail-tab ${state.detailTab === "overview" ? "active" : ""}" data-action="detail-tab" data-tab="overview">Visão geral</button><button class="detail-tab ${state.detailTab === "history" ? "active" : ""}" data-action="detail-tab" data-tab="history">Linha do tempo</button><button class="detail-tab" data-action="customer-detail" data-id="${esc(customer.id)}">Cliente</button></div></div><div class="modal-body">${content}</div>`, "modal-wide");
  }

  function openQuote(order) {
    const prev = order.quote.amount ? Number(order.quote.amount).toFixed(2) : "";
    const templates = data.services.filter((service) => Number(service.price) > 0);
    const templateOptions = templates.map((service) => `<option value="${esc(service.id)}" ${service.id === order.quote.serviceId ? "selected" : ""}>${esc(service.name)} · ${currency(service.price)}</option>`).join("");
    showModal(`<div class="modal-header"><div><h2 id="dialog-title">Enviar orçamento</h2><p>${esc(order.code)} · ${esc(order.device.brand)} ${esc(order.device.model)}</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><form id="quote-form" data-id="${esc(order.id)}"><div class="modal-body"><div class="form-grid">${templates.length ? `<div class="form-field full"><label for="quote-service-template">Usar referência do catálogo</label><select id="quote-service-template" name="serviceId"><option value="">Escolha um serviço para preencher os campos</option>${templateOptions}</select><span class="field-hint">O valor e a descrição serão preenchidos; você ainda pode ajustá-los.</span></div>` : ""}<div class="form-field full"><label for="quote-amount">Valor total do serviço <span class="required">*</span></label><input id="quote-amount" name="amount" type="number" min="0.01" step="0.01" value="${prev}" required placeholder="0,00" /></div><div class="form-field full"><label for="quote-note">Observação para o cliente</label><textarea id="quote-note" name="note" placeholder="Ex.: inclui peça e mão de obra.">${esc(order.observations || "")}</textarea></div><p class="form-note">Ao enviar, o status passa para “Aguardando aprovação”. O cliente pode consultar pelo código da ordem no portal.</p></div></div><div class="modal-footer"><div class="modal-footer-right"><button type="button" class="button" data-action="close-modal">Cancelar</button><button class="button button-primary">Salvar e enviar</button></div></div></form>`, "modal-small");
  }
  function openDiagnosis(order) {
    showModal(`<div class="modal-header"><div><h2 id="dialog-title">${order.diagnosis ? "Editar diagnóstico" : "Registrar diagnóstico"}</h2><p>${esc(order.code)} · ${esc(order.device.brand)} ${esc(order.device.model)}</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><form id="diagnosis-form" data-id="${esc(order.id)}"><div class="modal-body"><div class="form-field"><label for="order-diagnosis">Diagnóstico técnico <span class="required">*</span></label><textarea id="order-diagnosis" name="diagnosis" required placeholder="Descreva o defeito identificado e o reparo recomendado.">${esc(order.diagnosis || "")}</textarea><span class="field-hint">O diagnóstico aparece nos detalhes internos da ordem.</span></div></div><div class="modal-footer"><div class="modal-footer-right"><button type="button" class="button" data-action="close-modal">Cancelar</button><button class="button button-primary">Salvar diagnóstico</button></div></div></form>`, "modal-small");
  }
  function openPayment(order) {
    showModal(`<div class="modal-header"><div><h2 id="dialog-title">Registrar pagamento</h2><p>${esc(order.code)} · ${esc(order.device.brand)} ${esc(order.device.model)}</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><form id="payment-form" data-id="${esc(order.id)}"><div class="modal-body"><div class="form-grid"><div class="form-field"><label>Valor do orçamento</label><input value="${currency(order.quote.amount)}" disabled /></div><div class="form-field"><label for="payment-method">Forma de pagamento</label><select id="payment-method" name="method"><option>Pix</option><option>Cartão de débito</option><option>Cartão de crédito</option><option>Dinheiro</option><option>Transferência</option></select></div><p class="form-note">Este registro atualiza o histórico e os indicadores de faturamento no navegador.</p></div></div><div class="modal-footer"><div class="modal-footer-right"><button type="button" class="button" data-action="close-modal">Voltar</button><button class="button button-primary">Confirmar pagamento</button></div></div></form>`, "modal-small");
  }

  function openCustomerDetail(id) {
    const customer = customerById(id);
    if (!customer) return;
    const orders = data.orders.filter((order) => order.customerId === id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    showModal(`<div class="modal-header"><div><h2 id="dialog-title">${esc(customer.name)}</h2><p>Histórico e contato do cliente</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><div class="modal-body"><div class="customer-card-top" style="margin-bottom:18px"><span class="customer-avatar">${esc(initials(customer.name))}</span><span><strong style="display:block;font-size:11px">${esc(customer.phone)}</strong><span style="display:block;margin-top:3px;color:#98a29d;font-size:9px">${esc(customer.email || "E-mail não informado")}</span></span></div><div class="panel" style="overflow:hidden"><div class="panel-header"><div><h2>Ordens do cliente</h2><p>${orders.length} registros</p></div><button class="button button-primary small" data-action="new-order-for-customer" data-id="${esc(customer.id)}">${icon("plus")} Nova ordem</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Ordem</th><th>Equipamento</th><th>Status</th></tr></thead><tbody>${orders.length ? orders.map((order) => `<tr class="order-row"><td><button type="button" class="order-link order-code" data-action="open-order" data-id="${esc(order.id)}" aria-label="Abrir ordem ${esc(order.code)}">${esc(order.code)}</button><span class="cell-secondary">${formatDate(order.createdAt)}</span></td><td><span class="cell-primary">${esc(order.device.brand)} ${esc(order.device.model)}</span></td><td>${statusBadge(order.status)}</td></tr>`).join("") : `<tr><td colspan="3">Ainda não há ordens para este cliente.</td></tr>`}</tbody></table></div></div></div><div class="modal-footer"><button class="button button-danger small" data-action="delete-customer" data-id="${esc(customer.id)}">Excluir cliente</button><div class="modal-footer-right"><button class="button" data-action="close-modal">Fechar</button><button class="button button-primary" data-action="edit-customer" data-id="${esc(customer.id)}">Editar contato</button></div></div>`, "modal-wide");
  }

  function openEditCustomer(id) {
    const customer = customerById(id);
    if (!customer) return;
    showModal(`<div class="modal-header"><div><h2 id="dialog-title">Editar cliente</h2><p>Atualize os dados de contato.</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><form id="edit-customer-form" data-id="${esc(id)}"><div class="modal-body"><div class="form-grid"><div class="form-field full"><label for="customer-name">Nome completo <span class="required">*</span></label><input id="customer-name" name="name" value="${esc(customer.name)}" required /></div><div class="form-field"><label for="customer-phone">Telefone <span class="required">*</span></label><input id="customer-phone" name="phone" value="${esc(customer.phone)}" required /></div><div class="form-field"><label for="customer-email">E-mail</label><input id="customer-email" name="email" type="email" value="${esc(customer.email || "")}" /></div></div></div><div class="modal-footer"><div class="modal-footer-right"><button type="button" class="button" data-action="customer-detail" data-id="${esc(id)}">Cancelar</button><button class="button button-primary">Salvar alterações</button></div></div></form>`, "modal-small");
  }

  function openServiceForm(service = null) {
    const editing = Boolean(service);
    showModal(`<div class="modal-header"><div><h2 id="dialog-title">${editing ? "Editar serviço" : "Novo serviço"}</h2><p>Defina uma referência para os orçamentos da oficina.</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><form id="service-form" ${editing ? `data-id="${esc(service.id)}"` : ""}><div class="modal-body"><div class="form-grid"><div class="form-field full"><label for="service-name">Nome do serviço <span class="required">*</span></label><input id="service-name" name="name" value="${esc(service?.name || "")}" required placeholder="Ex.: Troca de conector" /></div><div class="form-field full"><label for="service-description">Descrição</label><textarea id="service-description" name="description" placeholder="O que está incluído?">${esc(service?.description || "")}</textarea></div><div class="form-field"><label for="service-price">Preço de referência</label><input id="service-price" name="price" type="number" min="0" step="0.01" value="${service ? Number(service.price).toFixed(2) : ""}" placeholder="0,00" /></div><div class="form-field"><label for="service-duration">Prazo médio</label><input id="service-duration" name="duration" value="${esc(service?.duration || "")}" placeholder="Ex.: 1 dia útil" /></div></div></div><div class="modal-footer"><div class="modal-footer-right"><button type="button" class="button" data-action="close-modal">Cancelar</button><button class="button button-primary">Salvar serviço</button></div></div></form>`, "modal-small");
  }

  function openHelp() {
    showModal(`<div class="modal-header"><div><h2 id="dialog-title">Um fluxo claro para cada aparelho</h2><p>Guia rápido da demonstração</p></div><button class="modal-close" data-action="close-modal" aria-label="Fechar">×</button></div><div class="modal-body"><div class="report-stat-list" style="padding:0"><div class="report-stat"><span>1. Recebido</span><strong>Cadastre cliente, aparelho e relato.</strong></div><div class="report-stat"><span>2. Em análise</span><strong>Registre o diagnóstico e o valor.</strong></div><div class="report-stat"><span>3. Aprovação</span><strong>Envie o orçamento e aguarde o cliente.</strong></div><div class="report-stat"><span>4. Em reparo</span><strong>Marque como pronto ao finalizar.</strong></div><div class="report-stat"><span>5. Retirada</span><strong>Registre pagamento e entrega.</strong></div></div><div class="notice-box" style="margin-top:15px">Dica: use “Consulta de reparo” para demonstrar ao cliente como ele acompanha o andamento com código da ordem e final do telefone.</div></div><div class="modal-footer"><div class="modal-footer-right"><button class="button button-primary" data-action="close-modal">Entendi</button></div></div>`, "modal-small");
  }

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
    openOrderDetail(id);
    render();
  }

  function handleAction(action, element) {
    const id = element.dataset.id;
    if (action === "new-order") { openNewOrder(); return; }
    if (action === "new-customer") { openNewCustomer(); return; }
    if (action === "new-order-for-customer") { const customerId = id; closeModal(); openNewOrder(customerId); return; }
    if (action === "open-order") { openOrderDetail(id); return; }
    if (action === "customer-detail") { openCustomerDetail(id); return; }
    if (action === "detail-tab") { openOrderDetail(state.activeOrderId, element.dataset.tab); return; }
    if (action === "close-modal") { closeModal(); return; }
    if (action === "backdrop" && element.classList.contains("modal-backdrop")) { closeModal(); return; }
    if (action === "transition") { transition(id, element.dataset.next); return; }
    if (action === "approve-quote") {
      const order = orderById(id);
      const result = order && Core.approveQuote(order);
      if (!result?.ok) { toast("Não foi possível aprovar", result?.error || "Ordem não encontrada.", "error"); return; }
      if (!saveOrderMutation(result.order)) return; toast("Orçamento aprovado", "O reparo foi iniciado."); openOrderDetail(id); render(); return;
    }
    if (action === "decline-quote") {
      const order = orderById(id);
      if (!order || !window.confirm("Registrar que o cliente recusou o orçamento? A ordem será cancelada e o histórico atualizado.")) return;
      const result = Core.declineQuote(order);
      if (!result.ok) { toast("Não foi possível registrar a recusa", result.error, "error"); return; }
      if (!saveOrderMutation(result.order)) return;
      toast("Orçamento recusado", "A ordem foi encerrada e o histórico atualizado.");
      openOrderDetail(id);
      render();
      return;
    }
    if (action === "open-quote") {
      const order = orderById(id);
      if (!order) return;
      if (!["diagnosing", "awaiting_approval"].includes(order.status)) { toast("Orçamento indisponível", "Inicie a análise antes de enviar um orçamento.", "error"); return; }
      openQuote(order); return;
    }
    if (action === "open-diagnosis") {
      const order = orderById(id);
      if (!order || order.status !== "diagnosing") { toast("Diagnóstico indisponível", "Inicie a análise da ordem antes de registrar o diagnóstico.", "error"); return; }
      openDiagnosis(order); return;
    }
    if (action === "open-payment") { const order = orderById(id); if (order && ["repairing", "ready"].includes(order.status) && order.quote.amount && order.payment.status !== "paid") openPayment(order); return; }
    if (action === "cancel-order") {
      const order = orderById(id);
      if (!order || !window.confirm(`Cancelar a ordem ${order.code}?`)) return;
      transition(id, "canceled"); return;
    }
    if (action === "new-service") { openServiceForm(); return; }
    if (action === "edit-service") { const service = data.services.find((item) => item.id === id); if (service) openServiceForm(service); return; }
    if (action === "edit-customer") { openEditCustomer(id); return; }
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
    if (action === "help") { openHelp(); return; }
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
  document.getElementById("help-button").addEventListener("click", () => openHelp());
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
      viewContainer.innerHTML = renderOrders();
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
      if (!persistChange(() => { data.orders.push(result.order); })) return; closeModal(); setView("orders"); toast("Ordem criada", `${result.order.code} já está no acompanhamento.`); openOrderDetail(result.order.id); return;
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
      if (!persistChange(() => { Object.assign(customer, updatedCustomer); })) return; openCustomerDetail(customer.id); render(); toast("Contato atualizado", customer.name); return;
    }
    if (form.id === "diagnosis-form") {
      const order = orderById(form.dataset.id);
      if (!order) return;
      const result = Core.recordDiagnosis(order, values.diagnosis);
      if (!result.ok) { toast("Não foi possível registrar", result.error, "error"); return; }
      if (!saveOrderMutation(result.order)) return;
      openOrderDetail(order.id); render(); toast("Diagnóstico salvo", `${order.code} foi atualizado.`); return;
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
      if (!saveOrderMutation(updated)) return; openOrderDetail(updated.id); render(); toast("Orçamento enviado", "A ordem aguarda a aprovação do cliente."); return;
    }
    if (form.id === "payment-form") {
      const order = orderById(form.dataset.id);
      if (!order) return;
      const result = Core.markPaid(order, values.method);
      if (!result.ok) { toast("Não foi possível registrar", result.error, "error"); return; }
      if (!saveOrderMutation(result.order)) return; openOrderDetail(order.id); render(); toast("Pagamento registrado", `${currency(order.quote.amount)} via ${values.method}.`); return;
    }
    if (form.id === "note-form") {
      const order = orderById(state.activeOrderId);
      const note = Core.normalizeText(values.note);
      if (!order || !note) return;
      const updated = { ...order, updatedAt: new Date().toISOString(), timeline: [...order.timeline, { at: new Date().toISOString(), title: "Observação interna", detail: note }] };
      if (!saveOrderMutation(updated)) return; openOrderDetail(order.id, "history"); toast("Observação adicionada"); return;
    }
    if (form.id === "portal-form") {
      const code = Core.normalizeText(values.code).toLocaleUpperCase("pt-BR");
      const phone = String(values.phone || "").replace(/\D/g, "");
      const order = data.orders.find((item) => item.code.toLocaleUpperCase("pt-BR") === code);
      const customer = order && customerById(order.customerId);
      if (!order || String(customer?.phone || "").replace(/\D/g, "").slice(-4) !== phone) { state.portalOrder = null; document.getElementById("portal-result").innerHTML = `<div class="notice-box" style="border-color:#f1dfd8;color:#a76757;background:#fff8f6">Não encontramos uma ordem com esses dados. Confira o código e os quatro últimos dígitos do telefone.</div>`; return; }
      state.portalOrder = order; document.getElementById("portal-result").innerHTML = renderPortalResult(order); return;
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
        openOrderDetail(order.id); toast("Foto anexada", "Imagem reduzida para caber na cópia local.");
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
