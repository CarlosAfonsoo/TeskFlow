/*
 * =============================================================================
 * TaskFlow — Script da tela: Notificações
 * =============================================================================
 * Usado por: frontend/html/Notifications.html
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
 * Controlador da Central de Notificações.
 * Gerencia o menu móvel, lista de notificações (inicia vazia até o
 * carregamento do backend JSON), filtros por categoria e ações em lote.
 */
(function () {
  // -----------------------------------------------------------------------
  // 1. Menu gaveta em dispositivos móveis
  // -----------------------------------------------------------------------
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', function () {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      mobileToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // -----------------------------------------------------------------------
  // 2. Estado inicial e referências do DOM
  // -----------------------------------------------------------------------
  // Lista inicia vazia; preencher via fetch('/api/v1/notifications') no backend
  let notifications = [];
  let activeTab = 'all';

  const listEl = document.getElementById('notif-feed-list');
  const emptyEl = document.getElementById('notif-empty-state');
  const searchEl = document.getElementById('notif-search');

  // -----------------------------------------------------------------------
  // 3. Renderização do feed e atualização de KPIs
  // -----------------------------------------------------------------------
  /**
   * Atualiza os contadores de leitura, aplica filtros de aba/busca e
   * exibe o feed ou o card informativo de estado vazio.
   */
  function render() {
    const unread = notifications.filter(function (n) { return !n.read; }).length;
    const read = notifications.length - unread;
    document.getElementById('notif-kpi-unread').textContent = String(unread);
    document.getElementById('notif-kpi-read').textContent = String(read);
    document.getElementById('notif-kpi-total').textContent = String(notifications.length);

    const q = searchEl.value.trim().toLowerCase();
    const filtered = notifications.filter(function (n) {
      if (activeTab === 'unread' && n.read) return false;
      if ((activeTab === 'assignment' || activeTab === 'deadline') && n.category !== activeTab) return false;
      if (q && !(n.title + ' ' + n.desc + ' ' + n.task).toLowerCase().includes(q)) return false;
      return true;
    });

    emptyEl.hidden = filtered.length > 0;
    listEl.hidden = filtered.length === 0;
    listEl.innerHTML = '';

    filtered.forEach(function (n) {
      const item = document.createElement('article');
      item.className = 'py-gutter-md px-2 flex items-start gap-gutter-sm ' + (n.read ? 'bg-light-surface-container-lowest' : 'bg-light-secondary-container/20 rounded');
      item.innerHTML =
        '<div class="w-10 h-10 rounded-full flex items-center justify-center shrink-0 ' + (n.read ? 'bg-light-surface-container text-light-on-surface-variant' : 'bg-light-secondary-container text-light-primary') + '">' +
          '<span class="material-symbols-outlined text-[20px]" aria-hidden="true">' + n.icon + '</span>' +
        '</div>' +
        '<div class="flex-1 min-w-0 flex flex-col gap-1">' +
          '<div class="flex flex-wrap items-center justify-between gap-gutter-xs">' +
            '<div class="flex items-center gap-1.5">' +
              '<h3 class="font-title text-title-md text-light-on-surface">' + n.title + '</h3>' +
              (n.read ? '' : '<span class="w-2 h-2 rounded-full bg-light-primary-container" aria-label="Não lida"></span>') +
            '</div>' +
            '<span class="font-mono text-mono-sm text-light-on-surface-variant">' + n.time + '</span>' +
          '</div>' +
          '<p class="font-body text-body-sm text-light-on-surface-variant">' + n.desc + '</p>' +
          '<div class="flex flex-wrap items-center justify-between gap-gutter-sm pt-1">' +
            '<a href="/tasks" class="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-low text-light-primary font-label text-label-sm hover:bg-light-secondary-container/50">' +
              '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">open_in_new</span>' +
              '<span>' + n.task + '</span>' +
            '</a>' +
            (n.read ? '' : '<button type="button" data-read-id="' + n.id + '" class="font-label text-label-sm text-light-primary hover:underline">Marcar como lida</button>') +
          '</div>' +
        '</div>';
      listEl.appendChild(item);
    });

    listEl.querySelectorAll('[data-read-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = Number(btn.dataset.readId);
        const found = notifications.find(function (x) { return x.id === id; });
        if (found) {
          found.read = true;
          render();
        }
      });
    });
  }

  // -----------------------------------------------------------------------
  // 4. Eventos de abas, busca e ações em lote
  // -----------------------------------------------------------------------
  document.querySelectorAll('.notif-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      activeTab = tab.dataset.notifTab;
      document.querySelectorAll('.notif-tab').forEach(function (t) {
        const sel = t === tab;
        t.setAttribute('aria-selected', String(sel));
        t.className = sel
          ? 'notif-tab px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm'
          : 'notif-tab px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm';
      });
      render();
    });
  });

  searchEl.addEventListener('input', render);

  document.getElementById('mark-all-btn').addEventListener('click', function () {
    notifications.forEach(function (n) { n.read = true; });
    render();
  });

  document.getElementById('clear-read-btn').addEventListener('click', function () {
    notifications = notifications.filter(function (n) { return !n.read; });
    render();
  });

  render();
})();
