# OrdemCerta

MVP demonstrável de gestão para assistência técnica. Feito sem dependências externas de JavaScript: HTML, CSS e JS nativos, com persistência no `localStorage` do navegador.

## Executar

1. Abra um terminal nesta pasta.
2. Rode `npm start` (ou `node server.js`).
3. Acesse `http://127.0.0.1:4173`.

Também é possível abrir `index.html` diretamente, mas alguns recursos de navegador funcionam melhor servido por HTTP local.

## Primeiro acesso

Uma instalação nova começa vazia para não misturar dados de exemplo com os da oficina. A tela inicial orienta a configurar a assistência, cadastrar o primeiro cliente e abrir uma ordem. Se quiser explorar antes, use **Carregar demonstração**; isso substitui os dados salvos neste navegador e pede confirmação quando já existe conteúdo.

O código separa as regras e validações em `core.js`, os dados iniciais e de demonstração em `data.js`, e as telas e interações em `app.js`.

## Fluxos disponíveis

- Dashboard com ordens ativas, aprovações pendentes, pagamentos recebidos e aparelhos prontos.
- Criação, busca, filtro e acompanhamento de ordens de serviço.
- Cadastro de clientes e histórico de atendimento.
- Fluxo de ordem: recebido → análise → orçamento → aprovação → reparo → pronto → pagamento → entrega.
- Registro e edição do diagnóstico técnico na etapa de análise, com histórico na ordem.
- Orçamento pode partir de um serviço do catálogo, preenchendo valor e descrição como referência ajustável.
- Consulta do cliente com código da ordem e os quatro últimos dígitos do telefone.
- Catálogo editável de serviços, relatórios e exportação CSV.
- Anexos de foto com redução local, observações na linha do tempo e cópia de segurança JSON.
- Busca global por ordem, equipamento e cliente, com filtros por etapa.
- Layout responsivo, menu móvel que fecha por toque fora ou `Esc`, foco visível e diálogos operáveis pelo teclado.
- Atalhos de teclado: `Ctrl/Cmd + K` para buscar e `Esc` para fechar diálogo ou menu móvel.
- Cópias JSON validadas antes da restauração; salvamentos locais falhos são revertidos em memória.
- Alterações feitas em outra aba do mesmo navegador aparecem sem recarregar a página.

## Testes

```powershell
npm run check
npm test
```

A suíte de fluxos cobre também uma primeira visita sem dados, incluindo o bloqueio amigável para abrir ordem sem cliente, configuração da oficina, cadastro e criação da primeira ordem.

## Limite desta versão

Este é um protótipo funcional para uso local e demonstração. Os dados ficam neste navegador; não há API, login seguro, sincronização entre dispositivos, envio real de WhatsApp ou link público de consulta. A tela de consulta usa somente os registros locais desta demonstração. Não use dados reais de clientes até conectar um backend com autenticação, controle de acesso e cópias de segurança adequadas.
