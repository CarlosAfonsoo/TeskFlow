/**
 * TaskFlow — Middleware central de erros
 *
 * Último middleware do app.js. Qualquer erro lançado ou repassado com
 * next(err) termina aqui.
 *
 * Regras (docs/SECURITY.md):
 *   - nunca enviar stack trace ou detalhes internos ao cliente;
 *   - registrar o erro no servidor;
 *   - respeitar o status definido no erro (ex.: 400 de JSON inválido),
 *     usando 500 quando não houver.
 */
import { env } from '../config/env.js';

// eslint-disable-next-line no-unused-vars -- o Express reconhece o handler de erro pelos 4 parâmetros
export function errorHandler(err, req, res, next) {
  const status = Number(err.status || err.statusCode) || 500;
  const isServerError = status >= 500;

  if (isServerError || env.nodeEnv === 'development') {
    console.error(`[erro] ${req.method} ${req.originalUrl} → ${status}`, err);
  }

  const message = isServerError ? 'Erro interno do servidor' : err.expose ? err.message : 'Requisição inválida';

  if (req.path.startsWith('/api/')) {
    return res.status(status).json({ error: message });
  }
  res.status(status).type('text').send(message);
}
