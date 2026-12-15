/**
 * =============================================================================
 * TaskFlow — Configuração da aplicação Express
 * =============================================================================
 * Ordem dos middlewares (importa!):
 *   1. Arquivos estáticos: somente /css, /js e /img do frontend.
 *   2. Rotas: /health, /api/v1 e páginas (routes/index.js).
 *   3. 404: nenhuma rota atendeu (middlewares/notFound.js).
 *   4. Erros: tratamento central (middlewares/errorHandler.js).
 *
 * Por que não servir a pasta frontend/ inteira como estática: assim só as
 * rotas oficiais (/dashboard, /login, ...) entregam HTML e arquivos internos,
 * como frontend/README.md, não ficam públicos.
 *
 * O servidor é iniciado em server.js; este arquivo só monta o app, o que
 * permite importá-lo nos testes sem abrir porta fixa.
 * =============================================================================
 */
import path from 'node:path';
import express from 'express';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

// Não anunciar a tecnologia do servidor no cabeçalho X-Powered-By.
app.disable('x-powered-by');

// 1. Arquivos estáticos. Uma pasta que ainda não existe (ex.: img/) apenas
//    não encontra nada e a requisição segue para o 404.
for (const dir of ['css', 'js', 'img']) {
  app.use(`/${dir}`, express.static(path.join(env.frontendDir, dir)));
}

// 2. Rotas da aplicação
app.use(routes);

// 3. Nada encontrado
app.use(notFound);

// 4. Erros
app.use(errorHandler);

export default app;
