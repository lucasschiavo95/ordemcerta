(function (root) {
  "use strict";

  function createViews(context) {
    const {
      Core, data, state, visibleOrders, icon, esc, currency, customerById, initials,
      formatDate, formatDateTime, timeAgo, statusBadge,
    } = context;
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

    return Object.freeze({
      home: renderHome,
      orders: renderOrders,
      customers: renderCustomers,
      catalog: renderCatalog,
      reports: renderReports,
      portal: renderPortal,
      portalResult: renderPortalResult,
      settings: renderSettings,
      quoteStatusLabel,
      quotePaymentBadge,
    });
  }

  root.OrdemCertaViews = Object.freeze({ create: createViews });
})(typeof window !== "undefined" ? window : globalThis);
