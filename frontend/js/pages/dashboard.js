/*
 * =============================================================================
 * TaskFlow — Script da tela: Dashboard
 * =============================================================================
 * Usado por: frontend/html/DashBoard.html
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
 * Controlador Principal do Dashboard (TaskFlow).
 * Gerencia comunicação com a API REST (/api/v1/*), renderização dos gráficos
 * Chart.js, notificações em tempo real e CRUD completo de tarefas.
 */
(function () {
  // -----------------------------------------------------------------------
  // 1. Configuração de usuário e responsáveis demonstrativos
  // -----------------------------------------------------------------------
  const CURRENT_USER = { id: 'user-1', name: 'Visitante' };
  const USERS_MAP = {
    'user-1': 'Visitante',
    'user-2': 'Ana Paula (Demo)',
    'user-3': 'Lucas (Demo)',
    'user-4': 'Mariana (Demo)',
  };

  // -----------------------------------------------------------------------
  // 2. Contrato de integração com Backend (Node.js + Express + JSON/SQLite)
  // -----------------------------------------------------------------------
  const TaskFlowAPI = {
    /** Busca a lista de notificações do usuário. */
    async getNotifications() {
      const res = await fetch('/api/v1/notifications');
      if (!res.ok) throw new Error('Falha ao carregar notificações');
      return res.json();
    },
    /** Consulta a contagem de notificações não lidas. */
    async getUnreadCount() {
      const res = await fetch('/api/v1/notifications/unread-count');
      if (!res.ok) throw new Error('Falha ao consultar contador');
      return res.json();
    },
    /** Marca uma notificação específica como lida. */
    async markNotificationRead(id) {
      if (window.location.protocol === 'file:') return { ok: true };
      const res = await fetch('/api/v1/notifications/' + encodeURIComponent(id) + '/read', { method: 'PATCH' });
      if (!res.ok) throw new Error('Falha ao marcar notificação como lida');
      return res.json();
    },
    /** Marca todas as notificações como lidas. */
    async markAllNotificationsRead() {
      if (window.location.protocol === 'file:') return { ok: true };
      const res = await fetch('/api/v1/notifications/read-all', { method: 'PATCH' });
      if (!res.ok) throw new Error('Falha ao marcar todas como lidas');
      return res.json();
    },
    /** Atualiza título, descrição, responsável ou status de uma tarefa. */
    async updateTask(id, payload) {
      if (window.location.protocol === 'file:') return { ok: true, id: id, ...payload };
      const res = await fetch('/api/v1/tasks/' + encodeURIComponent(id), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Falha ao atualizar tarefa');
      return res.json();
    },
    /** Exclui uma tarefa pelo identificador. */
    async deleteTask(id) {
      if (window.location.protocol === 'file:') {
        await new Promise(function (r) { setTimeout(r, 350); });
        return { ok: true };
      }
      const res = await fetch('/api/v1/tasks/' + encodeURIComponent(id), { method: 'DELETE' });
      if (!res.ok) throw new Error('Falha ao excluir tarefa');
      return res.json();
    },
  };

  // -----------------------------------------------------------------------
  // 3. Referências do DOM e estado da interface
  // -----------------------------------------------------------------------
  const taskModal = document.getElementById('task-modal');
  const deleteModal = document.getElementById('delete-modal');
  const stateBtns = document.querySelectorAll('.state-btn');
  const statePanels = {
    list: document.getElementById('state-list'),
    empty: document.getElementById('state-empty'),
    loading: document.getElementById('state-loading'),
    error: document.getElementById('state-error'),
  };
  const searchInput = document.getElementById('task-search-input');
  const filterTabs = document.querySelectorAll('.filter-tab');

  // Elementos do painel de notificações
  const bellBtn = document.getElementById('notifications-bell-btn');
  const notifPanel = document.getElementById('notifications-panel');
  const unreadBadge = document.getElementById('unread-badge');
  const panelUnreadPill = document.getElementById('panel-unread-pill');
  const notifListEl = document.getElementById('notifications-list');
  const notifEmptyEl = document.getElementById('notifications-empty');
  const notifLoadingEl = document.getElementById('notifications-loading');
  const notifErrorEl = document.getElementById('notifications-error');
  const notifFilterTabs = document.querySelectorAll('.notif-filter-tab');
  const notifStateBtns = document.querySelectorAll('.notif-state-btn');

  // Elementos do modal de confirmação de exclusão
  const deleteTaskNameEl = document.getElementById('delete-task-name');
  const cancelDeleteBtn = document.getElementById('cancel-delete-modal');
  const confirmDeleteBtn = document.getElementById('confirm-delete-modal');
  const deleteSpinner = document.getElementById('delete-spinner');
  const deleteBtnLabel = document.getElementById('delete-btn-label');

  let cardToDelete = null;
  let editingCard = null;
  let isDeleting = false;
  let activeTaskFilter = 'all';
  let activeNotifFilter = 'all';
  let activeNotifState = 'list';

  let notificationsData = [
    {
      id: 'notif-1',
      taskId: '1',
      icon: 'assignment_ind',
      title: 'Nova tarefa atribuída',
      description: 'Você recebeu a tarefa "Finalizar o relatório mensal".',
      time: 'Há 5 minutos',
      read: false,
    },
    {
      id: 'notif-2',
      taskId: '2',
      icon: 'schedule',
      title: 'Prazo próximo',
      description: 'A tarefa "Revisar o planejamento do projeto" vence amanhã.',
      time: 'Há 1 hora',
      read: false,
    },
    {
      id: 'notif-3',
      taskId: '5',
      icon: 'check_circle',
      title: 'Tarefa concluída',
      description: 'Mariana (Demo) concluiu "Agendar reunião com a equipe".',
      time: 'Ontem, 17:40',
      read: true,
    },
  ];

  function showToast(type) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const isSuccess = type === 'success';
    toast.setAttribute('role', isSuccess ? 'status' : 'alert');
    toast.className = 'anim-toast-in pointer-events-auto flex items-start gap-gutter-sm p-gutter-md rounded-lg bg-light-surface-container-lowest border shadow-lg ' + (isSuccess ? 'border-light-success' : 'border-light-error');
    toast.innerHTML =
      '<span class="material-symbols-outlined text-[22px] shrink-0 mt-0.5 ' + (isSuccess ? 'text-light-success' : 'text-light-error') + '" aria-hidden="true">' + (isSuccess ? 'check_circle' : 'error') + '</span>' +
      '<div class="flex-1 min-w-0 flex flex-col gap-0.5">' +
        '<p class="font-title text-title-md text-light-on-surface">' + (isSuccess ? 'Tarefa excluída!' : 'Não foi possível excluir.') + '</p>' +
        '<p class="font-body text-body-sm text-light-on-surface-variant">' + (isSuccess ? 'A tarefa foi removida com sucesso.' : 'Ocorreu um problema. Tente novamente.') + '</p>' +
      '</div>' +
      '<button type="button" aria-label="Fechar notificação" class="toast-close inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0">' +
        '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>' +
      '</button>';

    toast.querySelector('.toast-close').addEventListener('click', function () {
      toast.remove();
    });
    container.appendChild(toast);

    if (isSuccess) {
      setTimeout(function () {
        if (toast.parentNode) toast.remove();
      }, 5000);
    }
  }

  function renderNotifications() {
    const unreadCount = notificationsData.filter(function (n) { return !n.read; }).length;
    unreadBadge.textContent = String(unreadCount);
    unreadBadge.hidden = unreadCount === 0;
    panelUnreadPill.textContent = unreadCount === 1 ? '1 nova' : unreadCount + ' novas';
    panelUnreadPill.hidden = unreadCount === 0;

    notifListEl.hidden = activeNotifState !== 'list';
    notifEmptyEl.hidden = activeNotifState !== 'empty';
    notifLoadingEl.hidden = activeNotifState !== 'loading';
    notifErrorEl.hidden = activeNotifState !== 'error';

    if (activeNotifState !== 'list') return;

    const visibleItems = activeNotifFilter === 'unread'
      ? notificationsData.filter(function (n) { return !n.read; })
      : notificationsData;

    if (visibleItems.length === 0) {
      notifListEl.hidden = true;
      notifEmptyEl.hidden = false;
      return;
    }

    notifListEl.innerHTML = '';
    visibleItems.forEach(function (item) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full text-left px-gutter-md py-3 flex items-start gap-gutter-sm transition-colors duration-state-change hover:bg-light-surface-container-low ' + (item.read ? 'bg-light-surface-container-lowest opacity-80' : 'bg-light-secondary-container/25');
      btn.innerHTML =
        '<div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ' + (item.read ? 'bg-light-surface-container text-light-on-surface-variant' : 'bg-light-secondary-container text-light-primary-container') + '">' +
          '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">' + item.icon + '</span>' +
        '</div>' +
        '<div class="flex-1 min-w-0 flex flex-col gap-0.5">' +
          '<div class="flex items-center justify-between gap-gutter-xs">' +
            '<p class="font-label text-label-md text-light-on-surface truncate">' + item.title + '</p>' +
            (item.read ? '' : '<span class="w-2 h-2 rounded-full bg-light-primary-container shrink-0" aria-label="Não lida"></span>') +
          '</div>' +
          '<p class="font-body text-body-sm text-light-on-surface-variant">' + item.description + '</p>' +
          '<span class="font-mono text-mono-sm text-light-on-surface-variant mt-0.5">' + item.time + '</span>' +
        '</div>';

      btn.addEventListener('click', function () {
        if (!item.read) {
          item.read = true;
          TaskFlowAPI.markNotificationRead(item.id).catch(function () {});
          renderNotifications();
        }
        const targetCard = document.querySelector('.task-card[data-task-id="' + item.taskId + '"]');
        if (targetCard) {
          notifPanel.hidden = true;
          bellBtn.setAttribute('aria-expanded', 'false');
          openEditModalForCard(targetCard);
        }
      });
      notifListEl.appendChild(btn);
    });
  }

  bellBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    const willOpen = notifPanel.hidden;
    notifPanel.hidden = !willOpen;
    bellBtn.setAttribute('aria-expanded', String(willOpen));
  });

  document.addEventListener('click', function (e) {
    if (!notifPanel.hidden && !document.getElementById('notifications-wrapper').contains(e.target)) {
      notifPanel.hidden = true;
      bellBtn.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('mark-all-read-btn').addEventListener('click', function () {
    notificationsData.forEach(function (n) { n.read = true; });
    TaskFlowAPI.markAllNotificationsRead().catch(function () {});
    renderNotifications();
  });

  notifFilterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activeNotifFilter = tab.dataset.notifFilter;
      notifFilterTabs.forEach(function (t) {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.className = selected
          ? 'notif-filter-tab px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm transition-colors duration-state-change'
          : 'notif-filter-tab px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm transition-colors duration-state-change';
      });
      renderNotifications();
    });
  });

  notifStateBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeNotifState = btn.dataset.notifState;
      notifStateBtns.forEach(function (b) {
        b.className = b === btn
          ? 'notif-state-btn px-1.5 py-0.5 rounded bg-light-surface-container text-light-on-surface font-label text-label-sm'
          : 'notif-state-btn px-1.5 py-0.5 rounded text-light-on-surface-variant hover:bg-light-surface-container-low font-label text-label-sm';
      });
      renderNotifications();
    });
  });

  document.getElementById('retry-notifications-btn').addEventListener('click', function () {
    notifStateBtns[0].click();
  });

  // Mobile drawer & sidebar notifications link
  const mobileToggleBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileToggleBtn && mobileDrawer) {
    mobileToggleBtn.addEventListener('click', function () {
      const willOpen = mobileDrawer.hidden;
      mobileDrawer.hidden = !willOpen;
      mobileToggleBtn.setAttribute('aria-expanded', String(willOpen));
    });
  }

  const sidebarNotifLink = document.getElementById('sidebar-notif-link');
  if (sidebarNotifLink) {
    sidebarNotifLink.addEventListener('click', function (e) {
      e.stopPropagation();
      notifPanel.hidden = false;
      bellBtn.setAttribute('aria-expanded', 'true');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Session inactivity & expired preview modals
  const inactivityModal = document.getElementById('inactivity-modal');
  const sessionExpiredModal = document.getElementById('session-expired-modal');
  const previewInactivityBtn = document.getElementById('preview-inactivity-btn');
  const continueSessionBtn = document.getElementById('continue-session-btn');
  const previewExpiredBtn = document.getElementById('preview-expired-btn');

  if (previewInactivityBtn && inactivityModal) {
    previewInactivityBtn.addEventListener('click', function () {
      inactivityModal.showModal();
    });
  }
  if (continueSessionBtn && inactivityModal) {
    continueSessionBtn.addEventListener('click', function () {
      inactivityModal.close();
    });
  }
  if (previewExpiredBtn && sessionExpiredModal) {
    previewExpiredBtn.addEventListener('click', function () {
      sessionExpiredModal.showModal();
    });
  }

  // Chart.js initialization
  const PERIOD_DATA = {
    '7': {
      labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
      created: [2, 3, 1, 4, 2, 1, 2],
      completed: [1, 2, 2, 3, 2, 1, 1],
    },
    '30': {
      labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
      created: [8, 12, 9, 14],
      completed: [6, 10, 8, 11],
    },
    '90': {
      labels: ['Out', 'Nov', 'Dez'],
      created: [28, 34, 24],
      completed: [24, 30, 19],
    },
  };

  let productivityChart = null;
  let distributionChart = null;
  let completedPeriodChart = null;

  if (window.Chart) {
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color = '#64748B';

    const prodCtx = document.getElementById('chart-productivity');
    if (prodCtx) {
      productivityChart = new Chart(prodCtx, {
        type: 'line',
        data: {
          labels: PERIOD_DATA['7'].labels,
          datasets: [
            {
              label: 'Tarefas criadas',
              data: PERIOD_DATA['7'].created,
              borderColor: '#2563EB',
              backgroundColor: 'rgba(37, 99, 235, 0.12)',
              tension: 0.35,
              fill: true,
              pointRadius: 3,
            },
            {
              label: 'Tarefas concluídas',
              data: PERIOD_DATA['7'].completed,
              borderColor: '#16A34A',
              backgroundColor: 'rgba(22, 163, 74, 0.10)',
              tension: 0.35,
              fill: true,
              pointRadius: 3,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } },
          scales: {
            y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#E2E8F0' } },
            x: { grid: { display: false } },
          },
        },
      });
    }

    const distCtx = document.getElementById('chart-distribution');
    if (distCtx) {
      distributionChart = new Chart(distCtx, {
        type: 'doughnut',
        data: {
          labels: ['Tarefas pendentes', 'Tarefas concluídas'],
          datasets: [
            {
              data: [3, 2],
              backgroundColor: ['#F59E0B', '#16A34A'],
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
          plugins: { legend: { display: false } },
        },
      });
    }

    const barCtx = document.getElementById('chart-completed-period');
    if (barCtx) {
      completedPeriodChart = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: PERIOD_DATA['7'].labels,
          datasets: [
            {
              label: 'Concluídas',
              data: PERIOD_DATA['7'].completed,
              backgroundColor: '#16A34A',
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#E2E8F0' } },
            x: { grid: { display: false } },
          },
        },
      });
    }
  }

  document.querySelectorAll('.period-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const period = btn.dataset.period || '7';
      document.querySelectorAll('.period-btn').forEach(function (b) {
        b.className = b === btn
          ? 'period-btn px-3 py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm transition-colors duration-state-change'
          : 'period-btn px-3 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm transition-colors duration-state-change';
      });
      const data = PERIOD_DATA[period] || PERIOD_DATA['7'];
      if (productivityChart) {
        productivityChart.data.labels = data.labels;
        productivityChart.data.datasets[0].data = data.created;
        productivityChart.data.datasets[1].data = data.completed;
        productivityChart.update();
      }
      if (completedPeriodChart) {
        completedPeriodChart.data.labels = data.labels;
        completedPeriodChart.data.datasets[0].data = data.completed;
        completedPeriodChart.update();
      }
    });
  });

  function syncChartsVisibility(hasData) {
    [
      ['chart-productivity-wrap', 'chart-productivity-empty'],
      ['chart-distribution-wrap', 'chart-distribution-empty'],
      ['chart-completed-period-wrap', 'chart-completed-period-empty'],
    ].forEach(function (pair) {
      const wrap = document.getElementById(pair[0]);
      const empty = document.getElementById(pair[1]);
      if (wrap) wrap.hidden = !hasData;
      if (empty) empty.hidden = hasData;
    });
  }

  function recalculateDashboardStats() {
    const cards = Array.from(document.querySelectorAll('.task-card'));
    const total = cards.length;
    const completed = cards.filter(function (c) { return c.dataset.status === 'completed'; }).length;
    const pending = total - completed;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById('metric-total').textContent = String(total);
    document.getElementById('metric-pending').textContent = String(pending);
    document.getElementById('metric-completed').textContent = String(completed);
    document.getElementById('metric-completion-rate').textContent = rate + '%';

    const progressBar = document.getElementById('completion-progress-bar');
    if (progressBar) {
      progressBar.style.width = rate + '%';
      if (progressBar.parentElement) {
        progressBar.parentElement.setAttribute('aria-valuenow', String(rate));
      }
    }

    const doughnutCenter = document.getElementById('doughnut-total-center');
    if (doughnutCenter) {
      doughnutCenter.textContent = String(total);
    }

    if (distributionChart) {
      distributionChart.data.datasets[0].data = [pending, completed];
      distributionChart.update();
    }

    document.getElementById('filter-count-all').textContent = String(total);
    document.getElementById('filter-count-pending').textContent = String(pending);
    document.getElementById('filter-count-completed').textContent = String(completed);

    syncChartsVisibility(total > 0);

    if (total === 0) {
      statePanels.list.hidden = true;
      statePanels.empty.hidden = false;
    } else if (statePanels.empty.hidden === false && statePanels.loading.hidden && statePanels.error.hidden) {
      statePanels.list.hidden = false;
      statePanels.empty.hidden = true;
    }
  }

  function setCardStatus(card, newStatus) {
    const isCompleted = newStatus === 'completed';
    card.dataset.status = newStatus;

    const toggleBtn = card.querySelector('.toggle-status-btn');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-label', isCompleted ? 'Marcar tarefa como pendente' : 'Marcar tarefa como concluída');
      toggleBtn.className = isCompleted
        ? 'toggle-status-btn mt-1 w-5 h-5 rounded-sm bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0 hover:scale-110 active:scale-90 transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
        : 'toggle-status-btn mt-1 w-5 h-5 rounded-sm border border-light-outline bg-light-surface-container-lowest flex items-center justify-center shrink-0 hover:border-light-primary-container hover:scale-110 active:scale-90 transition-[transform,border-color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary';
      toggleBtn.innerHTML = isCompleted ? '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">check</span>' : '';
    }

    const accentBar = card.querySelector('.w-1.self-stretch');
    if (accentBar) {
      accentBar.className = 'w-1 self-stretch rounded-full shrink-0 ' + (isCompleted ? 'bg-light-success' : 'bg-light-warning');
    }

    const titleEl = card.querySelector('.task-title');
    if (titleEl) {
      titleEl.className = isCompleted
        ? 'task-title font-title text-title-md text-light-on-surface-variant line-through text-balance'
        : 'task-title font-title text-title-md text-light-on-surface text-balance';
    }

    const badge = card.querySelector('.status-badge');
    if (badge) {
      badge.className = isCompleted
        ? 'status-badge inline-flex items-center gap-gutter-xs px-2.5 py-1 rounded-full bg-light-success-container text-light-on-success-container font-label text-label-sm'
        : 'status-badge inline-flex items-center gap-gutter-xs px-2.5 py-1 rounded-full bg-light-warning-container text-light-on-warning-container font-label text-label-sm';
      badge.innerHTML = isCompleted
        ? '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">check_circle</span><span>Concluída</span>'
        : '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">schedule</span><span>Pendente</span>';
    }
  }

  function applyTaskFilters() {
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    document.querySelectorAll('.task-card').forEach(function (card) {
      const matchesStatus = activeTaskFilter === 'all' || card.dataset.status === activeTaskFilter;
      const matchesQuery = !q || card.textContent.toLowerCase().includes(q);
      card.hidden = !(matchesStatus && matchesQuery);
    });
  }

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activeTaskFilter = tab.dataset.filter;
      filterTabs.forEach(function (t) {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.className = selected
          ? 'filter-tab inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:scale-[1.02] active:scale-95 transition-[transform,background-color,color] duration-state-change ease-state-change'
          : 'filter-tab inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md hover:scale-[1.02] active:scale-95 transition-[transform,background-color,color] duration-state-change ease-state-change';
      });
      applyTaskFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyTaskFilters);
  }

  document.getElementById('retry-load-btn').addEventListener('click', function () {
    statePanels.error.hidden = true;
    statePanels.loading.hidden = true;
    recalculateDashboardStats();
  });

  const taskStatusGroup = document.getElementById('task-status-group');
  const taskStatusInput = document.getElementById('task-status-input');

  function openEditModalForCard(card) {
    editingCard = card;
    document.getElementById('task-modal-title').textContent = 'Editar tarefa';
    document.getElementById('task-submit-label').textContent = 'Salvar alterações';
    document.getElementById('task-title-input').value = card.querySelector('.task-title').textContent;
    document.getElementById('task-desc-input').value = card.querySelector('.task-desc').textContent;
    document.getElementById('task-assignee-input').value = card.dataset.assigneeId || CURRENT_USER.id;
    if (taskStatusGroup && taskStatusInput) {
      taskStatusGroup.hidden = false;
      taskStatusInput.value = card.dataset.status || 'pending';
    }
    taskModal.showModal();
  }

  function bindCardEvents(card) {
    const toggleBtn = card.querySelector('.toggle-status-btn');
    const editBtn = card.querySelector('.edit-task-btn');
    const deleteBtn = card.querySelector('.delete-task-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        const nextStatus = card.dataset.status === 'completed' ? 'pending' : 'completed';
        setCardStatus(card, nextStatus);
        recalculateDashboardStats();
        applyTaskFilters();
      });
    }
    if (editBtn) {
      editBtn.addEventListener('click', function () { openEditModalForCard(card); });
    }
    if (deleteBtn) {
      deleteBtn.addEventListener('click', function () {
        cardToDelete = card;
        deleteTaskNameEl.textContent = card.querySelector('.task-title').textContent;
        deleteModal.showModal();
      });
    }
  }

  document.querySelectorAll('.task-card').forEach(bindCardEvents);

  document.getElementById('open-create-modal-btn').addEventListener('click', function () {
    editingCard = null;
    document.getElementById('task-modal-title').textContent = 'Nova tarefa';
    document.getElementById('task-submit-label').textContent = 'Criar tarefa';
    document.getElementById('task-title-input').value = '';
    document.getElementById('task-desc-input').value = '';
    document.getElementById('task-assignee-input').value = '';
    if (taskStatusGroup) {
      taskStatusGroup.hidden = true;
    }
    taskModal.showModal();
  });
  document.getElementById('empty-create-btn').addEventListener('click', function () {
    document.getElementById('open-create-modal-btn').click();
  });
  document.getElementById('close-task-modal').addEventListener('click', function () { taskModal.close(); });
  document.getElementById('cancel-task-modal').addEventListener('click', function () { taskModal.close(); });

  function createTaskCardElement(id, title, desc, assigneeId, assigneeName) {
    const article = document.createElement('article');
    article.dataset.taskId = String(id);
    article.dataset.status = 'pending';
    article.dataset.assigneeId = assigneeId;
    article.dataset.assigneeName = assigneeName;
    article.className = 'task-card grid grid-cols-1 md:grid-cols-12 items-start md:items-center gap-gutter-sm md:gap-gutter-md py-gutter-md px-2 hover:bg-light-surface-container-low/50 hover:translate-x-0.5 transition-[transform,background-color] duration-state-change ease-state-change anim-row-in';
    article.innerHTML =
      '<div class="md:col-span-6 flex items-center gap-gutter-sm min-w-0">' +
        '<button type="button" aria-label="Marcar tarefa como concluída" class="toggle-status-btn mt-1 w-5 h-5 rounded-sm border border-light-outline bg-light-surface-container-lowest flex items-center justify-center shrink-0 hover:border-light-primary-container hover:scale-110 active:scale-90 transition-[transform,border-color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"></button>' +
        '<div class="w-1 self-stretch rounded-full bg-light-warning shrink-0" aria-hidden="true"></div>' +
        '<div class="flex flex-col gap-gutter-xs min-w-0">' +
          '<h3 class="task-title font-title text-title-md text-light-on-surface text-balance"></h3>' +
          '<p class="task-desc font-body text-body-md text-light-on-surface-variant text-pretty"></p>' +
          '<span class="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant">' +
            '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">person</span>' +
            '<span>Responsável: <strong class="task-assignee-name font-medium text-light-on-surface"></strong></span>' +
          '</span>' +
        '</div>' +
      '</div>' +
      '<div class="md:col-span-2 flex items-center">' +
        '<span class="status-badge inline-flex items-center gap-gutter-xs px-2.5 py-1 rounded-full bg-light-warning-container text-light-on-warning-container font-label text-label-sm">' +
          '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">schedule</span>' +
          '<span>Pendente</span>' +
        '</span>' +
      '</div>' +
      '<div class="md:col-span-2 flex items-center gap-gutter-xs text-light-on-surface-variant">' +
        '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">calendar_today</span>' +
        '<span class="font-mono text-mono-sm tabular-nums">Agora</span>' +
      '</div>' +
      '<footer class="md:col-span-2 flex items-center md:justify-end gap-gutter-xs">' +
        '<button type="button" aria-label="Editar tarefa" class="edit-task-btn inline-flex items-center justify-center w-8 h-8 rounded bg-light-secondary-container/60 text-light-primary-container hover:bg-light-secondary-container hover:scale-105 active:scale-95 transition-[transform,background-color] duration-state-change ease-state-change">' +
          '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>' +
        '</button>' +
        '<button type="button" aria-label="Excluir tarefa" class="delete-task-btn inline-flex items-center justify-center w-8 h-8 rounded bg-light-error-container/70 text-light-error hover:bg-light-error-container hover:scale-105 active:scale-95 transition-[transform,background-color] duration-state-change ease-state-change">' +
          '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>' +
        '</button>' +
      '</footer>';
    article.querySelector('.task-title').textContent = title;
    article.querySelector('.task-desc').textContent = desc || 'Sem descrição.';
    article.querySelector('.task-assignee-name').textContent = assigneeName;
    return article;
  }

  document.getElementById('task-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const title = document.getElementById('task-title-input').value.trim();
    const desc = document.getElementById('task-desc-input').value.trim();
    const selectedAssigneeId = document.getElementById('task-assignee-input').value || CURRENT_USER.id;
    const assigneeName = USERS_MAP[selectedAssigneeId] || CURRENT_USER.name;

    if (!title) return;

    if (editingCard) {
      const nextStatus = taskStatusInput ? taskStatusInput.value : editingCard.dataset.status;
      await TaskFlowAPI.updateTask(editingCard.dataset.taskId, {
        title: title,
        description: desc,
        assignee_id: selectedAssigneeId,
        status: nextStatus,
      }).catch(function () {});
      editingCard.querySelector('.task-title').textContent = title;
      editingCard.querySelector('.task-desc').textContent = desc || 'Sem descrição.';
      editingCard.dataset.assigneeId = selectedAssigneeId;
      editingCard.dataset.assigneeName = assigneeName;
      editingCard.querySelector('.task-assignee-name').textContent = assigneeName;
      setCardStatus(editingCard, nextStatus);
    } else {
      const newId = Date.now();
      const newCard = createTaskCardElement(newId, title, desc, selectedAssigneeId, assigneeName);
      bindCardEvents(newCard);
      const listContainer = statePanels.list;
      const firstCard = listContainer.querySelector('.task-card');
      if (firstCard) {
        listContainer.insertBefore(newCard, firstCard);
      } else {
        listContainer.appendChild(newCard);
      }
      statePanels.list.hidden = false;
      statePanels.empty.hidden = true;
    }
    recalculateDashboardStats();
    applyTaskFilters();
    taskModal.close();
  });

  cancelDeleteBtn.addEventListener('click', function () {
    if (!isDeleting) deleteModal.close();
  });

  confirmDeleteBtn.addEventListener('click', async function () {
    if (!cardToDelete || isDeleting) return;
    isDeleting = true;
    cancelDeleteBtn.disabled = true;
    confirmDeleteBtn.disabled = true;
    deleteSpinner.hidden = false;
    deleteBtnLabel.textContent = 'Excluindo...';

    try {
      await TaskFlowAPI.deleteTask(cardToDelete.dataset.taskId);
      cardToDelete.remove();
      cardToDelete = null;
      recalculateDashboardStats();
      deleteModal.close();
      showToast('success');
    } catch (err) {
      deleteModal.close();
      showToast('error');
    } finally {
      isDeleting = false;
      cancelDeleteBtn.disabled = false;
      confirmDeleteBtn.disabled = false;
      deleteSpinner.hidden = true;
      deleteBtnLabel.textContent = 'Excluir tarefa';
    }
  });

  renderNotifications();
  recalculateDashboardStats();
})();
