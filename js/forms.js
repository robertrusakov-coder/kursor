/* Р.рост ERP — формы, сохранение, уведомления */
Object.assign(App, {
  STORAGE_KEY: 'rrost_erp_v1',

  loadStorage() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) this.data = JSON.parse(saved);
    } catch (e) { /* use demo data */ }
  },

  saveStorage() {
    try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch (e) { /* ignore */ }
  },

  toast(msg, type = '') {
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    el.textContent = msg;
    document.getElementById('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), 3000);
  },

  nextId(arr) { return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1; },

  today() { return new Date().toISOString().slice(0, 10); },

  genNumber(prefix, arr) {
    const nums = arr.map(x => parseInt((x.number || '').replace(/\D/g, '')) || 0);
    const n = (nums.length ? Math.max(...nums) : 0) + 1;
    return prefix + String(n).padStart(3, '0');
  },

  /* --- ФОРМА ЗАКАЗА --- */
  openOrderForm(editId) {
    const order = editId ? this.data.orders.find(o => o.id === editId) : null;
    const items = order?.items || [{ product: '', qty: 1, price: 0 }];
    const clients = this.data.directories.clients.map(c => c.name);
    const products = this.data.catalog.filter(c => c.type === 'product');

    let body = `<div class="form-row">
      <div class="form-group"><label>Клиент</label>
        <select id="of_client">${clients.map(c => `<option${order?.client===c?' selected':''}>${c}</option>`).join('')}<option>Новый клиент</option></select></div>
      <div class="form-group"><label>Дата отгрузки</label><input type="date" id="of_ship" value="${order?.shipDate || ''}"></div></div>
      <div class="table-wrap items-table"><table><thead><tr><th>Продукт</th><th>Кол-во</th><th>Цена</th><th>Сумма</th><th></th></tr></thead>
      <tbody id="of_items">${items.map((it, i) => this.orderItemRow(products, it, i)).join('')}</tbody></table></div>
      <button class="btn btn-secondary btn-sm" id="of_addItem" style="margin-top:8px">+ Добавить позицию</button>
      <div class="form-total" id="of_total">Итого: 0 ₽</div>`;

    this.openModal(order ? 'Редактировать заказ' : 'Новый заказ', body,
      `<button class="btn btn-secondary" onclick="App.closeModal()">Отмена</button>
       <button class="btn btn-primary" id="of_save">Сохранить</button>`);

    const recalc = () => {
      let sum = 0;
      document.querySelectorAll('#of_items tr').forEach(row => {
        const qty = +row.querySelector('.oi_qty')?.value || 0;
        const price = +row.querySelector('.oi_price')?.value || 0;
        const lineSum = qty * price;
        const sumEl = row.querySelector('.oi_sum');
        if (sumEl) sumEl.textContent = this.fmtMoney(lineSum);
        sum += lineSum;
      });
      document.getElementById('of_total').textContent = 'Итого: ' + this.fmtMoney(sum);
      return sum;
    };

    document.getElementById('of_addItem').onclick = () => {
      document.getElementById('of_items').insertAdjacentHTML('beforeend', this.orderItemRow(products, {}, document.querySelectorAll('#of_items tr').length));
      this.bindOrderItemEvents(recalc);
    };
    this.bindOrderItemEvents(recalc);
    recalc();

    document.getElementById('of_save').onclick = () => {
      const sum = recalc();
      const rows = [...document.querySelectorAll('#of_items tr')];
      const orderItems = rows.map(r => ({
        product: r.querySelector('.oi_product').value,
        qty: +r.querySelector('.oi_qty').value,
        price: +r.querySelector('.oi_price').value,
      })).filter(it => it.product);

      const payload = {
        client: document.getElementById('of_client').value,
        shipDate: document.getElementById('of_ship').value || this.today(),
        sum, items: orderItems,
        manager: this.user.name, date: order?.date || this.today(),
        status: order?.status || 'Новая',
      };

      if (order) Object.assign(order, payload);
      else this.data.orders.push({ id: this.nextId(this.data.orders), number: this.genNumber('ЗП-', this.data.orders), ...payload });

      this.saveStorage();
      this.closeModal();
      this.toast('Заказ сохранён', 'success');
      this.navigate('sales');
    };
  },

  orderItemRow(products, it, idx) {
    const opts = products.map(p => `<option value="${p.name}" data-price="${p.price}"${it.product===p.name?' selected':''}>${p.name}</option>`).join('');
    return `<tr data-idx="${idx}"><td><select class="oi_product">${opts}</select></td>
      <td><input type="number" class="oi_qty" value="${it.qty||1}" min="1"></td>
      <td><input type="number" class="oi_price" value="${it.price||0}" min="0"></td>
      <td class="oi_sum">0 ₽</td>
      <td><button class="btn-icon oi_del" title="Удалить">✕</button></td></tr>`;
  },

  bindOrderItemEvents(recalc) {
    document.querySelectorAll('.oi_product').forEach(sel => {
      sel.onchange = () => {
        const price = sel.selectedOptions[0]?.dataset.price || 0;
        sel.closest('tr').querySelector('.oi_price').value = price;
        recalc();
      };
    });
    document.querySelectorAll('.oi_qty, .oi_price').forEach(inp => inp.oninput = recalc);
    document.querySelectorAll('.oi_del').forEach(btn => btn.onclick = () => {
      btn.closest('tr').remove();
      recalc();
    });
  },

  openOrderDetail(id) {
    const o = this.data.orders.find(x => x.id === id);
    if (!o) return;
    let body = `<p><strong>Номер:</strong> ${o.number}</p><p><strong>Клиент:</strong> ${o.client}</p>
      <p><strong>Менеджер:</strong> ${o.manager}</p><p><strong>Дата:</strong> ${o.date}</p>
      <p><strong>Отгрузка:</strong> ${o.shipDate}</p><p><strong>Статус:</strong> ${this.badge(o.status)}</p>`;
    if (o.items?.length) {
      body += `<div class="table-wrap" style="margin-top:12px"><table><thead><tr><th>Продукт</th><th>Кол-во</th><th>Цена</th><th>Сумма</th></tr></thead><tbody>
        ${o.items.map(it => `<tr><td>${it.product}</td><td>${it.qty}</td><td>${this.fmtMoney(it.price)}</td><td>${this.fmtMoney(it.qty*it.price)}</td></tr>`).join('')}
      </tbody></table></div>`;
    }
    body += `<div class="form-total">Итого: ${this.fmtMoney(o.sum)}</div>`;
    this.openModal('Заказ ' + o.number, body,
      `<button class="btn btn-secondary" onclick="App.closeModal()">Закрыть</button>
       ${this.can('sales','edit') ? `<button class="btn btn-primary" onclick="App.closeModal();App.openOrderForm(${id})">Редактировать</button>` : ''}`);
  },

  /* --- ФОРМА ЗАКУПКИ --- */
  openPurchaseForm() {
    const suppliers = this.data.directories.suppliers.map(s => s.name);
    let body = `<div class="form-row">
      <div class="form-group"><label>Поставщик</label><select id="pf_supplier">${suppliers.map(s=>`<option>${s}</option>`).join('')}</select></div>
      <div class="form-group"><label>Дата поставки</label><input type="date" id="pf_delivery"></div></div>
      <div class="table-wrap items-table"><table><thead><tr><th>Товар</th><th>Кол-во</th><th>Цена</th><th>Сумма</th><th></th></tr></thead>
      <tbody id="pf_items"><tr><td><select class="pi_product">${this.data.warehouse.map(w=>`<option data-price="${w.lastCost}">${w.name}</option>`).join('')}</select></td>
        <td><input type="number" class="pi_qty" value="1" min="1"></td><td><input type="number" class="pi_price" value="0" min="0"></td><td class="pi_sum">0 ₽</td>
        <td><button class="btn-icon pi_del">✕</button></td></tr></tbody></table></div>
      <button class="btn btn-secondary btn-sm" id="pf_addItem" style="margin-top:8px">+ Добавить позицию</button>
      <div class="form-total" id="pf_total">Итого: 0 ₽</div>`;

    this.openModal('Новая закупка', body,
      `<button class="btn btn-secondary" onclick="App.closeModal()">Отмена</button><button class="btn btn-primary" id="pf_save">Сохранить</button>`);

    const recalc = () => {
      let sum = 0;
      document.querySelectorAll('#pf_items tr').forEach(row => {
        const ls = (+row.querySelector('.pi_qty').value) * (+row.querySelector('.pi_price').value);
        row.querySelector('.pi_sum').textContent = this.fmtMoney(ls);
        sum += ls;
      });
      document.getElementById('pf_total').textContent = 'Итого: ' + this.fmtMoney(sum);
      return sum;
    };

    const bindPi = () => {
      document.querySelectorAll('.pi_product').forEach(sel => sel.onchange = () => {
        sel.closest('tr').querySelector('.pi_price').value = sel.selectedOptions[0]?.dataset.price || 0;
        recalc();
      });
      document.querySelectorAll('.pi_qty, .pi_price').forEach(i => i.oninput = recalc);
      document.querySelectorAll('.pi_del').forEach(b => b.onclick = () => { b.closest('tr').remove(); recalc(); });
    };

    document.getElementById('pf_addItem').onclick = () => {
      document.getElementById('pf_items').insertAdjacentHTML('beforeend',
        `<tr><td><select class="pi_product">${this.data.warehouse.map(w=>`<option data-price="${w.lastCost}">${w.name}</option>`).join('')}</select></td>
         <td><input type="number" class="pi_qty" value="1" min="1"></td><td><input type="number" class="pi_price" value="0"></td><td class="pi_sum">0 ₽</td><td><button class="btn-icon pi_del">✕</button></td></tr>`);
      bindPi(); recalc();
    };
    bindPi();
    document.querySelector('.pi_product').dispatchEvent(new Event('change'));
    recalc();

    document.getElementById('pf_save').onclick = () => {
      this.data.purchases.push({
        id: this.nextId(this.data.purchases),
        number: this.genNumber('ЗК-', this.data.purchases),
        supplier: document.getElementById('pf_supplier').value,
        sum: recalc(),
        deliveryDate: document.getElementById('pf_delivery').value || this.today(),
        status: 'Заявка', date: this.today(),
      });
      this.saveStorage();
      this.closeModal();
      this.toast('Закупка создана', 'success');
      this.navigate('purchases');
    };
  },

  /* --- КОРРЕКТИРОВКА --- */
  openAdjustmentForm() {
    let body = `<div class="form-row">
      <div class="form-group"><label>Номер</label><input id="af_num" value="${this.genNumber('КР-', this.data.adjustments)}"></div>
      <div class="form-group"><label>Дата</label><input type="date" id="af_date" value="${this.today()}"></div></div>
      <div class="form-row"><div class="form-group"><label>Причина</label><select id="af_reason"><option>Инвентаризация</option><option>Брак</option><option>Списание</option><option>Излишки</option></select></div>
      <div class="form-group"><label>Описание</label><input id="af_desc"></div></div>
      <div class="table-wrap items-table"><table><thead><tr><th>Товар</th><th>Изменение (+/-)</th><th>₽/ед.</th><th>Сумма</th><th></th></tr></thead>
      <tbody id="af_items"><tr><td><select class="ai_product">${this.data.warehouse.map(w=>`<option data-stock="${w.inStock}" data-cost="${w.lastCost}">${w.name}</option>`).join('')}</select></td>
        <td><input type="number" class="ai_change" value="-1"></td><td><input type="number" class="ai_cost" value="0"></td><td class="ai_sum">0 ₽</td><td><button class="btn-icon ai_del">✕</button></td></tr></tbody></table></div>
      <button class="btn btn-secondary btn-sm" id="af_addItem" style="margin-top:8px">+ Добавить позицию</button>
      <div class="form-total" id="af_total">Итого: 0 ₽</div>`;

    this.openModal('Новая корректировка', body,
      `<button class="btn btn-secondary" onclick="App.closeModal()">Отмена</button><button class="btn btn-primary" id="af_save">Сохранить</button>`);

    const recalc = () => {
      let total = 0;
      document.querySelectorAll('#af_items tr').forEach(row => {
        const ch = +row.querySelector('.ai_change').value;
        const cost = +row.querySelector('.ai_cost').value;
        const ls = ch * cost;
        row.querySelector('.ai_sum').textContent = this.fmtMoney(ls);
        total += ls;
      });
      document.getElementById('af_total').textContent = 'Итого: ' + this.fmtMoney(total);
      return total;
    };

    const bindAi = () => {
      document.querySelectorAll('.ai_product').forEach(sel => sel.onchange = () => {
        const opt = sel.selectedOptions[0];
        sel.closest('tr').querySelector('.ai_cost').value = opt?.dataset.cost || 0;
        recalc();
      });
      document.querySelectorAll('.ai_change, .ai_cost').forEach(i => i.oninput = recalc);
      document.querySelectorAll('.ai_del').forEach(b => b.onclick = () => { b.closest('tr').remove(); recalc(); });
    };

    document.getElementById('af_addItem').onclick = () => {
      document.getElementById('af_items').insertAdjacentHTML('beforeend',
        `<tr><td><select class="ai_product">${this.data.warehouse.map(w=>`<option data-stock="${w.inStock}" data-cost="${w.lastCost}">${w.name}</option>`).join('')}</select></td>
         <td><input type="number" class="ai_change" value="1"></td><td><input type="number" class="ai_cost" value="0"></td><td class="ai_sum">0 ₽</td><td><button class="btn-icon ai_del">✕</button></td></tr>`);
      bindAi(); recalc();
    };
    bindAi();
    document.querySelector('.ai_product').dispatchEvent(new Event('change'));
    recalc();

    document.getElementById('af_save').onclick = () => {
      const items = [...document.querySelectorAll('#af_items tr')].map(row => {
        const name = row.querySelector('.ai_product').value;
        const change = +row.querySelector('.ai_change').value;
        const unitCost = +row.querySelector('.ai_cost').value;
        const wh = this.data.warehouse.find(w => w.name === name);
        if (wh) wh.inStock += change;
        return { product: name, change, after: wh?.inStock || 0, unitCost, cost: change * unitCost };
      });
      this.data.adjustments.push({
        id: this.nextId(this.data.adjustments),
        number: document.getElementById('af_num').value,
        date: document.getElementById('af_date').value,
        reason: document.getElementById('af_reason').value,
        description: document.getElementById('af_desc').value,
        items, total: recalc(),
      });
      this.saveStorage();
      this.closeModal();
      this.toast('Корректировка сохранена', 'success');
      this.navigate('warehouse');
    };
  },

  /* --- ПОЛЬЗОВАТЕЛЬ --- */
  openUserForm() {
    const roles = this.data.roles.map(r => r.name);
    const body = `<div class="form-row"><div class="form-group"><label>Логин</label><input id="uf_login"></div>
      <div class="form-group"><label>Имя</label><input id="uf_name"></div></div>
      <div class="form-row"><div class="form-group"><label>Телефон</label><input id="uf_phone"></div>
      <div class="form-group"><label>Роль</label><select id="uf_role">${roles.map(r=>`<option>${r}</option>`).join('')}</select></div></div>
      <div class="form-group"><label>Пароль</label><input type="password" id="uf_pass"></div>`;

    this.openModal('Новый пользователь', body,
      `<button class="btn btn-secondary" onclick="App.closeModal()">Отмена</button><button class="btn btn-primary" id="uf_save">Сохранить</button>`);

    document.getElementById('uf_save').onclick = () => {
      this.data.users.push({
        id: this.nextId(this.data.users),
        login: document.getElementById('uf_login').value,
        name: document.getElementById('uf_name').value,
        phone: document.getElementById('uf_phone').value,
        role: document.getElementById('uf_role').value,
        password: document.getElementById('uf_pass').value || '1234',
        active: true,
      });
      this.saveStorage();
      this.closeModal();
      this.toast('Пользователь добавлен', 'success');
      this.navigate('settings');
    };
  },

  /* --- ИНЦИДЕНТ --- */
  openIncidentForm() {
    const body = `<div class="form-row"><div class="form-group"><label>Тип</label><select id="if_type"><option>Брак</option><option>Поломка</option><option>Ошибка</option><option>Рекламация</option></select></div>
      <div class="form-group"><label>Дата</label><input type="date" id="if_date" value="${this.today()}"></div></div>
      <div class="form-row"><div class="form-group"><label>Продукт</label><select id="if_product">${this.data.catalog.filter(c=>c.type==='product').map(c=>`<option>${c.name}</option>`).join('')}</select></div>
      <div class="form-group"><label>Сотрудник</label><select id="if_emp">${this.data.users.filter(u=>u.active).map(u=>`<option>${u.name}</option>`).join('')}</select></div></div>
      <div class="form-group"><label>Описание</label><textarea id="if_desc" rows="3"></textarea></div>`;

    this.openModal('Новый инцидент', body,
      `<button class="btn btn-secondary" onclick="App.closeModal()">Отмена</button><button class="btn btn-primary" id="if_save">Сохранить</button>`);

    document.getElementById('if_save').onclick = () => {
      this.data.incidents.push({
        id: this.nextId(this.data.incidents),
        date: document.getElementById('if_date').value,
        type: document.getElementById('if_type').value,
        product: document.getElementById('if_product').value,
        employee: document.getElementById('if_emp').value,
        description: document.getElementById('if_desc').value,
        status: 'В работе',
      });
      this.saveStorage();
      this.closeModal();
      this.toast('Инцидент добавлен', 'success');
      this.navigate('analytics');
    };
  },

  /* --- ПРОИЗВОДСТВО: автопереход этапа --- */
  checkProductionStage(prodId) {
    const item = this.data.production.find(p => p.id === prodId);
    if (!item || item.tab === 'done') return;
    const allReady = item.components.every(c => c.status === 'В наличии');
    const blocked = item.components.some(c => c.status === 'Требуется производство');
    if (blocked) return;
    if (allReady && item.stage < this.data.stages.length - 1) {
      item.stage++;
      this.toast(`«${item.name}» → этап «${this.data.stages[item.stage]}»`, 'success');
    } else if (allReady && item.stage >= this.data.stages.length - 1) {
      item.tab = 'done';
      item.stage = this.data.stages.length - 1;
      this.toast(`«${item.name}» готово!`, 'success');
    }
    this.saveStorage();
  },

  createProductionTask(name, sku) {
    const id = this.nextId(this.data.production);
    this.data.production.push({
      id, name, product: name, sku: sku || 'SF-' + id,
      recipient: 'Склад', qty: 1, releaseDate: this.today(),
      stage: 0, tab: 'inwork',
      components: [{ name: 'Материал базовый', perUnit: 1, source: 'Склад', status: 'В наличии' }],
    });
    this.saveStorage();
    this.toast('Задание на производство создано', 'success');
  },
});

/* Переопределение init для загрузки данных */
const _origInit = App.init.bind(App);
App.init = function() {
  this.loadStorage();
  _origInit();
};
