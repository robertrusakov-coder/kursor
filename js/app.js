/* Р.рост ERP — основная логика */
const App = {
  user: null,
  section: 'sales',
  data: JSON.parse(JSON.stringify(DEMO_DATA)),
  charts: {},
  filters: { purchases: 'Этот месяц', warehouseAdj: 'Этот месяц', kanbanProduct: 'Все задания', kanbanStage: 'Все участки', search: {} },
  confirmCallback: null,

  init() {
    document.getElementById('loginForm').addEventListener('submit', e => { e.preventDefault(); this.login(); });
    document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
    document.getElementById('modalClose').addEventListener('click', () => { document.getElementById('modal').classList.remove('modal-lg'); this.closeModal(); });
    document.getElementById('modalOverlay').addEventListener('click', e => { if (e.target.id === 'modalOverlay') { document.getElementById('modal').classList.remove('modal-lg'); this.closeModal(); } });
    document.getElementById('confirmCancel').addEventListener('click', () => this.closeConfirm());
    document.getElementById('confirmDelete').addEventListener('click', () => { if (this.confirmCallback) this.confirmCallback(); this.closeConfirm(); });
    document.getElementById('confirmOverlay').addEventListener('click', e => { if (e.target.id === 'confirmOverlay') this.closeConfirm(); });
  },

  login() {
    const login = document.getElementById('loginInput').value.trim();
    const pass = document.getElementById('passwordInput').value;
    const user = this.data.users.find(u => u.login === login && u.password === pass && u.active);
    if (!user) { alert('Неверный логин или пароль'); return; }
    this.user = user;
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('app').classList.add('active');
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userAvatar').textContent = user.name.split(' ').map(w => w[0]).join('').slice(0, 2);
    this.renderSidebar();
    this.navigate('sales');
  },

  logout() {
    this.user = null;
    document.getElementById('app').classList.remove('active');
    document.getElementById('loginScreen').style.display = 'flex';
    Object.values(this.charts).forEach(c => c.destroy && c.destroy());
    this.charts = {};
  },

  getPermissions() {
    const role = this.data.roles.find(r => r.name === this.user.role);
    return role ? role.permissions : {};
  },

  can(section, action) {
    const perms = this.getPermissions();
    const idx = { view: 0, create: 1, edit: 2, delete: 3 }[action];
    return perms[section] && perms[section][idx];
  },

  renderSidebar() {
    const nav = document.getElementById('sidebarNav');
    const items = [
      { key: 'sales', label: 'Продажи', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>' },
      { key: 'purchases', label: 'Закупки', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>' },
      { key: 'production', label: 'Производство', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20M5 20V8l7-5 7 5v12"/><path d="M9 20v-6h6v6"/></svg>' },
      { key: 'tasks', label: 'Задания', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>' },
      { key: 'warehouse', label: 'Склад', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>' },
      { key: 'catalog', label: 'Каталог', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>' },
      { key: 'analytics', label: 'Аналитика', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>' },
      { key: 'settings', label: 'Настройки', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>' },
    ];
    nav.innerHTML = items.filter(i => this.can(i.key, 'view')).map(i =>
      `<div class="nav-item${this.section === i.key ? ' active' : ''}" data-section="${i.key}">${i.icon}<span>${i.label}</span></div>`
    ).join('');
    nav.querySelectorAll('.nav-item').forEach(el => el.addEventListener('click', () => this.navigate(el.dataset.section)));
  },

  navigate(section) {
    this.section = section;
    this.renderSidebar();
    const renderers = {
      sales: () => this.renderSales(),
      purchases: () => this.renderPurchases(),
      production: () => this.renderProduction(),
      tasks: () => this.renderTasks(),
      warehouse: () => this.renderWarehouse(),
      catalog: () => this.renderCatalog(),
      analytics: () => this.renderAnalytics(),
      settings: () => this.renderSettings(),
    };
    document.getElementById('mainContent').innerHTML = renderers[section] ? renderers[section]() : '';
    this.bindSectionEvents(section);
  },

  /* Утилиты */
  badge(text, type) {
    const map = { 'Получено всё': 'green', 'Отгружен': 'green', 'Завершён': 'green', 'В наличии': 'green',
      'Подтверждён': 'blue', 'В производстве': 'blue', 'В пути': 'blue', 'Оплачено': 'blue',
      'Отсутствует': 'red', 'Отклонена': 'red', 'Ждёт оплаты': 'yellow', 'Частично получено': 'orange',
      'Требуется производство': 'orange', 'Новая': 'gray', 'Заявка': 'gray' };
    const cls = map[text] || type || 'gray';
    return `<span class="badge badge-${cls}">${text}</span>`;
  },

  fmt(n) { return new Intl.NumberFormat('ru-RU').format(n); },
  fmtMoney(n) { return this.fmt(n) + ' ₽'; },

  openModal(title, body, footer = '') {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = body;
    document.getElementById('modalFooter').innerHTML = footer;
    document.getElementById('modalOverlay').classList.add('active');
  },

  closeModal() { document.getElementById('modalOverlay').classList.remove('active'); },

  confirm(text, callback) {
    document.getElementById('confirmText').textContent = text || 'Вы действительно хотите удалить выбранные позиции? Удалённые данные нельзя будет восстановить.';
    this.confirmCallback = callback;
    document.getElementById('confirmOverlay').classList.add('active');
  },

  closeConfirm() {
    document.getElementById('confirmOverlay').classList.remove('active');
    this.confirmCallback = null;
  },

  tabsHTML(tabs, active) {
    return `<div class="tabs">${tabs.map(t => `<button class="tab${t.id === active ? ' active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}</div>`;
  },

  periodFilterHTML(key, current) {
    return `<div class="filters">${this.data.periodFilters.map(p =>
      `<button class="filter-btn${p === current ? ' active' : ''}" data-period="${p}" data-filter-key="${key}">${p}</button>`
    ).join('')}<div class="date-range" id="dateRange_${key}" style="display:${current === 'Выбрать диапазон' ? 'flex' : 'none'}"><input type="date"><span>—</span><input type="date"></div></div>`;
  },

  stageTrack(stageIdx, waiting) {
    const stages = this.data.stages;
    let html = '<div class="stage-track">';
    stages.forEach((s, i) => {
      let cls = 'pending';
      if (i < stageIdx) cls = 'done';
      else if (i === stageIdx) cls = waiting ? 'waiting' : 'current';
      html += `<div class="stage-dot ${cls}" title="${s}">${i + 1}</div>`;
      if (i < stages.length - 1) html += `<div class="stage-line${i < stageIdx ? ' done' : ''}"></div>`;
    });
    return html + '</div>';
  },

  aiBlock(text) {
    return `<div class="ai-block"><div class="ai-block-header">🤖 AI-помощник</div><p>${text}</p></div>`;
  },

  bindTabs(container, callback) {
    container.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        container.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        container.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        const panel = container.querySelector(`[data-panel="${tab.dataset.tab}"]`);
        if (panel) panel.classList.add('active');
        if (callback) callback(tab.dataset.tab);
      });
    });
  },

  searchHTML(section) {
    const val = this.filters.search[section] || '';
    return `<input type="text" class="search-input" placeholder="Поиск..." data-search="${section}" value="${val}">`;
  },

  filterBySearch(items, section, fields) {
    const q = (this.filters.search[section] || '').toLowerCase().trim();
    if (!q) return items;
    return items.filter(item => fields.some(f => String(item[f] || '').toLowerCase().includes(q)));
  },

  bindPeriodFilters(container, key) {
    container.querySelectorAll(`[data-filter-key="${key}"]`).forEach(btn => {
      btn.addEventListener('click', () => {
        this.filters[key] = btn.dataset.period;
        this.navigate(this.section);
      });
    });
  },

  /* ПРОДАЖИ */
  getOrdersByTab(tab) {
    const map = { request: 'request', inwork: 'inwork', shipping: 'shipping', done: 'done' };
    return this.data.orders.filter(o => this.data.salesStatusMap[o.status] === map[tab]);
  },

  renderSales() {
    const tabs = [
      { id: 'request', label: 'Заявки' }, { id: 'inwork', label: 'В работе' },
      { id: 'shipping', label: 'В отгрузке' }, { id: 'done', label: 'Завершённые' },
    ];
    let html = `<div class="section active"><div class="section-header"><h1 class="section-title">Продажи</h1>
      <div style="display:flex;gap:8px;align-items:center">${this.searchHTML('sales')}
      ${this.can('sales','create') ? '<button class="btn btn-primary" id="addOrderBtn">+ Добавить новый заказ</button>' : ''}</div></div>`;
    html += this.tabsHTML(tabs, 'request');
    tabs.forEach(tab => {
      let orders = this.getOrdersByTab(tab.id);
      orders = this.filterBySearch(orders, 'sales', ['number','client','manager','status']);
      const statuses = this.data.salesStatuses[tab.id];
      html += `<div class="tab-panel${tab.id === 'request' ? ' active' : ''}" data-panel="${tab.id}">
        <div class="table-wrap"><table><thead><tr>
          <th>Дата создания</th><th>Номер заказа</th><th>Клиент</th><th>Менеджер</th>
          <th>Сумма заказа</th><th>Дата отгрузки</th><th>Статус</th>
        </tr></thead><tbody>`;
      if (!orders.length) html += '<tr><td colspan="7" class="empty-state">Нет заказов</td></tr>';
      orders.forEach(o => {
        const editable = tab.id !== 'done';
        html += `<tr><td>${o.date}</td><td><span class="clickable order-detail" data-id="${o.id}">${o.number}</span></td><td>${o.client}</td><td>${o.manager}</td>
          <td>${this.fmtMoney(o.sum)}</td><td>${o.shipDate}</td><td>`;
        if (editable && this.can('sales','edit')) {
          html += `<select class="status-select order-status" data-id="${o.id}">${statuses.map(s =>
            `<option value="${s}"${s === o.status ? ' selected' : ''}>${s}</option>`).join('')}</select>`;
        } else html += this.badge(o.status);
        html += '</td></tr>';
      });
      html += '</tbody></table></div></div>';
    });
    return html + '</div>';
  },

  /* ЗАКУПКИ */
  getPurchasesByTab(tab) {
    return this.data.purchases.filter(p => tab === 'received' ? p.status === 'Получено всё' : p.status !== 'Получено всё');
  },

  renderPurchases() {
    const tabs = [{ id: 'inwork', label: 'В работе' }, { id: 'received', label: 'Получено' }];
    let html = `<div class="section active"><div class="section-header"><h1 class="section-title">Закупки</h1></div>`;
    html += this.tabsHTML(tabs, 'inwork');
    tabs.forEach(tab => {
      const purchases = this.getPurchasesByTab(tab.id === 'received' ? 'received' : 'inwork');
      html += `<div class="tab-panel${tab.id === 'inwork' ? ' active' : ''}" data-panel="${tab.id}">
        ${this.periodFilterHTML('purchases', this.filters.purchases)}`;
      if (tab.id === 'inwork' && this.can('purchases','create'))
        html += '<div class="toolbar"><button class="btn btn-primary" id="addPurchaseBtn">+ Добавить закупку</button></div>';
      html += this.aiBlock(this.data.aiTexts.purchases);
      html += `<div class="table-wrap"><table><thead><tr>
        <th>Номер заказа</th><th>Поставщик</th><th>Сумма заказа</th><th>Дата поставки</th><th>Статус</th>
      </tr></thead><tbody>`;
      purchases.forEach(p => {
        html += `<tr><td>${p.number}</td><td>${p.supplier}</td><td>${this.fmtMoney(p.sum)}</td><td>${p.deliveryDate}</td><td>`;
        if (tab.id === 'inwork' && this.can('purchases','edit')) {
          html += `<select class="status-select purchase-status" data-id="${p.id}">${this.data.purchaseStatuses.map(s =>
            `<option value="${s}"${s === p.status ? ' selected' : ''}>${s}</option>`).join('')}</select>`;
        } else html += this.badge('Получено всё', 'green');
        html += '</td></tr>';
      });
      html += '</tbody></table></div></div>';
    });
    return html + '</div>';
  },

  /* ПРОИЗВОДСТВО */
  renderProduction() {
    const tabs = [{ id: 'inwork', label: 'В работе' }, { id: 'done', label: 'Готово' }];
    let html = `<div class="section active"><div class="section-header"><h1 class="section-title">Производство</h1></div>`;
    html += this.aiBlock(this.data.aiTexts.production);
    html += this.tabsHTML(tabs, 'inwork');
    tabs.forEach(tab => {
      const items = this.data.production.filter(p => p.tab === tab.id);
      html += `<div class="tab-panel${tab.id === 'inwork' ? ' active' : ''}" data-panel="${tab.id}">
        <div class="table-wrap"><table><thead><tr>
          <th>Название задания</th><th>Продукт</th><th>Артикул</th><th>Получатель</th>
          <th>Количество</th><th>Дата выпуска</th><th>Комплектующие</th><th>Дорожка этапов</th><th></th>
        </tr></thead><tbody>`;
      items.forEach(p => {
        const waiting = p.components.some(c => c.status !== 'В наличии');
        html += `<tr><td>${p.name}</td><td>${p.product}</td><td>${p.sku}</td><td>${p.recipient}</td>
          <td>${p.qty}</td><td>${p.releaseDate}</td>
          <td><span class="clickable components-btn" data-id="${p.id}">Открыть (${p.components.length})</span></td>
          <td>${this.stageTrack(p.stage, waiting)}</td>
          <td>${tab.id === 'inwork' && this.can('production','edit') ? `<button class="btn btn-sm btn-secondary stage-next" data-id="${p.id}">→ Этап</button>` : ''}</td></tr>`;
      });
      html += '</tbody></table></div></div>';
    });
    return html + '</div>';
  },

  openComponentsModal(id) {
    const item = this.data.production.find(p => p.id === id);
    if (!item) return;
    let body = `<div class="table-wrap"><table><thead><tr>
      <th>Название</th><th>Кол-во на ед.</th><th>Итоговое кол-во</th><th>Источник</th><th>Статус</th><th>Действие</th>
    </tr></thead><tbody>`;
    item.components.forEach((c, i) => {
      const total = c.perUnit * item.qty;
      body += `<tr><td>${c.name}</td><td>${c.perUnit}</td><td>${total}</td><td>${c.source}</td><td>`;
      if (this.can('production','edit')) {
        body += `<select class="status-select comp-status" data-prod="${id}" data-idx="${i}">
          <option${c.status==='В наличии'?' selected':''}>В наличии</option>
          <option${c.status==='Отсутствует'?' selected':''}>Отсутствует</option>
          <option${c.status==='Требуется производство'?' selected':''}>Требуется производство</option>
        </select>`;
      } else body += this.badge(c.status);
      body += '</td><td>';
      if (c.status === 'Требуется производство')
        body += `<button class="btn btn-sm btn-primary produce-btn" data-name="${c.name}">+ Произвести</button>`;
      body += '</td></tr>';
    });
    body += '</tbody></table></div>';
    body += '<div class="toolbar" style="margin-top:12px"><button class="btn btn-secondary btn-sm" id="addMaterialBtn">+ Добавить материал</button><button class="btn btn-secondary btn-sm" id="addSemiBtn">+ Добавить полуфабрикат</button></div>';
    this.openModal('Комплектующие — ' + item.name, body, '<button class="btn btn-secondary" onclick="App.closeModal()">Закрыть</button>');
    document.querySelectorAll('.comp-status').forEach(sel => sel.addEventListener('change', e => {
      const prod = this.data.production.find(p => p.id === +e.target.dataset.prod);
      prod.components[+e.target.dataset.idx].status = e.target.value;
      this.checkProductionStage(prod.id);
      this.openComponentsModal(id);
    }));
    document.querySelectorAll('.produce-btn').forEach(btn => btn.addEventListener('click', () => {
      this.confirm('Создать задание на производство «' + btn.dataset.name + '»?', () => {
        this.createProductionTask(btn.dataset.name);
        const comp = item.components.find(c => c.name === btn.dataset.name);
        if (comp) comp.status = 'В наличии';
        this.checkProductionStage(id);
        this.closeModal();
        this.navigate('production');
      });
    }));
  },

  /* ЗАДАНИЯ */
  renderTasks() {
    const tabs = [{ id: 'kanban', label: 'Канбан-доска' }, { id: 'analytics', label: 'Аналитика' }];
    const products = ['Все задания', ...this.data.productCategories.filter(c => !['Материалы','Полуфабрикаты'].includes(c))];
    const stages = ['Все участки', ...this.data.stages];
    let html = `<div class="section active"><div class="section-header"><h1 class="section-title">Задания</h1></div>`;
    html += this.tabsHTML(tabs, 'kanban');

    // Kanban
    const cols = [{ id: 'new', label: 'Новые' }, { id: 'inwork', label: 'В работе' }, { id: 'done', label: 'Готово' }, { id: 'shipping', label: 'В отгрузке' }];
    html += `<div class="tab-panel active" data-panel="kanban">
      <div class="filter-row">${products.map(p => `<button class="filter-btn${this.filters.kanbanProduct===p?' active':''}" data-kf="product" data-val="${p}">${p}</button>`).join('')}</div>
      <div class="filter-row">${stages.map(s => `<button class="filter-btn${this.filters.kanbanStage===s?' active':''}" data-kf="stage" data-val="${s}">${s}</button>`).join('')}</div>
      <div class="kanban">`;
    cols.forEach(col => {
      let tasks = this.data.kanbanTasks.filter(t => t.column === col.id);
      if (this.filters.kanbanProduct !== 'Все задания') tasks = tasks.filter(t => t.product === this.filters.kanbanProduct);
      if (this.filters.kanbanStage !== 'Все участки') tasks = tasks.filter(t => t.stage === this.filters.kanbanStage);
      html += `<div class="kanban-col" data-column="${col.id}"><div class="kanban-col-header">${col.label}<span>${tasks.length}</span></div>`;
      tasks.forEach(t => {
        html += `<div class="kanban-card" draggable="true" data-id="${t.id}">
          <h4>${t.title}</h4><p>${t.stage} · ${t.assignee}</p>`;
        if (this.data.company.showShipDateInKanban) html += `<p>Отгрузка: ${t.shipDate}</p>`;
        html += '</div>';
      });
      html += '</div>';
    });
    html += '</div></div>';

    // Analytics
    const doneTasks = this.data.kanbanTasks.filter(t => t.column === 'done');
    html += `<div class="tab-panel" data-panel="analytics">
      ${this.aiBlock(this.data.aiTexts.task)}
      <div class="kpi-grid">
        <div class="kpi-card"><div class="label">Готовых заданий</div><div class="value">${doneTasks.length}</div></div>
        <div class="kpi-card"><div class="label">Среднее время</div><div class="value">2.8д</div></div>
        <div class="kpi-card"><div class="label">Сумма готовых</div><div class="value">${this.fmtMoney(45000)}</div></div>
      </div>
      <div class="charts-grid">
        <div class="chart-card"><h3>По продуктам</h3><div class="chart-container"><canvas id="chartTasksPie"></canvas></div></div>
        <div class="chart-card"><h3>Динамика готовности</h3><div class="chart-container"><canvas id="chartTasksLine"></canvas></div></div>
      </div>
      <h3 style="margin-bottom:12px">Готовые задания</h3>
      <div class="table-wrap"><table><thead><tr>
        <th>Задание</th><th>Исполнитель</th><th>Дата готовности</th><th>Время</th><th>Сумма</th><th>Действие</th>
      </tr></thead><tbody>`;
    doneTasks.forEach(t => {
      html += `<tr><td>${t.title}</td><td>${t.assignee}</td><td>${t.readyDate||'—'}</td><td>${t.duration||'—'}</td>
        <td>${t.sum ? this.fmtMoney(t.sum) : '—'}</td>
        <td><span class="clickable task-detail" data-id="${t.id}">Детали</span></td></tr>`;
    });
    html += '</tbody></table></div></div></div>';
    return html;
  },

  initKanban() {
    let dragged = null;
    document.querySelectorAll('.kanban-card').forEach(card => {
      card.addEventListener('dragstart', e => { dragged = card; card.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
      card.addEventListener('dragend', () => { card.classList.remove('dragging'); dragged = null; });
    });
    document.querySelectorAll('.kanban-col').forEach(col => {
      col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drag-over'); });
      col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
      col.addEventListener('drop', e => {
        e.preventDefault(); col.classList.remove('drag-over');
        if (!dragged || !this.can('tasks','edit')) return;
        const id = +dragged.dataset.id;
        const task = this.data.kanbanTasks.find(t => t.id === id);
        task.column = col.dataset.column;
        if (col.dataset.column === 'done') { task.readyDate = this.today(); task.duration = '2д 4ч'; }
        this.saveStorage();
        this.navigate('tasks');
      });
    });
  },

  openTaskDetail(id) {
    const t = this.data.kanbanTasks.find(x => x.id === id);
    this.openModal('Детали задания — ' + t.title, `
      ${this.aiBlock(this.data.aiTexts.task)}
      <p><strong>Продукт:</strong> ${t.product}</p><p><strong>Участок:</strong> ${t.stage}</p>
      <p><strong>Исполнитель:</strong> ${t.assignee}</p><p><strong>Дата готовности:</strong> ${t.readyDate||'—'}</p>
      <p><strong>Время выполнения:</strong> ${t.duration||'—'}</p><p><strong>Сумма:</strong> ${t.sum ? this.fmtMoney(t.sum) : '—'}</p>
      <h4 style="margin-top:16px">История этапов</h4>
      <div class="table-wrap"><table><thead><tr><th>Этап</th><th>Исполнитель</th><th>Время</th><th>Стоимость</th></tr></thead>
      <tbody>${this.data.stages.slice(0,8).map((s,i) => `<tr><td>${s}</td><td>${t.assignee}</td><td>${(i+1)*4}ч</td><td>${this.fmtMoney((i+1)*2000)}</td></tr>`).join('')}</tbody></table></div>
    `, '<button class="btn btn-secondary" onclick="App.closeModal()">Закрыть</button>');
  },

  /* СКЛАД */
  renderWarehouse() {
    const tabs = [
      { id: 'all', label: 'Всё' }, { id: 'materials', label: 'Материалы' },
      { id: 'semi', label: 'Полуфабрикаты' }, { id: 'product', label: 'Продукция' },
      { id: 'adjustments', label: 'Корректировки' },
    ];
    let html = `<div class="section active"><div class="section-header"><h1 class="section-title">Склад</h1>${this.searchHTML('warehouse')}</div>`;
    html += this.tabsHTML(tabs, 'all');
    ['all','materials','semi','product'].forEach(tab => {
      let items = this.data.warehouse;
      if (tab !== 'all') items = items.filter(w => w.type === tab);
      items = this.filterBySearch(items, 'warehouse', ['name','sku','category','supplier']);
      html += `<div class="tab-panel${tab === 'all' ? ' active' : ''}" data-panel="${tab}">
        <div class="table-wrap"><table><thead><tr>
          <th>Название</th><th>Артикул</th><th>Категория</th><th>Поставщик</th>
          <th>Стоимость (поступление)</th><th>На складе</th><th>Ожидается</th><th>В наличии</th>
          <th>Зарезервировано</th><th>Неснижаемый</th><th>Свободный</th><th>Действие</th>
        </tr></thead><tbody>`;
      items.forEach(w => {
        const free = w.inStock - w.reserved - w.minStock;
        html += `<tr><td>${w.name}</td><td>${w.sku}</td>
          <td><span class="clickable wh-cat" data-cat="${w.category}">${w.category}</span></td>
          <td>${w.supplier}</td><td>${this.fmtMoney(w.lastCost)}</td><td>${this.fmtMoney(w.stockCost)}</td>
          <td>${w.expected}</td><td>${w.inStock}</td><td>${w.reserved}</td><td>${w.minStock}</td>
          <td>${free}</td><td><span class="action-link buy-btn" data-name="${w.name}">+ Закупить</span></td></tr>`;
      });
      html += '</tbody></table></div></div>';
    });
    html += `<div class="tab-panel" data-panel="adjustments">
      ${this.periodFilterHTML('warehouseAdj', this.filters.warehouseAdj)}
      <div class="toolbar">${this.can('warehouse','create') ? '<button class="btn btn-primary" id="addAdjustmentBtn">+ Добавить корректировку</button>' : ''}</div>
      <div class="table-wrap"><table><thead><tr>
        <th>Номер</th><th>Дата</th><th>Причина</th><th>Описание</th><th>Товар</th><th>Изменение</th><th>Сумма</th><th>Действие</th>
      </tr></thead><tbody>`;
    this.data.adjustments.forEach(a => {
      a.items.forEach((item, i) => {
        html += `<tr><td>${i===0?a.number:''}</td><td>${i===0?a.date:''}</td><td>${i===0?a.reason:''}</td>
          <td>${i===0?a.description:''}</td><td>${item.product}</td><td>${item.change > 0 ? '+' : ''}${item.change}</td>
          <td>${this.fmtMoney(item.cost)}</td><td>${i===0 && this.can('warehouse','delete') ? `<span class="clickable del-adj" data-id="${a.id}">Удалить</span>` : ''}</td></tr>`;
      });
    });
    html += `</tbody></table><div class="total-row">Итого: ${this.fmtMoney(this.data.adjustments.reduce((s,a) => s + a.total, 0))}</div></div></div></div>`;
    return html;
  },

  /* КАТАЛОГ */
  renderCatalog() {
    const tabs = [
      { id: 'all', label: 'Всё' }, { id: 'materials', label: 'Материалы' },
      { id: 'semi', label: 'Полуфабрикаты' }, { id: 'product', label: 'Продукция' },
    ];
    let html = `<div class="section active"><div class="section-header"><h1 class="section-title">Каталог</h1>
      <div style="display:flex;gap:8px">${this.searchHTML('catalog')}
      ${this.can('catalog','create') ? '<button class="btn btn-primary" id="addProductBtn">+ Добавить новый продукт</button>' : ''}</div></div>`;
    html += this.tabsHTML(tabs, 'all');
    tabs.forEach(tab => {
      let items = this.data.catalog;
      if (tab.id !== 'all') items = items.filter(c => c.type === tab.id);
      items = this.filterBySearch(items, 'catalog', ['name','sku','category']);
      html += `<div class="tab-panel${tab.id === 'all' ? ' active' : ''}" data-panel="${tab.id}">
        ${tab.id === 'all' ? '<div class="toolbar"><button class="btn btn-secondary btn-sm" id="catalogDeleteBtn">Удалить</button><button class="btn btn-secondary btn-sm" id="catalogCopyBtn">Копировать</button></div>' : ''}
        <div class="table-wrap"><table><thead><tr>
          ${tab.id==='all'?'<th><input type="checkbox" id="catalogCheckAll"></th>':''}
          <th>Название</th><th>Артикул</th><th>Категория</th><th>Цена продажи</th><th>Себестоимость</th>
          <th>Доходность</th><th>Маржинальность</th><th>Время производства</th><th>Тип техпроцесса</th>
        </tr></thead><tbody>`;
      items.forEach(c => {
        const margin = c.price ? Math.round((c.price - c.cost) / c.price * 100) : 0;
        const profit = c.price - c.cost;
        html += `<tr>${tab.id==='all'?`<td><input type="checkbox" class="catalog-check" data-id="${c.id}"></td>`:''}
          <td>${c.name}</td><td>${c.sku}</td><td>${c.category}</td>
          <td>${c.price ? this.fmtMoney(c.price) : '—'}</td><td>${this.fmtMoney(c.cost)}</td>
          <td>${c.price ? this.fmtMoney(profit) : '—'}</td>
          <td>${c.price ? margin + '%' : '—'}</td><td>${c.prodTime}</td><td>${c.processType}</td></tr>`;
      });
      html += '</tbody></table></div></div>';
    });
    return html + '</div>';
  },

  openProductForm() {
    const steps = ['Основное','Варианты','Спецификация','Техпроцесс'];
    let body = `<div class="form-steps">${steps.map((s,i) => `<div class="form-step${i===0?' active':''}" data-step="${i}">${i+1}. ${s}</div>`).join('')}</div>`;
    body += `<div class="form-step-content active" data-step-content="0">
      <div class="form-row"><div class="form-group"><label>Название</label><input id="pf_name"></div>
      <div class="form-group"><label>Артикул</label><input id="pf_sku"></div></div>
      <div class="form-row"><div class="form-group"><label>Единица измерения</label><select><option>шт</option><option>м</option><option>м²</option></select></div>
      <div class="form-group"><label>Категория</label><select>${this.data.productCategories.map(c=>`<option>${c}</option>`).join('')}</select></div></div>
      <div class="form-group"><label>Описание</label><textarea rows="3"></textarea></div>
      <div class="checkbox-group"><label><input type="checkbox" checked> Производство</label><label><input type="checkbox"> Закупка</label></div>
    </div>`;
    body += `<div class="form-step-content" data-step-content="1"><p style="color:#737373">Добавьте варианты товара (цвет, размер). Данные копируются из основного.</p>
      <button class="btn btn-secondary btn-sm">+ Добавить вариант</button></div>`;
    body += `<div class="form-step-content" data-step-content="2">
      <div class="table-wrap"><table><thead><tr><th>Название</th><th>Артикул</th><th>Кол-во</th><th>Примечание</th><th>Стоимость/ед.</th><th>Стоимость</th></tr></thead>
      <tbody><tr><td>ЛДСП 16мм</td><td>LDSP-16</td><td>0.5</td><td></td><td>1200</td><td>600</td></tr></tbody></table></div>
      <button class="btn btn-secondary btn-sm" style="margin-top:8px">+ Добавить позицию</button></div>`;
    body += `<div class="form-step-content" data-step-content="3">
      <div class="table-wrap"><table><thead><tr><th>№</th><th>Название</th><th>Участок</th><th>₽/час</th><th>Длительность</th><th>Сумма</th><th></th></tr></thead>
      <tbody>${this.data.stages.map((s,i)=>`<tr><td>${i+1}</td><td>${s}</td><td>${s}</td><td>500</td><td>1ч</td><td>500</td><td>↑↓</td></tr>`).join('')}</tbody></table></div></div>`;
    document.getElementById('modal').classList.add('modal-lg');
    this.openModal('Добавить новый продукт', body,
      '<button class="btn btn-secondary" onclick="App.closeModal()">Отмена</button><button class="btn btn-primary" id="pf_save_prod">Сохранить</button>');
    document.querySelectorAll('.form-step').forEach(step => step.addEventListener('click', () => {
      document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
      document.querySelectorAll('.form-step-content').forEach(c => c.classList.remove('active'));
      step.classList.add('active');
      document.querySelector(`[data-step-content="${step.dataset.step}"]`).classList.add('active');
    }));
    document.getElementById('pf_save_prod').onclick = () => {
      const name = document.getElementById('pf_name').value;
      const sku = document.getElementById('pf_sku').value;
      if (!name || !sku) return this.toast('Заполните название и артикул', 'warning');
      this.data.catalog.push({ id: this.nextId(this.data.catalog), name, sku, category: 'Продукция', price: 0, cost: 0, prodTime: '2д', processType: 'Стандартный', type: 'product' });
      this.saveStorage();
      document.getElementById('modal').classList.remove('modal-lg');
      this.closeModal();
      this.toast('Продукт сохранён', 'success');
      this.navigate('catalog');
    };
  },

  /* АНАЛИТИКА */
  renderAnalytics() {
    let html = `<div class="section active"><div class="section-header"><h1 class="section-title">Аналитика</h1></div>
      <select class="subsection-select" id="analyticsSub">
        <option value="dashboard">Дашборд</option><option value="reports">Отчёты</option><option value="gantt">Диаграмма Ганта</option>
      </select>`;

    // Dashboard
    html += `<div class="settings-panel active" data-analytics="dashboard">
      <div class="notifications">
        <div class="notif notif-critical">⚠ 3 заказа к отгрузке просрочены</div>
        <div class="notif notif-warning">⚡ Ткань обивочная ниже неснижаемого остатка</div>
        <div class="notif notif-success">✓ 5 заданий завершены на этой неделе</div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="label">Заказы</div><div class="value">24</div><div class="change up">↑ 12%</div></div>
        <div class="kpi-card"><div class="label">Выручка</div><div class="value">${this.fmtMoney(1286000)}</div><div class="change up">↑ 8%</div></div>
        <div class="kpi-card"><div class="label">Себестоимость</div><div class="value">${this.fmtMoney(742000)}</div></div>
        <div class="kpi-card"><div class="label">Маржинальность</div><div class="value">42%</div><div class="change down">↓ 2%</div></div>
        <div class="kpi-card"><div class="label">Загрузка</div><div class="value">78%</div></div>
        <div class="kpi-card"><div class="label">Остатки</div><div class="value">${this.fmtMoney(156000)}</div></div>
      </div>
      ${this.aiBlock(this.data.aiTexts.dashboard)}
      <div class="charts-grid">
        <div class="chart-card"><h3>Динамика продаж</h3><div class="chart-container"><canvas id="chartSales"></canvas></div></div>
        <div class="chart-card"><h3>Структура затрат</h3><div class="chart-container"><canvas id="chartCosts"></canvas></div></div>
        <div class="chart-card"><h3>Топ продуктов</h3><div class="chart-container"><canvas id="chartTop"></canvas></div></div>
        <div class="chart-card"><h3>Загрузка участков</h3><div class="chart-container"><canvas id="chartLoad"></canvas></div></div>
      </div>
      <h3 style="margin-top:16px">Ближайшие задачи</h3>
      <div class="table-wrap"><table><thead><tr><th>Тип</th><th>Описание</th><th>Срок</th><th>Статус</th></tr></thead><tbody>
        <tr><td>Отгрузка</td><td>ЗП-005 — ИП Кузнецова</td><td>2026-07-08</td><td>${this.badge('Готов к отгрузке','blue')}</td></tr>
        <tr><td>Закупка</td><td>ЗК-002 — ИП Ткани+</td><td>2026-07-10</td><td>${this.badge('Ждёт оплаты','yellow')}</td></tr>
        <tr><td>Производство</td><td>Обувница О-03 × 8</td><td>2026-07-10</td><td>${this.badge('В производстве','blue')}</td></tr>
      </tbody></table></div></div>`;

    // Reports
    html += `<div class="settings-panel" data-analytics="reports">
      <div class="filters">
        <select class="status-select"><option>Этот месяц</option><option>Прошлый месяц</option></select>
        <select class="status-select"><option>По работам</option><option>По складу</option><option>Инциденты</option></select>
        <select class="status-select"><option>Все сотрудники</option>${this.data.users.map(u=>`<option>${u.name}</option>`).join('')}</select>
        <button class="btn btn-secondary btn-sm">Скачать отчёт (PDF)</button>
        <button class="btn btn-secondary btn-sm">Скачать отчёт (Excel)</button>
      </div>
      ${this.aiBlock(this.data.aiTexts.report)}
      <h3>Отчёт по работам</h3>
      <div class="table-wrap" style="margin-bottom:20px"><table><thead><tr>
        <th>Задание</th><th>Продукт</th><th>Исполнитель</th><th>Участки</th><th>Время</th><th>Статус</th>
      </tr></thead><tbody>
        ${this.data.kanbanTasks.map(t=>`<tr><td>${t.title}</td><td>${t.product}</td><td>${t.assignee}</td><td>${t.stage}</td><td>${t.duration||'—'}</td><td>${this.badge(t.column==='done'?'Готово':'В работе')}</td></tr>`).join('')}
      </tbody></table></div>
      <h3>Инциденты</h3>
      <div class="toolbar"><button class="btn btn-primary btn-sm" id="addIncidentBtn">+ Добавить инцидент</button></div>
      <div class="table-wrap"><table><thead><tr><th>Дата</th><th>Тип</th><th>Продукт</th><th>Сотрудник</th><th>Описание</th><th>Статус</th><th></th></tr></thead><tbody>
        ${this.data.incidents.map(i=>`<tr><td>${i.date}</td><td>${i.type}</td><td>${i.product}</td><td>${i.employee}</td><td>${i.description}</td><td>${this.badge(i.status)}</td>
          <td><span class="clickable del-incident" data-id="${i.id}">Удалить</span></td></tr>`).join('')}
      </tbody></table></div></div>`;

    // Gantt
    html += `<div class="settings-panel" data-analytics="gantt">
      ${this.aiBlock(this.data.aiTexts.gantt)}
      <div class="filters">
        <select class="status-select"><option>Все продукты</option>${this.data.productCategories.map(c=>`<option>${c}</option>`).join('')}</select>
        <select class="status-select"><option>Все сотрудники</option>${this.data.users.map(u=>`<option>${u.name}</option>`).join('')}</select>
        <select class="status-select"><option>Все участки</option>${this.data.stages.map(s=>`<option>${s}</option>`).join('')}</select>
      </div>
      <div class="gantt-wrap"><div class="gantt">
        <div class="gantt-header"><div class="gantt-label-col">Задание / Этап</div><div class="gantt-timeline">
          ${Array.from({length:14},(_,i)=>`<div class="gantt-day">${i+1} июл</div>`).join('')}
        </div></div>`;
    this.data.production.filter(p => p.tab === 'inwork').forEach(p => {
      this.data.stages.slice(0, p.stage + 2).forEach((s, i) => {
        const left = (i * 7) + '%';
        const width = '6%';
        const cls = i < p.stage ? 'done' : i === p.stage ? 'active' : 'pending';
        html += `<div class="gantt-row"><div class="gantt-row-label">${p.product} — ${s}</div><div class="gantt-bars">
          <div class="gantt-bar ${cls}" style="left:${left};width:${width}" data-id="${p.id}">${s}</div></div></div>`;
      });
    });
    html += '</div></div></div></div>';
    return html;
  },

  initCharts() {
    const destroy = id => { if (this.charts[id]) { this.charts[id].destroy(); delete this.charts[id]; } };
    const mk = (id, type, data, opts = {}) => {
      const el = document.getElementById(id);
      if (!el) return;
      destroy(id);
      this.charts[id] = new Chart(el, { type, data, options: { responsive: true, maintainAspectRatio: false, ...opts } });
    };
    mk('chartSales', 'line', {
      labels: ['Янв','Фев','Мар','Апр','Май','Июн','Июл'],
      datasets: [{ label: 'Выручка', data: [820, 950, 1100, 980, 1200, 1150, 1286], borderColor: '#1a1a1a', tension: .3 }]
    });
    mk('chartCosts', 'doughnut', {
      labels: ['Материалы','Зарплата','Накладные','Логистика'],
      datasets: [{ data: [45, 30, 15, 10], backgroundColor: ['#1a1a1a','#3b82f6','#22c55e','#eab308'] }]
    });
    mk('chartTop', 'bar', {
      labels: ['Вешалки','Обувницы','Ключницы','Пуфы'],
      datasets: [{ label: 'Продажи', data: [42, 28, 35, 18], backgroundColor: '#1a1a1a' }]
    });
    mk('chartLoad', 'bar', {
      labels: this.data.stages.slice(0, 6),
      datasets: [{ label: 'Загрузка %', data: [60, 40, 85, 70, 55, 95], backgroundColor: '#3b82f6' }]
    }, { indexAxis: 'y' });
    mk('chartTasksPie', 'pie', {
      labels: ['Вешалки','Ключницы','Обувницы','Пуфы'],
      datasets: [{ data: [2, 2, 1, 1], backgroundColor: ['#1a1a1a','#3b82f6','#22c55e','#eab308'] }]
    });
    mk('chartTasksLine', 'line', {
      labels: ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],
      datasets: [{ label: 'Готово', data: [1, 0, 2, 1, 3, 0, 1], borderColor: '#22c55e', tension: .3 }]
    });
  },

  /* НАСТРОЙКИ */
  renderSettings() {
    const subs = ['company','workplaces','techprocess','users','integrations','directories','customfields'];
    const labels = ['Компания','Участки','Таблица техпроцессов','Пользователи и доступы','Интеграции','Справочники','Кастомные поля'];
    let html = `<div class="section active"><div class="section-header"><h1 class="section-title">Настройки</h1></div>
      <div class="settings-nav">${subs.map((s,i)=>`<button class="tab${i===0?' active':''}" data-settings="${s}">${labels[i]}</button>`).join('')}</div>`;

    // Company
    const c = this.data.company;
    html += `<div class="settings-panel active" data-settings-panel="company"><div class="settings-card"><h3>Компания</h3>
      <div class="form-row"><div class="form-group"><label>Название</label><input value="${c.name}" id="comp_name"></div>
      <div class="form-group"><label>Резерв в днях</label><input type="number" value="${c.reserveDays}"></div></div>
      <div class="form-row"><div class="form-group"><label>Время поставки (дни)</label><input type="number" value="${c.defaultDelivery}"></div>
      <div class="form-group"><label>Валюта</label><select><option>RUB</option><option>USD</option><option>EUR</option></select></div></div>
      <div class="form-group"><label>Часовой пояс</label><select><option>Europe/Moscow</option><option>Asia/Yekaterinburg</option></select></div>
      <div class="checkbox-group">
        <label><input type="checkbox" ${c.internalBarcode?'checked':''}> Внутренний штрих-код продукта</label>
        <label><input type="checkbox" ${c.arbitraryOrder?'checked':''}> Разрешить работу в произвольном порядке</label>
        <label><input type="checkbox" ${c.showShipDateInKanban?'checked':''}> Показывать дату отгрузки в Канбане</label>
      </div>
      <div class="toolbar" style="margin-top:16px"><button class="btn btn-primary" onclick="alert('Сохранено')">Сохранить</button><button class="btn btn-secondary">Отменить</button></div>
    </div></div>`;

    // Workplaces
    html += `<div class="settings-panel" data-settings-panel="workplaces"><div class="settings-card"><h3>Участки</h3>
      <div class="table-wrap"><table><thead><tr><th>Название</th><th>Лимит (ч/нед)</th><th>₽/час</th><th>Ответственный</th><th>Расписание</th><th>Порядок</th><th></th></tr></thead><tbody>
        ${this.data.workplaces.map((w,i)=>`<tr><td>${w.name}</td><td>${w.weeklyLimit}</td><td>${w.hourlyRate}</td><td>${w.responsible}</td><td>${w.schedule}</td>
          <td>↑ ↓</td><td><span class="clickable del-workplace" data-id="${w.id}">🗑</span></td></tr>`).join('')}
      </tbody></table></div>
      <button class="btn btn-primary btn-sm" style="margin-top:12px">+ Добавить участок</button></div></div>`;

    // Tech process
    html += `<div class="settings-panel" data-settings-panel="techprocess"><div class="settings-card"><h3>Таблица техпроцессов</h3>
      <div class="filters"><select class="status-select"><option>Все типы</option><option>Продукция</option><option>Полуфабрикат</option></select></div>
      <div class="table-wrap"><table><thead><tr><th>Название</th><th>Артикул</th><th>Тип</th><th>Операций</th><th>Длительность</th><th>Стоимость</th><th></th></tr></thead><tbody>
        ${this.data.catalog.filter(c=>c.type==='product'||c.type==='semi').map(c=>`<tr><td>${c.name}</td><td>${c.sku}</td><td>${c.type==='product'?'Продукция':'Полуфабрикат'}</td>
          <td>${this.data.stages.length}</td><td>${c.prodTime}</td><td>${this.fmtMoney(c.cost)}</td>
          <td><span class="clickable">Редактировать</span></td></tr>`).join('')}
      </tbody></table></div></div></div>`;

    // Users
    html += `<div class="settings-panel" data-settings-panel="users">
      <div class="settings-card"><h3>Пользователи</h3>
        <div class="filters"><button class="filter-btn active">Активные</button><button class="filter-btn">Удалённые</button></div>
        <div class="toolbar"><button class="btn btn-primary btn-sm" id="addUserBtn">+ Добавить пользователя</button></div>
        <div class="table-wrap"><table><thead><tr><th>Логин</th><th>Роль</th><th>Имя</th><th>Телефон</th><th>Пароль</th><th></th></tr></thead><tbody>
          ${this.data.users.map(u=>`<tr><td>${u.login}</td><td>${u.role}</td><td>${u.name}</td><td>${u.phone}</td><td>••••••</td>
            <td><span class="clickable">Редактировать</span> · <span class="clickable del-user" data-id="${u.id}">Удалить</span></td></tr>`).join('')}
        </tbody></table></div></div>
      <div class="settings-card"><h3>Роли</h3>
        <div class="toolbar"><button class="btn btn-primary btn-sm">+ Создать роль</button></div>
        <div class="table-wrap"><table><thead><tr><th>Название</th><th>Пользователей</th><th></th></tr></thead><tbody>
          ${this.data.roles.map(r=>`<tr><td>${r.name}</td><td>${r.users}</td><td><span class="clickable role-matrix" data-id="${r.id}">Матрица прав</span></td></tr>`).join('')}
        </tbody></table></div></div></div>`;

    // Integrations
    html += `<div class="settings-panel" data-settings-panel="integrations">
      <h3 style="margin-bottom:12px">Активные</h3>
      <div class="integrations-grid">${this.data.integrations.active.map(i=>`
        <div class="integration-card"><h4>${i.name}</h4><div class="status">${this.badge('Подключен','green')}</div>
          <div class="integration-actions"><button class="btn btn-secondary btn-sm">Переподключиться</button><button class="btn btn-secondary btn-sm">Приостановить</button><button class="btn btn-danger btn-sm">Отключить</button></div>
        </div>`).join('')}</div>
      <h3 style="margin:20px 0 12px">Доступные</h3>
      <div class="integrations-grid">${this.data.integrations.available.map(i=>`
        <div class="integration-card"><h4>${i.name}</h4><div class="status">${this.badge('Доступен','gray')}</div>
          <button class="btn btn-primary btn-sm">Подключить</button></div>`).join('')}</div></div>`;

    // Directories
    html += `<div class="settings-panel" data-settings-panel="directories">
      <div class="settings-nav" style="margin-bottom:16px">
        <button class="tab active" data-dir="categories">Категории</button>
        <button class="tab" data-dir="units">Единицы измерения</button>
        <button class="tab" data-dir="suppliers">Поставщики</button>
        <button class="tab" data-dir="clients">Клиенты</button>
      </div>
      <div data-dir-panel="categories" class="settings-card"><h3>Категории</h3>
        <div class="table-wrap"><table><thead><tr><th>Название</th><th>Описание</th><th></th></tr></thead><tbody>
          ${this.data.directories.categories.map(c=>`<tr><td>${c.name}</td><td>${c.desc}</td><td><span class="clickable del-cat">${c.name}</span></td></tr>`).join('')}
        </tbody></table></div><button class="btn btn-primary btn-sm" style="margin-top:8px">+ Добавить</button></div>
      <div data-dir-panel="units" class="settings-card" style="display:none"><h3>Единицы измерения</h3>
        <div class="table-wrap"><table><thead><tr><th>Название</th><th>Сокращение</th><th>По умолчанию</th><th></th></tr></thead><tbody>
          ${this.data.directories.units.map(u=>`<tr><td>${u.name}</td><td>${u.short}</td><td>${u.default?'✓':'—'}</td><td><span class="clickable">Удалить</span></td></tr>`).join('')}
        </tbody></table></div></div>
      <div data-dir-panel="suppliers" class="settings-card" style="display:none"><h3>Поставщики</h3>
        ${this.data.directories.suppliers.map(s=>`<div style="border:1px solid #e8e8e8;border-radius:6px;padding:16px;margin-bottom:12px">
          <h4>${s.name}</h4><p>${s.contact} · ${s.phone} · ${s.email}</p><p>Поставка: ${s.deliveryDays} дн. · ${s.comment}</p>
          <div class="toolbar"><span class="action-link">📞 Позвонить</span><span class="action-link">✉️ Написать</span><span class="action-link">💬 WhatsApp</span>
            <button class="btn btn-primary btn-sm">Сформировать заявку на закупку</button></div></div>`).join('')}</div>
      <div data-dir-panel="clients" class="settings-card" style="display:none"><h3>Клиенты</h3>
        ${this.data.directories.clients.map(c=>`<div style="border:1px solid #e8e8e8;border-radius:6px;padding:16px;margin-bottom:12px">
          <h4>${c.name}</h4><p>${c.email} · ${c.phone}</p><p>${c.address}</p><p>Уведомления: ${c.notifyChannel}</p></div>`).join('')}</div></div>`;

    // Custom fields
    html += `<div class="settings-panel" data-settings-panel="customfields"><div class="settings-card"><h3>Кастомные поля</h3>
      <button class="btn btn-primary btn-sm" style="margin-bottom:12px">+ Добавить поле</button>
      <div class="table-wrap"><table><thead><tr><th>Раздел</th><th>Название</th><th>Тип</th><th>Обязательное</th><th></th></tr></thead><tbody>
        ${this.data.customFields.map((f,i)=>`<tr><td>${f.section}</td><td>${f.name}</td><td>${f.type}</td><td>${f.required?'Да':'Нет'}</td>
          <td><span class="clickable">Редактировать</span> · <span class="clickable del-field" data-idx="${i}">Удалить</span></td></tr>`).join('')}
      </tbody></table></div></div></div></div>`;
    return html;
  },

  openRoleMatrix(roleId) {
    const role = this.data.roles.find(r => r.id === roleId);
    const perms = ['Просмотр','Создание','Редактирование','Удаление'];
    let body = `<div class="permission-matrix"><table><thead><tr><th>Раздел</th>${perms.map(p=>`<th>${p}</th>`).join('')}</tr></thead><tbody>`;
    this.data.sectionKeys.forEach((key, i) => {
      body += `<tr><td>${this.data.sections[i]}</td>`;
      role.permissions[key].forEach((v, j) => {
        body += `<td><input type="checkbox" ${v?'checked':''} data-role="${roleId}" data-section="${key}" data-perm="${j}"></td>`;
      });
      body += '</tr>';
    });
    body += '</tbody></table></div>';
    this.openModal('Матрица прав — ' + role.name, body,
      '<button class="btn btn-secondary" onclick="App.closeModal()">Закрыть</button><button class="btn btn-primary" onclick="App.closeModal();alert(\'Сохранено\')">Сохранить</button>');
  },

  bindSectionEvents(section) {
    const root = document.getElementById('mainContent');

    // Search
    root.querySelectorAll('[data-search]').forEach(inp => {
      inp.addEventListener('input', () => {
        this.filters.search[inp.dataset.search] = inp.value;
        this.navigate(this.section);
      });
    });

    // Tabs
    root.querySelectorAll('.tabs').forEach(tabs => this.bindTabs(tabs.parentElement || root));
    this.bindPeriodFilters(root, 'purchases');
    this.bindPeriodFilters(root, 'warehouseAdj');

    // Sales status change
    root.querySelectorAll('.order-status').forEach(sel => sel.addEventListener('change', e => {
      const order = this.data.orders.find(o => o.id === +e.target.dataset.id);
      order.status = e.target.value;
      this.saveStorage();
      this.navigate('sales');
    }));

    root.querySelectorAll('.order-detail').forEach(el => el.addEventListener('click', () => this.openOrderDetail(+el.dataset.id)));
    root.querySelectorAll('#addOrderBtn').forEach(btn => btn.addEventListener('click', () => this.openOrderForm()));

    // Purchases
    root.querySelectorAll('.purchase-status').forEach(sel => sel.addEventListener('change', e => {
      const p = this.data.purchases.find(x => x.id === +e.target.dataset.id);
      p.status = e.target.value;
      this.saveStorage();
      this.navigate('purchases');
    }));
    root.querySelectorAll('#addPurchaseBtn').forEach(btn => btn.addEventListener('click', () => this.openPurchaseForm()));

    // Production components
    root.querySelectorAll('.components-btn').forEach(btn => btn.addEventListener('click', () => this.openComponentsModal(+btn.dataset.id)));
    root.querySelectorAll('.stage-next').forEach(btn => btn.addEventListener('click', () => {
      const item = this.data.production.find(p => p.id === +btn.dataset.id);
      if (!item) return;
      item.components.forEach(c => { if (c.status === 'Отсутствует') c.status = 'В наличии'; });
      this.checkProductionStage(item.id);
      this.navigate('production');
    }));

    // Tasks kanban
    if (section === 'tasks') {
      this.initKanban();
      root.querySelectorAll('[data-kf]').forEach(btn => btn.addEventListener('click', () => {
        const key = btn.dataset.kf === 'product' ? 'kanbanProduct' : 'kanbanStage';
        this.filters[key] = btn.dataset.val;
        this.navigate('tasks');
      }));
      root.querySelectorAll('.task-detail').forEach(el => el.addEventListener('click', () => this.openTaskDetail(+el.dataset.id)));
      setTimeout(() => this.initCharts(), 100);
    }

    // Warehouse
    root.querySelectorAll('.buy-btn').forEach(btn => btn.addEventListener('click', () => {
      const wh = this.data.warehouse.find(w => w.name === btn.dataset.name);
      this.data.purchases.push({
        id: this.nextId(this.data.purchases),
        number: this.genNumber('ЗК-', this.data.purchases),
        supplier: wh?.supplier || 'Авто', sum: wh?.lastCost || 0,
        deliveryDate: this.today(), status: 'Заявка', date: this.today(),
      });
      this.saveStorage();
      this.toast('Заявка на закупку «' + btn.dataset.name + '» создана', 'success');
    }));
    root.querySelectorAll('#addAdjustmentBtn').forEach(btn => btn.addEventListener('click', () => this.openAdjustmentForm()));
    root.querySelectorAll('.del-adj').forEach(el => el.addEventListener('click', () => {
      this.confirm(null, () => { this.data.adjustments = this.data.adjustments.filter(a => a.id !== +el.dataset.id); this.saveStorage(); this.navigate('warehouse'); });
    }));

    // Catalog
    root.querySelectorAll('#addProductBtn').forEach(btn => btn.addEventListener('click', () => this.openProductForm()));
    root.querySelectorAll('#catalogDeleteBtn').forEach(btn => btn.addEventListener('click', () => {
      const ids = [...root.querySelectorAll('.catalog-check:checked')].map(c => +c.dataset.id);
      if (!ids.length) return alert('Выберите позиции');
      this.confirm(null, () => { this.data.catalog = this.data.catalog.filter(c => !ids.includes(c.id)); this.saveStorage(); this.navigate('catalog'); });
    }));
    root.querySelectorAll('#catalogCheckAll').forEach(el => el.addEventListener('change', e => {
      root.querySelectorAll('.catalog-check').forEach(c => c.checked = e.target.checked);
    }));

    // Analytics
    root.querySelectorAll('#analyticsSub').forEach(sel => sel.addEventListener('change', e => {
      root.querySelectorAll('[data-analytics]').forEach(p => p.classList.toggle('active', p.dataset.analytics === e.target.value));
      if (e.target.value === 'dashboard') setTimeout(() => this.initCharts(), 100);
    }));
    root.querySelectorAll('#addIncidentBtn').forEach(btn => btn.addEventListener('click', () => this.openIncidentForm()));
    root.querySelectorAll('.del-incident').forEach(el => el.addEventListener('click', () => {
      this.confirm(null, () => { this.data.incidents = this.data.incidents.filter(i => i.id !== +el.dataset.id); this.saveStorage(); this.navigate('analytics'); });
    }));
    root.querySelectorAll('.gantt-bar').forEach(bar => bar.addEventListener('click', () => {
      const p = this.data.production.find(x => x.id === +bar.dataset.id);
      if (p) this.openComponentsModal(p.id);
    }));
    if (section === 'analytics') setTimeout(() => this.initCharts(), 100);

    // Settings sub-nav
    root.querySelectorAll('[data-settings]').forEach(btn => btn.addEventListener('click', () => {
      root.querySelectorAll('[data-settings]').forEach(b => b.classList.remove('active'));
      root.querySelectorAll('[data-settings-panel]').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      root.querySelector(`[data-settings-panel="${btn.dataset.settings}"]`).classList.add('active');
    }));
    root.querySelectorAll('.role-matrix').forEach(el => el.addEventListener('click', () => this.openRoleMatrix(+el.dataset.id)));
    root.querySelectorAll('#addUserBtn').forEach(btn => btn.addEventListener('click', () => this.openUserForm()));
    root.querySelectorAll('.del-workplace').forEach(el => el.addEventListener('click', () => {
      this.confirm(null, () => { this.data.workplaces = this.data.workplaces.filter(w => w.id !== +el.dataset.id); this.saveStorage(); this.navigate('settings'); });
    }));
    root.querySelectorAll('.del-user').forEach(el => el.addEventListener('click', () => {
      this.confirm(null, () => { const u = this.data.users.find(x => x.id === +el.dataset.id); if (u) u.active = false; this.saveStorage(); this.navigate('settings'); });
    }));
    root.querySelectorAll('.del-cat').forEach(el => el.addEventListener('click', () => {
      this.confirm(null, () => { this.data.directories.categories = this.data.directories.categories.filter(c => c.name !== el.textContent); this.saveStorage(); this.navigate('settings'); });
    }));
    root.querySelectorAll('.del-field').forEach(el => el.addEventListener('click', () => {
      this.confirm(null, () => { this.data.customFields.splice(+el.dataset.idx, 1); this.saveStorage(); this.navigate('settings'); });
    }));
    root.querySelectorAll('[data-dir]').forEach(btn => btn.addEventListener('click', () => {
      root.querySelectorAll('[data-dir]').forEach(b => b.classList.remove('active'));
      root.querySelectorAll('[data-dir-panel]').forEach(p => p.style.display = 'none');
      btn.classList.add('active');
      const panel = root.querySelector(`[data-dir-panel="${btn.dataset.dir}"]`);
      if (panel) panel.style.display = 'block';
    }));
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
