# TaskFlow — Frontend

Frontend do TaskFlow em HTML, CSS e JavaScript puros, sem framework e sem etapa de build. Os estilos usam o **Tailwind CSS via CDN** com uma configuração própria (o Design System). Os gráficos usam **Chart.js** via CDN.

O frontend é entregue pelo backend Express, que tem duas partes:
- **Rotas de página** (`backend/src/routes/pages.routes.js`): cada tela tem uma URL limpa, por exemplo `/dashboard`, que devolve o HTML correspondente.
- **Arquivos estáticos** (`backend/src/app.js`): só `/css`, `/js` e `/img` são públicos. O restante desta pasta, como este README e o acesso direto a `html/*.html`, não é servido.

> **Rode sempre pelo servidor** (`npm run dev` → http://localhost:3000). Como os links usam rotas absolutas (`/dashboard`, `/css/...`), abrir o HTML direto no navegador (`file://`) não funciona mais.

## Estrutura

```text
frontend/
├── index.html                  # Tela de Login, a página inicial do sistema (rotas / e /login)
├── html/                       # Demais telas
│   ├── DashBoard.html
│   ├── MinhasTarefas.html
│   ├── Estatistica.html
│   ├── Notifications.html
│   ├── Perfil.html
│   ├── LoginCriar.html         # Cadastro
│   └── LoginRecuSenha.html     # Recuperação de senha
├── css/
│   ├── base.css                # Regras comuns a TODAS as telas
│   ├── pages/<tela>.css        # Animações e estilos exclusivos de cada tela
│   └── style.css               # Estilo mínimo da página 404 gerada pelo backend
└── js/
    ├── tailwind.config.js      # Design System (cores, fontes, espaçamentos), comum a todas as telas
    └── pages/<tela>.js         # Lógica de cada tela
```

### Mapa rota → tela → arquivos

| Rota | Tela | HTML | CSS próprio | JS próprio | Extras |
|---|---|---|---|---|---|
| `/` e `/login` | Login (index) | `index.html` | `css/pages/login.css` | `js/pages/login.js` | — |
| `/register` | Cadastro | `html/LoginCriar.html` | `css/pages/cadastro.css` | `js/pages/cadastro.js` | — |
| `/forgot-password` | Recuperar senha | `html/LoginRecuSenha.html` | `css/pages/recuperar-senha.css` | `js/pages/recuperar-senha.js` | — |
| `/dashboard` | Dashboard | `html/DashBoard.html` | `css/pages/dashboard.css` | `js/pages/dashboard.js` | Chart.js |
| `/tasks` | Minhas Tarefas | `html/MinhasTarefas.html` | `css/pages/minhas-tarefas.css` | `js/pages/minhas-tarefas.js` | — |
| `/statistics` | Estatísticas | `html/Estatistica.html` | `css/pages/estatisticas.css` | `js/pages/estatisticas.js` | Chart.js |
| `/notifications` | Notificações | `html/Notifications.html` | `css/pages/notificacoes.css` | `js/pages/notificacoes.js` | — |
| `/profile` | Meu Perfil | `html/Perfil.html` | `css/pages/perfil.css` | `js/pages/perfil.js` | — |
| `/profile/password` | Meu Perfil, com o formulário de senha aberto | `html/Perfil.html` | idem | idem | — |

A fonte oficial deste mapa é o array `PAGES` em `backend/src/routes/pages.routes.js`. Os endereços antigos de arquivo (`/index.html`, `/html/DashBoard.html` etc.) redirecionam (301) para a rota correspondente.

Todas as telas também carregam `css/base.css` e `js/tailwind.config.js`.

## Ordem de carregamento (não alterar)

Toda página segue este esqueleto:

```html
<head>
  <!-- 1. Tailwind via CDN -->
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <!-- 2. Configuração do Design System (precisa vir DEPOIS do Tailwind) -->
  <script src="/js/tailwind.config.js"></script>
  <!-- 3. (Só Dashboard e Estatísticas) Chart.js -->
  <!-- 4. Fontes: Inter e Material Symbols -->
  <!-- 5. CSS: primeiro o comum, depois o da tela -->
  <link rel="stylesheet" href="/css/base.css">
  <link rel="stylesheet" href="/css/pages/<tela>.css">
</head>
<body>
  ... conteúdo ...
  <!-- 6. JS da tela: sempre no FIM do <body> -->
  <script src="/js/pages/<tela>.js"></script>
</body>
```

Por que essa ordem importa:
- **Tailwind antes da configuração:** o CDN do Tailwind lê `tailwind.config` para gerar as classes do Design System (`bg-light-primary-container`, `gap-gutter-sm`, `duration-state-change` etc.). Se a configuração não for carregada, essas classes deixam de ter efeito.
- **`base.css` antes do CSS da tela:** assim uma tela pode sobrescrever uma regra comum quando precisar.
- **JS no fim do `<body>`:** os scripts procuram elementos por `id` assim que rodam, então o HTML precisa já existir. Se mover a tag para o `<head>`, adicione `defer`.

## Links e caminhos

Regra única: **tudo é absoluto a partir da raiz do site.**

- **Links entre telas** usam a rota, nunca o arquivo: `href="/dashboard"`, `href="/login"`, `window.location.href = '/dashboard'`.
- **CSS e JS** usam `/css/...` e `/js/...`.

Os caminhos precisam ser absolutos porque, numa rota como `/profile/password`, um caminho relativo como `css/base.css` seria buscado em `/profile/css/base.css`, que não existe.

Assim, mover um arquivo HTML de pasta exige mudar só o array `PAGES`, sem tocar nos links.

O "Sair" de cada tela leva a `/login`. Quando a API existir, ele deve chamar antes `POST /api/v1/auth/logout` (ver `docs/API.md`).

## Convenções

### CSS
- Quase todo o visual é feito com **classes Tailwind direto no HTML**. Os arquivos `.css` guardam só o que o Tailwind não cobre bem: `@keyframes`, classes de animação (`.anim-*`) e o bloco `prefers-reduced-motion` (acessibilidade).
- **Nomes de `@keyframes` se repetem entre telas com valores diferentes** (ex.: `cardEnter`, `fadeSlideUp`). Por isso cada tela tem o seu arquivo. Para unificar, renomeie os keyframes antes de juntar.
- Toda animação nova deve ser desligada também no bloco `@media (prefers-reduced-motion: reduce)` da tela.
- `base.css` recebe somente regras realmente idênticas em todas as telas.

### JavaScript
- Cada `js/pages/<tela>.js` roda dentro de uma IIFE (`(function () { ... })();`), então nada vaza para o escopo global e as telas não interferem umas nas outras.
- Os elementos são buscados por `id`. **Ao renomear um `id` no HTML, atualize o JS da tela.**
- Hoje as telas **simulam** o backend. Os trechos a substituir por chamadas reais à API estão marcados com o comentário `Ponto de integração`.
- Enquanto a API não existe, qualquer `fetch('/api/v1/...')` recebe **404 em JSON** e o Dashboard trata isso como falha, sem quebrar a tela. O modo `window.location.protocol === 'file:'` em `js/pages/dashboard.js` ficou sem uso, já que as páginas não são mais abertas via `file://`.
- As rotas da API seguem o prefixo `/api/v1` (ver `docs/API.md`). Alguns comentários de integração ainda citam `/api/auth/...` e devem usar `/api/v1/auth/...`.

### Design System
- Cores, fontes, tamanhos de texto, espaçamentos, raios e durações estão em `js/tailwind.config.js`. **Para mudar um token, altere apenas esse arquivo**: todas as telas passam a usar o novo valor.

## Como adicionar uma nova tela

1. Crie `html/NovaTela.html` copiando o `<head>` de uma tela existente (mantendo a ordem de carregamento).
2. Crie `css/pages/nova-tela.css` com o cabeçalho de comentário padrão (veja qualquer arquivo de `css/pages/`).
3. Crie `js/pages/nova-tela.js`, com o código dentro de uma IIFE.
4. Registre a rota no array `PAGES` em `backend/src/routes/pages.routes.js`, por exemplo `{ path: '/nova-tela', file: 'html/NovaTela.html', ... }`.
5. Adicione o link `/nova-tela` no menu lateral **e** no menu mobile das demais telas.
6. Atualize a tabela "Mapa rota → tela → arquivos" deste README.
7. Rode `npm test`: os testes verificam se todo link aponta para uma rota existente e se todo CSS/JS referenciado é servido.

## Pendências conhecidas

- **Logo e imagens quebradas:** as tags `<img>` apontam para URLs temporárias do Google (`lh3.googleusercontent.com/aida/...`) que já expiraram. Salve os arquivos em `frontend/img/` e use caminhos locais.
- **Tailwind via CDN** serve para desenvolvimento. Para produção, compile o CSS com o Tailwind CLI usando a mesma configuração.
- Nomes de arquivos HTML misturam padrões (`DashBoard`, `Notifications`, `LoginCriar`). Como os links usam rotas, renomear um arquivo exige mudar só o array `PAGES` (e esta documentação).
- **Telas protegidas ainda são públicas:** o campo `requiresSession` em `PAGES` marca quais telas exigem sessão, mas o bloqueio (redirecionar para `/login`) só pode ser feito quando a autenticação existir.
