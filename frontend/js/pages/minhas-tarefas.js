/*
 * =============================================================================
 * TaskFlow — Script da tela: Minhas Tarefas
 * =============================================================================
 * Usado por: frontend/html/MinhasTarefas.html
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
 * Controlador da tela Minhas Tarefas.
 * Gerencia o estado local das tarefas (inicia vazio até consumo do JSON/API),
 * filtros combinados, visualização em Lista ou Agrupada e modal de edição/criação.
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
  // 2. Constantes, estado e referências do DOM
  // -----------------------------------------------------------------------
  const USERS = {
    'user-1': 'Visitante',
    'user-2': 'Ana Paula (Demo)',
    'user-3': 'Lucas (Demo)',
    'user-4': 'Mariana (Demo)',
  };

  const PRIORITY_META = {
    high: { label: 'Alta', cls: 'bg-light-error-container text-light-on-error-container' },
    medium: { label: 'Média', cls: 'bg-light-warning-container text-light-on-warning-container' },
    normal: { label: 'Normal', cls: 'bg-light-secondary-container text-light-on-secondary-container' },
  };

  // Lista inicia vazia; preencher via fetch('/api/v1/tasks') no carregamento
  let tasks = [];

  let activeStatus = 'all';
  let layoutMode = 'list';
  let editingId = null;

  const listEl = document.getElementById('tasks-container');
  const groupedEl = document.getElementById('grouped-container');
  const emptyEl = document.getElementById('tasks-empty');
  const searchEl = document.getElementById('filter-search');
  const prioEl = document.getElementById('filter-priority');
  const assigneeEl = document.getElementById('filter-assignee');
  const modal = document.getElementById('task-modal');

  // -----------------------------------------------------------------------
  // 3. Utilitários e renderização dinâmica
  // -----------------------------------------------------------------------
  /**
   * Exibe uma notificação temporária (toast) no canto superior direito.
   * @param {string} msg - Mensagem de confirmação exibida ao usuário.
   */
  function showToast(msg) {
    const c = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = 'anim-toast-in pointer-events-auto flex items-center gap-gutter-sm p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-success shadow-lg';
    t.innerHTML = '<span class="material-symbols-outlined text-[20px] text-light-success" aria-hidden="true">check_circle</span><p class="font-body text-body-sm text-light-on-surface flex-1">' + msg + '</p>';
    c.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 3500);
  }

  /**
   * Recalcula KPIs, aplica filtros ativos e atualiza as visualizações
   * em Lista, Agrupada ou Card Informativo Vazio.
   */
  function render() {
    const total = tasks.length;
    const completed = tasks.filter(function (t) { return t.status === 'completed'; }).length;
    const pending = total - completed;
    const high = tasks.filter(function (t) { return t.priority === 'high' && t.status === 'pending'; }).length;

    document.getElementById('tasks-kpi-total').textContent = String(total);
    document.getElementById('tasks-kpi-pending').textContent = String(pending);
    document.getElementById('tasks-kpi-high').textContent = String(high);
    document.getElementById('tasks-kpi-completed').textContent = String(completed);
    document.getElementById('tab-count-all').textContent = String(total);
    document.getElementById('tab-count-pending').textContent = String(pending);
    document.getElementById('tab-count-completed').textContent = String(completed);

    const q = searchEl.value.trim().toLowerCase();
    const prio = prioEl.value;
    const asg = assigneeEl.value;

    const filtered = tasks.filter(function (t) {
      if (activeStatus !== 'all' && t.status !== activeStatus) return false;
      if (prio !== 'all' && t.priority !== prio) return false;
      if (asg !== 'all' && t.assigneeId !== asg) return false;
      if (q && !(t.title + ' ' + t.desc + ' ' + t.category).toLowerCase().includes(q)) return false;
      return true;
    });

    emptyEl.hidden = filtered.length > 0;
    listEl.hidden = layoutMode !== 'list' || filtered.length === 0;
    groupedEl.hidden = layoutMode !== 'grouped' || filtered.length === 0;

    listEl.innerHTML = '';
    filtered.forEach(function (t) {
      const isDone = t.status === 'completed';
      const pMeta = PRIORITY_META[t.priority] || PRIORITY_META.normal;
      const row = document.createElement('article');
      row.className = 'py-gutter-md px-2 grid grid-cols-1 md:grid-cols-12 items-start md:items-center gap-gutter-sm hover:bg-light-surface-container-low/50 transition-colors duration-state-change';
      row.innerHTML =
        '<div class="md:col-span-6 flex items-center gap-gutter-sm min-w-0">' +
          '<button type="button" data-toggle-id="' + t.id + '" aria-label="' + (isDone ? 'Marcar como pendente' : 'Marcar como concluída') + '" class="w-5 h-5 rounded-sm flex items-center justify-center shrink-0 ' + (isDone ? 'bg-light-primary-container text-light-on-primary-container' : 'border border-light-outline bg-light-surface-container-lowest') + '">' +
            (isDone ? '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">check</span>' : '') +
          '</button>' +
          '<div class="flex flex-col gap-1 min-w-0">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<h3 class="font-title text-title-md ' + (isDone ? 'text-light-on-surface-variant line-through' : 'text-light-on-surface') + '">' + t.title + '</h3>' +
              '<span class="px-2 py-0.5 rounded-full font-label text-label-sm ' + pMeta.cls + '">' + pMeta.label + '</span>' +
              '<span class="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">' + t.category + '</span>' +
            '</div>' +
            '<p class="font-body text-body-sm text-light-on-surface-variant">' + t.desc + '</p>' +
            '<div class="flex flex-wrap items-center gap-gutter-md font-label text-label-sm text-light-on-surface-variant pt-0.5">' +
              '<span class="inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">person</span><span>' + (USERS[t.assigneeId] || 'Visitante') + '</span></span>' +
              '<span class="inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">checklist</span><span>' + t.subtasks + '</span></span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="md:col-span-2 flex items-center">' +
          '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label text-label-sm ' + (isDone ? 'bg-light-success-container text-light-on-success-container' : 'bg-light-warning-container text-light-on-warning-container') + '">' +
            '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">' + (isDone ? 'check_circle' : 'schedule') + '</span>' +
            '<span>' + (isDone ? 'Concluída' : 'Pendente') + '</span>' +
          '</span>' +
        '</div>' +
        '<div class="md:col-span-2 flex flex-col gap-0.5 text-light-on-surface-variant">' +
          '<span class="font-label text-label-sm text-light-on-surface">' + t.due + '</span>' +
          '<span class="font-mono text-mono-sm">Criada: ' + t.created + '</span>' +
        '</div>' +
        '<footer class="md:col-span-2 flex items-center md:justify-end gap-gutter-xs">' +
          '<button type="button" data-edit-id="' + t.id + '" aria-label="Editar tarefa" class="inline-flex items-center justify-center w-8 h-8 rounded bg-light-secondary-container/60 text-light-primary-container hover:bg-light-secondary-container">' +
            '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>' +
          '</button>' +
          '<button type="button" data-delete-id="' + t.id + '" aria-label="Excluir tarefa" class="inline-flex items-center justify-center w-8 h-8 rounded bg-light-error-container/70 text-light-error hover:bg-light-error-container">' +
            '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>' +
          '</button>' +
        '</footer>';
      listEl.appendChild(row);
    });

    // Grouped view
    const pendList = document.getElementById('grouped-pending-list');
    const compList = document.getElementById('grouped-completed-list');
    pendList.innerHTML = '';
    compList.innerHTML = '';
    const pItems = filtered.filter(function (t) { return t.status === 'pending'; });
    const cItems = filtered.filter(function (t) { return t.status === 'completed'; });
    document.getElementById('grouped-pending-count').textContent = String(pItems.length);
    document.getElementById('grouped-completed-count').textContent = String(cItems.length);

    function buildCompactCard(t) {
      const card = document.createElement('div');
      const pMeta = PRIORITY_META[t.priority] || PRIORITY_META.normal;
      card.className = 'p-3 rounded border border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-1.5';
      card.innerHTML =
        '<div class="flex items-start justify-between gap-2">' +
          '<span class="font-title text-title-md text-light-on-surface">' + t.title + '</span>' +
          '<span class="px-2 py-0.5 rounded-full font-label text-label-sm shrink-0 ' + pMeta.cls + '">' + pMeta.label + '</span>' +
        '</div>' +
        '<p class="font-body text-body-sm text-light-on-surface-variant">' + t.desc + '</p>' +
        '<div class="flex items-center justify-between text-light-on-surface-variant font-label text-label-sm pt-1">' +
          '<span>' + (USERS[t.assigneeId] || 'Visitante') + '</span>' +
          '<span>' + t.due + '</span>' +
        '</div>';
      return card;
    }
    pItems.forEach(function (t) { pendList.appendChild(buildCompactCard(t)); });
    cItems.forEach(function (t) { compList.appendChild(buildCompactCard(t)); });

    // Bind row actions
    listEl.querySelectorAll('[data-toggle-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = Number(btn.dataset.toggleId);
        const item = tasks.find(function (x) { return x.id === id; });
        if (item) {
          item.status = item.status === 'completed' ? 'pending' : 'completed';
          render();
          showToast('Status atualizado com sucesso.');
        }
      });
    });
    listEl.querySelectorAll('[data-edit-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = Number(btn.dataset.editId);
        const item = tasks.find(function (x) { return x.id === id; });
        if (item) {
          editingId = id;
          document.getElementById('modal-title').textContent = 'Editar tarefa';
          document.getElementById('input-title').value = item.title;
          document.getElementById('input-desc').value = item.desc;
          document.getElementById('input-assignee').value = item.assigneeId;
          document.getElementById('input-priority').value = item.priority;
          document.getElementById('input-category').value = item.category;
          document.getElementById('input-due').value = item.due;
          modal.showModal();
        }
      });
    });
    listEl.querySelectorAll('[data-delete-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = Number(btn.dataset.deleteId);
        tasks = tasks.filter(function (x) { return x.id !== id; });
        render();
        showToast('Tarefa removida da lista.');
      });
    });
  }

  document.querySelectorAll('.status-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      activeStatus = tab.dataset.statusFilter;
      document.querySelectorAll('.status-tab').forEach(function (t) {
        const sel = t === tab;
        t.setAttribute('aria-selected', String(sel));
        t.className = sel
          ? 'status-tab inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md'
          : 'status-tab inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md';
      });
      render();
    });
  });

  document.querySelectorAll('.layout-mode-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      layoutMode = btn.dataset.layoutMode;
      document.querySelectorAll('.layout-mode-btn').forEach(function (b) {
        b.className = b === btn
          ? 'layout-mode-btn px-2.5 py-1 rounded bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm shadow-sm'
          : 'layout-mode-btn px-2.5 py-1 rounded text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm';
      });
      render();
    });
  });

  [searchEl, prioEl, assigneeEl].forEach(function (el) {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  document.getElementById('new-task-btn').addEventListener('click', function () {
    editingId = null;
    document.getElementById('modal-title').textContent = 'Nova tarefa';
    document.getElementById('input-title').value = '';
    document.getElementById('input-desc').value = '';
    document.getElementById('input-assignee').value = 'user-1';
    document.getElementById('input-priority').value = 'medium';
    document.getElementById('input-category').value = 'Operações';
    document.getElementById('input-due').value = '18 de dez. de 2026';
    modal.showModal();
  });
  const emptyNewTaskBtn = document.getElementById('empty-new-task-btn');
  if (emptyNewTaskBtn) {
    emptyNewTaskBtn.addEventListener('click', function () {
      document.getElementById('new-task-btn').click();
    });
  }
  document.getElementById('close-modal-btn').addEventListener('click', function () { modal.close(); });
  document.getElementById('cancel-modal-btn').addEventListener('click', function () { modal.close(); });

  document.getElementById('task-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const title = document.getElementById('input-title').value.trim();
    if (!title) return;
    const payload = {
      title: title,
      desc: document.getElementById('input-desc').value.trim() || 'Sem descrição.',
      assigneeId: document.getElementById('input-assignee').value,
      priority: document.getElementById('input-priority').value,
      category: document.getElementById('input-category').value.trim() || 'Geral',
      due: document.getElementById('input-due').value.trim() || 'A definir',
    };
    if (editingId) {
      const item = tasks.find(function (x) { return x.id === editingId; });
      if (item) Object.assign(item, payload);
      showToast('Tarefa atualizada.');
    } else {
      tasks.unshift(Object.assign({ id: Date.now(), status: 'pending', created: 'Agora', subtasks: '0/1 subtarefas' }, payload));
      showToast('Nova tarefa criada.');
    }
    modal.close();
    render();
  });

  render();
})();
