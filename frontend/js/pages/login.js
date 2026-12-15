/*
 * =============================================================================
 * TaskFlow — Script da tela: Login (página inicial)
 * =============================================================================
 * Usado por: frontend/index.html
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
 * Controlador da tela de Login.
 * Gerencia alternância de visibilidade de senha, validação de campos
 * e fluxo de autenticação (pronto para integração com backend Node.js).
 */
(function () {
  // -----------------------------------------------------------------------
  // 1. Referências do DOM
  // -----------------------------------------------------------------------
  const pwdInput = document.getElementById('login-password');
  const emailInput = document.getElementById('login-email');
  const toggleBtn = document.getElementById('toggle-password-btn');
  const toggleIcon = document.getElementById('toggle-password-icon');
  const form = document.getElementById('login-form');
  const errorBox = document.getElementById('login-error');
  const emailErr = document.getElementById('login-email-error');
  const pwdErr = document.getElementById('login-password-error');
  const submitBtn = document.getElementById('login-submit-btn');
  const spinner = document.getElementById('login-spinner');
  const btnLabel = document.getElementById('login-btn-label');

  // -----------------------------------------------------------------------
  // 2. Alternância de visibilidade da senha
  // -----------------------------------------------------------------------
  if (toggleBtn && pwdInput && toggleIcon) {
    toggleBtn.addEventListener('click', function () {
      const isPassword = pwdInput.type === 'password';
      pwdInput.type = isPassword ? 'text' : 'password';
      toggleIcon.textContent = isPassword ? 'visibility' : 'visibility_off';
      toggleBtn.setAttribute('aria-label', isPassword ? 'Ocultar senha' : 'Mostrar senha');
    });
  }

  // -----------------------------------------------------------------------
  // 3. Validação e envio do formulário de autenticação
  // -----------------------------------------------------------------------
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const identifier = emailInput.value.trim();
      const pwd = pwdInput.value.trim();

      emailErr.hidden = Boolean(identifier);
      pwdErr.hidden = Boolean(pwd);
      errorBox.hidden = true;

      if (!emailErr.hidden || !pwdErr.hidden) return;

      // Estado de carregamento durante requisição
      submitBtn.disabled = true;
      spinner.hidden = false;
      btnLabel.textContent = 'Entrando...';

      // Ponto de integração: substituir simulação por fetch('/api/auth/login', { method: 'POST', ... })
      setTimeout(function () {
        submitBtn.disabled = false;
        spinner.hidden = true;
        btnLabel.textContent = 'Entrar';
        if (pwd === 'erro') {
          errorBox.hidden = false;
        } else {
          window.location.href = '/dashboard';
        }
      }, 500);
    });
  }
})();
