(function (root) {
  "use strict";

  const Core = root.OrdemCertaCore;

  function dateDaysAgo(days, hour = 11) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    date.setHours(hour, (days * 13) % 60, 0, 0);
    return date.toISOString();
  }

  function dateDaysAhead(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(12, 0, 0, 0);
    return date.toISOString();
  }

  function createEmptyData() {
    return {
      shop: { name: "Minha assistência", owner: "", phone: "" },
      customers: [],
      services: [],
      orders: [],
    };
  }

  function createDemoData() {
    const customers = [
      { id: "cus_camila", name: "Camila Alves", phone: "(11) 98842-1160", email: "camila.alves@email.com", createdAt: dateDaysAgo(80) },
      { id: "cus_bruno", name: "Bruno Nascimento", phone: "(11) 99175-2034", email: "bruno.n@email.com", createdAt: dateDaysAgo(47) },
      { id: "cus_denise", name: "Denise Rocha", phone: "(11) 97631-8092", email: "denise.rocha@email.com", createdAt: dateDaysAgo(31) },
      { id: "cus_thiago", name: "Thiago Mendes", phone: "(11) 98504-7712", email: "thiago.mendes@email.com", createdAt: dateDaysAgo(18) },
      { id: "cus_julia", name: "Júlia Pereira", phone: "(11) 99201-6438", email: "julia.pereira@email.com", createdAt: dateDaysAgo(12) },
      { id: "cus_marcos", name: "Marcos Lima", phone: "(11) 98493-1107", email: "marcos.lima@email.com", createdAt: dateDaysAgo(7) },
    ];
    const makeOrder = (id, code, customerId, device, issue, status, days, amount, quoteStatus, paid, due, diagnosis = "") => ({
      id, code, customerId, device, issue, diagnosis, status,
      quote: { amount, status: quoteStatus },
      payment: { status: paid ? "paid" : "pending", method: paid ? "Pix" : "" },
      createdAt: dateDaysAgo(days), updatedAt: dateDaysAgo(Math.max(0, days - (status === "delivered" ? 1 : 0)), 15), dueAt: dateDaysAhead(due),
      assignedTo: "Rafael Mendes", observations: "", attachments: [],
      timeline: [{ at: dateDaysAgo(days), title: "Equipamento recebido", detail: "Ordem aberta e aguardando análise." }, ...(status !== "received" ? [{ at: dateDaysAgo(Math.max(0, days - 1)), title: Core.STATUS[status].label, detail: status === "awaiting_approval" ? "Orçamento enviado ao cliente para aprovação." : "Acompanhamento atualizado pela equipe." }] : [])],
    });
    const orders = [
      makeOrder("ord_demo_1048", "OC-26-1048", "cus_camila", { type: "Celular", brand: "Apple", model: "iPhone 13", serial: "F2LQ91K7" }, "Aparelho não carrega e aquece ao conectar o cabo.", "received", 0, 0, "pending", false, 2),
      makeOrder("ord_demo_1047", "OC-26-1047", "cus_bruno", { type: "Notebook", brand: "Dell", model: "Inspiron 15 3520", serial: "D4P8J1M" }, "Tela pisca quando movimenta a tampa; verificar conexão do display.", "diagnosing", 1, 0, "pending", false, 1, "Análise inicial indica possível mau contato no cabo flat."),
      makeOrder("ord_demo_1046", "OC-26-1046", "cus_denise", { type: "Celular", brand: "Samsung", model: "Galaxy S22", serial: "R58N31Z" }, "Troca de tela após queda. Cliente relata manchas e toque falhando.", "awaiting_approval", 2, 489.9, "sent", false, 0, "Tela frontal danificada; substituição do conjunto recomendada."),
      makeOrder("ord_demo_1045", "OC-26-1045", "cus_thiago", { type: "Notebook", brand: "Lenovo", model: "IdeaPad 3", serial: "MP2A3V9" }, "Bateria descarrega rápido e não passa de 40%.", "repairing", 3, 329, "approved", false, 1, "Bateria com capacidade abaixo do recomendado."),
      makeOrder("ord_demo_1044", "OC-26-1044", "cus_julia", { type: "Tablet", brand: "Apple", model: "iPad 9ª geração", serial: "Q7W3V5N" }, "Vidro trincado; aparelho liga e responde ao toque.", "ready", 4, 560, "approved", false, 0, "Reparo concluído e aparelho testado."),
      makeOrder("ord_demo_1043", "OC-26-1043", "cus_marcos", { type: "Celular", brand: "Motorola", model: "Moto G84", serial: "MZ7C49P" }, "Conector USB-C com folga e carregamento intermitente.", "delivered", 6, 189, "approved", true, -1, "Conector substituído; carregamento e dados testados."),
      makeOrder("ord_demo_1042", "OC-26-1042", "cus_camila", { type: "Notebook", brand: "Acer", model: "Aspire 5", serial: "NXC4G7" }, "Limpeza interna e revisão preventiva.", "delivered", 11, 240, "approved", true, -7, "Limpeza e troca de pasta térmica realizadas."),
    ];

    return {
      shop: { name: "Oficina do Felipe", owner: "Rafael Mendes", phone: "(11) 3333-0198" },
      customers,
      services: [
        { id: "srv_diag", name: "Diagnóstico técnico", description: "Avaliação completa e identificação do defeito.", price: 80, duration: "Até 1 dia útil" },
        { id: "srv_screen", name: "Troca de tela", description: "Substituição de tela e teste de toque.", price: 420, duration: "1 a 2 dias úteis" },
        { id: "srv_battery", name: "Troca de bateria", description: "Instalação e teste de autonomia.", price: 295, duration: "1 dia útil" },
        { id: "srv_clean", name: "Limpeza e revisão", description: "Limpeza interna e revisão preventiva.", price: 180, duration: "Até 2 dias úteis" },
        { id: "srv_port", name: "Conector de carga", description: "Reparo ou substituição do conector.", price: 210, duration: "1 a 2 dias úteis" },
        { id: "srv_data", name: "Recuperação de dados", description: "Avaliação e recuperação de arquivos.", price: 350, duration: "Até 3 dias úteis" },
      ],
      orders,
    };
  }

  root.OrdemCertaData = Object.freeze({ createEmpty: createEmptyData, createDemo: createDemoData });
})(typeof window !== "undefined" ? window : globalThis);
