/**
 * TaskFlow — Middleware de rota não encontrada (404)
 *
 * Fica depois de todas as rotas no app.js. Responde no formato que o cliente
 * espera:
 *   - /api/*  → JSON { error }, para o fetch do frontend tratar como falha;
 *   - demais  → página HTML simples com link para a tela inicial.
 */
export function notFound(req, res) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Recurso não encontrado' });
  }

  res.status(404).type('html').send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>TaskFlow — Página não encontrada</title>
  <link rel="stylesheet" href="/css/style.css">
</head>
<body style="display:grid;place-items:center;min-height:100vh;text-align:center">
  <main>
    <h1>404 — Página não encontrada</h1>
    <p>O endereço acessado não existe.</p>
    <p><a href="/">Voltar para o início</a></p>
  </main>
</body>
</html>`);
}
