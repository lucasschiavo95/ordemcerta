# OrdemCerta

MVP demonstrável de gestão para assistência técnica. Feito sem dependências externas de JavaScript: HTML, CSS e JS nativos, com persistência no `localStorage` do navegador.

## Executar

1. Abra um terminal nesta pasta.
2. Rode `npm start` (ou `node server.js`).
3. Acesse `http://127.0.0.1:4173`.

Também é possível abrir `index.html` diretamente, mas alguns recursos de navegador funcionam melhor servido por HTTP local.

## Fluxos disponíveis

- Dashboard com ordens ativas, aprovações pendentes, pagamentos recebidos e aparelhos prontos.
- Criação, busca, filtro e acompanhamento de ordens de serviço.
- Cadastro de clientes e histórico de atendimento.
- Fluxo de ordem: recebido → análise → orçamento → aprovação → reparo → pronto → pagamento → entrega.
- Consulta do cliente com código da ordem e os quatro últimos dígitos do telefone.
- Catálogo editável de serviços, relatórios e exportação CSV.
- Anexos de foto com redução local, observações na linha do tempo e cópia de segurança JSON.
- Layout responsivo e atalhos de teclado: `Ctrl/Cmd + K` para busca, `Esc` para fechar diálogo.

## Testes

```powershell
npm run check
npm test
```

## Limite desta versão

Este é um protótipo funcional para uso local e demonstração. Os dados ficam neste navegador; não há API, login seguro, sincronização entre dispositivos, envio real de WhatsApp ou link público. Não use dados reais de clientes até conectar um backend com autenticação, controle de acesso e cópias de segurança adequadas.
