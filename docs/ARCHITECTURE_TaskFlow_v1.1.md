# 🏗️ TaskFlow — Arquitetura do Sistema

**Projeto:** WEB-001 · TaskFlow  
**Documento:** `ARCHITECTURE.md`  
**Versão:** 1.1 — revisão consolidada  
**Status:** Arquitetura proposta para aprovação  
**Referência:** `REQUIREMENTS.md` (atualizar com alteração de senha)

## 🎯 1. Objetivo e decisões principais

O TaskFlow é um sistema de tarefas pessoais com cadastro, login, perfil, alteração de senha e CRUD de tarefas. A solução terá **duas implementações independentes**, com o mesmo comportamento e contrato de API:

| Versão | Backend | Banco | Finalidade |
|---|---|---|---|
| 🟢 TaskFlow Node | Node.js LTS, Express 5, JavaScript | SQLite | ELTRIVIAN + GitHub pessoal |
| ☕ TaskFlow Java | Java LTS, Spring Boot, Spring Security | MariaDB | GitHub pessoal |

**Decisões:** frontend em HTML/CSS/JavaScript; API REST `/api/v1`; monólito modular; autenticação por sessões no servidor; Docker, testes e documentação. **Node.js puro** será um projeto didático separado; **PHP** não integra o MVP.

## 🧭 2. Visão arquitetural

```text
┌──────────────────────────────────┐
│ Navegador                        │
│ HTML + CSS + JavaScript          │
│ /login, /register, /dashboard... │
└────────────────┬─────────────────┘
                 │ HTTPS + cookies seguros
                 ▼
┌──────────────────────────────────┐
│ Backend (Express ou Spring Boot) │
│ Rotas HTTP / API REST            │
│ Middlewares de sessão e CSRF     │
│ Módulos: auth, users, tasks      │
│ Services + Repositories          │
└────────────────┬─────────────────┘
                 │ SQL parametrizado
                 ▼
┌──────────────────────────────────┐
│ Banco persistente                │
│ SQLite (Node) / MariaDB (Java)   │
│ users · sessions · tasks         │
└──────────────────────────────────┘
```

O navegador **não acessa o banco**. A API autentica, autoriza e valida cada operação. A interface e a API serão preferencialmente servidas na **mesma origem** para simplificar cookies e proteção CSRF.

## 🧱 3. Organização em camadas

| Camada | Responsabilidade |
|---|---|
| **Routes** | Registrar endpoints e aplicar middlewares |
| **Controllers** | Receber requisições e formatar respostas |
| **Services** | Regras de negócio, autorização e transações |
| **Repositories** | Consultas SQL e persistência |
| **Schemas/Validators** | Validar entradas e saídas |
| **Middlewares** | Autenticação, CSRF, erros e limites de requisição |

**Regra:** evitar SQL e regras de negócio diretamente nas rotas. Cada módulo tem responsabilidade definida.

## 📂 4. Estrutura definitiva proposta — Node

Para não confundir a estrutura que você já iniciou, o repositório Node será a pasta `teskflow/` atual, com **`package.json` dentro de `backend/node/`**. O nome `teskflow` pode ser corrigido para `taskflow-node` quando você desejar.

```text
taskflow-node/
├── frontend/
│   ├── html/
│   │   ├── index.html              # entrada/redirecionamento
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── dashboard.html
│   │   ├── profile.html
│   │   └── change-password.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   └── profile.js
│   └── img/
├── backend/
│   └── node/
│       ├── src/
│       │   ├── app.js              # instancia e configura Express
│       │   ├── server.js           # inicia o servidor
│       │   ├── config/
│       │   ├── database/
│       │   │   ├── connection.js
│       │   │   └── migrations/
│       │   ├── middlewares/
│       │   │   ├── requireAuth.js
│       │   │   ├── csrf.js
│       │   │   └── errorHandler.js
│       │   ├── routes/
│       │   │   └── pages.js
│       │   └── modules/
│       │       ├── auth/
│       │       │   ├── auth.routes.js
│       │       │   ├── auth.controller.js
│       │       │   └── auth.service.js
│       │       ├── users/
│       │       └── tasks/
│       ├── tests/
│       ├── package.json
│       ├── package-lock.json
│       └── .env.example
├── docs/
│   ├── REQUIREMENTS.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── SECURITY.md
│   └── DEPLOYMENT.md
├── .github/workflows/
├── .gitignore
├── docker-compose.yml
├── README.md
└── LICENSE
```

