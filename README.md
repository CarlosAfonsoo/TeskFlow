# TaskFlow

Gerenciador de tarefas pessoais com autenticação, sessões e API REST (Node.js + Express + SQLite).

## Estrutura

```text
├── backend/
│   ├── src/
│   │   ├── app.js            # configuração do Express (estáticos → rotas → 404 → erros)
│   │   ├── server.js         # ponto de entrada (sobe o servidor)
│   │   ├── config/           # variáveis de ambiente e configuração
│   │   ├── routes/           # index.js (registro central), pages.routes.js, api.routes.js
│   │   ├── database/         # schema.sql e migrations/
│   │   ├── middlewares/      # notFound, errorHandler (futuro: autenticação, rate limit)
│   │   └── modules/          # auth, users, tasks (routes → service → repository)
│   └── tests/
├── frontend/                 # index.html, html/, css/, js/ (ver frontend/README.md)
├── docs/                     # REQUIREMENTS.md, ARCHITECTURE.md
└── .env.example
```

## Executar

```bash
npm install
npm run dev     # desenvolvimento (nodemon)
npm start       # produção
npm test        # testes (node:test)
```

Acesse http://localhost:3000. O health check fica em `/health`.

## Rotas

Todas as rotas são registradas em `backend/src/routes/index.js`.

| Rota | O que entrega |
|---|---|
| `/` e `/login` | Tela de login (página inicial) |
| `/register`, `/forgot-password` | Cadastro e recuperação de senha |
| `/dashboard`, `/tasks`, `/statistics`, `/notifications` | Telas internas |
| `/profile`, `/profile/password` | Perfil; a segunda já abre a troca de senha |
| `/css/*`, `/js/*`, `/img/*` | Arquivos estáticos do frontend |
| `/api/v1/*` | API REST (contrato em `docs/API.md`; ainda sem endpoints, responde 404 em JSON) |
| `/health` | Verificação de saúde |

Para adicionar uma tela, veja `frontend/README.md`. Para adicionar um módulo da API, veja o cabeçalho de `backend/src/routes/api.routes.js`.
