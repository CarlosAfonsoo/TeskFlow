/**
 * =============================================================================
 * TaskFlow — Rotas das páginas (telas do frontend)
 * =============================================================================
 * Liga cada URL "limpa" (ex.: /dashboard) ao arquivo HTML que a implementa.
 * Os links e redirecionamentos do frontend usam SEMPRE estas rotas, nunca o
 * caminho do arquivo (ex.: html/DashBoard.html).
 *
 * Para adicionar uma tela:
 *   1. Crie o HTML em frontend/html/.
 *   2. Adicione uma entrada em PAGES abaixo.
 *   3. Use o novo `path` nos links do frontend (menus lateral e mobile).
 *   4. Atualize a tabela de rotas em frontend/README.md.
 *
 * Proteção por sessão: quando a autenticação existir (docs/API.md), as telas
 * com `requiresSession: true` devem passar por um middleware que redireciona
 * para /login quando não houver sessão válida. Hoje a marcação é só
 * documental: nenhuma rota é bloqueada.
 * =============================================================================
 */
import path from 'node:path';
import { Router } from 'express';
import { env } from '../config/env.js';

/**
 * Mapa de rotas → arquivos. `file` é relativo a frontend/.
 * A ordem não importa: cada `path` é exato.
 */
export const PAGES = [
  { path: '/', file: 'index.html', title: 'Login (página inicial)', requiresSession: false },
  { path: '/login', file: 'index.html', title: 'Login', requiresSession: false },
  { path: '/register', file: 'html/LoginCriar.html', title: 'Cadastro', requiresSession: false },
  { path: '/forgot-password', file: 'html/LoginRecuSenha.html', title: 'Recuperar senha', requiresSession: false },
  { path: '/dashboard', file: 'html/DashBoard.html', title: 'Dashboard', requiresSession: true },
  { path: '/tasks', file: 'html/MinhasTarefas.html', title: 'Minhas tarefas', requiresSession: true },
  { path: '/statistics', file: 'html/Estatistica.html', title: 'Estatísticas', requiresSession: true },
  { path: '/notifications', file: 'html/Notifications.html', title: 'Notificações', requiresSession: true },
  { path: '/profile', file: 'html/Perfil.html', title: 'Meu perfil', requiresSession: true },
  // Mesma tela do perfil; o script da página abre direto o formulário de senha.
  { path: '/profile/password', file: 'html/Perfil.html', title: 'Alterar senha', requiresSession: true },
];

const router = Router();

for (const page of PAGES) {
  const absoluteFile = path.join(env.frontendDir, page.file);
  router.get(page.path, (req, res, next) => {
    // Páginas não devem ficar em cache: assim o navegador sempre pega a versão
    // mais recente do HTML (CSS/JS continuam com o cache padrão do static).
    res.set('Cache-Control', 'no-cache');
    res.sendFile(absoluteFile, (err) => {
      if (err) next(err);
    });
  });
}

/**
 * Compatibilidade: endereços antigos que apontavam direto para os arquivos
 * (ex.: /index.html, /html/DashBoard.html) são redirecionados para a rota
 * oficial. A primeira rota de cada arquivo em PAGES é a oficial.
 */
const legacyRedirects = new Map();
for (const page of PAGES) {
  const legacyUrl = `/${page.file}`;
  if (!legacyRedirects.has(legacyUrl)) legacyRedirects.set(legacyUrl, page.path);
}
for (const [legacyUrl, target] of legacyRedirects) {
  router.get(legacyUrl, (req, res) => res.redirect(301, target));
}

export default router;
