# TaskFlow

Gerenciador de tarefas pessoais com autenticação, sessões e API REST (Node.js + Express + SQLite).

## Estrutura

```text
├── backend/
│   ├── src/
│   │   ├── app.js            # configuração do Express (middlewares, rotas)
│   │   ├── server.js         # ponto de entrada (sobe o servidor)
│   │   ├── config/           # variáveis de ambiente e configuração
│   │   ├── database/         # schema.sql e migrations/
│   │   ├── middlewares/      # autenticação, erros, rate limit
│   │   └── modules/          # auth, users, tasks (routes → service → repository)
│   └── tests/
├── frontend/                 # HTML, css/, js/
├── docs/                     # REQUIREMENTS.md, ARCHITECTURE.md
└── .env.example
```

## Executar

```bash
npm install
npm run dev     # desenvolvimento (nodemon)
npm start       # produção
```

Acesse http://localhost:3000 — health check em `/health`.
