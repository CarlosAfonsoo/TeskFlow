/*
 * =============================================================================
 * TaskFlow — Script da tela: Estatísticas
 * =============================================================================
 * Usado por: frontend/html/Estatistica.html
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
 * Controlador da tela de Estatísticas.
 * Inicializa os gráficos Chart.js e alterna automaticamente entre
 * cards informativos vazios e gráficos/tabela conforme disponibilidade de dados.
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
  // 2. Séries de dados por período (usadas ao carregar JSON do backend)
  // -----------------------------------------------------------------------
  const DATASETS = {
    '7': {
      labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
      created: [3, 4, 2, 5, 4, 2, 4],
      completed: [2, 3, 2, 4, 3, 1, 2],
      rate: 62,
      avgTime: '1,8 dias',
      streak: '5 dias',
      ontime: '88%',
      dist: [9, 15],
    },
    '30': {
      labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
      created: [14, 18, 15, 21],
      completed: [11, 15, 13, 18],
      rate: 84,
      avgTime: '1,5 dias',
      streak: '12 dias',
      ontime: '91%',
      dist: [11, 57],
    },
    '90': {
      labels: ['Out', 'Nov', 'Dez'],
      created: [42, 56, 48],
      completed: [36, 49, 41],
      rate: 86,
      avgTime: '1,6 dias',
      streak: '19 dias',
      ontime: '90%',
      dist: [20, 126],
    },
  };

  // -----------------------------------------------------------------------
  // 3. Inicialização dos gráficos (Chart.js)
  // -----------------------------------------------------------------------
  let lineChart = null;
  let doughnutChart = null;
  let barChart = null;
  let assigneeChart = null;

  if (window.Chart) {
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color = '#64748B';

    lineChart = new Chart(document.getElementById('stats-line-chart'), {
      type: 'line',
      data: {
        labels: DATASETS['7'].labels,
        datasets: [
          { label: 'Tarefas criadas', data: DATASETS['7'].created, borderColor: '#2563EB', backgroundColor: 'rgba(37, 99, 235, 0.12)', tension: 0.35, fill: true },
          { label: 'Tarefas concluídas', data: DATASETS['7'].completed, borderColor: '#16A34A', backgroundColor: 'rgba(22, 163, 74, 0.10)', tension: 0.35, fill: true },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } },
        scales: { y: { beginAtZero: true, grid: { color: '#E2E8F0' } }, x: { grid: { display: false } } },
      },
    });

    doughnutChart = new Chart(document.getElementById('stats-doughnut-chart'), {
      type: 'doughnut',
      data: {
        labels: ['Pendentes', 'Concluídas'],
        datasets: [{ data: DATASETS['7'].dist, backgroundColor: ['#F59E0B', '#16A34A'], borderWidth: 0 }],
      },
      options: { responsive: true, maintainAspectRatio: false, cutout: '72%', plugins: { legend: { display: false } } },
    });

    barChart = new Chart(document.getElementById('stats-bar-chart'), {
      type: 'bar',
      data: {
        labels: DATASETS['7'].labels,
        datasets: [{ label: 'Concluídas', data: DATASETS['7'].completed, backgroundColor: '#16A34A', borderRadius: 6 }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, grid: { color: '#E2E8F0' } }, x: { grid: { display: false } } },
      },
    });

    assigneeChart = new Chart(document.getElementById('stats-assignee-chart'), {
      type: 'bar',
      data: {
        labels: ['Visitante', 'Ana Paula', 'Lucas', 'Mariana'],
        datasets: [
          { label: 'Concluídas', data: [7, 4, 2, 2], backgroundColor: '#16A34A', borderRadius: 4 },
          { label: 'Pendentes', data: [3, 2, 2, 2], backgroundColor: '#F59E0B', borderRadius: 4 },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } },
        scales: { x: { stacked: true, grid: { color: '#E2E8F0' } }, y: { stacked: true, grid: { display: false } } },
      },
    });
  }

  // -----------------------------------------------------------------------
  // 4. Controle dinâmico de estado vazio vs. com dados
  // -----------------------------------------------------------------------
  let currentPeriod = '7';
  let hasDataView = false;

  /**
   * Alterna entre os cards informativos vazios e os gráficos/tabela reais,
   * atualizando os valores dos KPIs do topo.
   */
  function applyStatsView() {
    const pairs = [
      ['stats-line-wrap', 'stats-line-empty'],
      ['stats-doughnut-wrap', 'stats-doughnut-empty'],
      ['stats-bar-wrap', 'stats-bar-empty'],
      ['stats-assignee-wrap', 'stats-assignee-empty'],
      ['stats-table-wrap', 'stats-table-empty'],
    ];
    pairs.forEach(function (pair) {
      const wrap = document.getElementById(pair[0]);
      const empty = document.getElementById(pair[1]);
      if (wrap) wrap.hidden = !hasDataView;
      if (empty) empty.hidden = hasDataView;
    });

    const avgDesc = document.getElementById('kpi-avg-desc');
    if (!hasDataView) {
      document.getElementById('kpi-rate').textContent = '0%';
      document.getElementById('kpi-rate-bar').style.width = '0%';
      document.getElementById('kpi-avg-time').textContent = '—';
      document.getElementById('kpi-streak').textContent = '0 dias';
      document.getElementById('kpi-ontime').textContent = '0%';
      if (avgDesc) {
        avgDesc.textContent = 'Aguardando tarefas concluídas';
        avgDesc.className = 'font-body text-body-sm text-light-on-surface-variant';
      }
    } else {
      const d = DATASETS[currentPeriod] || DATASETS['7'];
      document.getElementById('kpi-rate').textContent = d.rate + '%';
      document.getElementById('kpi-rate-bar').style.width = d.rate + '%';
      document.getElementById('kpi-avg-time').textContent = d.avgTime;
      document.getElementById('kpi-streak').textContent = d.streak;
      document.getElementById('kpi-ontime').textContent = d.ontime;
      document.getElementById('stats-doughnut-total').textContent = String(d.dist[0] + d.dist[1]);
      if (avgDesc) {
        avgDesc.textContent = '14% mais rápido que o período anterior';
        avgDesc.className = 'font-body text-body-sm text-light-success';
      }
    }
  }

  /** API pública para o backend ativar a visualização com dados após fetch JSON. */
  window.TaskFlowStats = {
    setHasData: function (hasData) {
      hasDataView = Boolean(hasData);
      applyStatsView();
    },
  };

  applyStatsView();

  // -----------------------------------------------------------------------
  // 5. Filtro de período (7 / 30 / 90 dias)
  // -----------------------------------------------------------------------

  document.querySelectorAll('.stats-period-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentPeriod = btn.dataset.period || '7';
      const p = currentPeriod;
      document.querySelectorAll('.stats-period-btn').forEach(function (b) {
        b.className = b === btn
          ? 'stats-period-btn px-3 py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm'
          : 'stats-period-btn px-3 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm';
      });
      const d = DATASETS[p] || DATASETS['7'];
      applyStatsView();

      if (lineChart) {
        lineChart.data.labels = d.labels;
        lineChart.data.datasets[0].data = d.created;
        lineChart.data.datasets[1].data = d.completed;
        lineChart.update();
      }
      if (doughnutChart) {
        doughnutChart.data.datasets[0].data = d.dist;
        doughnutChart.update();
      }
      if (barChart) {
        barChart.data.labels = d.labels;
        barChart.data.datasets[0].data = d.completed;
        barChart.update();
      }
    });
  });
})();