**Compatibilidade com seu código atual:** se `index.js` e `package.json` ainda estão na raiz, **não mova às cegas**. Primeiro confira os caminhos; depois migre o servidor para `backend/node/src/server.js`, o `package.json` para `backend/node/` e rode `npm install` nessa pasta. O `node_modules/` deve ficar ignorado pelo Git. O `app.js` exporta a aplicação; `server.js` chama `listen()`.

**Convenção:** usar **CommonJS (`require` / `module.exports`)** no Node neste MVP, pois é o padrão que você já começou a utilizar. Não misturar com `import/export` sem alterar a configuração do projeto.

## 🖥️ 5. Telas e rotas web

| Rota web | Tela | Acesso |
|---|---|---|
| `/` | Verifica sessão e redireciona | Público |
| `/login` | Login | Público |
| `/register` | Criar conta | Público |
| `/dashboard` | Lista, indicadores e ações de tarefas | Autenticado |
| `/profile` | Dados da conta | Autenticado |
| `/profile/password` | Alterar senha | Autenticado |

**Fluxo:** `/` → sessão válida? `/dashboard` : `/login`. Após login/cadastro bem-sucedido, direcionar ao dashboard; após logout, ao login. Visitante que tenta abrir página privada é direcionado ao login.

**Importante:** bloquear a página no servidor quando aplicável e, principalmente, proteger **todos os endpoints privados da API**. Ocultar botões ou redirecionar pelo JavaScript não é segurança suficiente.

O frontend pode usar formulários/modais para **criar e editar tarefas**, sem páginas extras. O CSS e JS serão servidos como arquivos estáticos pelo Express, mas **arquivos HTML privados não devem ser expostos indiscriminadamente por `express.static`**.

## 🔐 6. Autenticação, senhas e sessões

1. **Cadastro:** nome, e-mail, senha e confirmação; validar e-mail único e política de senha; armazenar somente hash da senha (Argon2id recomendado).
2. **Login:** verificar credenciais; gerar identificador aleatório de sessão; salvar **hash do identificador** no banco; enviar cookie `HttpOnly`, `Secure` em HTTPS e `SameSite` apropriado.
3. **Sessão:** middleware valida cookie, expiração e usuário; `GET /auth/me` informa estado da autenticação.
4. **Logout:** revogar sessão no servidor e expirar cookie.
5. **Alterar senha:** exigir sessão e **senha atual**, nova senha e confirmação; verificar senha atual, atualizar hash e revogar as **outras sessões**. Manter ou renovar a sessão atual conforme política documentada.
6. **Esqueci minha senha:** **fora do MVP 1.0**, planejado para 1.1 com token temporário e e-mail.

**Proteções obrigatórias:** CSRF para operações com cookie, limitação de tentativas de login, consultas parametrizadas, validação de entrada, erros genéricos de autenticação, não registrar senhas/tokens em logs, não usar `localStorage` para sessões.

## 🌐 7. Contrato da API REST

Todas as rotas de API usam JSON e o prefixo `/api/v1` (exceto `/health`).

| Método | Endpoint | Acesso | Ação |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Público | Cadastro |
| POST | `/api/v1/auth/login` | Público | Login |
| POST | `/api/v1/auth/logout` | Autenticado | Logout |
| GET | `/api/v1/auth/me` | Autenticado | Perfil/sessão |
| PATCH | `/api/v1/auth/password` | Autenticado | Alterar senha |
| GET | `/api/v1/tasks` | Autenticado | Listar tarefas |
| POST | `/api/v1/tasks` | Autenticado | Criar tarefa |
| GET | `/api/v1/tasks/:id` | Proprietário | Detalhar |
| PATCH | `/api/v1/tasks/:id` | Proprietário | Editar/status |
| DELETE | `/api/v1/tasks/:id` | Proprietário | Excluir |
| GET | `/health` | Público | Saúde mínima |

**Respostas:** `200` consulta/atualização; `201` criação; `204` exclusão/logout; `400` ou `422` validação (padronizar no OpenAPI); `401` sessão ausente; `404` tarefa inexistente ou de outro usuário; `429` excesso de tentativas; `500` erro interno sem vazamento de detalhes.

**Contrato compartilhado:** Node e Java devem oferecer mesma semântica de rotas, validações e respostas, documentadas em OpenAPI.

## 🗃️ 8. Modelo conceitual do banco

