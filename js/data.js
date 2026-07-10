/* Демо-данные ERP Р.рост */
const DEMO_DATA = {
  users: [
    { id: 1, login: 'admin', password: 'admin', name: 'Александр Иванов', role: 'Администратор', phone: '+7 999 111-00-01', active: true },
    { id: 2, login: 'manager', password: 'manager', name: 'Мария Петрова', role: 'Менеджер', phone: '+7 999 222-00-02', active: true },
    { id: 3, login: 'master', password: 'master', name: 'Валерий Смирнов', role: 'Мастер', phone: '+7 999 333-00-03', active: true },
    { id: 4, login: 'employee', password: 'employee', name: 'Ольга Козлова', role: 'Сотрудник', phone: '+7 999 444-00-04', active: true },
    { id: 5, login: 'accountant', password: 'accountant', name: 'Елена Соколова', role: 'Бухгалтер', phone: '+7 999 555-00-05', active: true },
  ],

  roles: [
    { id: 1, name: 'Администратор', users: 1, permissions: { sales: [1,1,1,1], purchases: [1,1,1,1], production: [1,1,1,1], tasks: [1,1,1,1], warehouse: [1,1,1,1], catalog: [1,1,1,1], analytics: [1,1,1,1], settings: [1,1,1,1] } },
    { id: 2, name: 'Менеджер', users: 1, permissions: { sales: [1,1,1,0], purchases: [1,1,0,0], production: [1,0,0,0], tasks: [1,1,0,0], warehouse: [1,0,0,0], catalog: [1,0,0,0], analytics: [1,0,0,0], settings: [0,0,0,0] } },
    { id: 3, name: 'Мастер', users: 1, permissions: { sales: [1,0,0,0], purchases: [1,0,0,0], production: [1,1,1,0], tasks: [1,1,1,0], warehouse: [1,1,0,0], catalog: [1,0,0,0], analytics: [1,0,0,0], settings: [0,0,0,0] } },
    { id: 4, name: 'Сотрудник', users: 1, permissions: { sales: [0,0,0,0], purchases: [0,0,0,0], production: [1,0,0,0], tasks: [1,1,0,0], warehouse: [1,0,0,0], catalog: [1,0,0,0], analytics: [0,0,0,0], settings: [0,0,0,0] } },
    { id: 5, name: 'Бухгалтер', users: 1, permissions: { sales: [1,0,0,0], purchases: [1,1,1,0], production: [0,0,0,0], tasks: [0,0,0,0], warehouse: [1,0,0,0], catalog: [1,0,0,0], analytics: [1,0,0,0], settings: [0,0,0,0] } },
  ],

  sections: ['Продажи','Закупки','Производство','Задания','Склад','Каталог','Аналитика','Настройки'],
  sectionKeys: ['sales','purchases','production','tasks','warehouse','catalog','analytics','settings'],

  stages: ['Чертёж','Закупки','ЧПУ','Каркас','ППУ','Кромочник','Присадка','Швейка','Обивка','Сборка','Упаковка'],

  salesStatuses: {
    request: ['Новая','На согласовании','Отклонена'],
    inwork: ['Подтверждён','В производстве','Частично готов'],
    shipping: ['Готов к отгрузке','В отгрузке'],
    done: ['Отгружен','Завершён']
  },

  salesStatusMap: {
    'Новая': 'request', 'На согласовании': 'request', 'Отклонена': 'request',
    'Подтверждён': 'inwork', 'В производстве': 'inwork', 'Частично готов': 'inwork',
    'Готов к отгрузке': 'shipping', 'В отгрузке': 'shipping',
    'Отгружен': 'done', 'Завершён': 'done'
  },

  orders: [
    { id: 1, date: '2026-07-01', number: 'ЗП-001', client: 'ООО «МебельПро»', manager: 'Мария Петрова', sum: 145000, shipDate: '2026-07-15', status: 'Новая',
      items: [{ product: 'Вешалка В-12', qty: 20, price: 4500 }, { product: 'Ключница К-05', qty: 10, price: 3200 }] },
    { id: 2, date: '2026-07-02', number: 'ЗП-002', client: 'ИП Сидоров', manager: 'Мария Петрова', sum: 89000, shipDate: '2026-07-18', status: 'На согласовании',
      items: [{ product: 'Обувница О-03', qty: 10, price: 8900 }] },
    { id: 3, date: '2026-06-28', number: 'ЗП-003', client: 'Магазин «Дом»', manager: 'Александр Иванов', sum: 234000, shipDate: '2026-07-12', status: 'Подтверждён' },
    { id: 4, date: '2026-06-25', number: 'ЗП-004', client: 'ООО «Стиль»', manager: 'Мария Петрова', sum: 178000, shipDate: '2026-07-10', status: 'В производстве' },
    { id: 5, date: '2026-06-20', number: 'ЗП-005', client: 'ИП Кузнецова', manager: 'Александр Иванов', sum: 67000, shipDate: '2026-07-08', status: 'Готов к отгрузке' },
    { id: 6, date: '2026-06-15', number: 'ЗП-006', client: 'ООО «Комфорт»', manager: 'Мария Петрова', sum: 312000, shipDate: '2026-07-05', status: 'В отгрузке' },
    { id: 7, date: '2026-06-10', number: 'ЗП-007', client: 'ИП Волков', manager: 'Александр Иванов', sum: 95000, shipDate: '2026-06-28', status: 'Отгружен' },
    { id: 8, date: '2026-06-05', number: 'ЗП-008', client: 'ООО «Уют»', manager: 'Мария Петрова', sum: 156000, shipDate: '2026-06-25', status: 'Завершён' },
  ],

  purchaseStatuses: ['Заявка','Ждёт оплаты','Оплачено','В пути','Частично получено','Получено всё'],

  purchases: [
    { id: 1, number: 'ЗК-001', supplier: 'ООО «ЛДСП-Трейд»', sum: 45000, deliveryDate: '2026-07-12', status: 'Заявка', date: '2026-07-08' },
    { id: 2, number: 'ЗК-002', supplier: 'ИП Ткани+', sum: 23000, deliveryDate: '2026-07-10', status: 'Ждёт оплаты', date: '2026-07-05' },
    { id: 3, number: 'ЗК-003', supplier: 'МетизПром', sum: 12000, deliveryDate: '2026-07-09', status: 'Оплачено', date: '2026-07-03' },
    { id: 4, number: 'ЗК-004', supplier: 'ФурнитураОпт', sum: 8700, deliveryDate: '2026-07-11', status: 'В пути', date: '2026-07-01' },
    { id: 5, number: 'ЗК-005', supplier: 'ООО «ЛДСП-Трейд»', sum: 34000, deliveryDate: '2026-07-07', status: 'Частично получено', date: '2026-06-28' },
    { id: 6, number: 'ЗК-006', supplier: 'ППУ-Снаб', sum: 56000, deliveryDate: '2026-06-30', status: 'Получено всё', date: '2026-06-20' },
    { id: 7, number: 'ЗК-007', supplier: 'ИП Ткани+', sum: 18900, deliveryDate: '2026-06-25', status: 'Получено всё', date: '2026-06-15' },
  ],

  production: [
    { id: 1, name: 'Вешалка В-12 белая', product: 'Вешалка В-12', sku: 'VH-12-W', recipient: 'ООО «МебельПро»', qty: 10, releaseDate: '2026-07-14', stage: 3, stageStatus: 'current', tab: 'inwork',
      components: [
        { name: 'ЛДСП 16мм белый', perUnit: 0.5, source: 'Склад', status: 'В наличии' },
        { name: 'Крючки металл', perUnit: 4, source: 'Склад', status: 'В наличии' },
        { name: 'Каркас вешалки', perUnit: 1, source: 'Производство', status: 'Требуется производство' },
      ]},
    { id: 2, name: 'Ключница К-05 дуб', product: 'Ключница К-05', sku: 'KL-05-O', recipient: 'ИП Сидоров', qty: 5, releaseDate: '2026-07-16', stage: 6, stageStatus: 'current', tab: 'inwork',
      components: [
        { name: 'ЛДСП 10мм дуб', perUnit: 0.3, source: 'Склад', status: 'В наличии' },
        { name: 'Крючки декор', perUnit: 5, source: 'Склад', status: 'В наличии' },
        { name: 'Ткань обивочная', perUnit: 0.2, source: 'Склад', status: 'Отсутствует' },
      ]},
    { id: 3, name: 'Обувница О-03 серая', product: 'Обувница О-03', sku: 'OB-03-G', recipient: 'Магазин «Дом»', qty: 8, releaseDate: '2026-07-10', stage: 10, stageStatus: 'current', tab: 'inwork',
      components: [
        { name: 'ЛДСП 16мм серый', perUnit: 1.2, source: 'Склад', status: 'В наличии' },
        { name: 'ППУ сиденье', perUnit: 1, source: 'Производство', status: 'В наличии' },
      ]},
    { id: 4, name: 'Пуф П-01 бежевый', product: 'Пуф П-01', sku: 'PF-01-B', recipient: 'ООО «Стиль»', qty: 3, releaseDate: '2026-07-05', stage: 11, stageStatus: 'done', tab: 'done',
      components: [
        { name: 'Каркас пуфа', perUnit: 1, source: 'Производство', status: 'В наличии' },
        { name: 'Ткань бежевая', perUnit: 1.5, source: 'Склад', status: 'В наличии' },
      ]},
  ],

  kanbanTasks: [
    { id: 1, title: 'Вешалка В-12 × 10', product: 'Вешалки', stage: 'ЧПУ', column: 'new', assignee: 'Валерий Смирнов', shipDate: '2026-07-15' },
    { id: 2, title: 'Ключница К-05 × 5', product: 'Ключницы', stage: 'Кромочник', column: 'inwork', assignee: 'Ольга Козлова', shipDate: '2026-07-18' },
    { id: 3, title: 'Обувница О-03 × 8', product: 'Обувницы', stage: 'Сборка', column: 'inwork', assignee: 'Валерий Смирнов', shipDate: '2026-07-10' },
    { id: 4, title: 'Пуф П-01 × 3', product: 'Пуфы', stage: 'Упаковка', column: 'done', assignee: 'Ольга Козлова', shipDate: '2026-07-05', readyDate: '2026-07-04', duration: '3д 4ч', sum: 45000 },
    { id: 5, title: 'Вешалка В-08 × 6', product: 'Вешалки', stage: 'Обивка', column: 'shipping', assignee: 'Валерий Смирнов', shipDate: '2026-07-08' },
    { id: 6, title: 'Ключница К-03 × 12', product: 'Ключницы', stage: 'Чертёж', column: 'new', assignee: 'Ольга Козлова', shipDate: '2026-07-20' },
  ],

  warehouse: [
    { id: 1, name: 'ЛДСП 16мм белый', sku: 'LDSP-16-W', category: 'Материалы', supplier: 'ООО «ЛДСП-Трейд»', lastCost: 1200, stockCost: 48000, expected: 20, inStock: 40, reserved: 10, minStock: 5, type: 'materials' },
    { id: 2, name: 'ЛДСП 16мм дуб', sku: 'LDSP-16-O', category: 'Материалы', supplier: 'ООО «ЛДСП-Трейд»', lastCost: 1350, stockCost: 27000, expected: 0, inStock: 20, reserved: 5, minStock: 3, type: 'materials' },
    { id: 3, name: 'Каркас вешалки', sku: 'KR-VH-12', category: 'Полуфабрикаты', supplier: '—', lastCost: 450, stockCost: 4500, expected: 0, inStock: 10, reserved: 8, minStock: 2, type: 'semi' },
    { id: 4, name: 'Вешалка В-12', sku: 'VH-12', category: 'Продукция', supplier: '—', lastCost: 0, stockCost: 0, expected: 0, inStock: 0, reserved: 0, minStock: 0, type: 'product' },
    { id: 5, name: 'Ткань обивочная серая', sku: 'TK-GR', category: 'Материалы', supplier: 'ИП Ткани+', lastCost: 890, stockCost: 8900, expected: 15, inStock: 5, reserved: 3, minStock: 10, type: 'materials' },
    { id: 6, name: 'ППУ сиденье 40×40', sku: 'PPU-40', category: 'Полуфабрикаты', supplier: 'ППУ-Снаб', lastCost: 320, stockCost: 6400, expected: 0, inStock: 20, reserved: 4, minStock: 5, type: 'semi' },
  ],

  adjustments: [
    { id: 1, number: 'КР-001', date: '2026-07-05', reason: 'Инвентаризация', description: 'Недостача при пересчёте', items: [
      { product: 'ЛДСП 16мм белый', change: -2, after: 38, unitCost: 1200, cost: -2400 }
    ], total: -2400 },
    { id: 2, number: 'КР-002', date: '2026-07-01', reason: 'Брак', description: 'Повреждение при перемещении', items: [
      { product: 'Ткань обивочная серая', change: -3, after: 5, unitCost: 890, cost: -2670 }
    ], total: -2670 },
  ],

  catalog: [
    { id: 1, name: 'Вешалка В-12', sku: 'VH-12', category: 'Вешалки', price: 4500, cost: 2800, prodTime: '2д', processType: 'Стандартный', type: 'product' },
    { id: 2, name: 'Ключница К-05', sku: 'KL-05', category: 'Ключницы', price: 3200, cost: 1900, prodTime: '1.5д', processType: 'Стандартный', type: 'product' },
    { id: 3, name: 'Обувница О-03', sku: 'OB-03', category: 'Обувницы', price: 8900, cost: 5200, prodTime: '3д', processType: 'Расширенный', type: 'product' },
    { id: 4, name: 'Пуф П-01', sku: 'PF-01', category: 'Пуфы', price: 6500, cost: 3800, prodTime: '2.5д', processType: 'Стандартный', type: 'product' },
    { id: 5, name: 'ЛДСП 16мм белый', sku: 'LDSP-16-W', category: 'Материалы', price: 0, cost: 1200, prodTime: '—', processType: '—', type: 'materials' },
    { id: 6, name: 'Каркас вешалки', sku: 'KR-VH-12', category: 'Полуфабрикаты', price: 0, cost: 450, prodTime: '4ч', processType: 'ЧПУ→Каркас', type: 'semi' },
  ],

  productCategories: ['Вешалки','Ключницы','Обувницы','Пуфы','Материалы','Полуфабрикаты'],

  incidents: [
    { id: 1, date: '2026-07-03', type: 'Брак', product: 'Ключница К-05', employee: 'Ольга Козлова', description: 'Скол на кромке ЛДСП', status: 'В работе' },
    { id: 2, date: '2026-06-28', type: 'Рекламация', product: 'Вешалка В-12', employee: 'Мария Петрова', description: 'Клиент: несовпадение цвета', status: 'Закрыт' },
  ],

  workplaces: [
    { id: 1, name: 'Чертёж', weeklyLimit: 40, hourlyRate: 500, allowDistribution: true, allowWithoutComponents: false, responsible: 'Александр Иванов', schedule: 'Пн-Пт 9:00-18:00' },
    { id: 2, name: 'Закупки', weeklyLimit: 20, hourlyRate: 400, allowDistribution: true, allowWithoutComponents: true, responsible: 'Мария Петрова', schedule: 'Пн-Пт 9:00-18:00' },
    { id: 3, name: 'ЧПУ', weeklyLimit: 40, hourlyRate: 600, allowDistribution: true, allowWithoutComponents: false, responsible: 'Валерий Смирнов', schedule: 'Пн-Пт 8:00-17:00' },
    { id: 4, name: 'Каркас', weeklyLimit: 40, hourlyRate: 550, allowDistribution: true, allowWithoutComponents: false, responsible: 'Валерий Смирнов', schedule: 'Пн-Пт 8:00-17:00' },
    { id: 5, name: 'ППУ', weeklyLimit: 30, hourlyRate: 500, allowDistribution: false, allowWithoutComponents: false, responsible: 'Ольга Козлова', schedule: 'Пн-Пт 9:00-18:00' },
    { id: 6, name: 'Кромочник', weeklyLimit: 35, hourlyRate: 450, allowDistribution: true, allowWithoutComponents: false, responsible: 'Ольга Козлова', schedule: 'Пн-Пт 9:00-18:00' },
    { id: 7, name: 'Присадка', weeklyLimit: 35, hourlyRate: 450, allowDistribution: true, allowWithoutComponents: false, responsible: 'Валерий Смирнов', schedule: 'Пн-Пт 8:00-17:00' },
    { id: 8, name: 'Швейка', weeklyLimit: 40, hourlyRate: 500, allowDistribution: true, allowWithoutComponents: false, responsible: 'Ольга Козлова', schedule: 'Пн-Пт 9:00-18:00' },
    { id: 9, name: 'Обивка', weeklyLimit: 40, hourlyRate: 550, allowDistribution: true, allowWithoutComponents: false, responsible: 'Ольга Козлова', schedule: 'Пн-Пт 9:00-18:00' },
    { id: 10, name: 'Сборка', weeklyLimit: 40, hourlyRate: 500, allowDistribution: true, allowWithoutComponents: false, responsible: 'Валерий Смирнов', schedule: 'Пн-Пт 8:00-17:00' },
    { id: 11, name: 'Упаковка', weeklyLimit: 30, hourlyRate: 400, allowDistribution: true, allowWithoutComponents: true, responsible: 'Ольга Козлова', schedule: 'Пн-Пт 9:00-18:00' },
  ],

  company: {
    name: 'ООО «Р.рост»',
    reserveDays: 7,
    defaultDelivery: 14,
    currency: 'RUB',
    timezone: 'Europe/Moscow',
    internalBarcode: true,
    arbitraryOrder: false,
    showShipDateInKanban: true,
  },

  integrations: {
    active: [
      { name: 'Telegram-бот', status: 'connected' },
      { name: 'Яндекс.Диск', status: 'connected' },
    ],
    available: [
      { name: 'Ozon', status: 'available' },
      { name: 'Wildberries', status: 'available' },
      { name: '1С', status: 'available' },
      { name: 'МойСклад', status: 'available' },
      { name: 'WhatsApp', status: 'available' },
      { name: 'Почта (IMAP/SMTP)', status: 'available' },
    ],
  },

  directories: {
    categories: [
      { name: 'Вешалки', desc: 'Настенные вешалки' },
      { name: 'Ключницы', desc: 'Настенные ключницы' },
      { name: 'Обувницы', desc: 'Обувницы и банкетки' },
      { name: 'Пуфы', desc: 'Мягкая мебель' },
      { name: 'Материалы', desc: 'Сырьё и комплектующие' },
    ],
    units: [
      { name: 'Штука', short: 'шт', default: true },
      { name: 'Метр', short: 'м', default: false },
      { name: 'Квадратный метр', short: 'м²', default: false },
      { name: 'Килограмм', short: 'кг', default: false },
    ],
    suppliers: [
      { name: 'ООО «ЛДСП-Трейд»', contact: 'Иванов П.С.', phone: '+7 495 111-22-33', email: 'order@ldsp.ru', deliveryDays: 7, comment: 'Основной поставщик ЛДСП' },
      { name: 'ИП Ткани+', contact: 'Петрова А.В.', phone: '+7 916 444-55-66', email: 'info@tkani.ru', deliveryDays: 5, comment: 'Ткани обивочные' },
    ],
    clients: [
      { name: 'ООО «МебельПро»', email: 'buy@mebelpro.ru', phone: '+7 495 777-88-99', address: 'г. Москва, ул. Промышленная, 15', comment: 'Крупный оптовик', notifyChannel: 'Email' },
      { name: 'ИП Сидоров', email: 'sidorov@mail.ru', phone: '+7 903 123-45-67', address: 'г. Москва', comment: '', notifyChannel: 'Telegram' },
    ],
  },

  customFields: [
    { section: 'Продажи', name: 'Источник заказа', type: 'Выпадающий список', required: false, values: 'Сайт\nТелефон\nМаркетплейс\nПовторный' },
    { section: 'Каталог', name: 'Цвет RAL', type: 'Текстовое', required: false, values: '' },
  ],

  aiTexts: {
    dashboard: 'Продажи выросли на 12% за неделю. Рекомендуется ускорить производство вешалок — 3 заказа ожидают отгрузки. Закупка ткани обивочной просрочена на 2 дня.',
    production: 'Узкое место: участок «Кромочник» — загрузка 95%. Рекомендуется перераспределить задание К-05 на следующую смену.',
    purchases: 'Поставщик «ИП Ткани+» задерживает поставки в среднем на 3 дня. Рассмотрите альтернативного поставщика для тканей.',
    finance: 'Маржинальность снизилась на 2% из-за роста цен на ЛДСП. Рекомендуется пересмотреть цены на обувницы.',
    task: 'Задание выполнено на 15% быстрее плана. Основная экономия — на этапе «Сборка». Рекомендуется зафиксировать лучшие практики.',
    gantt: 'Обнаружено отставание по заданию «Ключница К-05» на этапе «Кромочник». Рекомендуется переназначить на Валерия Смирнова.',
    report: 'Расход ДСП за неделю выше среднего на 18%. Основной потребитель — участок ЧПУ (Валерий Смирнов).',
  },

  periodFilters: ['Сегодня','Вчера','Эта неделя','Прошлая неделя','Последние 7 дней','Этот месяц','Прошлый месяц','Последние 30 дней','Этот квартал','Этот год','Выбрать диапазон'],
};
