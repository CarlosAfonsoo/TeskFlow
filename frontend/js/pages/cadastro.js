/*
 * =============================================================================
 * TaskFlow — Script da tela: Cadastro (criar conta)
 * =============================================================================
 * Usado por: frontend/html/LoginCriar.html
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
 * Controlador da tela de Cadastro.
 * Gerencia alternância de senha, feedback em tempo real dos requisitos
 * de segurança e validação/envio do formulário de criação de conta.
 */
(function () {
  // -----------------------------------------------------------------------
  // 1. Referências do DOM
  // -----------------------------------------------------------------------
  const form = document.getElementById('register-form');
  const pwdInput = document.getElementById('register-password');
  const confirmInput = document.getElementById('register-confirm-password');

  // -----------------------------------------------------------------------
  // 2. Alternância de visibilidade dos campos de senha
  // -----------------------------------------------------------------------
  /**
   * Configura o botão de exibir/ocultar senha para um campo específico.
   * @param {string} btnId - ID do botão de alternância.
   * @param {HTMLInputElement} inputEl - Campo de senha alvo.
   * @param {string} iconId - ID do ícone Material Symbols.
   */
  function setupToggle(btnId, inputEl, iconId) {
    const btn = document.getElementById(btnId);
    const icon = document.getElementById(iconId);
    if (!btn || !inputEl || !icon) return;

    btn.addEventListener('click', function () {
      const isPwd = inputEl.type === 'password';
      inputEl.type = isPwd ? 'text' : 'password';
      icon.textContent = isPwd ? 'visibility' : 'visibility_off';
    });
  }

  setupToggle('toggle-register-password', pwdInput, 'toggle-register-icon');
  setupToggle('toggle-confirm-password', confirmInput, 'toggle-confirm-icon');

  // -----------------------------------------------------------------------
  // 3. Checklist visual de requisitos de senha
  // -----------------------------------------------------------------------
  /**
   * Atualiza o estado visual de um item de requisito de senha.
   * @param {string} elId - ID do elemento <li> do requisito.
   * @param {boolean} passed - Indica se o critério foi atendido.
   */
  function updateReq(elId, passed) {
    const el = document.getElementById(elId);
    const icon = el.querySelector('.req-icon');
    if (passed) {
      el.className = 'inline-flex items-center gap-gutter-xs text-light-success';
      icon.textContent = 'check_circle';
    } else {
      el.className = 'inline-flex items-center gap-gutter-xs text-light-on-surface-variant';
      icon.textContent = 'radio_button_unchecked';
    }
  }

  if (pwdInput) {
    pwdInput.addEventListener('input', function () {
      const val = pwdInput.value;
      updateReq('req-length', val.length >= 8);
      updateReq('req-upper', /[A-Z]/.test(val));
      updateReq('req-number', /[0-9]/.test(val));
    });
  }

  // -----------------------------------------------------------------------
  // 4. Validação e envio do cadastro
  // -----------------------------------------------------------------------
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('register-name').value.trim();
      const email = document.getElementById('register-email').value.trim();
      const pwd = pwdInput.value;
      const confirm = confirmInput.value;

      document.getElementById('register-name-error').hidden = Boolean(name);
      document.getElementById('register-email-error').hidden = Boolean(email && email.includes('@'));
      document.getElementById('register-confirm-error').hidden = Boolean(pwd && pwd === confirm);

      if (name && email.includes('@') && pwd.length >= 8 && pwd === confirm) {
        const btn = document.getElementById('register-submit-btn');
        const spinner = document.getElementById('register-spinner');
        const label = document.getElementById('register-btn-label');

        btn.disabled = true;
        spinner.hidden = false;
        label.textContent = 'Criando conta...';

        // Ponto de integração: substituir simulação por fetch('/api/auth/register', { method: 'POST', ... })
        setTimeout(function () {
          btn.disabled = false;
          spinner.hidden = true;
          label.textContent = 'Criar conta';
          document.getElementById('register-success').hidden = false;
        }, 500);
      }
    });
  }
})();
