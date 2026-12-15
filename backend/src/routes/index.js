/**
 * =============================================================================
 * TaskFlow — Registro central de rotas
 * =============================================================================
 * Junta todos os roteadores da aplicação em um só lugar. O app.js monta este
 * arquivo; para entender "qual URL cai onde", comece por aqui.
 *
 *   /health        → verificação de saúde (público, sem dados sensíveis)
 *   /api/v1/*      → API REST (api.routes.js)
 *   /, /login, ... → páginas do frontend (pages.routes.js)
 *
 * Os arquivos estáticos (/css, /js, /img) são servidos no app.js, antes
 * deste roteador.
 * =============================================================================
 */
import { Router } from 'express';
import apiRoutes from './api.routes.js';
import pagesRoutes from './pages.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/api/v1', apiRoutes);
router.use(pagesRoutes);

export default router;
