/*
 * =============================================================================
 * TaskFlow — Script da tela: Recuperar senha
 * =============================================================================
 * Usado por: frontend/html/LoginRecuSenha.html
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
 * Controlador da tela Esqueci a Senha.
 * Valida o e-mail informado, simula/integra o disparo de recuperação
 * e alterna entre o formulário e o painel de confirmação.
 */
(function () {
  // -----------------------------------------------------------------------
  // 1. Referências do DOM
  // -----------------------------------------------------------------------
  const form = document.getElementById('forgot-form');
  const emailInput = document.getElementById('forgot-email');
  const emailError = document.getElementById('forgot-email-error');
  const submitBtn = document.getElementById('forgot-submit-btn');
  const spinner = document.getElementById('forgot-spinner');
  const btnLabel = document.getElementById('forgot-btn-label');
  const successPanel = document.getElementById('forgot-success-panel');
  const sentEmailDisplay = document.getElementById('sent-email-display');
  const cardFooter = document.getElementById('forgot-card-footer');
  const resendBtn = document.getElementById('resend-reset-btn');

  // -----------------------------------------------------------------------
  // 2. Validação e envio da solicitação de recuperação
  // -----------------------------------------------------------------------
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = emailInput.value.trim();
      const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      emailError.hidden = isValidEmail;
      if (!isValidEmail) {
        emailInput.focus();
        return;
      }

      submitBtn.disabled = true;
      spinner.hidden = false;
      btnLabel.textContent = 'Enviando...';

      // Ponto de integração: substituir simulação por fetch('/api/auth/forgot-password', { method: 'POST', ... })
      setTimeout(function () {
        submitBtn.disabled = false;
        spinner.hidden = true;
        btnLabel.textContent = 'Enviar link de recuperação';

        sentEmailDisplay.textContent = email;
        form.hidden = true;
        cardFooter.hidden = true;
        successPanel.hidden = false;
      }, 500);
    });
  }

  // -----------------------------------------------------------------------
  // 3. Permitir nova tentativa com outro e-mail
  // -----------------------------------------------------------------------
  if (resendBtn) {
    resendBtn.addEventListener('click', function () {
      successPanel.hidden = true;
      form.hidden = false;
      cardFooter.hidden = false;
      emailError.hidden = true;
      emailInput.focus();
    });
  }
})();
