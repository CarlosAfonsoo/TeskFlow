# Arquitetura — TaskFlow WEB-001

> **TaskFlow WEB-001 · ELTRIVIAN · Versão documental 1.6 · 15/12/2026**  
> **Status:** especificação para implementação; funcionalidades não devem ser consideradas prontas apenas por estarem documentadas.

## 1. Visão
```text
Navegador (HTML/CSS/JS + Chart.js)
     │ HTTPS + cookie de sessão
     ▼
Express 5 (Node) OU Spring Boot (Java)
     ├─ Auth / Session / DemoWorkspace
     ├─ Tasks / Assignees / Notifications
     ├─ Analytics
     └─ Cleanup (expiração + exclusão)
     │
     ├─ Prisma Client → SQLite (Node)
     └─ Spring Data JPA → MariaDB (Java)
```
**Monólito modular**; mesmas regras e API, repositórios e bancos independentes. O navegador nunca acessa o banco diretamente.

## 2. Camadas
`routes → controllers → services → repositories/ORM → database`. Middlewares: autenticação, workspace, CSRF, rate limit, validação, erros. O backend verifica autorização em cada consulta; não confiar em IDs do frontend.

## 3. Módulos
| Módulo | Responsabilidade |
|---|---|
| auth | login, entrada visitante, cadastro, logout, alteração de senha |
| sessions | cookie, expiração de 600 s, revogação |
| demoWorkspaces | criar ambiente isolado, identidades fictícias, encerrar experiência |
| tasks | CRUD, status, atribuição, ownership |
| notifications | criar aviso de atribuição, leitura, contador |
| analytics | agregações, séries 7/30/90 dias |
| cleanup | exclusão transacional idempotente e rotina agendada |

## 4. Modelo de isolamento
A conta-base `admin` permanece no banco, mas **cada login/entrada visitante gera um novo workspace** e uma sessão exclusiva. Tarefas, participantes fictícios e notificações possuem `workspaceId`. Qualquer query privada exige `session.workspaceId` válido. A conta-base não concede acesso global. **Nunca usar apenas `userId=admin` para filtrar dados.**

Atribuições são limitadas a participantes fictícios dentro do mesmo workspace; não existem notificações entre visitantes. Para cadastro de teste, a conta criada é temporária e vinculada ao workspace; credenciais comuns não concedem persistência além da visita.

## 5. Ciclo de vida
1. `POST /auth/demo` cria workspace, participantes fictícios opcionais e sessão; define cookie seguro.
2. Interação humana autenticada renova `lastActivityAt` e `expiresAt` no servidor.
3. Requisições de polling/gráficos em segundo plano **não** renovam a sessão.
4. Logout revoga sessão e inicia limpeza transacional do workspace.
5. Após 600 s sem atividade, middleware rejeita sessão; job periódico limpa sessões/workspaces expirados mesmo sem requisição.
6. Exclusão de workspace remove dados dependentes, **não** remove a conta-base `admin`.
7. Falhas de limpeza são registradas sem dados sensíveis e repetidas com idempotência.

**Concorrência:** uma sessão por workspace no MVP simplifica a limpeza. Se múltiplas sessões forem permitidas, não eliminar o workspace até revogar todas as sessões relacionadas.

## 6. Estrutura Node sugerida
```text
taskflow-node/
├── frontend/
│   ├── html/{login,register,dashboard,profile,change-password}.html
│   ├── css/style.css
│   ├── js/{auth,dashboard,tasks,notifications,analytics,toast,modal}.js
│   └── img/
├── backend/node/
│   ├── prisma/schema.prisma
│   ├── prisma/migrations/
│   ├── src/{app,server}.js
│   ├── src/modules/{auth,sessions,demoWorkspaces,tasks,notifications,analytics,cleanup}/
│   ├── src/middlewares/
│   ├── src/config/
│   ├── tests/
│   ├── package.json
│   └── .env.example
├── docs/
├── .github/workflows/
└── README.md
```
O projeto existente pode ainda ter `index.js` e pasta `assents/front`; confirmar os caminhos reais antes de migrar. CommonJS é o padrão inicial da versão Node. `PrismaClient` deve ser compartilhado por processo.

## 7. Regras de gráficos
Cards: totais do workspace. Linhas: contagem por dia de `createdAt` e `completedAt`. Rosca: status atual. Barras: contagem de conclusão por período. Os filtros 7/30/90 dias afetam **gráficos temporais**, não os totais gerais. Não armazenar gráficos como fonte primária de verdade.

## 8. Fluxo de exclusão
Lixeira → modal → confirmar → `DELETE` autorizado → transação → resposta de sucesso → atualizar cards/gráficos e exibir toast. Cancelar não chama a API.

## 9. Dependências
**Node:** `express`, `@prisma/client@^6`, `chart.js` (frontend); desenvolvimento `prisma@^6`, `nodemon`. Bibliotecas de validação, hashing, testes e CSRF serão escolhidas/registradas durante a implementação. **Java:** Spring Boot Web/Security/Data JPA, driver MariaDB, Flyway e testes.

## 10. Decisões e pendências
- Confirmado: demo pública, conta-base não administrativa, isolamento por workspace, expiração 10 min, dados temporários, Prisma/SQLite, Java/JPA/MariaDB.
- Proposto: Prisma 6.x para configuração CommonJS inicial; confirmar versão ao instalar.
- Pendente: definição final do fluxo de cadastro de teste, política de extensão de sessão em múltiplas abas e hospedagem.
