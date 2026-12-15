# 🏗️ TaskFlow — Arquitetura do Sistema

**Projeto:** WEB-001 — TaskFlow  
**Versão:** 1.0 (MVP)  
**Status:** Atualizado conforme tecnologias aprovadas; arquitetura restante para validação  
**Documento anterior:** `REQUIREMENTS.md`

## 🎯 1. Objetivo

Definir uma arquitetura simples, segura e sustentável para duas implementações independentes do TaskFlow, mantendo as mesmas funcionalidades e o mesmo contrato REST.

| Implementação | Backend | Banco de dados | Uso |
|---|---|---|---|
| Node | Node.js LTS + Express + JavaScript | SQLite | Portfólio ELTRIVIAN e pessoal |
| Java | Spring Boot + Spring Security | MariaDB + Flyway | Portfólio pessoal |

**Decisão:** desenvolver primeiro a versão Node; depois implementar a versão Java de forma idiomática, sem copiar mecanicamente a estrutura interna.

## 🧭 2. Visão geral

```text
Navegador (HTML/CSS/JavaScript)
        │ HTTPS
        ▼
Frontend responsivo
        │ fetch('/api/v1/...') + cookie de sessão
        ▼
API REST / Monólito modular
        ├── Auth: cadastro, login, logout, sessão
        ├── Users: perfil autenticado
        ├── Tasks: CRUD, status e dashboard
        └── Infra: validação, logs, erros, rate limit
        │
        ▼
Banco SQL persistente
```

O frontend nunca acessa o banco diretamente. Todas as operações privadas passam por autenticação e autorização no backend.

## 🧱 3. Estilo arquitetural

**Monólito modular:** uma aplicação backend implantável, dividida em módulos com responsabilidades claras. Evita a complexidade desnecessária de microsserviços no MVP.

**Camadas lógicas por módulo:**

1. **Routes/Controllers:** recebem requisições e definem respostas HTTP.
2. **Services:** aplicam regras de negócio e verificam permissões.
3. **Repositories:** acessam e persistem dados.
4. **Schemas/DTOs:** validam entradas e controlam dados expostos.

As dependências devem fluir da camada HTTP para serviços e repositórios, sem colocar SQL ou regras de autorização diretamente nas rotas.

## 🗂️ 4. Estrutura inicial — Node.js

```text
taskflow-node/
├── frontend/
│   ├── index.html
│   ├── css/
│   └── js/
├── backend/
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   ├── database/
│   │   │   ├── schema.sql
│   │   │   └── migrations/
│   │   ├── middlewares/
│   │   └── modules/
│   │       ├── auth/
│   │       ├── users/
│   │       └── tasks/
│   └── tests/
├── docs/
│   ├── REQUIREMENTS.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   └── SECURITY.md
├── .github/workflows/
├── .env.example
├── docker-compose.yml
├── README.md
└── LICENSE
```

**Express:** rotas organizadas com `Router`, middlewares para autenticação e erros, serviços para regras de negócio e repositórios para consultas SQL parametrizadas. O backend utilizará JavaScript com módulos ES (`import`/`export`), sem exigir TypeScript no MVP.

A estrutura poderá ser refinada durante a implementação, sem alterar os limites entre os módulos.

**🧩 Node.js puro:** um projeto pequeno e independente, chamado provisoriamente `node-fundamentals`, demonstrará servidor HTTP nativo, roteamento, arquivos, JSON, `async/await` e testes com `node:test`. Ele **não** será uma terceira implementação completa do TaskFlow. PHP/Laravel fica como possibilidade futura, fora do escopo atual.

## ☕ 5. Estrutura inicial — Java

```text
taskflow-java/
├── src/main/java/.../taskflow/
│   ├── config/
│   ├── auth/
│   ├── users/
│   ├── tasks/
│   └── common/
├── src/main/resources/
│   ├── application.yml
│   └── db/migration/
├── src/test/
├── docs/
├── .github/workflows/
├── docker-compose.yml
├── README.md
└── LICENSE
```

Spring Security cuidará da integração de autenticação/autorização; Flyway gerenciará migrações do MariaDB.

## 🔐 6. Autenticação e autorização

- Cadastro com e-mail único e senha protegida por **Argon2id** (ou alternativa tecnicamente justificada).
- Login cria **sessão no servidor** com identificador aleatório e imprevisível.
- Cookie de sessão com `HttpOnly`, `Secure` em HTTPS e `SameSite` configurado adequadamente.
- Armazenar preferencialmente **hash do identificador de sessão** no banco.
- Logout revoga a sessão; sessões expiradas são recusadas.
- Requisições que alteram estado exigem proteção adequada contra **CSRF**.
- Todas as operações de tarefa são filtradas pelo `user_id` autenticado.
- IDs de tarefas de outros usuários não devem revelar sua existência; preferir **404**.
- Login sujeito a limitação de tentativas; erros não revelam se um e-mail existe.

