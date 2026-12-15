/*
 * =============================================================================
 * TaskFlow — Script da tela: Meu Perfil
 * =============================================================================
 * Usado por: frontend/html/Perfil.html
 * Carregamento: <script src> no fim do <body>, sem defer/async. O código
 * depende de o HTML já estar no DOM quando roda; mantenha a tag no fim
 * do <body> (ou adicione `defer` se movê-la para o <head>).
 *
 * Escopo: tudo fica dentro de uma IIFE, então nada vaza para o escopo
 * global. Os elementos são buscados por id: ao renomear um id no HTML,
 * atualize também este arquivo.
 * =============================================================================
 */

/**
 * Controlador da tela unificada de Perfil e Alteração de Senha.
 * Gerencia o menu móvel, alternância entre conta demo/comum,
 * atualização dinâmica do card (Dados da conta <-> Alterar senha) e validação.
 */
(function () {
  // -----------------------------------------------------------------------
  // 1. Menu gaveta em dispositivos móveis
  // -----------------------------------------------------------------------
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', function () {
      const open = drawer.hidden;
      drawer.hidden = !open;
      toggleBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // -----------------------------------------------------------------------
  // 2. Estado e referências do card unificado
  // -----------------------------------------------------------------------
  let isDemoAccount = true;

  const modeBtns = document.querySelectorAll('.acct-mode-btn');
  const banner = document.getElementById('demo-protected-banner');
  const footerNote = document.getElementById('profile-footer-note');

  const profileView = document.getElementById('card-view-profile');
  const passwordForm = document.getElementById('change-password-form');
  const openPwdBtn = document.getElementById('open-password-view-btn');
  const cancelPwdBtn = document.getElementById('cancel-pwd-view-btn');
  const savePwdBtn = document.getElementById('save-pwd-btn');
  const pwdBtnLabel = document.getElementById('pwd-btn-label');

  /**
   * Atualiza o conteúdo exibido no card entre Dados da Conta e Alterar Senha.
   * @param {boolean} showPassword - Define se o formulário de senha deve ser exibido.
   */
  function setCardView(showPassword) {
    const show = Boolean(showPassword);
    profileView.hidden = show;
    passwordForm.hidden = !show;
    if (!show) {
      document.getElementById('pwd-success').hidden = true;
    }
  }

  /**
   * Mantém a URL em sincronia com a visualização do card:
   * /profile → dados da conta; /profile/password → alterar senha.
   * Usa replaceState para não criar uma entrada extra no histórico.
   * As duas rotas entregam este mesmo HTML (backend/src/routes/pages.routes.js).
   */
  const PROFILE_ROUTE = '/profile';
  const PASSWORD_ROUTE = '/profile/password';

  function setRoute(showPassword) {
    const target = showPassword ? PASSWORD_ROUTE : PROFILE_ROUTE;
    if (window.location.pathname !== target) {
      window.history.replaceState(null, '', target);
    }
  }

  if (openPwdBtn) {
    openPwdBtn.addEventListener('click', function () { setCardView(true); setRoute(true); });
  }
  if (cancelPwdBtn) {
    cancelPwdBtn.addEventListener('click', function () { setCardView(false); setRoute(false); });
  }

  // Acesso direto por /profile/password abre o formulário de senha.
  if (window.location.pathname === PASSWORD_ROUTE) {
    setCardView(true);
  }

  // -----------------------------------------------------------------------
  // 3. Alternância de modo de conta (Demo vs. Comum)
  // -----------------------------------------------------------------------
  // Ponto de integração: preencher os dados do perfil via GET /api/auth/me
  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      isDemoAccount = btn.dataset.accountMode === 'demo';

      modeBtns.forEach(function (b) {
        b.className = b === btn
          ? 'acct-mode-btn px-2.5 py-1 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm'
          : 'acct-mode-btn px-2.5 py-1 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm';
      });

      banner.hidden = !isDemoAccount;
      document.getElementById('profile-avatar').querySelector('span').textContent = isDemoAccount ? 'AD' : 'VS';
      document.getElementById('profile-identity-heading').textContent = isDemoAccount ? 'Visitante (admin)' : 'Visitante Cadastrado';
      document.getElementById('profile-name-dd').textContent = isDemoAccount ? 'Visitante (admin)' : 'Visitante Cadastrado';
      document.getElementById('profile-email-header').textContent = isDemoAccount ? 'admin@taskflow.demo' : 'visitante@taskflow.demo';
      document.getElementById('profile-email-dd').textContent = isDemoAccount ? 'admin@taskflow.demo' : 'visitante@taskflow.demo';

      if (isDemoAccount) {
        footerNote.textContent = 'Alteração de senha bloqueada para salvamento na conta demonstrativa compartilhada.';
        savePwdBtn.disabled = true;
        savePwdBtn.className = 'w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-surface-container text-light-on-surface-variant font-label text-label-lg cursor-not-allowed opacity-60';
        pwdBtnLabel.textContent = 'Bloqueado na conta demo';
      } else {
        footerNote.textContent = 'Para atualizar sua senha de acesso, utilize o botão ao lado.';
        savePwdBtn.disabled = false;
        savePwdBtn.className = 'w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change';
        pwdBtnLabel.textContent = 'Salvar nova senha';
      }
    });
  });

  // -----------------------------------------------------------------------
  // 4. Visibilidade e validação do formulário de alteração de senha
  // -----------------------------------------------------------------------
  document.querySelectorAll('.pwd-toggle-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const input = document.getElementById(btn.dataset.toggleTarget);
      const icon = btn.querySelector('.material-symbols-outlined');
      const isPwd = input.type === 'password';
      input.type = isPwd ? 'text' : 'password';
      icon.textContent = isPwd ? 'visibility' : 'visibility_off';
    });
  });

  passwordForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (isDemoAccount) return;

    const cur = document.getElementById('current-password').value;
    const next = document.getElementById('new-password').value;
    const conf = document.getElementById('confirm-new-password').value;

    document.getElementById('err-current').hidden = Boolean(cur);
    const validNext = next.length >= 8 && /[A-Z]/.test(next) && /[0-9]/.test(next);
    document.getElementById('err-new').hidden = validNext;
    document.getElementById('err-confirm').hidden = Boolean(next && next === conf);
    document.getElementById('pwd-success').hidden = true;

    if (!cur || !validNext || next !== conf) return;

    const spinner = document.getElementById('pwd-spinner');
    savePwdBtn.disabled = true;
    spinner.hidden = false;
    pwdBtnLabel.textContent = 'Salvando...';

    // Ponto de integração: substituir simulação por fetch('/api/auth/change-password', { method: 'PUT', ... })
    setTimeout(function () {
      savePwdBtn.disabled = false;
      spinner.hidden = true;
      pwdBtnLabel.textContent = 'Salvar nova senha';
      document.getElementById('pwd-success').hidden = false;
    }, 600);
  });
})();