```text
users (1) ── (N) tasks
   │
   └────── (N) sessions
```

| Entidade | Campos previstos |
|---|---|
| `users` | id, name, email (único), password_hash, created_at |
| `tasks` | id, user_id (FK), title, description, status, created_at, updated_at |
| `sessions` | session_hash (único), user_id (FK), expires_at, created_at |

**Regras:** cada tarefa pertence a um usuário; status `pending` ou `completed`; consultas sempre filtradas por usuário; integridade referencial e índices adequados. Tipos, comprimentos, migrações, exclusão em cascata e política de expiração serão detalhados em `DATABASE.md` e `SECURITY.md`.

## ☕ 9. Versão Java

**Repositório separado:** `taskflow-java/`, com `src/main/java`, `src/main/resources`, `src/test`, `docs`, `README.md` e Docker.

Arquitetura equivalente por módulos `auth`, `users`, `tasks`, com **Spring MVC, Spring Security, services, repositories, DTOs, MariaDB e Flyway**. Utilizar as convenções do ecossistema Java, sem copiar literalmente os arquivos Node.

**Justificativa para dois repositórios:** facilita mostrar as competências de cada stack e manter CI, dependências e deploy independentes.

## 🧪 10. Testes e critérios de qualidade

- **Unitários:** regras de negócio e validações.
- **Integração:** endpoints, banco, sessão, migrações.
- **Segurança:** acesso cruzado entre usuários, expiração, logout, CSRF, alteração de senha, tentativa de login.
- **Fluxo de interface:** cadastro → login → dashboard → tarefa → perfil → alteração de senha → logout.
- **Ferramentas:** Node `node:test` + Supertest (ou Vitest, se necessário); Java JUnit + Spring Test.
- **CI:** instalar dependências, executar testes e checagens, falhar em caso de erro.

## 🚀 11. Implantação e custos

**Desenvolvimento local:** Express na porta configurável (ex.: 3000); SQLite em arquivo fora do Git. **Produção:** HTTPS, cookies seguros, logs sem segredos, backup/restauração testados, monitoramento básico.

**Atenção ao SQLite:** requer disco/volume persistente; não usar hospedagem com filesystem efêmero. MariaDB também requer volume persistente. Hospedagem ainda **não escolhida**; meta inicial **R$ 0**, sem prometer que provedores gratuitos atenderão aos requisitos.

## 📋 12. Decisões arquiteturais (ADRs)

| ID | Decisão | Situação |
|---|---|---|
| ADR-001 | Monólito modular | Proposto |
| ADR-002 | Node.js + Express 5 + JavaScript + SQLite | Confirmado |
| ADR-003 | CommonJS no backend Node inicial | Proposto |
| ADR-004 | Java + Spring Boot + MariaDB | Confirmado |
| ADR-005 | Frontend HTML/CSS/JS | Confirmado |
| ADR-006 | Sessões no servidor com cookies seguros | Proposto |
| ADR-007 | Rotas web separadas da API `/api/v1` | Proposto |
| ADR-008 | Alteração de senha no MVP 1.0 | Confirmado |
| ADR-009 | Recuperação de senha por e-mail na v1.1 | Confirmado |
| ADR-010 | Repositórios separados Node e Java | Recomendado; confirmar |
| ADR-011 | Hospedagem persistente e HTTPS | Obrigatório; fornecedor pendente |

## ✅ 13. Checklist de conclusão da arquitetura

- [x] Definir stacks Node e Java.
- [x] Definir frontend e páginas essenciais.
- [x] Descrever módulos e camadas.
- [x] Especificar rotas web e endpoints REST.
- [x] Incluir fluxo de alteração de senha.
- [x] Definir modelo conceitual e controles de segurança.
- [ ] Confirmar repositórios separados.
- [ ] Aprovar convenção CommonJS.
- [ ] Elaborar `DATABASE.md` com esquema detalhado.
- [ ] Elaborar `SECURITY.md` com políticas exatas.
- [ ] Formalizar OpenAPI e definir hospedagem.

### 📌 Próxima etapa

Após validar as duas decisões pendentes (**repositórios separados** e **CommonJS**), avançar para `DATABASE.md`. A implementação poderá prosseguir em paralelo, mas os requisitos e a arquitetura deverão permanecer sincronizados.

---
**TaskFlow WEB-001 · ARCHITECTURE.md v1.1 · 15/12/2026**