**Fluxo resumido:** navegador envia cookie → middleware valida sessão → rota identifica usuário → serviço verifica propriedade → repositório consulta ou altera dados.

## 🗃️ 7. Modelo de dados conceitual

```text
users (1) ───── (N) tasks
  │
  └────── (N) sessions
```

| Entidade | Campos principais |
|---|---|
| `users` | id, name, email, password_hash, created_at |
| `tasks` | id, user_id, title, description, status, created_at, updated_at |
| `sessions` | session_hash, user_id, expires_at, created_at |

**Integridade:** chaves estrangeiras, índices adequados e restrição de unicidade para e-mail. Tipos, políticas de exclusão e migrações serão detalhados em `DATABASE.md`.

## 🌐 8. API e convenções

**Prefixo:** `/api/v1`.  
**Formato:** JSON.  
**Documentação:** OpenAPI, compartilhando semântica e contratos entre Node e Java.

| Método | Rota | Acesso |
|---|---|---|
| POST | `/api/v1/auth/register` | Público |
| POST | `/api/v1/auth/login` | Público |
| POST | `/api/v1/auth/logout` | Autenticado |
| GET | `/api/v1/auth/me` | Autenticado |
| GET | `/api/v1/tasks` | Autenticado |
| POST | `/api/v1/tasks` | Autenticado |
| GET | `/api/v1/tasks/:id` | Proprietário |
| PATCH | `/api/v1/tasks/:id` | Proprietário |
| DELETE | `/api/v1/tasks/:id` | Proprietário |
| GET | `/health` | Público; resposta mínima |

**Códigos HTTP previstos:** `200/201/204` para sucesso, `400/422` para validação, `401` sem autenticação, `404` para recurso indisponível ao usuário e `429` para excesso de requisições. A padronização final dos erros ficará no contrato OpenAPI.

## 🖥️ 9. Frontend

HTML, CSS e JavaScript inicialmente, com telas de cadastro/login, dashboard e formulário de tarefas. A comunicação será feita por `fetch`, enviando cookies conforme a política de origem. Não armazenar identificadores de sessão em `localStorage`.

**Direção visual:** SaaS minimalista; azul `#2563EB`, fundo `#F8FAFC`, texto `#0F172A`; interface responsiva e acessível.

## 🧪 10. Testes e qualidade

- **Unidade:** regras de tarefas, validação e autorização.
- **Integração:** rotas, sessões, persistência e migrações.
- **Segurança:** acesso entre usuários, sessão expirada, login inválido e CSRF.
- **CI:** instalar dependências, verificar formatação/lint, executar testes e build.

**Ferramentas iniciais:** Node.js `node:test` ou Vitest com Supertest para testar o Express; JUnit e ferramentas de teste Spring na versão Java.

## 🚀 11. Implantação e operação

- Docker para padronizar execução local e publicação.
- Variáveis de ambiente para configuração e segredos.
- HTTPS e proxy reverso/plataforma gerenciada no ambiente público.
- SQLite em **volume persistente**; não usar armazenamento efêmero.
- MariaDB com armazenamento persistente e migrações Flyway.
- Backups com restauração testada e logs sem dados sensíveis.
- Monitoramento básico de disponibilidade e erros.

**💰 Meta inicial: R$ 0.** Escolher hospedagem somente após verificar persistência, limites e viabilidade; não presumir que uma oferta gratuita atende aos requisitos.

## 📌 12. Decisões e pontos pendentes

| ID | Decisão | Situação |
|---|---|---|
| ADR-001 | Monólito modular | Proposto |
| ADR-002 | API REST versionada `/api/v1` | Proposto |
| ADR-003 | Sessões server-side com cookies | Proposto |
| ADR-004 | Node.js + Express + JavaScript + SQLite primeiro | Definido |
| ADR-005 | Java + Spring Boot + MariaDB depois | Definido |
| ADR-006 | Hospedagem com persistência e HTTPS | Obrigatório; fornecedor pendente |
| ADR-007 | Mesma semântica de API nas duas versões | Definido |

**A detalhar:** política exata de expiração de sessão, limites de campos, formato padrão de erros, paginação da listagem e estratégia concreta de hospedagem.

## ✅ 13. Checklist de aprovação da arquitetura

- [ ] Validar divisão em módulos e camadas.
- [ ] Confirmar estrutura dos repositórios.
- [ ] Aprovar estratégia de sessões e autorização.
- [ ] Elaborar `DATABASE.md` com esquema e índices.
- [ ] Elaborar `SECURITY.md` com ameaças e controles.
- [ ] Formalizar contrato OpenAPI.
- [ ] Selecionar infraestrutura de demonstração persistente.

---
**TaskFlow WEB-001 · Arquitetura v1.0 · Stack atualizada em 15/12/2026 · Demais decisões sujeitas à validação**
