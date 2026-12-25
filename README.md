# OrdemCerta

Aplicação local para organizar uma assistência técnica: clientes, aparelhos, ordens de serviço, orçamento, pagamento e retirada. O projeto não depende de bibliotecas JavaScript externas e guarda os dados no navegador.

## Como executar

Requisitos: Node.js instalado.

```powershell
npm start
```

Abra [http://127.0.0.1:4173](http://127.0.0.1:4173). Não é preciso instalar pacotes com `npm install`: o servidor usa módulos nativos do Node.js.

## Fluxo para quem usa

Uma instalação nova começa sem registros de exemplo. A página inicial mostra o caminho para preparar a oficina e criar a primeira ordem. A configuração da oficina é opcional; o cadastro de um cliente é necessário para abrir uma ordem.

```mermaid
flowchart TD
    A[Primeiro acesso] --> B{Configurar a oficina agora?}
    B -- Sim --> C[Salvar nome e responsável]
    B -- Depois --> D[Adicionar cliente e telefone]
    C --> D
    D --> E[Receber aparelho e abrir ordem]
    E --> F[Analisar e registrar diagnóstico]
    F --> G{Vai enviar orçamento?}
    G -- Sim --> H[Montar orçamento e enviar para aprovação]
    H --> I{Resposta do cliente}
    I -- Aprova --> J[Iniciar reparo]
    I -- Recusa --> X[Cancelar ordem e registrar recusa]
    G -- Não --> J
    J --> K[Marcar aparelho pronto]
    K --> L{Orçamento tem valor?}
    L -- Sim --> M[Registrar pagamento]
    M --> N[Marcar como entregue]
    L -- Não --> N
```

### Fluxos de apoio

- **Ordens:** pesquisar por código, cliente ou aparelho; filtrar por etapa; abrir detalhes e histórico.
- **Orçamento recusado:** registrar a recusa encerra a ordem, marca o orçamento como recusado e mantém o evento no histórico.
- **Cancelamento:** uma ordem pode ser cancelada antes de chegar à etapa de pronto.
- **Clientes:** guardar contato e consultar o histórico de ordens.
- **Catálogo:** manter serviços de referência; escolher um serviço preenche a descrição e o preço do orçamento, que continuam editáveis.
- **Consulta de reparo:** procurar uma ordem pelo código e pelos quatro últimos dígitos do telefone cadastrado. Funciona somente com dados locais deste navegador.
- **Relatórios:** ver volume por etapa, valores pagos, valores aprovados ainda pendentes e ordens entregues.
- **Pagamento:** pode ser registrado enquanto o reparo está em andamento ou depois que o aparelho fica pronto.
- **Cópias:** exportar ordens em CSV; baixar ou restaurar uma cópia completa em JSON.
- **Demonstração:** carregar registros de exemplo para explorar o fluxo. O app pede confirmação se já houver dados salvos.
- **Uso acessível:** layout responsivo, menu móvel, foco visível, diálogos com navegação por teclado, `Ctrl/Cmd + K` para buscar e `Esc` para fechar.
- **Abas:** alterações na mesma origem aparecem nas outras abas abertas do navegador.

## Organização do código

```mermaid
flowchart LR
    HTML[public/index.html] --> UI[public/scripts/app.js: estado e interações]
    CSS[public/styles/app.css: visual responsivo] --> UI
    UI --> VIEWS[public/scripts/views.js: renderização das telas]
    UI --> DIALOGS[public/scripts/dialogs.js: formulários e modais]
    UI --> RULES[public/scripts/core.js: regras e validações]
    UI --> DATA[public/scripts/data.js: dados vazios e demonstração]
    UI <--> STORE[(localStorage)]
    TESTS[tests/] --> RULES
    TESTS --> UI
```

```text
public/
  index.html
  scripts/
    app.js
    core.js
    data.js
    dialogs.js
    views.js
  styles/
    app.css
server.js
tests/
  flows/app-flow.test.js
  unit/core.test.js
```

- `public/index.html` — estrutura da aplicação e carregamento dos assets.
- `public/styles/app.css` — componentes, estados e ajustes para telas menores.
- `public/scripts/app.js` — estado da interface, navegação, formulários, modais e persistência.
- `public/scripts/core.js` — criação de ordens, transições, orçamento, pagamento, busca e validação de cópias.
- `public/scripts/data.js` — estado vazio para primeira visita e registros usados na demonstração.
- `public/scripts/dialogs.js` — formulários e detalhes apresentados em modais.
- `public/scripts/views.js` — montagem das telas a partir dos dados e do estado atual.
- `server.js` — servidor HTTP local, servindo apenas os arquivos de `public/`.
- `tests/unit/` — testes das regras de negócio.
- `tests/flows/` — testes dos caminhos completos na interface.

## Dados e limitações atuais

O app salva tudo em `localStorage` neste navegador. As alterações entre abas do mesmo navegador são sincronizadas, mas os dados não são enviados a um servidor nem compartilhados entre dispositivos. Limpar os dados do navegador pode removê-los; baixe uma cópia JSON regularmente.

O portal de consulta é uma demonstração local. Ainda não há contas, autenticação, permissões por usuário, banco de dados central, acesso público para clientes ou envio real de WhatsApp. Por isso, esta versão serve para protótipo e avaliação do fluxo, não para guardar dados reais de clientes.

## Estado do projeto

O MVP já cobre a rotina principal de uma assistência e pode ser explorado localmente com dados vazios ou com a demonstração. As regras críticas de orçamento, transição, pagamento e entrega têm testes automatizados. Para virar um serviço de produção, os próximos blocos são uma API com banco de dados, autenticação e separação dos dados por oficina; depois, consulta pública e integrações de mensagem.

## Verificações

```powershell
npm run check
npm test
```

Os testes cobrem o primeiro acesso com armazenamento vazio, configuração da oficina, cadastro do cliente, criação da primeira ordem, busca, navegação móvel, diagnóstico, aprovação e recusa de orçamento, pagamento, entrega e consulta local. Também verificam o servidor estático, os assets reorganizados, métodos HTTP aceitos e bloqueio de caminhos fora de `public/`.
