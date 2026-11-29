const ADMIN_DASHBOARD_REFRESH_MS = 20000;
const BOARD_VISIBLE_CARD_LIMIT = 12;
const SCHEDULE_DUE_SOON_WINDOW_MS = 45 * 60 * 1000;
const ADMIN_RUNTIME_CONFIG =
  typeof window === "object" && window.TOKYO_SITE_CONFIG ? window.TOKYO_SITE_CONFIG : {};
const ADMIN_APP_BRANDING = Object.freeze(ADMIN_RUNTIME_CONFIG.appBranding || {});
const ADMIN_RESTAURANT_BRAND = Object.freeze(ADMIN_RUNTIME_CONFIG.restaurantBrand || {});
const ADMIN_SITE_APPEARANCE = Object.freeze(ADMIN_RUNTIME_CONFIG.siteAppearance || {});
const ADMIN_ASSETS = Object.freeze(ADMIN_RUNTIME_CONFIG.assets || {});
const ADMIN_IDENTIFIERS = Object.freeze(ADMIN_RUNTIME_CONFIG.identifiers || {});
const ADMIN_BRANDING = Object.freeze(ADMIN_RUNTIME_CONFIG.adminBranding || {});
const ADMIN_DEFAULT_ADDRESS = Object.freeze(ADMIN_APP_BRANDING.defaultAddress || {});
const ADMIN_STORAGE_KEYS = Object.freeze(ADMIN_IDENTIFIERS.storageKeys || {});
const ADMIN_THEME_STORAGE_KEY = ADMIN_STORAGE_KEYS.adminTheme || "tokyo_admin_theme";
const ADMIN_THEME_DEFAULT = "light";
const ADMIN_THEME_OPTIONS = new Set(["light", "dark"]);
const PUBLIC_SITE_LAYOUT_OPTIONS = Object.freeze([
  { key: "MODERN", label: "MODERN", helper: "Tokyo atual, banner grande, categorias horizontais e cards modernos." },
  { key: "CATÁLOGO", label: "CATÁLOGO", helper: "Menu lateral, produtos em lista e navegacao rápida." },
  { key: "PREMIUM", label: "PREMIUM", helper: "Banner maior, fotos maiores e acabamento visual mais sofisticado." },
]);
const PUBLIC_SITE_THEME_OPTIONS = Object.freeze([
  { key: "LIGHT", label: "Tema Claro" },
  { key: "DARK", label: "Tema Escuro" },
  { key: "AUTO", label: "Tema Automático" },
]);
const ORDER_STATUSES = [
  "Recebido",
  "Aceito",
  "Em preparo",
  "Pronto",
  "Saiu para entrega",
  "Entregue",
  "Retirada concluida",
  "Cancelado",
];
const LEGACY_FINALIZED_STATUS = "Finalizado";
const FINAL_ORDER_STATUSES = new Set(["Entregue", "Retirada concluida", "Cancelado"]);
const CUSTOMER_CRM_TAG_OPTIONS = [
  { key: "", label: "Todas as tags" },
  { key: "vip", label: "VIP" },
  { key: "recorrente", label: "Recorrente" },
  { key: "atencao", label: "Atenção" },
  { key: "bloqueado", label: "Bloqueado" },
];
const CUSTOMER_CRM_INACTIVE_FILTERS = [
  { key: "", label: "Qualquer recencia" },
  { key: "15", label: "Sem comprar ha 15 dias" },
  { key: "30", label: "Sem comprar ha 30 dias" },
  { key: "60", label: "Sem comprar ha 60 dias" },
  { key: "90", label: "Sem comprar ha 90 dias" },
];
const CUSTOMER_CRM_SORT_OPTIONS = [
  { key: "recent", label: "Última compra" },
  { key: "spend-desc", label: "Maior gasto" },
  { key: "orders-desc", label: "Mais pedidos" },
  { key: "lapsed-desc", label: "Mais tempo sem compra" },
];
const RESTAURANT_NAV_SECTIONS = Object.freeze([
  { key: "dashboard", label: "Painel", helper: "Resumo do turno" },
  { key: "users", label: "Usuários", helper: "Equipe e acessos" },
  { key: "cash-register", label: "Caixa", helper: "Salão e recebimentos" },
  { key: "orders", label: "Pedidos", helper: "Fila operacional" },
  { key: "menu", label: "Cardápio", helper: "Produtos e combos" },
  { key: "scheduled", label: "Agendamentos", helper: "Pedidos futuros" },
  { key: "deliveries", label: "Entregas", helper: "Motoboys e rotas" },
  { key: "customers", label: "Clientes", helper: "Base recorrente" },
  { key: "promotions", label: "Promoções", helper: "Campanhas e cupons" },
  { key: "metrics", label: "Métricas", helper: "Performance por admin" },
  { key: "reports", label: "Relatórios", helper: "Indicadores" },
  { key: "forecast", label: "Previsão", helper: "Vendas, clientes e compras" },
  { key: "finance", label: "Financeiro", helper: "Recebimentos" },
  { key: "fiscal", label: "NFC-e", helper: "Notas fiscais" },
  { key: "reviews", label: "Avaliações", helper: "Feedback do cliente" },
  { key: "settings", label: "Configurações", helper: "Ajustes do sistema" },
  { key: "inventory", label: "Estoque", helper: "Itens e validade" },
]);
const SYSTEM_NAV_SECTIONS = Object.freeze([
  { key: "users", label: "Usuários", helper: "Acessos da plataforma" },
  { key: "orders", label: "Pedidos", helper: "Pesquisa por restaurante" },
  { key: "scheduled", label: "Agendados", helper: "Agenda por restaurante" },
  { key: "menu", label: "Cardápio", helper: "Catálogos por restaurante" },
  { key: "deliveries", label: "Entregas", helper: "Operação por restaurante" },
  { key: "customers", label: "Clientes", helper: "Base por restaurante" },
  { key: "promotions", label: "Promoções", helper: "Campanhas por restaurante" },
  { key: "metrics", label: "Métricas", helper: "Consolidado ou restaurante" },
  { key: "reports", label: "Relatórios", helper: "Consolidado ou restaurante" },
  { key: "finance", label: "Financeiro", helper: "Consolidado ou restaurante" },
  { key: "reviews", label: "Avaliações", helper: "Feedback por restaurante" },
  { key: "settings", label: "Configurações", helper: "Ajustes da plataforma" },
]);
const NAV_SECTIONS = Object.freeze([
  ...RESTAURANT_NAV_SECTIONS,
  ...SYSTEM_NAV_SECTIONS.filter(
    (systemSection) => !RESTAURANT_NAV_SECTIONS.some((section) => section.key === systemSection.key)
  ),
]);
const IMPLEMENTED_SECTIONS = new Set([
  "dashboard",
  "fiscal",
  "cash-register",
  "orders",
  "scheduled",
  "menu",
  "promotions",
  "reviews",
  "deliveries",
  "customers",
  "finance",
  "metrics",
  "reports",
  "forecast",
  "inventory",
  "settings",
  "users",
]);
const SECTION_PERMISSION_MAP = Object.freeze({
  dashboard: "dashboard_view",
  "cash-register": "cash_register_view",
  orders: "orders_view",
  scheduled: "orders_view",
  menu: "catalog_view",
  deliveries: "delivery_view",
  customers: "customers_view",
  promotions: "promotions_view",
  metrics: "reports_view",
  reports: "reports_view",
  forecast: "reports_view",
  fiscal: "orders_view",
  inventory: "inventory_view",
  finance: "financial_view",
  reviews: "reviews_view",
  settings: "settings_view",
  users: "users_view",
  audit: "developer_logs_view",
});
const SECTION_MENU_VISIBILITY_MAP = Object.freeze({
  dashboard: "menu_dashboard_view",
  users: "menu_users_view",
  "cash-register": "menu_cash_register_view",
  orders: "menu_orders_view",
  scheduled: "menu_scheduled_view",
  menu: "menu_catalog_view",
  deliveries: "menu_delivery_view",
  customers: "menu_customers_view",
  promotions: "menu_promotions_view",
  metrics: "menu_metrics_view",
  reports: "menu_reports_view",
  forecast: "menu_reports_view",
  fiscal: "menu_orders_view",
  finance: "menu_financial_view",
  reviews: "menu_reviews_view",
  settings: "menu_settings_view",
  inventory: "menu_inventory_view",
});
const SECTION_FEATURE_MAP = Object.freeze({
  orders: "orders",
  scheduled: "scheduledOrders",
  menu: "onlineMenu",
  deliveries: "deliveryCalculation",
  customers: "crm",
  promotions: "promotions",
  metrics: "advancedReports",
  reports: "advancedReports",
  forecast: "forecast",
  inventory: "inventory",
  finance: "finance",
  reviews: "reviews",
  "cash-register": "salon",
  fiscal: "fiscal",
});
// Plano mínimo de cada recurso (tabela de 25/11/2026), para a tela "mude de plano".
const FEATURE_MIN_PLAN = Object.freeze({
  advancedReports: { name: "Profissional", price: "R$ 179,90" },
  inventory: { name: "Profissional", price: "R$ 179,90" },
  finance: { name: "Profissional", price: "R$ 179,90" },
  fiscal: { name: "Profissional", price: "R$ 179,90" },
  crm: { name: "Completo", price: "R$ 299,90" },
  promotions: { name: "Completo", price: "R$ 299,90" },
  reviews: { name: "Completo", price: "R$ 299,90" },
  salon: { name: "Completo", price: "R$ 299,90" },
  forecast: { name: "Completo", price: "R$ 299,90" },
});
const SYSTEM_GLOBAL_FILTERS = Object.freeze({
  orders: Object.freeze([
    { key: "restaurant", label: "Restaurante", placeholder: "Todos os restaurantes" },
    { key: "order", label: "Pedido", placeholder: "ID ou código" },
    { key: "customer", label: "Cliente", placeholder: "Nome ou telefone" },
    { key: "status", label: "Status", placeholder: "Todos" },
    { key: "date", label: "Data", type: "date", placeholder: "" },
  ]),
  scheduled: Object.freeze([
    { key: "restaurant", label: "Restaurante", placeholder: "Todos os restaurantes" },
    { key: "order", label: "Pedido", placeholder: "ID ou código" },
    { key: "customer", label: "Cliente", placeholder: "Nome ou telefone" },
    { key: "date", label: "Data", type: "date", placeholder: "" },
  ]),
  customers: Object.freeze([{ key: "restaurant", label: "Restaurante", placeholder: "Todos os restaurantes" }]),
  menu: Object.freeze([{ key: "restaurant", label: "Restaurante", placeholder: "Todos os restaurantes" }]),
  deliveries: Object.freeze([{ key: "restaurant", label: "Restaurante", placeholder: "Todos os restaurantes" }]),
  promotions: Object.freeze([{ key: "restaurant", label: "Restaurante", placeholder: "Todos os restaurantes" }]),
  reviews: Object.freeze([{ key: "restaurant", label: "Restaurante", placeholder: "Todos os restaurantes" }]),
  finance: Object.freeze([{ key: "restaurant", label: "Restaurante", placeholder: "Consolidado da plataforma" }]),
  reports: Object.freeze([{ key: "restaurant", label: "Restaurante", placeholder: "Consolidado da plataforma" }]),
  metrics: Object.freeze([{ key: "restaurant", label: "Restaurante", placeholder: "Consolidado da plataforma" }]),
});
const USER_TYPE_OPTIONS = Object.freeze([
  { key: "MASTER", label: "MASTER" },
  { key: "SOCIO", label: "SOCIO" },
  { key: "DESENVOLVEDOR", label: "Desenvolvedor" },
  { key: "SUPORTE", label: "Suporte" },
  { key: "VENDEDOR", label: "Vendedor" },
  { key: "OWNER", label: "OWNER" },
  { key: "GERENTE", label: "Gerente" },
  { key: "CAIXA", label: "Caixa" },
  { key: "COZINHA", label: "Cozinha" },
  { key: "ESTOQUE", label: "Estoque" },
  { key: "ENTREGADOR", label: "Entregador" },
]);
const SYSTEM_USER_TYPE_OPTIONS = Object.freeze([
  { key: "MASTER", label: "MASTER" },
  { key: "SOCIO", label: "SOCIO" },
  { key: "DESENVOLVEDOR", label: "Desenvolvedor" },
  { key: "SUPORTE", label: "Suporte" },
  { key: "VENDEDOR", label: "Vendedor" },
]);
const RESTAURANT_USER_TYPE_OPTIONS = Object.freeze([
  { key: "OWNER", label: "OWNER" },
  { key: "GERENTE", label: "Gerente" },
  { key: "CAIXA", label: "Caixa" },
  { key: "COZINHA", label: "Cozinha" },
  { key: "ESTOQUE", label: "Estoque" },
  { key: "ENTREGADOR", label: "Entregador" },
]);
const OWNER_USER_TYPE_OPTIONS = Object.freeze(
  RESTAURANT_USER_TYPE_OPTIONS.filter((option) => option.key !== "OWNER")
);
const USER_SCOPE_OPTIONS = Object.freeze([
  { key: "SYSTEM", label: "Usuário do Sistema" },
  { key: "RESTAURANT", label: "Usuário de Restaurante" },
]);
const SYSTEM_USER_TYPES = Object.freeze(SYSTEM_USER_TYPE_OPTIONS.map((option) => option.key));
const RESTAURANT_USER_TYPES = Object.freeze(RESTAURANT_USER_TYPE_OPTIONS.map((option) => option.key));
const SYSTEM_USER_TYPE_SET = new Set(SYSTEM_USER_TYPES);
const RESTAURANT_USER_TYPE_SET = new Set(RESTAURANT_USER_TYPES);
const SYSTEM_USER_HIERARCHY = Object.freeze(["MASTER", "SOCIO", "DESENVOLVEDOR", "SUPORTE", "VENDEDOR"]);
const SYSTEM_USER_MANAGEABLE_TYPES = Object.freeze({
  MASTER: Object.freeze(["SOCIO", "DESENVOLVEDOR", "SUPORTE", "VENDEDOR"]),
  SOCIO: Object.freeze(["DESENVOLVEDOR", "SUPORTE", "VENDEDOR"]),
  DESENVOLVEDOR: Object.freeze(["SUPORTE", "VENDEDOR"]),
  SUPORTE: Object.freeze(["VENDEDOR"]),
  VENDEDOR: Object.freeze([]),
});
const USER_TYPE_LABELS = Object.freeze(
  USER_TYPE_OPTIONS.reduce((labels, option) => {
    labels[option.key] = option.label;
    return labels;
  }, {})
);
const USER_STATUS_OPTIONS = Object.freeze([
  { key: "ACTIVE", label: "Ativo" },
  { key: "PENDING", label: "Pendente" },
  { key: "BLOCKED", label: "Bloqueado" },
]);
const NEW_ADMIN_USER_LOGIN = "__new_admin_user__";
const USER_PAGE_SIZE_OPTIONS = Object.freeze([10, 20, 50]);
const USER_TABLE_COLUMNS = Object.freeze([
  { key: "id", label: "ID", sortable: true },
  { key: "name", label: "Nome", sortable: true },
  { key: "restaurant", label: "Restaurante", sortable: true },
  { key: "plan", label: "Plano", sortable: true },
  { key: "profile", label: "Perfil", sortable: true },
  { key: "status", label: "Status", sortable: true },
  { key: "actions", label: "Ações", sortable: false },
]);
const USER_PERMISSION_ACTIONS_FALLBACK = Object.freeze([
  { key: "view", label: "Visualizar" },
  { key: "create", label: "Criar" },
  { key: "edit", label: "Editar" },
  { key: "delete", label: "Excluir" },
]);
const USER_PERMISSION_MODULES_FALLBACK = Object.freeze([
  { key: "dashboard", label: "Dashboard" },
  { key: "cash_register", label: "Caixa e salao" },
  { key: "orders", label: "Pedidos" },
  { key: "customers", label: "Clientes" },
  { key: "catalog", label: "Cardápio" },
  { key: "promotions", label: "Promoções" },
  { key: "reviews", label: "Avaliações" },
  { key: "reports", label: "Relatórios" },
  { key: "inventory", label: "Estoque" },
  { key: "financial", label: "Financeiro" },
  { key: "settings", label: "Configurações" },
  { key: "users", label: "Usuários" },
  { key: "delivery", label: "Entrega" },
  { key: "business_hours", label: "Horários" },
  { key: "special_dates", label: "Datas especiais" },
]);
const SECTION_TITLES = {
  dashboard: {
    chip: "Dashboard gerencial",
    title: "Resumo do turno e indicadores",
    description:
      "Leitura executiva da operação com volume, receita, conclusoes e sinais de atenção do turno.",
    focus: "Visao gerencial do turno",
  },
  "cash-register": {
    chip: "Caixa e salao",
    title: "Operação presencial",
    description: "Mesas, comandas, pedidos e recebimentos do atendimento no salao.",
    focus: "Turno do caixa",
  },
  orders: {
    chip: "Pedidos operacionais",
    title: "Kanban e execucao dos pedidos",
    description: "Fila operacional viva com kanban central e painel lateral dedicado para cada pedido.",
    focus: "Sala de operação",
  },
  scheduled: {
    chip: "Agendamentos",
    title: "Agenda operacional de pedidos futuros",
    description: "Pedidos agendados com leitura por data, modalidade e proximidade do horário programado.",
    focus: "Fila futura do gestor",
  },
  menu: {
    chip: "Cardápio",
    title: "Painel operacional do cardápio do site",
    description: "Crie categorias, ajuste pratos, fotos, preços e disponibilidade do que aparece para o cliente.",
    focus: "Controle vivo do cardápio",
  },
  promotions: {
    chip: "Promoções administrativas",
    title: "Campanhas, validade e preço promocional",
    description:
      "Gerencie promoções com período, ativação automática, reflexo no site e preço válido no fechamento do pedido.",
    focus: "Campanhas vivas do gestor",
  },
  reviews: {
    chip: "Avaliações operacionais",
    title: "Reputação do site e publicação automática",
    description:
      "Acompanhe notas, comentários, janela de publicação e o que fica visível no site em tempo real.",
    focus: "Reputação do site",
  },
  deliveries: {
    chip: "Central de entregas",
    title: "Configuração operacional de entregas",
    description: "Taxas, área atendida, retirada, entregadores e status do delivery em um só lugar.",
    focus: "Regras do checkout",
  },
  customers: {
    chip: "Base de clientes",
    title: "Recorrência e relacionamento",
    description: "Veja histórico recente, recorrência e clientes que mais movem a operação.",
    focus: "Leitura da carteira",
  },
  finance: {
    chip: "Financeiro",
    title: "Financeiro",
    description: "Visao de faturamento, repasses, taxas e fechamento.",
    focus: "Caixa do turno",
  },
  metrics: {
    chip: "Métricas operacionais",
    title: "Desempenho do fluxo e dos admins",
    description: "Leitura gerencial baseada na trilha real de auditoria e nos pedidos do período.",
    focus: "Indicadores vivos da operação",
  },
  fiscal: {
    chip: "NFC-e",
    title: "Notas fiscais dos pedidos",
    description: "Escolha o que emitir ou deixe automático.",
    focus: "Nota fiscal do consumidor",
  },
  forecast: {
    chip: "Previsão inteligente",
    title: "Previsão de vendas, clientes e compras",
    description: "O que deve vender, quem está pedindo menos e o que comprar.",
    focus: "Previsão inteligente",
  },
  reports: {
    chip: "Relatórios operacionais",
    title: "Performance do turno e gargalos",
    description: "Acompanhe volume, status, canais e sinais para tomada rápida de decisao.",
    focus: "Inteligencia operacional",
  },
  audit: {
    chip: "Auditoria operacional",
    title: "Trilha de ações do gestor",
    description: "Consulte quem executou cada movimento critico na operação e em qual pedido.",
    focus: "Rastro da operação",
  },
  inventory: {
    chip: "Estoque operacional",
    title: "Controle rápido de estoque",
    description:
      "Acompanhe quantidades, mínimos e validade dos insumos para a rotina diária do restaurante.",
    focus: "Itens e validade",
  },
  settings: {
    chip: "Configurações do site",
    title: "Personalização publica do restaurante",
    description:
      "Ajuste marca, contato, cores e textos que aparecem somente no site público do cliente.",
    focus: "Identidade do site",
  },
  users: {
    chip: "Usuários e permissões",
    title: "Usuários",
    description: "Gerencie acessos, status e permissões granulares do Gestor.",
    focus: "Controle de acesso",
  },
};
const NAV_ICON_SVGS = {
  dashboard:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M4 5h7v6H4zM13 5h7v10h-7zM4 13h7v6H4zM13 17h7v2h-7z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  "cash-register":
    '<svg viewBox="0 0 24 24" fill="none"><path d="M5 7h14v13H5zM7 4h10v3H7zM8 11h3v3H8zM14 11h2M14 14h2M8 17h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  orders:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M7 4h10l3 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8l2-4zm0 0v4h10V4M8 12h8M8 16h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  scheduled:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M7 3v3M17 3v3M4 9h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm6 7v4l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M7 4v8M11 4v8M7 8h4M16 4c1.7 0 3 1.3 3 3 0 1.2-.7 2.3-1.8 2.8L17 20M5 20h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  deliveries:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M3 7h11v8H3zM14 10h3l3 3v2h-6M7 18a1.5 1.5 0 1 1 0 .01zm11 0a1.5 1.5 0 1 1 0 .01z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  customers:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M15 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 3a3 3 0 1 0 0-6m4 12v-1a4 4 0 0 0-3-3.87" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  promotions:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7M12 3l3.5 3.5L12 10 8.5 6.5 12 3zm0 7v10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  metrics:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M4 19h16M7 15l3-3 3 2 4-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="15" r="1"/><circle cx="10" cy="12" r="1"/><circle cx="13" cy="14" r="1"/><circle cx="17" cy="9" r="1"/></svg>',
  reports:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M5 19V9M12 19V5M19 19v-7M4 19h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fiscal:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  forecast:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M4 18l5-6 4 3 7-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 6h5v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 2.5"/></svg>',
  audit:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6l7-3zm0 6v3l2 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  inventory:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Zm0 0V16l8 5 8-5V7.5M12 12v9M7.5 10 16 5.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  finance:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3v18M16 7.5c0-1.7-1.8-3-4-3s-4 1.3-4 3 1.8 3 4 3 4 1.3 4 3-1.8 3-4 3-4-1.3-4-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  reviews:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 17.3 6.1 20l1.1-6.4L2.5 9l6.5-.9L12 2l3 6.1 6.5.9-4.7 4.6 1.1 6.4z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  settings:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm7.4 3-1.3-.7.1-1.5-1.5-.9-1 .9-1.4-.6-.4-1.4h-1.8l-.4 1.4-1.4.6-1-.9-1.5.9.1 1.5-1.3.7v1.8l1.3.7-.1 1.5 1.5.9 1-.9 1.4.6.4 1.4h1.8l.4-1.4 1.4-.6 1 .9 1.5-.9-.1-1.5 1.3-.7v-1.8z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  users:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M15 19v-1.2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V19M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm9.5 3.5 1.5 1.5 2.5-3M17 7.5a3 3 0 1 0 0 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const BOARD_COLUMNS = [
  {
    key: "received",
    label: "Recebidos",
    helper: "Entraram pelo site e aguardam a primeira ação.",
    accentClass: "is-new-column",
  },
  {
    key: "accepted",
    label: "Aceitos",
    helper: "Pedidos validados e prontos para entrar em preparo.",
    accentClass: "is-accepted-column",
  },
  {
    key: "preparing",
    label: "Em preparo",
    helper: "Pedidos em produção na cozinha.",
    accentClass: "is-preparing-column",
  },
  {
    key: "ready",
    label: "Prontos",
    helper: "Aguardando motoboy ou retirada.",
    accentClass: "is-ready-column",
  },
  {
    key: "delivery",
    label: "Saiu para entrega",
    helper: "Pedidos em rota com o entregador.",
    accentClass: "is-delivery-column",
  },
];
const ACTION_NOTES = {
  Aceito: "Pedido aceito pela operação.",
  "Em preparo": "Pedido encaminhado para a cozinha.",
  Pronto: "Pedido finalizado na cozinha e pronto para expedicao.",
  "Saiu para entrega": "Pedido despachado para entrega.",
  Entregue: "Entrega concluída no gestor.",
  "Retirada concluida": "Retirada concluida no gestor.",
  Cancelado: "Pedido cancelado pelo gestor.",
};
const AUDIT_ACTION_LABELS = {
  order_created: "Pedido criado",
  order_accepted: "Pedido aceito",
  order_marked_preparing: "Pedido em preparo",
  order_marked_ready: "Pedido pronto",
  order_out_for_delivery: "Saiu para entrega",
  order_marked_picked_up: "Retirada concluida",
  order_finalized: "Pedido entregue",
  order_cancelled: "Pedido cancelado",
  status_updated: "Status atualizado",
  manual_order_update: "Alteração manual",
};
const DASHBOARD_REVENUE_PERIODS = [
  { key: "today", label: "Hoje" },
  { key: "7d", label: "7 dias" },
  { key: "30d", label: "30 dias" },
];
const MENU_HOME_HIGHLIGHT_LIMIT = 3;
const DELIVERY_PAYOUT_MODES = Object.freeze([
  { id: "fixed_by_band", label: "Valor fixo por faixa" },
  { id: "percentage_fee", label: "Percentual da taxa" },
  { id: "manual", label: "Valor manual" },
]);
const FINANCE_PERIOD_FALLBACK_OPTIONS = Object.freeze([
  { key: "today", label: "Hoje" },
  { key: "7d", label: "7 dias" },
  { key: "30d", label: "30 dias" },
  { key: "month_current", label: "Mês atual" },
  { key: "custom", label: "Personalizado" },
]);
const FINANCE_STATUS_FILTER_OPTIONS = Object.freeze([
  { key: "all", label: "Todos" },
  { key: "paid", label: "Pago" },
  { key: "pending", label: "Pendente" },
  { key: "cancelled", label: "Cancelado" },
]);
const FINANCE_PAYMENT_FILTER_OPTIONS = Object.freeze([
  { key: "all", label: "Todas formas" },
  { key: "dinheiro", label: "Dinheiro" },
  { key: "pix", label: "Pix" },
  { key: "cartao", label: "Cartão" },
  { key: "online_outros", label: "Online/outros" },
]);
const INVENTORY_NEW_ITEM_ID = "__new_inventory_item__";
const INVENTORY_STATUS_OPTIONS = Object.freeze([
  { key: "", label: "Todos os status" },
  { key: "ok", label: "OK" },
  { key: "low", label: "Baixo" },
  { key: "critical", label: "Critico" },
]);
const INVENTORY_STATUS_META = Object.freeze({
  ok: {
    label: "OK",
    helper: "Acima do mínimo",
    className: "is-ok",
  },
  low: {
    label: "Baixo",
    helper: "Próximo do mínimo",
    className: "is-low",
  },
  critical: {
    label: "Critico",
    helper: "Abaixo do mínimo",
    className: "is-critical",
  },
});
const DELIVERY_SETTINGS_DEFAULT_DRAFT = Object.freeze({
  distanceBands: [
    {
      id: "band-up-to-1-9",
      minKm: 0,
      maxKm: 1.9,
      customerFee: 9,
      courierFee: 0,
      minimumOrder: 0,
      isActive: true,
    },
    {
      id: "band-up-to-6-9",
      minKm: 1.9,
      maxKm: 6.9,
      customerFee: 10,
      courierFee: 0,
      minimumOrder: 0,
      isActive: true,
    },
    {
      id: "band-up-to-10-9",
      minKm: 6.9,
      maxKm: 10.9,
      customerFee: 12,
      courierFee: 0,
      minimumOrder: 0,
      isActive: true,
    },
    {
      id: "band-up-to-14-9",
      minKm: 10.9,
      maxKm: 14.9,
      customerFee: 15,
      courierFee: 0,
      minimumOrder: 0,
      isActive: true,
    },
  ],
  deliveryTime: {
    minMinutes: 40,
    maxMinutes: 60,
    message: "Entrega estimada entre 40 e 60 minutos",
  },
  serviceArea: {
    maxRadiusKm: 14.9,
    servedNeighborhoods: [],
    blockedNeighborhoods: [],
    outOfAreaMessage: "No momento não entregamos nessa região.",
  },
  freeShipping: {
    enabled: false,
    minimumOrder: 120,
    appliesToAllBands: true,
    bandIds: [],
  },
  pickup: {
    enabled: true,
    estimateMinutes: 25,
    message: "Retirada disponível em 25 minutos",
  },
  status: {
    deliveriesEnabled: true,
    pausedMessage: "Entregas pausadas temporariamente. Retirada no balcão disponível.",
  },
  couriers: [],
  courierPayout: {
    mode: "fixed_by_band",
    percentage: 0,
    manualAmount: 0,
  },
  updatedAt: "",
  updatedByLogin: "",
  updatedByDisplayName: "",
});
const BUSINESS_SCHEDULE_DAY_KEYS = Object.freeze([
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]);
const BUSINESS_SCHEDULE_DAY_LABELS = Object.freeze({
  monday: "Segunda",
  tuesday: "Terca",
  wednesday: "Quarta",
  thursday: "Quinta",
  friday: "Sexta",
  saturday: "Sabado",
  sunday: "Domingo",
});
const createDefaultBusinessScheduleDays = () =>
  BUSINESS_SCHEDULE_DAY_KEYS.reduce((days, dayKey) => {
    days[dayKey] = {
      isOpen: true,
      openTime: "18:00",
      closeTime: "23:00",
      pauseStart: "",
      pauseEnd: "",
    };

    return days;
  }, {});
const RESTAURANT_SETTINGS_DEFAULT_DRAFT = Object.freeze({
  restaurantKey: "default",
  restaurantName: ADMIN_RESTAURANT_BRAND.name || "Tokyo Sushi Delivery",
  logoUrl:
    ADMIN_RESTAURANT_BRAND.logo ||
    ADMIN_ASSETS.publicLogo ||
    "./site-images/tokyo-logo-premium-transparent.png",
  bannerUrl:
    ADMIN_RESTAURANT_BRAND.banner ||
    ADMIN_ASSETS.publicBanner ||
    "./site-images/combinado-imperial.png",
  primaryColor: ADMIN_RESTAURANT_BRAND.primaryColor || "#e83637",
  secondaryColor: ADMIN_RESTAURANT_BRAND.secondaryColor || "#f5c3d3",
  accentColor: ADMIN_SITE_APPEARANCE.colors?.accent || "#f2b649",
  gradientStart:
    ADMIN_SITE_APPEARANCE.colors?.gradientStart ||
    ADMIN_RESTAURANT_BRAND.primaryColor ||
    "#e83637",
  gradientEnd: ADMIN_SITE_APPEARANCE.colors?.gradientEnd || "#2b1214",
  useGradient: ADMIN_SITE_APPEARANCE.colors?.useGradient !== false,
  siteLayout: ADMIN_SITE_APPEARANCE.layout || "MODERN",
  siteTheme: ADMIN_SITE_APPEARANCE.theme || "DARK",
  slogan:
    ADMIN_SITE_APPEARANCE.identity?.slogan ||
    ADMIN_RESTAURANT_BRAND.slogan ||
    ADMIN_APP_BRANDING.brandTagline ||
    "Delivery Premium",
  description:
    ADMIN_SITE_APPEARANCE.identity?.description ||
    ADMIN_RESTAURANT_BRAND.description ||
    "Cada detalhe e pensado para transformar seu pedido em uma experiência única.",
  instagram: ADMIN_SITE_APPEARANCE.social?.instagram || "",
  facebook: ADMIN_SITE_APPEARANCE.social?.facebook || "",
  tiktok: ADMIN_SITE_APPEARANCE.social?.tiktok || "",
  site: ADMIN_SITE_APPEARANCE.social?.site || ADMIN_APP_BRANDING.companyWebsite || "",
  seoTitle: ADMIN_SITE_APPEARANCE.seo?.title || ADMIN_RESTAURANT_BRAND.name || "Tokyo Sushi Delivery",
  seoDescription:
    ADMIN_SITE_APPEARANCE.seo?.description ||
    "Tokyo Sushi Delivery com experiência premium, cardápio sofisticado e pedidos direto pelo site.",
  seoShareImage:
    ADMIN_SITE_APPEARANCE.seo?.shareImage ||
    ADMIN_ASSETS.socialImage ||
    "/site-images/combinado-imperial.png",
  seoKeywords: Array.isArray(ADMIN_SITE_APPEARANCE.seo?.keywords)
    ? ADMIN_SITE_APPEARANCE.seo.keywords
    : ["Tokyo Sushi", "sushi delivery", "delivery japones"],
  seoOpenGraph: {
    title: ADMIN_SITE_APPEARANCE.seo?.openGraph?.title || ADMIN_SITE_APPEARANCE.seo?.title || "",
    description:
      ADMIN_SITE_APPEARANCE.seo?.openGraph?.description ||
      ADMIN_SITE_APPEARANCE.seo?.description ||
      "",
    image:
      ADMIN_SITE_APPEARANCE.seo?.openGraph?.image ||
      ADMIN_SITE_APPEARANCE.seo?.shareImage ||
      ADMIN_ASSETS.socialImage ||
      "/site-images/combinado-imperial.png",
    type: ADMIN_SITE_APPEARANCE.seo?.openGraph?.type || "website",
  },
  platformFooter: {
    showPlatformBranding: ADMIN_SITE_APPEARANCE.platformFooter?.showPlatformBranding !== false,
    brandName: ADMIN_SITE_APPEARANCE.platformFooter?.brandName || "INOVAS Food",
    headline: ADMIN_SITE_APPEARANCE.platformFooter?.headline || "Desenvolvido por INOVAS Food",
    description:
      ADMIN_SITE_APPEARANCE.platformFooter?.description ||
      "Plataforma profissional para restaurantes",
    url: ADMIN_SITE_APPEARANCE.platformFooter?.url || "https://inovasfood.com.br",
    displayUrl: ADMIN_SITE_APPEARANCE.platformFooter?.displayUrl || "inovasfood.com.br",
  },
  whatsapp: ADMIN_APP_BRANDING.defaultWhatsapp || "5516990507398",
  address:
    ADMIN_DEFAULT_ADDRESS.full ||
    "Rua General Osorio, 2165, Franca - SP, 14400-520, Brasil",
  addressFields: {
    postalCode: ADMIN_DEFAULT_ADDRESS.postalCode || "14400-520",
    street: ADMIN_DEFAULT_ADDRESS.street || "Rua General Osorio",
    number: ADMIN_DEFAULT_ADDRESS.number || "2165",
    complement: ADMIN_DEFAULT_ADDRESS.complement || "",
    neighborhood: ADMIN_DEFAULT_ADDRESS.neighborhood || "",
    city: ADMIN_DEFAULT_ADDRESS.city || "Franca",
    state: ADMIN_DEFAULT_ADDRESS.state || "SP",
  },
  deliveryBase: {
    latitude: null,
    longitude: null,
    maxDeliveryRadiusKm: 14.9,
    fixedDeliveryFee: 9,
    pricePerKm: 1,
    minimumDeliveryOrder: 0,
    pickupEnabled: true,
    deliveryEnabled: true,
  },
  businessHours: "18:00 as 23:00",
  businessSchedule: {
    timeZone: "America/Sao_Paulo",
    acceptOrdersOutsideHours: false,
    closedMessage:
      "Estamos fechados agora. Você pode agendar seu pedido para o próximo horário de atendimento.",
    peakPreparationExtraMinutes: 0,
    specialDates: [],
    days: createDefaultBusinessScheduleDays(),
  },
  hasStructuredBusinessSchedule: true,
  defaultDeliveryFee: 9,
  averagePreparationTimeMinutes: 25,
  presentationText:
    "Cada detalhe e pensado para transformar seu pedido em uma experiência única.",
  updatedAt: "",
  updatedByLogin: "",
  updatedByDisplayName: "",
});

const adminState = {
  activeSection: "orders",
  searchQuery: "",
  orders: [],
  auditEvents: [],
  auditAdminOptions: [],
  auditActionOptions: Object.entries(AUDIT_ACTION_LABELS).map(([key, label]) => ({ key, label })),
  auditFilters: {
    adminLogin: "",
    action: "",
    orderQuery: "",
    limit: 60,
  },
  selectedOrder: null,
  selectedOrderId: "",
  expandedBoardColumnKey: "",
  selectedCustomerKey: "",
  customersSnapshot: null,
  customerFilters: {
    tag: "",
    inactiveDays: "",
    sortBy: "recent",
    segment: "",
    query: "",
  },
  stats: null,
  metricsSnapshot: null,
  financeSnapshot: null,
  inventorySnapshot: null,
  adminDisplayName: "",
  adminUserType: "MASTER",
  adminRestaurantKey: "default",
  adminRestaurantName: "",
  adminPlatformScope: false,
  adminPermissions: null,
  adminPermissionModules: USER_PERMISSION_MODULES_FALLBACK,
  commercialAccess: null,
  theme: ADMIN_THEME_DEFAULT,
  publicCatalogItems: null,
  isLoadingPublicCatalog: false,
  metricsFilters: {
    period: "7d",
    startDate: "",
    endDate: "",
    adminLogin: "",
    status: "",
    flow: "",
  },
  financeFilters: {
    period: "today",
    startDate: "",
    endDate: "",
  },
  financeTableFilters: {
    status: "all",
    paymentMethod: "all",
  },
  inventoryFilters: {
    category: "",
    status: "",
    query: "",
  },
  // Estoque v2: lista ou grade, painel lateral ("edit" ou "move") e movimentação em edição.
  inventoryView: "list",
  // Resultados (Resumo): período escolhido e dados carregados do Financeiro.
  resultsFilters: { period: "7d", startDate: "", endDate: "" },
  resultsData: null,
  isLoadingResults: false,
  isLoadingForecast: false,
  forecastData: null,
  forecastError: "",
  forecastNotice: "",
  recipeBook: null,
  recipeEditor: null,
  feesOpen: false,
  reportKey: "peak",
  inventoryDrawer: "",
  inventoryMove: null,
  selectedInventoryItemId: "",
  generatedAt: "",
  storageMode: "",
  scheduledSnapshot: null,
  scheduledFilters: {
    date: "",
    fulfillmentMode: "",
  },
  isLoadingScheduled: false,
  menuSnapshot: null,
  menuFilters: {
    sectionId: "",
    availabilityState: "",
  },
  isLoadingMenu: false,
  menuSavingItemId: "",
  menuBusyKey: "",
  promotionsSnapshot: null,
  promotionsFilters: {
    status: "",
  },
  selectedPromotionId: "",
  isLoadingPromotions: false,
  promotionSaving: false,
  promotionBusyId: "",
  reviewsSnapshot: null,
  reviewsFilters: {
    status: "",
    rating: "",
  },
  selectedReviewId: "",
  isLoadingReviews: false,
  reviewBusyId: "",
  deliverySettingsSnapshot: null,
  deliverySettingsDraft: null,
  isLoadingDeliverySettings: false,
  deliverySettingsSaving: false,
  restaurantSettingsSnapshot: null,
  restaurantSettingsDraft: null,
  usersSnapshot: null,
  isLoadingRestaurantSettings: false,
  restaurantSettingsSaving: false,
  isLoadingUsers: false,
  userSaving: false,
  userBusyLogin: "",
  selectedUserLogin: "",
  userDraft: null,
  userDialogMode: "",
  userFilters: {
    restaurant: "",
    profile: "",
    status: "",
  },
  systemFilters: Object.keys(SYSTEM_GLOBAL_FILTERS).reduce((filters, sectionKey) => {
    filters[sectionKey] = SYSTEM_GLOBAL_FILTERS[sectionKey].reduce((sectionFilters, filter) => {
      sectionFilters[filter.key] = "";
      return sectionFilters;
    }, {});
    return filters;
  }, {}),
  userSort: {
    key: "id",
    direction: "asc",
  },
  userPage: 1,
  userPageSize: 10,
  isLoadingFinance: false,
  isSavingFinanceClosing: false,
  isLoadingInventory: false,
  isLoadingCustomers: false,
  isSavingCustomerProfile: false,
  inventoryBusyKey: "",
  isLoadingOrders: false,
  isLoadingOrderDetails: false,
  isLoadingAudit: false,
  isLoadingMetrics: false,
  isUpdatingStatus: false,
  dashboardRevenuePeriod: "today",
  dashboardRevenueMenuOpen: false,
  actionMessage: "",
  actionTone: "success",
};

let detailRequestSequence = 0;

const normalizeStatusKey = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const resolveCanonicalOrderStatus = (status, fulfillmentMode = "") => {
  const normalizedStatus = normalizeStatusKey(status);
  const normalizedFulfillmentMode = String(fulfillmentMode || "").trim().toLowerCase();

  if (!normalizedStatus) {
    return "";
  }

  if (normalizedStatus === "novo" || normalizedStatus === "recebido") {
    return "Recebido";
  }

  if (normalizedStatus === "confirmado" || normalizedStatus === "aceito") {
    return "Aceito";
  }

  if (normalizedStatus === "em preparo") {
    return "Em preparo";
  }

  if (normalizedStatus === "pronto") {
    return "Pronto";
  }

  if (normalizedStatus === "saiu para entrega") {
    return "Saiu para entrega";
  }

  if (normalizedStatus === normalizeStatusKey(LEGACY_FINALIZED_STATUS)) {
    return normalizedFulfillmentMode === "pickup" ? "Retirada concluida" : "Entregue";
  }

  if (normalizedStatus === "entregue") {
    return "Entregue";
  }

  if (normalizedStatus === "retirada concluida") {
    return "Retirada concluida";
  }

  if (normalizedStatus === "cancelado") {
    return "Cancelado";
  }

  return "";
};

const getStoredAdminTheme = () => {
  if (typeof window === "undefined") {
    return ADMIN_THEME_DEFAULT;
  }

  try {
    const storedTheme = window.localStorage.getItem(ADMIN_THEME_STORAGE_KEY);
    return ADMIN_THEME_OPTIONS.has(storedTheme) ? storedTheme : ADMIN_THEME_DEFAULT;
  } catch (error) {
    // Ignoramos falhas de leitura local para manter o gestor acessivel.
  }

  return ADMIN_THEME_DEFAULT;
};

const syncThemeToggle = () => {
  const themeToggleButton = document.querySelector("[data-admin-theme-toggle]");

  if (!themeToggleButton) {
    return;
  }

  const isDarkTheme = adminState.theme === "dark";
  const nextThemeLabel = isDarkTheme ? "tema claro" : "tema escuro";

  themeToggleButton.setAttribute("aria-pressed", String(isDarkTheme));
  themeToggleButton.setAttribute("aria-label", `Alternar para ${nextThemeLabel}`);
  themeToggleButton.setAttribute("title", `Alternar para ${nextThemeLabel}`);
};

const applyAdminTheme = (theme, { persist = true } = {}) => {
  const resolvedTheme = ADMIN_THEME_OPTIONS.has(theme) ? theme : ADMIN_THEME_DEFAULT;
  adminState.theme = resolvedTheme;

  if (document.documentElement) {
    document.documentElement.style.colorScheme = resolvedTheme;
  }

  if (document.body) {
    document.body.dataset.adminTheme = resolvedTheme;
  }

  if (persist) {
    try {
      window.localStorage.setItem(ADMIN_THEME_STORAGE_KEY, resolvedTheme);
    } catch (error) {
      // Ignoramos falhas de persistencia local para nao bloquear a interface.
    }
  }

  syncThemeToggle();
};

const initializeAdminTheme = () => {
  if (typeof window === "undefined") {
    return;
  }

  applyAdminTheme(getStoredAdminTheme(), { persist: false });

  // No app INOVAS PDV o tema é escolhido no topo do app (Claro/Escuro) e o
  // Gestor acompanha na hora, sem recarregar.
  const pdvBridge = window.InovasPDV;
  if (pdvBridge && typeof pdvBridge.getTheme === "function") {
    try {
      const appTheme = pdvBridge.getTheme();
      if (ADMIN_THEME_OPTIONS.has(appTheme)) applyAdminTheme(appTheme, { persist: false });
    } catch {
      // Sem tema do app: segue o salvo.
    }
    if (typeof pdvBridge.onThemeChange === "function") {
      pdvBridge.onThemeChange((theme) => {
        if (ADMIN_THEME_OPTIONS.has(theme)) applyAdminTheme(theme, { persist: false });
      });
    }
  }
};

const normalizeAdminPermissionsPayload = (permissions) => {
  if (!permissions || typeof permissions !== "object" || Array.isArray(permissions)) {
    return null;
  }

  const entries = Object.entries(permissions);

  if (!entries.length) {
    return null;
  }

  return entries.reduce((normalizedPermissions, [key, value]) => {
    normalizedPermissions[String(key)] = value === true;
    return normalizedPermissions;
  }, {});
};

const syncAdminAccessFromPayload = (admin = {}) => {
  if (!admin || typeof admin !== "object") {
    return;
  }

  if (admin.displayName || admin.name) {
    adminState.adminDisplayName = admin.displayName || admin.name;
  }

  if (admin.userType || admin.tipo_usuario) {
    adminState.adminUserType = admin.userType || admin.tipo_usuario;
  }

  if (Object.prototype.hasOwnProperty.call(admin, "platformScope")) {
    adminState.adminPlatformScope = admin.platformScope === true;
  } else if (admin.userScope) {
    adminState.adminPlatformScope = String(admin.userScope || "").toUpperCase() === "SYSTEM";
  }

  if (Object.prototype.hasOwnProperty.call(admin, "restaurantKey")) {
    adminState.adminRestaurantKey = adminState.adminPlatformScope ? "" : admin.restaurantKey || "default";
  }

  if (adminState.adminPlatformScope) {
    adminState.adminRestaurantName = "";
  } else if (admin.restaurantName || admin.restaurant) {
    adminState.adminRestaurantName = admin.restaurantName || admin.restaurant;
  }

  const permissions = normalizeAdminPermissionsPayload(admin.permissions);

  if (permissions) {
    adminState.adminPermissions = permissions;
  }

  if (Array.isArray(admin.permissionModules) && admin.permissionModules.length) {
    adminState.adminPermissionModules = admin.permissionModules;
  }

  if (admin.commercialAccess && typeof admin.commercialAccess === "object") {
    adminState.commercialAccess = admin.commercialAccess;
  } else if (admin.planAccess && typeof admin.planAccess === "object") {
    adminState.commercialAccess = admin.planAccess;
  }

  if (admin.accessNotice && typeof admin.accessNotice === "object") {
    renderRestaurantAccessNotice(admin.accessNotice);
  }
};

// Mensalidade: faixa com o prazo de pagamento e tela de bloqueio quando a
// INOVAS suspende o acesso. O restaurante só vê; quem decide é a INOVAS.
const formatNoticeDate = (iso = "") => {
  const [year, month, day] = String(iso).slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : "";
};

const renderRestaurantAccessNotice = (notice = {}) => {
  document.querySelector("[data-access-lock]")?.remove();
  document.querySelector("[data-billing-banner]")?.remove();
  if (notice.suspended) {
    const lock = document.createElement("div");
    lock.className = "access-lock";
    lock.setAttribute("data-access-lock", "");
    lock.setAttribute("role", "alertdialog");
    lock.setAttribute("aria-modal", "true");
    lock.setAttribute("aria-labelledby", "access-lock-title");
    lock.innerHTML = `
      <div class="access-lock-card">
        <div class="access-lock-icon" aria-hidden="true">🔒</div>
        <h2 id="access-lock-title">${notice.billingBlocked ? "Sistema bloqueado por mensalidade em atraso" : "Acesso suspenso"}</h2>
        <p>${notice.billingBlocked
          ? "O Gestor, os pedidos e o site da loja estão pausados até a mensalidade ser paga. Assim que o pagamento for registrado, tudo volta a funcionar."
          : "O acesso deste restaurante foi suspenso pela INOVAS Food."}</p>
        <p class="access-lock-help">Fale com a INOVAS Food para regularizar.</p>
        <button type="button" class="access-lock-exit" data-access-lock-exit>Sair</button>
      </div>`;
    document.body.appendChild(lock);
    lock.querySelector("[data-access-lock-exit]").addEventListener("click", async () => {
      try {
        await fetchJson("/api/admin/logout", { method: "POST" });
      } catch (error) {
        // Mesmo que o logout falhe, seguimos para a tela de login.
      }
      window.location.href = "/login";
    });
    return;
  }
  if (notice.graceUntil) {
    const banner = document.createElement("div");
    banner.className = "billing-banner";
    banner.setAttribute("data-billing-banner", "");
    banner.setAttribute("role", "status");
    banner.innerHTML = `<strong>Mensalidade em atraso.</strong> Prazo para pagamento: <strong>${formatNoticeDate(notice.graceUntil)}</strong>. Depois dessa data o sistema poderá ser bloqueado.`;
    document.body.prepend(banner);
  }
};

const hasAdminPermission = (permissionKey) => {
  const normalizedPermissionKey = String(permissionKey || "").trim();

  if (!normalizedPermissionKey || !adminState.adminPermissions) {
    return true;
  }

  return adminState.adminPermissions[normalizedPermissionKey] === true;
};

const hasPlanFeatureForSection = (sectionKey) => {
  const featureKey = SECTION_FEATURE_MAP[sectionKey];

  if (!featureKey || !adminState.commercialAccess) {
    return true;
  }

  const blockedModules = Array.isArray(adminState.commercialAccess.blockedModules)
    ? adminState.commercialAccess.blockedModules
    : Array.isArray(adminState.commercialAccess.modulos_bloqueados)
      ? adminState.commercialAccess.modulos_bloqueados
      : [];
  const releasedFeatures = Array.isArray(adminState.commercialAccess.releasedFeatures)
    ? adminState.commercialAccess.releasedFeatures
    : Array.isArray(adminState.commercialAccess.recursos_liberados)
      ? adminState.commercialAccess.recursos_liberados
      : [];
  const feature = adminState.commercialAccess.features?.[featureKey] || null;

  if (
    blockedModules.includes(sectionKey) ||
    blockedModules.includes(featureKey)
  ) {
    return false;
  }

  if (feature) {
    return feature.enabled === true && feature.future !== true;
  }

  return releasedFeatures.includes(featureKey);
};

const hasMenuVisibilityPermission = (sectionKey) => {
  if (adminState.adminPermissions?.menu_visibility_enforced !== true) {
    return true;
  }

  return hasAdminPermission(SECTION_MENU_VISIBILITY_MAP[sectionKey] || "");
};

// Pode ver no menu (perfil do usuário). Se o plano não inclui, aparece com cadeado.
const canSeeAdminSection = (sectionKey) =>
  hasMenuVisibilityPermission(sectionKey) &&
  hasAdminPermission(SECTION_PERMISSION_MAP[sectionKey] || "");

const canAccessAdminSection = (sectionKey) =>
  canSeeAdminSection(sectionKey) && hasPlanFeatureForSection(sectionKey);

const isPlanLockedSection = (sectionKey) => canSeeAdminSection(sectionKey) && !hasPlanFeatureForSection(sectionKey);

const getNavigationSectionsForActor = () =>
  isSystemAdminActor() ? SYSTEM_NAV_SECTIONS : RESTAURANT_NAV_SECTIONS;

const getNavigationSectionByKey = (sectionKey) =>
  getNavigationSectionsForActor().find((section) => section.key === sectionKey) ||
  NAV_SECTIONS.find((section) => section.key === sectionKey) ||
  null;

const getVisibleNavSections = () =>
  getNavigationSectionsForActor().filter((section) => canSeeAdminSection(section.key));

// Caixa e Pedidos ficam só no app INOVAS PDV: no site, o menu lateral do
// restaurante não mostra esses itens. As telas continuam existindo (o app abre
// /admin/?section=orders e /admin/caixa/...), por isso isto só afeta a lista do
// menu, não a permissão nem a seção ativa. O System (equipe INOVAS) não muda.
const SIDEBAR_HIDDEN_RESTAURANT_SECTIONS = new Set(["cash-register", "orders"]);

const getSidebarNavSections = () =>
  isSystemAdminActor()
    ? getVisibleNavSections()
    : getVisibleNavSections().filter((section) => !SIDEBAR_HIDDEN_RESTAURANT_SECTIONS.has(section.key));

const ensureActiveSectionAllowed = () => {
  if (
    getVisibleNavSections().some((section) => section.key === adminState.activeSection) &&
    canSeeAdminSection(adminState.activeSection)
  ) {
    return;
  }

  adminState.activeSection =
    getVisibleNavSections().find((section) => IMPLEMENTED_SECTIONS.has(section.key) && hasPlanFeatureForSection(section.key))?.key ||
    (isSystemAdminActor() ? "users" : "orders");
};

const escapeHtml = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatMoney = (value) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value || 0));

const resolveAdminAssetUrl = (value) => {
  const normalizedValue = String(value || "").trim();

  if (!normalizedValue) {
    return "";
  }

  if (
    normalizedValue.startsWith("/") ||
    normalizedValue.startsWith("data:") ||
    /^[a-z]+:\/\//i.test(normalizedValue)
  ) {
    return normalizedValue;
  }

  return normalizedValue.startsWith("./")
    ? `/${normalizedValue.slice(2)}`
    : `/${normalizedValue.replace(/^\.?\//, "")}`;
};

const normalizeDecimalInput = (value) => {
  const rawValue = String(value || "").trim();

  if (!rawValue) {
    return "";
  }

  const sanitizedValue = rawValue.replace(/[^\d,.\-]/g, "");

  if (sanitizedValue.includes(",") && sanitizedValue.includes(".")) {
    return sanitizedValue.lastIndexOf(",") > sanitizedValue.lastIndexOf(".")
      ? sanitizedValue.replace(/\./g, "").replace(",", ".")
      : sanitizedValue.replace(/,/g, "");
  }

  if (sanitizedValue.includes(",")) {
    return sanitizedValue.replace(",", ".");
  }

  return sanitizedValue;
};

const formatDateTime = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Horário indisponível";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
};

const formatTime = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--:--";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--/--/----";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
  }).format(date);
};

const formatPercent = (value) => {
  const numericValue = Number(value || 0);

  if (!Number.isFinite(numericValue)) {
    return "0%";
  }

  const hasDecimals = Math.abs(numericValue % 1) > 0.01;
  return `${numericValue.toFixed(hasDecimals ? 1 : 0)}%`;
};

const formatDuration = (valueMs) => {
  const numericValue = Number(valueMs || 0);

  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return "--";
  }

  const totalMinutes = Math.round(numericValue / 60000);

  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours < 24) {
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;

  if (remainingHours > 0) {
    return `${days}d ${remainingHours}h`;
  }

  return `${days}d`;
};

const normalizeStatusHistoryEntry = (entry, fulfillmentMode = "") => ({
  ...entry,
  status: resolveCanonicalOrderStatus(entry?.status, fulfillmentMode) || String(entry?.status || "").trim(),
});

const normalizeOrderItem = (item) => ({
  ...item,
  sortOrder: Number(item?.sortOrder || 0),
  type: String(item?.type || item?.itemType || "product").trim().toLowerCase(),
  name: String(item?.name || "").trim(),
  category: String(item?.category || "").trim(),
  quantity: Number(item?.quantity || 0),
  unitPrice: Number(item?.unitPrice || 0),
  totalPrice: Number(item?.totalPrice || 0),
  metadata: item?.metadata && typeof item.metadata === "object" ? item.metadata : {},
});

const normalizeOrderRecord = (order) => {
  if (!order || typeof order !== "object") {
    return order;
  }

  const fulfillmentMode = String(order.fulfillmentMode || "").trim().toLowerCase();

  return {
    ...order,
    fulfillmentMode,
    status: resolveCanonicalOrderStatus(order.status, fulfillmentMode) || String(order.status || "").trim(),
    auditTrail: Array.isArray(order.auditTrail)
      ? order.auditTrail.map((entry) => normalizeStatusHistoryEntry(entry, fulfillmentMode))
      : order.auditTrail,
    statusHistory: Array.isArray(order.statusHistory)
      ? order.statusHistory.map((entry) => normalizeStatusHistoryEntry(entry, fulfillmentMode))
      : order.statusHistory,
    items: Array.isArray(order.items) ? order.items.map(normalizeOrderItem) : [],
  };
};

const normalizeCustomerTags = (tags) =>
  (Array.isArray(tags) ? tags : [])
    .map((tag) => String(tag || "").trim().toLowerCase())
    .filter((tag, index, list) =>
      tag && CUSTOMER_CRM_TAG_OPTIONS.some((option) => option.key === tag) && list.indexOf(tag) === index
    );

const normalizeCustomerCrmRecord = (customer = {}) => ({
  ...customer,
  key: String(customer.key || customer.customerKey || "").trim(),
  customerKey: String(customer.customerKey || customer.key || "").trim(),
  customerName: String(customer.customerName || "Cliente sem nome").trim(),
  customerPhone: String(customer.customerPhone || "").trim(),
  customerEmail: String(customer.customerEmail || "").trim(),
  whatsappUrl: String(customer.whatsappUrl || "").trim(),
  ordersCount: Number(customer.ordersCount || 0),
  revenueOrderCount: Number(customer.revenueOrderCount || 0),
  activeOrders: Number(customer.activeOrders || 0),
  cancelledOrders: Number(customer.cancelledOrders || 0),
  totalSpent: Number(customer.totalSpent || 0),
  averageTicket: Number(customer.averageTicket || 0),
  totalItems: Number(customer.totalItems || 0),
  lastOrderAt: String(customer.lastOrderAt || "").trim(),
  lastPurchaseAt: String(customer.lastPurchaseAt || customer.lastOrderAt || "").trim(),
  daysSinceLastPurchase:
    typeof customer.daysSinceLastPurchase === "number" ? customer.daysSinceLastPurchase : null,
  lastOrderPublicId: String(customer.lastOrderPublicId || "").trim(),
  lastStatus: String(customer.lastStatus || "").trim(),
  mostUsedAddress: String(customer.mostUsedAddress || "").trim(),
  topItems: Array.isArray(customer.topItems) ? customer.topItems : [],
  orders: Array.isArray(customer.orders) ? customer.orders.map(normalizeOrderRecord).filter(Boolean) : [],
  notes: String(customer.notes || "").trim(),
  tags: normalizeCustomerTags(customer.tags),
  updatedAt: String(customer.updatedAt || "").trim(),
  updatedByDisplayName: String(customer.updatedByDisplayName || "").trim(),
  isRecurring: Boolean(customer.isRecurring || Number(customer.ordersCount || 0) >= 2),
  isLapsed: Boolean(customer.isLapsed),
  suggestedAction: String(customer.suggestedAction || "Mandar mensagem no WhatsApp").trim(),
  segment: String(customer.segment || "").trim() || "novo",
});

const normalizeCustomerCrmSnapshot = (payload = {}) => ({
  summary: {
    totalCustomers: Number(payload.summary?.totalCustomers || 0),
    recurringCustomers: Number(payload.summary?.recurringCustomers || 0),
    vipCustomers: Number(payload.summary?.vipCustomers || 0),
    attentionCustomers: Number(payload.summary?.attentionCustomers || 0),
    blockedCustomers: Number(payload.summary?.blockedCustomers || 0),
    lapsedCustomers: Number(payload.summary?.lapsedCustomers || 0),
    totalOrders: Number(payload.summary?.totalOrders || 0),
    totalSpent: Number(payload.summary?.totalSpent || 0),
    averageTicket: Number(payload.summary?.averageTicket || 0),
    inactiveDays: Number(payload.summary?.inactiveDays || 30),
    returnRate: Number(payload.summary?.returnRate || 0),
    segments: payload.summary?.segments && typeof payload.summary.segments === "object" ? payload.summary.segments : {},
    unidentifiedDining: {
      orders: Number(payload.summary?.unidentifiedDining?.orders || 0),
      total: Number(payload.summary?.unidentifiedDining?.total || 0),
    },
  },
  tagOptions: Array.isArray(payload.tagOptions) && payload.tagOptions.length > 0
    ? payload.tagOptions
    : CUSTOMER_CRM_TAG_OPTIONS.filter((option) => option.key),
  customers: Array.isArray(payload.customers) ? payload.customers.map(normalizeCustomerCrmRecord) : [],
});

const normalizeAuditLogEntry = (entry) => ({
  ...entry,
  status:
    resolveCanonicalOrderStatus(
      entry?.status,
      entry?.metadata?.fulfillmentMode || entry?.metadata?.fulfillment_mode || ""
    ) ||
    String(entry?.status || "").trim(),
});

const normalizeInventoryItem = (item = {}) => {
  const statusKey = String(item?.status?.key || item?.status || "ok").trim().toLowerCase();
  const statusMeta = INVENTORY_STATUS_META[statusKey] || INVENTORY_STATUS_META.ok;
  const expiration = item?.expiration && typeof item.expiration === "object" ? item.expiration : {};

  return {
    id: String(item.id || "").trim(),
    name: String(item.name || "").trim(),
    category: String(item.category || "Sem categoria").trim(),
    quantity: Number(item.quantity || 0),
    unit: String(item.unit || "unidade").trim(),
    minimumQuantity: Number(item.minimumQuantity || 0),
    expirationDate: String(item.expirationDate || "").trim(),
    unitCost: Number(item.unitCost || 0),
    source: String(item.source || "manual").trim(),
    createdAt: String(item.createdAt || "").trim(),
    updatedAt: String(item.updatedAt || "").trim(),
    status: {
      ...statusMeta,
      ...(item?.status && typeof item.status === "object" ? item.status : {}),
      key: statusKey in INVENTORY_STATUS_META ? statusKey : "ok",
    },
    expiration: {
      key: String(expiration.key || "none").trim(),
      label: String(expiration.label || "Sem validade").trim(),
      daysToExpire:
        typeof expiration.daysToExpire === "number" && Number.isFinite(expiration.daysToExpire)
          ? expiration.daysToExpire
          : null,
      isExpired: Boolean(expiration.isExpired),
      isExpiringSoon: Boolean(expiration.isExpiringSoon),
    },
  };
};

const getEmptyInventorySnapshot = () => ({
  summary: {
    totalItems: 0,
    totalCategories: 0,
    okItems: 0,
    lowItems: 0,
    criticalItems: 0,
    expiringSoonItems: 0,
    expiredItems: 0,
    importedItems: 0,
  },
  categories: [],
  items: [],
  seedSummary: {
    categories: 0,
    items: 0,
  },
  sourceDocument: "",
});

const normalizeInventorySnapshot = (payload = {}) => {
  const emptySnapshot = getEmptyInventorySnapshot();
  const items = Array.isArray(payload.items) ? payload.items.map(normalizeInventoryItem) : [];
  const categories = Array.isArray(payload.categories)
    ? payload.categories.map((category) => String(category || "").trim()).filter(Boolean)
    : [...new Set(items.map((item) => item.category).filter(Boolean))];

  return {
    ...emptySnapshot,
    ...payload,
    summary: {
      ...emptySnapshot.summary,
      ...(payload.summary || {}),
    },
    seedSummary: {
      ...emptySnapshot.seedSummary,
      ...(payload.seedSummary || {}),
    },
    sourceDocument: String(payload.sourceDocument || "").trim(),
    categories,
    items,
  };
};

const normalizeStatsPayload = (stats) => {
  if (!stats || typeof stats !== "object") {
    return stats;
  }

  const byStatus = ORDER_STATUSES.reduce((summary, status) => {
    summary[status] = Number(stats?.byStatus?.[status] || 0);
    return summary;
  }, {});

  return {
    ...stats,
    byStatus,
    newOrders: Number(stats.newOrders || byStatus.Recebido || 0),
    activeOrders: Number(stats.activeOrders || 0),
    scheduledOrders: Number(stats.scheduledOrders || 0),
    preparingOrders: Number(stats.preparingOrders || byStatus["Em preparo"] || 0),
    readyOrders: Number(stats.readyOrders || byStatus.Pronto || 0),
    deliveryOrders: Number(stats.deliveryOrders || byStatus["Saiu para entrega"] || 0),
  };
};

const formatMetricUnitValue = (value, unit = "count") => {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return "--";
  }

  if (unit === "currency") {
    return formatMoney(numericValue);
  }

  if (unit === "percent") {
    return formatPercent(numericValue);
  }

  if (unit === "duration") {
    return formatDuration(numericValue);
  }

  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: numericValue % 1 === 0 ? 0 : 1,
  }).format(numericValue);
};

const formatMetricDeltaPercent = (metric) => {
  const deltaPercent = metric?.deltaPercent;
  const numericValue = typeof deltaPercent === "number" ? deltaPercent : NaN;

  if (Number.isFinite(numericValue)) {
    const sign = numericValue > 0 ? "+" : "";
    return `${sign}${numericValue.toFixed(1)}%`;
  }

  if (Number(metric?.currentValue || 0) > 0 && Number(metric?.previousValue || 0) === 0) {
    return "Novo";
  }

  return "0%";
};

const getMetricToneClass = (metric) => {
  if (metric?.tone === "positive") {
    return "is-positive";
  }

  if (metric?.tone === "negative") {
    return "is-negative";
  }

  return "is-neutral";
};

const getMetricDirectionLabel = (metric) => {
  if (metric?.direction === "up") {
    return "Alta";
  }

  if (metric?.direction === "down") {
    return "Queda";
  }

  return "Estavel";
};

const fetchJson = async (url, options = {}) => {
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;

  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    // Algumas respostas trazem o erro como objeto ({ code, message }): nunca
    // mostrar "[object Object]" na tela.
    const errorText =
      typeof data?.error === "string"
        ? data.error
        : typeof data?.error?.message === "string"
          ? data.error.message
          : "";
    const requestError = new Error(errorText || "Não foi possível concluir a operação.");
    requestError.status = response.status;
    requestError.errorCode =
      data?.errorCode ||
      (typeof data?.error?.code === "string" ? data.error.code : "") ||
      "request_error";
    requestError.payload = data;
    throw requestError;
  }

  return data || {};
};

const setFeedback = (node, message, tone = "error") => {
  if (!node) {
    return;
  }

  if (!message) {
    node.hidden = true;
    node.textContent = "";
    node.classList.remove("is-error", "is-success");
    return;
  }

  node.hidden = false;
  node.textContent = message;
  node.classList.toggle("is-error", tone === "error");
  node.classList.toggle("is-success", tone === "success");
};

const formatMissingAdminRequirement = (requirement) => {
  const envNames = Array.isArray(requirement?.acceptedEnvNames)
    ? requirement.acceptedEnvNames.filter(Boolean)
    : [];

  if (!envNames.length) {
    return "";
  }

  return envNames.join(" ou ");
};

const formatAdminLoginError = (error) => {
  if (!error) {
    return "Não foi possível concluir a operação.";
  }

  if (error.errorCode === "admin_not_configured") {
    const missingRequirements = Array.isArray(error?.payload?.missingRequirements)
      ? error.payload.missingRequirements
      : [];
    const missingLabels = missingRequirements
      .map((requirement) => formatMissingAdminRequirement(requirement))
      .filter(Boolean);

    if (missingLabels.length) {
      return `Login administrativo não configurado. Configure: ${missingLabels.join("; ")}.`;
    }

    return "Login administrativo não configurado no servidor.";
  }

  return error.message || "Não foi possível concluir a operação.";
};

const getSafeAdminRedirect = () => {
  const nextParam = new URLSearchParams(window.location.search).get("next");

  if (nextParam && nextParam.startsWith("/admin")) {
    return nextParam;
  }

  return "/admin/";
};

const redirectToLogin = () => {
  const next = `${window.location.pathname}${window.location.search}`;
  window.location.href =
    next === "/admin/" || next === "/admin" ? "/login" : `/login?next=${encodeURIComponent(next)}`;
};

const buildStorageLabel = (storageMode) => {
  if (storageMode === "neon") {
    return "Banco Neon conectado";
  }

  if (storageMode === "file") {
    return "Modo local de desenvolvimento";
  }

  return "Configuração pendente";
};

const getAdminDisplayInitials = (value) => {
  const tokens = String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    return "A";
  }

  return tokens
    .slice(0, 2)
    .map((token) => token.charAt(0).toUpperCase())
    .join("");
};

const getOrdersNotificationCount = () =>
  getVisibleOperationalOrders().filter((order) => order.status === "Recebido" && !isDiningOrder(order)).length;

const buildCatalogLookupKeys = (item = {}) => {
  const keys = new Set();
  const sourceItemId = String(item.sourceItemId || item.id || "").trim();
  const itemName = String(item.name || "").trim().toLowerCase();
  const itemCategory = String(item.category || "").trim().toLowerCase();

  if (sourceItemId) {
    keys.add(sourceItemId);
  }

  if (itemName && itemCategory) {
    keys.add(`${itemName}::${itemCategory}`);
  }

  if (itemName) {
    keys.add(itemName);
  }

  return [...keys];
};

const getOrderItemThumbnailUrl = (item) => {
  const directImage = resolveAdminAssetUrl(
    item?.image || item?.metadata?.image || item?.metadata?.thumbnail || item?.metadata?.thumb || ""
  );

  if (directImage) {
    return directImage;
  }

  if (!(adminState.publicCatalogItems instanceof Map)) {
    return "";
  }

  for (const key of buildCatalogLookupKeys(item)) {
    const catalogItem = adminState.publicCatalogItems.get(key);
    const catalogImage = resolveAdminAssetUrl(catalogItem?.image || "");

    if (catalogImage) {
      return catalogImage;
    }
  }

  return "";
};

// Pedido de comanda (salão) vem do Caixa com fulfillmentMode "dining" e a mesa em addressFull.
const isDiningOrder = (order) =>
  String(order?.fulfillmentMode || "").toLowerCase() === "dining" || /^sal[aã]o$/i.test(String(order?.orderType || "").trim());
const getDiningTableLabel = (order) => {
  const label = String(order?.addressFull || "").trim();
  if (label) return /^mesa\b/i.test(label) ? label : `Mesa ${label}`;
  const fromNotes = /Mesa\s*([\w-]+)/i.exec(String(order?.customerNotes || ""));
  return fromNotes ? `Mesa ${fromNotes[1]}` : "Mesa";
};
const getDiningTabCode = (order) => {
  const match = /Comanda\s+([\w-]+)/i.exec(String(order?.customerNotes || ""));
  return match ? match[1] : "";
};
const getOrderKind = (order) => (isDiningOrder(order) ? "dining" : order?.fulfillmentMode === "pickup" ? "pickup" : "delivery");
const getOrderKindLabel = (order) => {
  const kind = getOrderKind(order);
  return kind === "dining" ? getDiningTableLabel(order) : kind === "pickup" ? "Retirada" : "Entrega";
};
const getOrderStatusLabel = (order) =>
  isDiningOrder(order) && order?.status === "Entregue" ? "Servido" : ORDER_STATUS_BADGES[order?.status] || order?.status || "";

const getOrderTypeLabel = (order) => {
  if (order.orderType === "scheduled" || order.timingMode === "scheduled") {
    return "Agendamento";
  }

  if (isDiningOrder(order)) return getDiningTableLabel(order);
  return order.fulfillmentMode === "pickup" ? "Retirada" : "Entrega";
};

const getTimingLabel = (order) => {
  if (order.timingMode === "scheduled" && order.scheduledLabel) {
    return `Agendado: ${order.scheduledLabel}`;
  }

  return "Pedido imediato";
};

const OPERATIONAL_STATUS_REASON_LABELS = {
  closed_day: "Dia fechado",
  special_date_closed: "Data especial fechada",
  before_open: "Antes da abertura",
  after_close: "Após o fechamento",
  pause: "Durante a pausa",
  invalid_window: "Horário configurado inválido",
};

const getOrderOperationalStatusSnapshot = (order) => {
  const rawPayload = order?.rawPayload && typeof order.rawPayload === "object" ? order.rawPayload : {};
  const snapshot = rawPayload.operationalStatus || order?.operationalStatus || null;

  return snapshot && typeof snapshot === "object" ? snapshot : null;
};

const getOperationalStatusLabel = (snapshot) => {
  if (!snapshot) {
    return "";
  }

  if (snapshot.isOpen) {
    return "Aberto no momento do pedido";
  }

  if (snapshot.acceptsOrdersOutsideHours || snapshot.acceptsImmediateOrders) {
    return "Fechado, liberado pela configuração";
  }

  if (snapshot.orderTimingMode === "scheduled" && !snapshot.immediateValidationApplied) {
    return "Agendado, sem bloqueio nesta etapa";
  }

  return "Fechado, bloqueio aplicado";
};

const getOperationalValidationLabel = (snapshot) => {
  if (!snapshot) {
    return "";
  }

  if (snapshot.immediateValidationApplied || snapshot.validationApplied) {
    return "Pedido imediato validado";
  }

  if (snapshot.orderTimingMode === "scheduled") {
    return "Pedido agendado preservado";
  }

  return "Snapshot informativo";
};

const getOperationalReasonLabel = (snapshot) => {
  const closedReason = String(snapshot?.closedReason || "").trim();

  if (!closedReason) {
    return snapshot?.isOpen ? "Dentro do horário" : "Sem motivo registrado";
  }

  return OPERATIONAL_STATUS_REASON_LABELS[closedReason] || closedReason;
};

const getOperationalSpecialDateLabel = (snapshot) => {
  const specialDate =
    snapshot?.activeSpecialDate && typeof snapshot.activeSpecialDate === "object"
      ? snapshot.activeSpecialDate
      : snapshot?.specialDate && typeof snapshot.specialDate === "object"
        ? snapshot.specialDate
        : null;

  if (!snapshot?.isSpecialDateActive && !specialDate) {
    return "Não";
  }

  return [specialDate?.name, specialDate?.date].filter(Boolean).join(" | ") || "Sim";
};

const getOperationalLocalDateTimeLabel = (snapshot) =>
  [snapshot?.localDate, snapshot?.localTime].filter(Boolean).join(" ") ||
  (snapshot?.checkedAt ? formatDateTime(snapshot.checkedAt) : "Não informado");

const renderOrderOperationalStatusCard = (order) => {
  const snapshot = getOrderOperationalStatusSnapshot(order);

  if (!snapshot) {
    return "";
  }

  const optionalRows = [
    snapshot.nextOpeningLabel
      ? `<span class="admin-detail-summary-item"><strong>Próxima abertura</strong><span>${escapeHtml(snapshot.nextOpeningLabel)}</span></span>`
      : "",
    snapshot.message || snapshot.specialDateNotice
      ? `<span class="admin-detail-summary-item"><strong>Mensagem</strong><span>${escapeHtml(
          snapshot.message || snapshot.specialDateNotice
        )}</span></span>`
      : "",
  ].join("");

  return `
    <section class="admin-detail-card admin-detail-card-operational-status">
      <div class="admin-detail-card-head">
        <h3>Funcionamento aplicado</h3>
        <span>${escapeHtml(getOperationalValidationLabel(snapshot))}</span>
      </div>
      <div class="admin-detail-summary-list">
        <span class="admin-detail-summary-item"><strong>Status</strong><span>${escapeHtml(
          getOperationalStatusLabel(snapshot)
        )}</span></span>
        <span class="admin-detail-summary-item"><strong>Data/hora local</strong><span>${escapeHtml(
          getOperationalLocalDateTimeLabel(snapshot)
        )}</span></span>
        <span class="admin-detail-summary-item"><strong>Horário</strong><span>${escapeHtml(
          snapshot.todayHoursLabel || [snapshot.openTime, snapshot.closeTime].filter(Boolean).join(" as ") || "Não informado"
        )}</span></span>
        <span class="admin-detail-summary-item"><strong>Data especial</strong><span>${escapeHtml(
          getOperationalSpecialDateLabel(snapshot)
        )}</span></span>
        <span class="admin-detail-summary-item"><strong>Fora do horário</strong><span>${escapeHtml(
          snapshot.acceptsOrdersOutsideHours ? "Aceita" : "Não aceita"
        )}</span></span>
        <span class="admin-detail-summary-item"><strong>Motivo</strong><span>${escapeHtml(
          getOperationalReasonLabel(snapshot)
        )}</span></span>
        ${optionalRows}
      </div>
    </section>
  `;
};

const getDetailHeaderTimingValue = (order) => {
  if (order.timingMode === "scheduled" && order.scheduledLabel) {
    return order.scheduledLabel;
  }

  return formatTime(order.createdAt);
};

const getPaymentLabel = (paymentMethod) => {
  switch (paymentMethod) {
    case "dinheiro":
      return "Dinheiro";
    case "credito":
      return "Cartão de crédito";
    case "debito":
      return "Cartão de débito";
    case "pix":
      return "Pix";
    case "vale":
      return "Vale-refeição / alimentação";
    default:
      return "Não informado";
  }
};

// Pedido pago online pelo site (Pix, cartão ou vale): já está pago, o
// entregador não cobra nada na entrega.
const isOnlinePaidOrder = (order) => order?.rawPayload?.onlinePayment?.status === "PAID";
const CHANNEL_LABELS = { ifood: "iFood", food99: "99Food", keeta: "Keeta", ubereats: "Uber Eats" };
// Origem do pedido para a etiqueta do cartão: INOVAS (site/balcão), iFood,
// Uber (pedido do app da Uber que chega pelo iFood), 99Food ou Keeta.
const ORDER_ORIGINS = Object.freeze([
  ["inovas", "INOVAS"],
  ["ifood", "iFood"],
  ["uber", "Uber"],
  ["food99", "99Food"],
  ["keeta", "Keeta"],
]);
const ORDER_ORIGIN_LABELS = Object.freeze(Object.fromEntries(ORDER_ORIGINS));
const getOrderChannelOrder = (order) => order?.channelOrder || order?.rawPayload?.channelOrder || null;
const getOrderOrigin = (order) => {
  const channelOrder = getOrderChannelOrder(order);
  if (!channelOrder) return "inovas";
  if (channelOrder.channel === "ifood" && /uber/i.test(String(channelOrder.salesChannel || ""))) return "uber";
  return ORDER_ORIGIN_LABELS[channelOrder.channel] ? channelOrder.channel : "inovas";
};
const getOrderPaymentLabel = (order) => {
  const channelOrder = getOrderChannelOrder(order);
  if (channelOrder) {
    const channel = CHANNEL_LABELS[channelOrder.channel] || "Plataforma";
    return channelOrder.prepaid
      ? `${channel} · PAGO NO APP`
      : `${channel} · cobrar na entrega (${getPaymentLabel(order.paymentMethod)})`;
  }
  return isOnlinePaidOrder(order)
    ? `PAGO ONLINE · ${getPaymentLabel(order.paymentMethod)}`
    : getPaymentLabel(order?.paymentMethod);
};

const getStatusClassName = (status) => {
  const normalizedStatus = normalizeStatusKey(status);

  if (normalizedStatus === "recebido" || normalizedStatus === "novo") {
    return "admin-order-status is-new";
  }

  if (normalizedStatus === "aceito" || normalizedStatus === "confirmado") {
    return "admin-order-status is-confirmed";
  }

  if (normalizedStatus === "em preparo") {
    return "admin-order-status is-preparing";
  }

  if (normalizedStatus === "pronto") {
    return "admin-order-status is-ready";
  }

  if (normalizedStatus === "saiu para entrega") {
    return "admin-order-status is-delivering";
  }

  if (
    normalizedStatus === "entregue" ||
    normalizedStatus === "retirada concluida" ||
    normalizedStatus === normalizeStatusKey(LEGACY_FINALIZED_STATUS)
  ) {
    return "admin-order-status is-finished";
  }

  if (normalizedStatus === "cancelado") {
    return "admin-order-status is-cancelled";
  }

  return "admin-order-status";
};

const getAuditActionLabel = (action, status = "") => {
  const normalizedAction = String(action || "").trim();
  const canonicalStatus = resolveCanonicalOrderStatus(status) || String(status || "").trim();

  if (normalizedAction === "order_finalized" && canonicalStatus === "Retirada concluida") {
    return "Retirada concluida";
  }

  return AUDIT_ACTION_LABELS[normalizedAction] || (canonicalStatus ? `Status ${canonicalStatus}` : "Atualização operacional");
};

const getAuditActorLabel = (entry) =>
  entry?.adminDisplayName || entry?.adminLogin || (entry?.source === "system" ? "Sistema" : "Gestor");

const getNowTimestamp = () => Date.now();

const getCustomerInitials = (name) => {
  const parts = String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) {
    return "TK";
  }

  return parts.map((part) => part.charAt(0).toUpperCase()).join("");
};

const getSectionMeta = () => SECTION_TITLES[adminState.activeSection] || SECTION_TITLES.orders;

const normalizeInventorySearchValue = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const getInventorySnapshot = () => normalizeInventorySnapshot(adminState.inventorySnapshot || {});

const getInventoryStatusMeta = (status) => {
  const statusKey = String(status?.key || status || "ok").trim().toLowerCase();
  return INVENTORY_STATUS_META[statusKey] || INVENTORY_STATUS_META.ok;
};

const formatInventoryQuantity = (value) =>
  new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  }).format(Number(value || 0));

const getVisibleInventoryItems = () => {
  const snapshot = getInventorySnapshot();
  const query = normalizeInventorySearchValue(adminState.inventoryFilters.query || adminState.searchQuery);
  const categoryFilter = normalizeInventorySearchValue(adminState.inventoryFilters.category);
  const statusFilter = String(adminState.inventoryFilters.status || "").trim().toLowerCase();

  return snapshot.items.filter((item) => {
    const itemSearchValue = normalizeInventorySearchValue(
      `${item.name} ${item.category} ${item.unit} ${item.status?.label || ""}`
    );
    const matchesQuery = !query || itemSearchValue.includes(query);
    const matchesCategory =
      !categoryFilter || normalizeInventorySearchValue(item.category) === categoryFilter;
    const matchesStatus =
      !statusFilter ||
      (statusFilter === "expiring"
        ? Boolean(item.expiration?.isExpiringSoon || item.expiration?.isExpired)
        : item.status.key === statusFilter);

    return matchesQuery && matchesCategory && matchesStatus;
  });
};

const getSelectedInventoryItem = () => {
  if (adminState.selectedInventoryItemId === INVENTORY_NEW_ITEM_ID) {
    return null;
  }

  const snapshot = getInventorySnapshot();
  return snapshot.items.find((item) => item.id === adminState.selectedInventoryItemId) || null;
};

const getInventoryGroups = () => {
  const groups = new Map();

  getVisibleInventoryItems().forEach((item) => {
    const category = item.category || "Sem categoria";

    if (!groups.has(category)) {
      groups.set(category, []);
    }

    groups.get(category).push(item);
  });

  return Array.from(groups.entries()).map(([category, items]) => ({
    category,
    items: items.sort((left, right) => left.name.localeCompare(right.name, "pt-BR")),
  }));
};

const buildCustomerRecordKey = (order) => {
  const phone = String(order.customerPhone || "").replace(/\D/g, "");
  const email = String(order.customerEmail || "").trim().toLowerCase();
  const name = String(order.customerName || "").trim().toLowerCase();
  return phone || email || name || order.id;
};

const isClosedOrder = (order) => FINAL_ORDER_STATUSES.has(resolveCanonicalOrderStatus(order?.status, order?.fulfillmentMode));

const isCompletedOrder = (order) => {
  const status = resolveCanonicalOrderStatus(order?.status, order?.fulfillmentMode);
  return status === "Entregue" || status === "Retirada concluida";
};

const getOrderScheduledTimestamp = (order) => {
  const timestamp = new Date(order?.scheduledFor || 0).getTime();
  return Number.isFinite(timestamp) ? timestamp : Number.MAX_SAFE_INTEGER;
};

const isScheduledAwaitingActivation = (order, nowTimestamp = getNowTimestamp()) => {
  if (!order || isClosedOrder(order)) {
    return false;
  }

  if (String(order.timingMode || "").trim().toLowerCase() !== "scheduled") {
    return false;
  }

  const scheduledTimestamp = getOrderScheduledTimestamp(order);
  return Number.isFinite(scheduledTimestamp) && scheduledTimestamp > nowTimestamp;
};

const isScheduledDueSoon = (order, nowTimestamp = getNowTimestamp()) => {
  if (!isScheduledAwaitingActivation(order, nowTimestamp)) {
    return false;
  }

  return getOrderScheduledTimestamp(order) - nowTimestamp <= SCHEDULE_DUE_SOON_WINDOW_MS;
};

const getScheduledStatusLabel = (order) =>
  isScheduledDueSoon(order) ? "Próximo do horário" : "Agendado";

const getScheduledTimeDistanceLabel = (order) => {
  const scheduledTimestamp = getOrderScheduledTimestamp(order);

  if (!Number.isFinite(scheduledTimestamp) || scheduledTimestamp === Number.MAX_SAFE_INTEGER) {
    return "Horário não informado";
  }

  const remainingMs = Math.max(0, scheduledTimestamp - getNowTimestamp());
  return remainingMs === 0 ? "Liberando agora" : `Faltam ${formatDuration(remainingMs)}`;
};

const getOrderWaitDurationMs = (order) => {
  const startedAt = new Date(order?.createdAt || 0).getTime();

  if (!Number.isFinite(startedAt)) {
    return 0;
  }

  const isClosed = isClosedOrder(order);
  const endedAt = isClosed ? new Date(order?.updatedAt || order?.createdAt || 0).getTime() : Date.now();

  if (!Number.isFinite(endedAt) || endedAt <= startedAt) {
    return 0;
  }

  return endedAt - startedAt;
};

const getOrderWaitLabel = (order) => {
  const waitLabel = formatDuration(getOrderWaitDurationMs(order));
  return waitLabel === "--" ? "Agora" : waitLabel;
};

const getOrderQuickNote = (order) =>
  String(order?.customerNotes || order?.latestStatusNote || "").replace(/\s+/g, " ").trim() ||
  "Sem observações rapidas.";

const getNonCancelledOrders = () => adminState.orders.filter((order) => order.status !== "Cancelado");

const getClosedOrders = () =>
  adminState.orders
    .filter((order) => isClosedOrder(order) && matchesSearchQuery(order))
    .sort((left, right) => new Date(right.updatedAt || right.createdAt) - new Date(left.updatedAt || left.createdAt));

const getCompletedOrders = () => getClosedOrders().filter(isCompletedOrder);

const getCancelledOrders = () => getClosedOrders().filter((order) => order.status === "Cancelado");

const getReadyForDispatchOrders = () =>
  adminState.orders.filter(
    (order) =>
      matchesSearchQuery(order) &&
      order.status === "Pronto" &&
      order.fulfillmentMode === "delivery"
  );

const getPickupReadyOrders = () =>
  adminState.orders.filter(
    (order) =>
      matchesSearchQuery(order) &&
      order.status === "Pronto" &&
      order.fulfillmentMode === "pickup"
  );

const getRouteOrders = () =>
  adminState.orders.filter(
    (order) => matchesSearchQuery(order) && order.status === "Saiu para entrega"
  );

const getScheduledDeliveryOrders = () =>
  adminState.orders.filter(
    (order) =>
      matchesSearchQuery(order) &&
      order.timingMode === "scheduled" &&
      order.fulfillmentMode === "delivery" &&
      isScheduledAwaitingActivation(order)
  );

const getScheduledSnapshot = () =>
  adminState.scheduledSnapshot || {
    summary: {
      totalOrders: 0,
      deliveryOrders: 0,
      pickupOrders: 0,
      dueSoonOrders: 0,
      nextScheduledAt: "",
    },
    orders: [],
  };

const getVisibleScheduledOrders = () =>
  getScheduledSnapshot().orders.filter((order) => matchesSearchQuery(order));

const getVisibleMenuSections = () => {
  const menuSnapshot = adminState.menuSnapshot || { sections: [] };
  const sectionFilter = String(adminState.menuFilters.sectionId || "").trim();
  const availabilityFilter = String(adminState.menuFilters.availabilityState || "").trim().toLowerCase();
  const query = String(adminState.searchQuery || "").trim().toLowerCase();

  return menuSnapshot.sections
    .filter((section) => !sectionFilter || section.id === sectionFilter)
    .map((section) => ({
      ...section,
      items: (Array.isArray(section.items) ? section.items : []).filter((item) => {
        if (availabilityFilter && item.availabilityState !== availabilityFilter) {
          return false;
        }

        if (!query) {
          return true;
        }

        const searchableValue = [
          item.id,
          item.name,
          item.category,
          item.description,
          section.title,
          item.availabilityLabel,
        ]
          .join(" ")
          .toLowerCase();

        return searchableValue.includes(query);
      }),
    }))
    .filter((section) => section.items.length > 0 || (!query && !availabilityFilter && !sectionFilter));
};

const getPromotionsSnapshot = () =>
  adminState.promotionsSnapshot || {
    summary: {
      totalPromotions: 0,
      activePromotions: 0,
      scheduledPromotions: 0,
      endedPromotions: 0,
      enabledPromotions: 0,
      affectedItems: 0,
    },
    promotions: [],
    catalogOptions: {
      items: [],
      categories: [],
    },
  };

const getVisiblePromotions = () => {
  const snapshot = getPromotionsSnapshot();
  const statusFilter = String(adminState.promotionsFilters.status || "").trim().toLowerCase();
  const query = String(adminState.searchQuery || "").trim().toLowerCase();

  return snapshot.promotions.filter((promotion) => {
    if (statusFilter && promotion.status !== statusFilter) {
      return false;
    }

    if (!query) {
      return true;
    }

    const searchableValue = [
      promotion.internalName,
      promotion.statusLabel,
      promotion.targetLabel,
      promotion.pricingLabel,
      promotion.scopeLabel,
      promotion.startsAt,
      promotion.endsAt,
      ...(Array.isArray(promotion.affectedItemsPreview) ? promotion.affectedItemsPreview : []),
    ]
      .join(" ")
      .toLowerCase();

    return searchableValue.includes(query);
  });
};

const getSelectedPromotion = () => {
  const snapshot = getPromotionsSnapshot();
  return (
    getVisiblePromotions().find((promotion) => promotion.id === adminState.selectedPromotionId) ||
    snapshot.promotions.find((promotion) => promotion.id === adminState.selectedPromotionId) ||
    null
  );
};

const getReviewsSnapshot = () =>
  adminState.reviewsSnapshot || {
    summary: {
      totalReviews: 0,
      publishedReviews: 0,
      hiddenReviews: 0,
      expiredReviews: 0,
      recentReviews: 0,
      internalAverage: 0,
      displayAverage: 0,
    },
    reviews: [],
  };

// Estrelas da nota: as da nota em amarelo, o resto em branco (ex.: 3 de 5).
const renderReviewStarsHtml = (rating, size = "") => {
  const safeRating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  const stars = Array.from(
    { length: 5 },
    (_, index) => `<span class="gx-rv-star${index < safeRating ? " is-on" : ""}" aria-hidden="true">★</span>`
  ).join("");
  return `<span class="gx-rv-stars${size ? ` is-${size}` : ""}" role="img" aria-label="${safeRating} de 5 estrelas" data-review-stars="${safeRating}">${stars}</span>`;
};

const formatReviewPhone = (value) => {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return String(value || "").trim();
};

const formatReviewOrderNumber = (order) => (order?.publicId ? `#${order.publicId}` : "");

const getReviewStatusClassName = (status) => {
  if (status === "published") {
    return "admin-inline-chip is-promo";
  }

  if (status === "hidden") {
    return "admin-inline-chip is-warning";
  }

  if (status === "unlinked") {
    return "admin-inline-chip is-danger";
  }

  return "admin-inline-chip";
};

const getVisibleReviews = () => {
  const snapshot = getReviewsSnapshot();
  const statusFilter = String(adminState.reviewsFilters.status || "").trim().toLowerCase();
  const ratingFilter = String(adminState.reviewsFilters.rating || "").trim();
  const query = String(adminState.searchQuery || "").trim().toLowerCase();

  return snapshot.reviews.filter((review) => {
    if (statusFilter) {
      if (statusFilter === "recent" && !review.isRecent) {
        return false;
      }

      if (statusFilter !== "recent" && review.status !== statusFilter) {
        return false;
      }
    }

    if (ratingFilter && String(review.rating || "") !== ratingFilter) {
      return false;
    }

    if (!query) {
      return true;
    }

    const searchableValue = [
      review.customerName,
      review.customerContact,
      review.customerPhone,
      review.customerEmail,
      review.message,
      review.statusLabel,
      review.publicationLabel,
      review.source,
    ]
      .join(" ")
      .toLowerCase();

    return searchableValue.includes(query);
  });
};

const getSelectedReview = () => {
  const snapshot = getReviewsSnapshot();
  return (
    getVisibleReviews().find((review) => review.id === adminState.selectedReviewId) ||
    snapshot.reviews.find((review) => review.id === adminState.selectedReviewId) ||
    null
  );
};

const getDateTimeInputValue = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const getPromotionStatusClassName = (status) => {
  if (status === "active") {
    return "admin-inline-chip is-promo";
  }

  if (status === "scheduled") {
    return "admin-inline-chip is-due-soon";
  }

  return "admin-inline-chip is-warning";
};

const getPromotionPricingValueLabel = (promotion) => {
  if (promotion.pricingType === "percent_discount") {
    return `${Number(promotion.discountPercent || 0)}% OFF`;
  }

  return typeof promotion.fixedPrice === "number"
    ? formatMoney(promotion.fixedPrice)
    : "Preço fixo";
};

const getPromotionPricePreviewLabel = (promotion) => {
  if (typeof promotion.activePricePreview === "number") {
    return formatMoney(promotion.activePricePreview);
  }

  return promotion.pricingType === "fixed_price" ? "Preço fixo" : "Desconto variável";
};

const getPromotionDateRangeLabel = (promotion) =>
  `${formatDateTime(promotion.startsAt)} ate ${formatDateTime(promotion.endsAt)}`;

const createPromotionDraft = () => ({
  id: "",
  internalName: "",
  scopeType: "item",
  targetValue: "",
  pricingType: "fixed_price",
  fixedPrice: null,
  discountPercent: null,
  startsAt: "",
  endsAt: "",
  isEnabled: true,
});

const getCustomerRecords = () => {
  const groupedCustomers = new Map();

  adminState.orders.filter(matchesSearchQuery).forEach((order) => {
    const key = buildCustomerRecordKey(order);
    const currentRecord = groupedCustomers.get(key) || {
      key,
      customerName: order.customerName,
      customerPhone: order.customerPhone || "",
      customerEmail: order.customerEmail || "",
      ordersCount: 0,
      activeOrders: 0,
      cancelledOrders: 0,
      totalRevenue: 0,
      totalItems: 0,
      paymentMethods: new Set(),
      lastOrderAt: "",
      lastOrderPublicId: "",
      lastStatus: "",
      favoriteFulfillment: "",
      orders: [],
    };

    currentRecord.ordersCount += 1;
    currentRecord.totalItems += Number(order.itemCount || 0);
    currentRecord.totalRevenue += order.status === "Cancelado" ? 0 : Number(order.totalAmount || 0);

    if (!isClosedOrder(order)) {
      currentRecord.activeOrders += 1;
    }

    if (order.status === "Cancelado") {
      currentRecord.cancelledOrders += 1;
    }

    if (order.paymentMethod) {
      currentRecord.paymentMethods.add(order.paymentMethod);
    }

    currentRecord.orders.push(order);

    if (!currentRecord.lastOrderAt || new Date(order.createdAt) > new Date(currentRecord.lastOrderAt)) {
      currentRecord.lastOrderAt = order.createdAt;
      currentRecord.lastOrderPublicId = order.publicId;
      currentRecord.lastStatus = order.status;
      currentRecord.favoriteFulfillment = getOrderTypeLabel(order);
      currentRecord.customerName = order.customerName;
      currentRecord.customerPhone = order.customerPhone || currentRecord.customerPhone;
      currentRecord.customerEmail = order.customerEmail || currentRecord.customerEmail;
    }

    groupedCustomers.set(key, currentRecord);
  });

  return Array.from(groupedCustomers.values())
    .map((record) => ({
      ...record,
      averageTicket: record.ordersCount > 0 ? record.totalRevenue / record.ordersCount : 0,
      paymentSummary: Array.from(record.paymentMethods).map(getPaymentLabel).join(", ") || "Não informado",
      orders: record.orders.sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)),
    }))
    .sort((left, right) => {
      if (right.activeOrders !== left.activeOrders) {
        return right.activeOrders - left.activeOrders;
      }

      if (right.ordersCount !== left.ordersCount) {
        return right.ordersCount - left.ordersCount;
      }

      return new Date(right.lastOrderAt || 0) - new Date(left.lastOrderAt || 0);
    });
};

const getSelectedCustomerRecord = () => {
  const customers = getCustomerRecords();

  if (customers.length === 0) {
    return null;
  }

  return (
    customers.find((customer) => customer.key === adminState.selectedCustomerKey) || customers[0] || null
  );
};

const getCustomerCrmSnapshot = () =>
  adminState.customersSnapshot || {
    summary: {
      totalCustomers: 0,
      recurringCustomers: 0,
      vipCustomers: 0,
      attentionCustomers: 0,
      blockedCustomers: 0,
      lapsedCustomers: 0,
      totalOrders: 0,
      totalSpent: 0,
      averageTicket: 0,
      inactiveDays: 30,
    },
    tagOptions: CUSTOMER_CRM_TAG_OPTIONS.filter((option) => option.key),
    customers: [],
  };

const getCustomerTagLabel = (tagKey) =>
  CUSTOMER_CRM_TAG_OPTIONS.find((option) => option.key === tagKey)?.label || tagKey;

const getCustomerDaysSinceLabel = (customer) => {
  if (typeof customer?.daysSinceLastPurchase !== "number") {
    return "Sem compra registrada";
  }

  if (customer.daysSinceLastPurchase === 0) {
    return "Comprou hoje";
  }

  if (customer.daysSinceLastPurchase === 1) {
    return "1 dia sem comprar";
  }

  return `${customer.daysSinceLastPurchase} dias sem comprar`;
};

const customerMatchesCrmSearch = (customer, query) => {
  if (!query) {
    return true;
  }

  const searchableValue = normalizeInventorySearchValue(
    [
      customer.customerName,
      customer.customerPhone,
      String(customer.customerPhone || "").replace(/\D/g, ""),
      customer.customerEmail,
      customer.mostUsedAddress,
      customer.lastOrderPublicId,
      customer.tags.join(" "),
    ].join(" ")
  );

  return searchableValue.includes(query);
};

const customerMatchesCrmTag = (customer, tag) => {
  if (!tag) {
    return true;
  }

  if (tag === "recorrente") {
    return customer.isRecurring || customer.tags.includes(tag);
  }

  return customer.tags.includes(tag);
};

const sortCustomerCrmRecords = (customers) => {
  const sortBy = String(adminState.customerFilters.sortBy || "recent").trim();

  return customers.slice().sort((left, right) => {
    if (sortBy === "spend-desc" && right.totalSpent !== left.totalSpent) {
      return right.totalSpent - left.totalSpent;
    }

    if (sortBy === "orders-desc" && right.ordersCount !== left.ordersCount) {
      return right.ordersCount - left.ordersCount;
    }

    if (sortBy === "lapsed-desc") {
      return Number(right.daysSinceLastPurchase || 0) - Number(left.daysSinceLastPurchase || 0);
    }

    return new Date(right.lastPurchaseAt || right.lastOrderAt || 0) - new Date(left.lastPurchaseAt || left.lastOrderAt || 0);
  });
};

const getVisibleCustomerCrmRecords = () => {
  const snapshot = getCustomerCrmSnapshot();
  const query = normalizeInventorySearchValue(adminState.searchQuery);
  const tagFilter = String(adminState.customerFilters.tag || "").trim().toLowerCase();
  const inactiveDays = Number.parseInt(String(adminState.customerFilters.inactiveDays || ""), 10);
  const segmentFilter = String(adminState.customerFilters.segment || "").trim();
  const localQuery = normalizeInventorySearchValue(adminState.customerFilters.query || "");

  return sortCustomerCrmRecords(
    snapshot.customers.filter((customer) => {
      if (!customerMatchesCrmSearch(customer, query)) {
        return false;
      }

      if (localQuery && !customerMatchesCrmSearch(customer, localQuery)) {
        return false;
      }

      if (segmentFilter && customer.segment !== segmentFilter) {
        return false;
      }

      if (!customerMatchesCrmTag(customer, tagFilter)) {
        return false;
      }

      if (Number.isFinite(inactiveDays)) {
        return (
          typeof customer.daysSinceLastPurchase === "number" &&
          customer.daysSinceLastPurchase >= inactiveDays
        );
      }

      return true;
    })
  );
};

const getSelectedCustomerCrmRecord = () => {
  const customers = getVisibleCustomerCrmRecords();

  if (customers.length === 0) {
    return null;
  }

  return customers.find((customer) => customer.key === adminState.selectedCustomerKey) || customers[0] || null;
};

const buildCustomerTagChips = (customer) => {
  const automaticTags = [];

  if (customer.isRecurring && !customer.tags.includes("recorrente")) {
    automaticTags.push("Recorrente");
  }

  if (customer.isLapsed) {
    automaticTags.push("Sumiu");
  }

  const manualTags = customer.tags.map(getCustomerTagLabel);
  const allTags = [...manualTags, ...automaticTags];

  if (allTags.length === 0) {
    return '<span class="admin-inline-chip">Sem tag</span>';
  }

  return allTags
    .map((tag) => `<span class="admin-inline-chip">${escapeHtml(tag)}</span>`)
    .join("");
};

const getOrderProductRevenue = (order) =>
  Math.max(0, Number(order?.totalAmount || 0) - Number(order?.deliveryFee || 0));

const getFinancialOverview = () => {
  const visibleOrders = adminState.orders.filter(matchesSearchQuery);
  const nonCancelledOrders = visibleOrders.filter((order) => order.status !== "Cancelado");
  const finalOrders = visibleOrders.filter(isCompletedOrder);
  const cancelledOrders = visibleOrders.filter((order) => order.status === "Cancelado");
  const paymentBreakdown = ["pix", "credito", "debito", "dinheiro"].map((paymentMethod) => {
    const filteredOrders = nonCancelledOrders.filter((order) => order.paymentMethod === paymentMethod);
    return {
      key: paymentMethod,
      label: getPaymentLabel(paymentMethod),
      count: filteredOrders.length,
      total: filteredOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0),
    };
  });

  return {
    netRevenue: nonCancelledOrders.reduce((sum, order) => sum + getOrderProductRevenue(order), 0),
    grossRevenue: nonCancelledOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0),
    closedRevenue: finalOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0),
    cancelledRevenue: cancelledOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0),
    deliveryFees: nonCancelledOrders.reduce((sum, order) => sum + Number(order.deliveryFee || 0), 0),
    averageTicket:
      nonCancelledOrders.length > 0
        ? nonCancelledOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0) /
          nonCancelledOrders.length
        : 0,
    paymentBreakdown,
    transactions: visibleOrders
      .slice()
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)),
  };
};

const getEmptyFinanceSnapshot = () => ({
  generatedAt: "",
  storageMode: "",
  filters: {
    period: adminState.financeFilters.period || "today",
    periodLabel:
      FINANCE_PERIOD_FALLBACK_OPTIONS.find((entry) => entry.key === adminState.financeFilters.period)?.label ||
      "Hoje",
    startDate: adminState.financeFilters.startDate || "",
    endDate: adminState.financeFilters.endDate || "",
    rangeLabel: "Aguardando dados financeiros",
    periodKey: "",
  },
  periodOptions: FINANCE_PERIOD_FALLBACK_OPTIONS,
  overview: {
    grossRevenue: 0,
    netRevenue: 0,
    receivedRevenue: 0,
    deliveryFees: 0,
    deliveryPayout: 0,
    averageTicket: 0,
    paidOrders: 0,
    cancelledOrders: 0,
    pendingAmount: 0,
    pendingOrders: 0,
    discountAmount: 0,
    validOrders: 0,
  },
  paymentBreakdown: [],
  closing: {
    totalExpected: 0,
    totalReceived: 0,
    difference: 0,
    cashExpected: 0,
    pixReceived: 0,
    cardReceived: 0,
    otherReceived: 0,
    countedCash: null,
    notes: "",
  },
  charts: {
    revenueTrend: [],
    paymentMethods: [],
    hourlyOrders: [],
    fulfillment: [],
  },
  deliveryPayoutSettings: {
    mode: "fixed_by_band",
    percentage: 0,
    manualAmount: 0,
  },
  orders: [],
  transactions: [],
});

const getFinanceSnapshot = () => adminState.financeSnapshot || getEmptyFinanceSnapshot();

const getFinanceStatusLabel = (status) => {
  if (status === "paid") {
    return "Pago";
  }

  if (status === "cancelled") {
    return "Cancelado";
  }

  return "Pendente";
};

const getFinanceStatusClassName = (status) => {
  if (status === "paid") {
    return "admin-order-status is-finished";
  }

  if (status === "cancelled") {
    return "admin-order-status is-cancelled";
  }

  return "admin-order-status is-preparing";
};

const getFinancePaymentGroup = (paymentMethod) => {
  if (paymentMethod === "dinheiro") {
    return "dinheiro";
  }

  if (paymentMethod === "pix") {
    return "pix";
  }

  if (paymentMethod === "credito" || paymentMethod === "debito") {
    return "cartao";
  }

  return "online_outros";
};

const getFinancePaymentGroupLabel = (paymentMethod) => {
  const group = getFinancePaymentGroup(paymentMethod);
  const option = FINANCE_PAYMENT_FILTER_OPTIONS.find((entry) => entry.key === group);

  return group === "cartao" ? getPaymentLabel(paymentMethod) : option?.label || "Online/outros";
};

const getFilteredFinanceOrders = () => {
  const snapshot = getFinanceSnapshot();
  const statusFilter = adminState.financeTableFilters.status || "all";
  const paymentFilter = adminState.financeTableFilters.paymentMethod || "all";

  return (Array.isArray(snapshot.orders) ? snapshot.orders : []).filter((order) => {
    if (statusFilter !== "all" && order.financialStatus !== statusFilter) {
      return false;
    }

    if (paymentFilter !== "all" && getFinancePaymentGroup(order.paymentMethod) !== paymentFilter) {
      return false;
    }

    return true;
  });
};

const getFinancePayoutRuleLabel = (settings = {}) => {
  if (settings.mode === "percentage_fee") {
    return `${Number(settings.percentage || 0).toFixed(2).replace(".", ",")}% da taxa`;
  }

  if (settings.mode === "manual") {
    return `${formatMoney(settings.manualAmount || 0)} por entrega`;
  }

  return "Faixa de entrega";
};

const getChartMax = (entries, key = "total") =>
  Math.max(...(Array.isArray(entries) ? entries : []).map((entry) => Number(entry?.[key] || 0)), 0);

const getFinanceBarStyle = (value, max) => {
  const percent = max > 0 ? Math.max(3, Math.min(100, (Number(value || 0) / max) * 100)) : 0;
  return `--bar-size:${percent.toFixed(2)}%`;
};

const escapeCsvValue = (value) => {
  const text = String(value ?? "");

  if (/[",\n;]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
};

const downloadTextFile = (filename, content, type = "text/plain;charset=utf-8") => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const exportFinanceCsv = () => {
  const rows = getFilteredFinanceOrders();
  const header = [
    "codigo",
    "cliente",
    "horario",
    "pagamento",
    "subtotal_produtos",
    "entrega",
    "desconto",
    "total",
    "status_financeiro",
  ];
  const csvRows = [
    header.join(";"),
    ...rows.map((order) =>
      [
        order.publicId,
        order.customerName,
        formatDateTime(order.occurredAt || order.createdAt),
        getFinancePaymentGroupLabel(order.paymentMethod),
        Number(order.subtotal || order.productRevenue || 0).toFixed(2),
        Number(order.deliveryFee || 0).toFixed(2),
        Number(order.discountAmount || 0).toFixed(2),
        Number(order.totalAmount || 0).toFixed(2),
        getFinanceStatusLabel(order.financialStatus),
      ]
        .map(escapeCsvValue)
        .join(";")
    ),
  ];
  const snapshot = getFinanceSnapshot();
  downloadTextFile(
    `financeiro-${snapshot.filters.startDate || "periodo"}-${snapshot.filters.endDate || "atual"}.csv`,
    csvRows.join("\n"),
    "text/csv;charset=utf-8"
  );
};

const exportFinanceClosingSummary = () => {
  const snapshot = getFinanceSnapshot();
  const overview = snapshot.overview || {};
  const closing = snapshot.closing || {};
  const lines = [
    "Resumo do fechamento financeiro",
    `Período: ${snapshot.filters?.rangeLabel || ""}`,
    `Faturamento bruto: ${formatMoney(overview.grossRevenue || 0)}`,
    `Faturamento líquido: ${formatMoney(overview.netRevenue || 0)}`,
    `Valor de entrega: ${formatMoney(overview.deliveryFees || 0)}`,
    `Repasse entregadores: ${formatMoney(overview.deliveryPayout || 0)}`,
    `Pedidos pagos: ${overview.paidOrders || 0}`,
    `Cancelamentos: ${overview.cancelledOrders || 0}`,
    `Pendente: ${formatMoney(overview.pendingAmount || 0)}`,
    `Total esperado: ${formatMoney(closing.totalExpected || 0)}`,
    `Total recebido: ${formatMoney(closing.totalReceived || 0)}`,
    `Diferença: ${formatMoney(closing.difference || 0)}`,
    `Dinheiro a conferir: ${formatMoney(closing.cashExpected || 0)}`,
    `Pix recebido: ${formatMoney(closing.pixReceived || 0)}`,
    `Cartão recebido: ${formatMoney(closing.cardReceived || 0)}`,
    `Observações: ${closing.notes || "Sem observações internas."}`,
  ];

  downloadTextFile(
    `fechamento-${snapshot.filters.startDate || "periodo"}-${snapshot.filters.endDate || "atual"}.txt`,
    lines.join("\n")
  );
};

const getDashboardOverview = () => {
  const stats = getStatsSnapshot();
  const finance = getFinancialOverview();
  const visibleOrders = adminState.orders.filter(matchesSearchQuery);
  const validOrders = visibleOrders.filter((order) => order.status !== "Cancelado");
  const finalizados = visibleOrders.filter(isCompletedOrder).length;
  const cancelados = visibleOrders.filter((order) => order.status === "Cancelado").length;
  const referenceDate = adminState.generatedAt ? new Date(adminState.generatedAt) : new Date();
  const sameDashboardDayOrders = validOrders.filter((order) => {
    const createdAt = new Date(order.createdAt);

    return (
      !Number.isNaN(createdAt.getTime()) &&
      createdAt.getFullYear() === referenceDate.getFullYear() &&
      createdAt.getMonth() === referenceDate.getMonth() &&
      createdAt.getDate() === referenceDate.getDate()
    );
  });
  const dashboardStats = {
    ...stats,
    todayRevenue: sameDashboardDayOrders.reduce((sum, order) => sum + getOrderProductRevenue(order), 0),
  };
  const visibleFlowOrders = visibleOrders.filter((order) => !isScheduledAwaitingActivation(order));
  const activeOrders = visibleOrders.filter(
    (order) => !isClosedOrder(order) && !isScheduledAwaitingActivation(order)
  ).length;
  const statusTotal = Math.max(visibleOrders.length, 1);
  const statusBreakdown = [
    {
      label: "Recebidos",
      tone: "received",
      value: visibleFlowOrders.filter((order) => order.status === "Recebido").length,
    },
    {
      label: "Aceitos",
      tone: "accepted",
      value: visibleFlowOrders.filter((order) => order.status === "Aceito").length,
    },
    {
      label: "Em preparo",
      tone: "preparing",
      value: visibleFlowOrders.filter((order) => order.status === "Em preparo").length,
    },
    {
      label: "Prontos",
      tone: "ready",
      value: visibleFlowOrders.filter((order) => order.status === "Pronto").length,
    },
    {
      label: "Em rota",
      tone: "delivery",
      value: visibleFlowOrders.filter((order) => order.status === "Saiu para entrega").length,
    },
    {
      label: "Entregues",
      tone: "delivered",
      value: visibleOrders.filter(
        (order) => order.status === "Entregue" || order.status === "Retirada concluida"
      ).length,
    },
    {
      label: "Cancelados",
      tone: "cancelled",
      value: cancelados,
    },
  ].map((entry) => ({
    ...entry,
    percent: Math.round((entry.value / statusTotal) * 100),
  }));
  const flowBreakdown = [
    {
      key: "delivery",
      label: "Entrega",
      value: validOrders.filter((order) => order.fulfillmentMode === "delivery").length,
      helper: "Pedidos com envio para cliente",
    },
    {
      key: "pickup",
      label: "Retirada",
      value: validOrders.filter((order) => order.fulfillmentMode === "pickup").length,
      helper: "Pedidos para retirada no balcão",
    },
    {
      key: "active",
      label: "Ativos",
      value: activeOrders,
      helper: "Pedidos ainda em andamento",
    },
    {
      key: "scheduled",
      label: "Agendados",
      value: visibleOrders.filter((order) => isScheduledAwaitingActivation(order)).length,
      helper: "Pedidos com horário futuro",
    },
  ];

  return {
    stats: dashboardStats,
    finance,
    visibleOrders,
    validOrders,
    finalizados,
    cancelados,
    activeOrders,
    statusBreakdown,
    statusTotal,
    flowBreakdown,
  };
};

const getReportOverview = () => {
  const visibleOrders = adminState.orders.filter(matchesSearchQuery);
  const fulfillmentBreakdown = [
    {
      label: "Entrega",
      value: visibleOrders.filter((order) => order.fulfillmentMode === "delivery").length,
    },
    {
      label: "Retirada",
      value: visibleOrders.filter((order) => order.fulfillmentMode === "pickup").length,
    },
    {
      label: "Agendados",
      value: visibleOrders.filter((order) => order.timingMode === "scheduled").length,
    },
  ];
  const hourlyBreakdown = Array.from({ length: 6 }, (_, index) => {
    const startHour = 11 + index * 2;
    const endHour = startHour + 1;
    const value = visibleOrders.filter((order) => {
      const createdAt = new Date(order.createdAt);
      const hour = createdAt.getHours();
      return hour >= startHour && hour <= endHour;
    }).length;

    return {
      label: `${String(startHour).padStart(2, "0")}h-${String(endHour).padStart(2, "0")}h`,
      value,
    };
  });

  const statusBreakdown = ORDER_STATUSES.map((status) => ({
    label: status,
    value: visibleOrders.filter((order) => order.status === status).length,
  }));

  return {
    fulfillmentBreakdown,
    hourlyBreakdown,
    statusBreakdown,
    visibleOrders,
  };
};

const getFilteredAuditEvents = () => adminState.auditEvents.slice();

const getAuditOverview = () => {
  const events = getFilteredAuditEvents();
  const uniqueAdmins = new Set(
    events
      .map((entry) => String(entry.adminLogin || "").trim().toLowerCase())
      .filter(Boolean)
  );
  const uniqueOrders = new Set(events.map((entry) => String(entry.orderId || "").trim()).filter(Boolean));

  return {
    totalEvents: events.length,
    uniqueAdmins: uniqueAdmins.size,
    uniqueOrders: uniqueOrders.size,
    lastEventAt: events[0]?.createdAt || "",
  };
};

const getMetricsSnapshot = () => adminState.metricsSnapshot || null;

const getMetricStage = (key) =>
  getMetricsSnapshot()?.stageMetrics?.find((entry) => entry.key === key) || null;

const getMetricsHeadlineStats = () => {
  const snapshot = getMetricsSnapshot();
  const overview = snapshot?.overview || {};

  return {
    totalOrders: Number(overview.totalOrders || 0),
    totalFinalized: Number(overview.totalFinalized || 0),
    totalCancelled: Number(overview.totalCancelled || 0),
    totalPickedUp: Number(overview.totalPickedUp || 0),
    totalInDelivery: Number(overview.totalInDelivery || 0),
    completionRate: Number(overview.completionRate || 0),
    cancellationRate: Number(overview.cancellationRate || 0),
    responseAverageMs: Number(getMetricStage("firstResponse")?.averageMs || 0),
  };
};

const syncAdminSectionState = () => {
  if (!document.body) {
    return;
  }

  document.body.dataset.adminSection = adminState.activeSection;
};

const renderSectionChrome = () => {
  ensureActiveSectionAllowed();
  syncAdminSectionState();

  const sectionMeta = getSectionMeta();
  const chipNode = document.querySelector("[data-admin-main-chip]");
  const titleNode = document.querySelector("[data-admin-main-title]");
  const welcomeNode = document.querySelector("[data-admin-welcome]");
  const searchCard = document.querySelector("[data-admin-search-card]");
  const searchLabelNode = document.querySelector("[data-admin-search-label]");
  const searchInputNode = document.querySelector("[data-admin-search-input]");
  const searchSummaryNode = document.querySelector("[data-admin-search-summary]");
  const dashboardSummaryRoot = document.querySelector("[data-admin-search-dashboard-summary]");
  const dashboardSummaryPrimaryNode = document.querySelector("[data-admin-search-dashboard-primary]");
  const dashboardSummarySecondaryNode = document.querySelector("[data-admin-search-dashboard-secondary]");
  const turnPanelRoot = document.querySelector("[data-admin-turn-panel]");
  const turnPanelPrimaryNode = document.querySelector("[data-admin-turn-panel-primary]");
  const turnPanelSecondaryNode = document.querySelector("[data-admin-turn-panel-secondary]");
  const detailChipNode = document.querySelector(".admin-detail-head .admin-chip");
  const notificationCountNode = document.querySelector("[data-admin-alert-count]");
  const dashboardOverview = getDashboardOverview();
  const isDashboardSection = adminState.activeSection === "dashboard";
  const isOrdersSection = adminState.activeSection === "orders";
  const isScheduledSection = adminState.activeSection === "scheduled";
  const isMenuSection = adminState.activeSection === "menu";
  const isPromotionsSection = adminState.activeSection === "promotions";
  const isReviewsSection = adminState.activeSection === "reviews";
  const isInventorySection = adminState.activeSection === "inventory";
  const isCustomersSection = adminState.activeSection === "customers";
  const isUsersSection = adminState.activeSection === "users";
  const isMasterPlatformHeader = getAdminUserActorType() === "MASTER" && isSystemAdminActor();
  const restaurantHeaderName = !isSystemAdminActor()
    ? String(adminState.adminRestaurantName || "").trim()
    : "";

  if (chipNode) {
    chipNode.textContent = isMasterPlatformHeader
      ? "Painel Administrativo"
      : restaurantHeaderName
      ? restaurantHeaderName
      : isDashboardSection
      ? "Dashboard gerencial"
      : isOrdersSection
        ? "Operação em tempo real"
        : sectionMeta.chip;
  }

  if (titleNode) {
    titleNode.textContent = isMasterPlatformHeader
      ? "INOVAS Food"
      : isDashboardSection
      ? "Resumo do turno e indicadores"
      : isOrdersSection
        ? "Pedidos"
        : sectionMeta.title;
  }

  if (welcomeNode) {
    welcomeNode.textContent = isMasterPlatformHeader
      ? "Administrador do Sistema"
      : isDashboardSection
      ? "Acompanhe em tempo real o desempenho do turno, pedidos e entregas. Dados atualizados automaticamente."
      : isOrdersSection
        ? "Acompanhe e gerencie todos os pedidos em tempo real, com a próxima ação sempre visível para a operação."
        : sectionMeta.description;
  }

  if (searchLabelNode) {
    searchLabelNode.textContent = isDashboardSection
      ? "Resumo do turno"
      : isOrdersSection
        ? "Busca operacional"
      : isScheduledSection
        ? "Busca de agenda"
      : isMenuSection
        ? "Buscar item"
      : isInventorySection
        ? "Buscar estoque"
      : isCustomersSection
        ? "Buscar cliente"
      : isUsersSection
        ? "Buscar usuário"
      : isPromotionsSection
        ? "Buscar promoção"
        : isReviewsSection
            ? "Buscar avaliação"
            : "Buscar pedido";
  }

  if (searchInputNode) {
    searchInputNode.hidden = false;
    searchInputNode.setAttribute("aria-hidden", "false");
    searchInputNode.placeholder = isDashboardSection
      ? "Ctrl + K"
      : isOrdersSection
      ? "Buscar pedido, cliente, telefone..."
      : isScheduledSection
        ? "Buscar por número, cliente, telefone ou horário"
      : isMenuSection
        ? "Buscar por item, categoria ou id"
      : isInventorySection
        ? "Buscar por insumo, categoria, unidade ou status"
      : isCustomersSection
        ? "Buscar por nome ou telefone"
      : isUsersSection
        ? "Buscar por nome, login, email ou tipo"
      : isPromotionsSection
        ? "Buscar por promoção, item, categoria ou validade"
        : isReviewsSection
          ? "Buscar por cliente, comentário ou contato"
          : "Filtrar a leitura operacional";
  }

  if (dashboardSummaryRoot) {
    dashboardSummaryRoot.hidden = !isDashboardSection;
  }

  if (dashboardSummaryPrimaryNode) {
    dashboardSummaryPrimaryNode.textContent = `${dashboardOverview.activeOrders} pedido(s) ativos agora`;
  }

  if (dashboardSummarySecondaryNode) {
    dashboardSummarySecondaryNode.textContent = `Atualizado em ${
      adminState.generatedAt ? formatDateTime(adminState.generatedAt) : "sincronização inicial"
    } com ${dashboardOverview.finalizados} finalizado(s) e ${dashboardOverview.cancelados} cancelado(s).`;
  }

  if (turnPanelRoot) {
    turnPanelRoot.hidden = !isDashboardSection;
  }

  if (isDashboardSection) {
    const dashboardDateSource = adminState.generatedAt
      ? new Date(adminState.generatedAt)
      : new Date();
    const turnOrders = dashboardOverview.visibleOrders
      .filter((order) => {
        const createdAt = new Date(order.createdAt);
        return (
          !Number.isNaN(createdAt.getTime()) &&
          createdAt.getFullYear() === dashboardDateSource.getFullYear() &&
          createdAt.getMonth() === dashboardDateSource.getMonth() &&
          createdAt.getDate() === dashboardDateSource.getDate()
        );
      })
      .sort((left, right) => new Date(left.createdAt) - new Date(right.createdAt));
    const turnStartedAt = turnOrders[0]?.createdAt || adminState.generatedAt || "";

    if (turnPanelPrimaryNode) {
      turnPanelPrimaryNode.textContent = turnStartedAt
        ? `Turno ativo desde ${formatDateTime(turnStartedAt)}`
        : "Turno ativo no gestor";
    }

    if (turnPanelSecondaryNode) {
      turnPanelSecondaryNode.textContent = adminState.generatedAt
        ? `Última sincronização: ${formatDateTime(adminState.generatedAt)}`
        : "Aguardando a primeira sincronização do turno.";
    }
  }

  if (searchCard) {
    searchCard.setAttribute(
      "aria-label",
      isDashboardSection
        ? "Resumo gerencial do turno"
        : isScheduledSection
          ? "Busca operacional de agendamentos"
        : isMenuSection
          ? "Busca operacional de itens do cardápio"
        : isInventorySection
          ? "Busca operacional de estoque"
        : isCustomersSection
          ? "Busca operacional de clientes"
        : isUsersSection
          ? "Busca administrativa de usuários"
        : isPromotionsSection
            ? "Busca operacional de promoções"
            : isReviewsSection
              ? "Busca operacional de avaliações"
              : "Busca operacional de pedidos"
    );
  }

  if (searchSummaryNode && !isDashboardSection) {
    searchSummaryNode.textContent = adminState.searchQuery
      ? isMenuSection
        ? `Filtrando itens por: ${adminState.searchQuery}`
        : isScheduledSection
          ? `Filtrando agendamentos por: ${adminState.searchQuery}`
        : isInventorySection
          ? `Filtrando estoque por: ${adminState.searchQuery}`
        : isCustomersSection
          ? `Filtrando clientes por: ${adminState.searchQuery}`
        : isUsersSection
          ? `Filtrando usuários por: ${adminState.searchQuery}`
        : isPromotionsSection
          ? `Filtrando promoções por: ${adminState.searchQuery}`
          : isReviewsSection
            ? `Filtrando avaliações por: ${adminState.searchQuery}`
        : `Filtrando pedidos por: ${adminState.searchQuery}`
      : isMenuSection
        ? "Buscando no catálogo administrativo e nas categorias do site."
        : isScheduledSection
          ? "Buscando na agenda futura por número, cliente, telefone e horário."
        : isInventorySection
          ? "Buscando em insumos, categorias, validade e status de estoque."
        : isCustomersSection
          ? "Buscando na carteira por nome, telefone, tags e endereço."
        : isUsersSection
          ? "Buscando por nome, login, email, status e tipo."
        : isPromotionsSection
          ? "Buscando em campanhas, períodos e itens vinculados."
          : isReviewsSection
            ? "Buscando em clientes, comentários, notas e janelas de publicação."
        : "Buscando na operação ativa e nos pedidos recentes.";
  }

  if (detailChipNode) {
    detailChipNode.textContent = isOrdersSection
      ? "Detalhes do pedido"
      : isInventorySection
        ? "Estoque"
        : isUsersSection
          ? "Usuários"
        : "Painel gerencial";
  }

  if (notificationCountNode) {
    const notificationCount = getOrdersNotificationCount();
    notificationCountNode.textContent = String(notificationCount);
    notificationCountNode.hidden = !isOrdersSection || notificationCount <= 0;
  }
};

const syncSelectionForActiveSection = () => {
  if (adminState.activeSection === "customers") {
    adminState.selectedCustomerKey =
      getSelectedCustomerCrmRecord()?.key || getVisibleCustomerCrmRecords()[0]?.key || "";
    return;
  }

  if (adminState.activeSection === "dashboard") {
    return;
  }

  if (adminState.activeSection === "menu") {
    adminState.selectedOrderId = "";
    adminState.selectedOrder = null;
    return;
  }

  if (adminState.activeSection === "promotions") {
    const visiblePromotions = getVisiblePromotions();
    const allPromotions = getPromotionsSnapshot().promotions || [];
    const selectedPromotionStillVisible = visiblePromotions.some(
      (promotion) => promotion.id === adminState.selectedPromotionId
    );
    const selectedPromotionStillAvailable = allPromotions.some(
      (promotion) => promotion.id === adminState.selectedPromotionId
    );
    const preferredPromotion = selectedPromotionStillVisible
      ? allPromotions.find((promotion) => promotion.id === adminState.selectedPromotionId) || null
      : visiblePromotions[0] ||
        (selectedPromotionStillAvailable
          ? allPromotions.find((promotion) => promotion.id === adminState.selectedPromotionId) || null
          : null) ||
        allPromotions[0] ||
        null;

    adminState.selectedOrderId = "";
    adminState.selectedOrder = null;

    if (!preferredPromotion) {
      adminState.selectedPromotionId = "";
      return;
    }

    if (adminState.selectedPromotionId !== preferredPromotion.id) {
      adminState.selectedPromotionId = preferredPromotion.id;
    }
    return;
  }

  if (adminState.activeSection === "reviews") {
    const visibleReviews = getVisibleReviews();
    const allReviews = getReviewsSnapshot().reviews || [];
    const selectedReviewStillVisible = visibleReviews.some(
      (review) => review.id === adminState.selectedReviewId
    );
    const selectedReviewStillAvailable = allReviews.some(
      (review) => review.id === adminState.selectedReviewId
    );
    const preferredReview = selectedReviewStillVisible
      ? allReviews.find((review) => review.id === adminState.selectedReviewId) || null
      : visibleReviews[0] ||
        (selectedReviewStillAvailable
          ? allReviews.find((review) => review.id === adminState.selectedReviewId) || null
          : null) ||
        allReviews[0] ||
        null;

    adminState.selectedOrderId = "";
    adminState.selectedOrder = null;

    if (!preferredReview) {
      adminState.selectedReviewId = "";
      return;
    }

    if (adminState.selectedReviewId !== preferredReview.id) {
      adminState.selectedReviewId = preferredReview.id;
    }
    return;
  }

  if (adminState.activeSection === "scheduled") {
    const preferredOrder = getVisibleScheduledOrders()[0] || getScheduledSnapshot().orders[0] || null;

    if (!preferredOrder) {
      adminState.selectedOrderId = "";
      adminState.selectedOrder = null;
      return;
    }

    if (adminState.selectedOrderId !== preferredOrder.id) {
      adminState.selectedOrderId = preferredOrder.id;
      adminState.selectedOrder =
        adminState.selectedOrder?.id === preferredOrder.id ? adminState.selectedOrder : null;
    }
    return;
  }

  if (adminState.activeSection === "deliveries") {
    adminState.selectedOrderId = "";
    adminState.selectedOrder = null;
    return;
  }

  if (adminState.activeSection === "metrics") {
    adminState.selectedOrderId = "";
    adminState.selectedOrder = null;
    return;
  }

  if (adminState.activeSection === "finance") {
    adminState.selectedOrderId = "";
    adminState.selectedOrder = null;
    return;
  }

  if (adminState.activeSection === "inventory") {
    const visibleItems = getVisibleInventoryItems();
    const allItems = getInventorySnapshot().items || [];
    const selectedItemStillVisible = visibleItems.some(
      (item) => item.id === adminState.selectedInventoryItemId
    );
    const selectedItemStillAvailable = allItems.some(
      (item) => item.id === adminState.selectedInventoryItemId
    );

    adminState.selectedOrderId = "";
    adminState.selectedOrder = null;

    if (adminState.selectedInventoryItemId === INVENTORY_NEW_ITEM_ID) {
      return;
    }

    const preferredItem = selectedItemStillVisible
      ? allItems.find((item) => item.id === adminState.selectedInventoryItemId) || null
      : visibleItems[0] ||
        (selectedItemStillAvailable
          ? allItems.find((item) => item.id === adminState.selectedInventoryItemId) || null
          : null) ||
        allItems[0] ||
        null;

    adminState.selectedInventoryItemId = preferredItem?.id || INVENTORY_NEW_ITEM_ID;
    return;
  }

  if (adminState.activeSection === "users") {
    normalizeUsersPage();
    adminState.selectedOrderId = "";
    adminState.selectedOrder = null;

    if (adminState.selectedUserLogin === NEW_ADMIN_USER_LOGIN) {
      return;
    }

    const users = Array.isArray(getUsersSnapshot().users) ? getUsersSnapshot().users : [];
    const visibleUsers = getPaginatedAdminUsers();
    const selectedUserStillVisible = visibleUsers.some((user) => user.login === adminState.selectedUserLogin);
    const selectedUserStillAvailable = users.some((user) => user.login === adminState.selectedUserLogin);
    const preferredUser = selectedUserStillVisible
      ? users.find((user) => user.login === adminState.selectedUserLogin) || null
      : visibleUsers[0] ||
        (selectedUserStillAvailable
          ? users.find((user) => user.login === adminState.selectedUserLogin) || null
          : null) ||
        getSortedAdminUsers()[0] ||
        users[0] ||
        null;

    adminState.selectedUserLogin = preferredUser?.login || "";
    return;
  }

  if (adminState.activeSection === "audit") {
    const preferredAuditOrderId = getFilteredAuditEvents()[0]?.orderId || "";

    if (preferredAuditOrderId && adminState.selectedOrderId !== preferredAuditOrderId) {
      adminState.selectedOrderId = preferredAuditOrderId;
      adminState.selectedOrder =
        adminState.selectedOrder?.id === preferredAuditOrderId ? adminState.selectedOrder : null;
    }
    return;
  }

  if (adminState.activeSection === "orders") {
    // O pedido aberto continua aberto enquanto existir (não pula para o primeiro da fila).
    if (adminState.selectedOrderId && adminState.orders.some((order) => order.id === adminState.selectedOrderId)) {
      return;
    }
    const preferredOrder = getVisibleOperationalOrders()[0] || adminState.orders[0] || null;

    if (preferredOrder && adminState.selectedOrderId !== preferredOrder.id) {
      adminState.selectedOrderId = preferredOrder.id;
      adminState.selectedOrder =
        adminState.selectedOrder?.id === preferredOrder.id ? adminState.selectedOrder : null;
    }
  }
};

const matchesSearchQuery = (order) => {
  const query = String(adminState.searchQuery || "")
    .trim()
    .toLowerCase();

  if (!query) {
    return true;
  }

  const searchableValue = [
    order.publicId,
    order.customerName,
    order.customerPhone,
    order.customerEmail,
    order.addressFull,
    order.itemPreview,
    order.latestStatusNote,
  ]
    .join(" ")
    .toLowerCase();

  return searchableValue.includes(query);
};

const getBoardColumnKey = (order) => {
  if (!order || isClosedOrder(order) || isScheduledAwaitingActivation(order)) {
    return "";
  }

  if (order.status === "Recebido") {
    return "received";
  }

  if (order.status === "Aceito") {
    return "accepted";
  }

  if (order.status === "Em preparo") {
    return "preparing";
  }

  if (order.status === "Pronto") {
    return "ready";
  }

  if (order.status === "Saiu para entrega") {
    return "delivery";
  }

  return "";
};

const getVisibleOperationalOrders = () =>
  adminState.orders.filter((order) => matchesSearchQuery(order) && getBoardColumnKey(order));

const getBoardColumnDefinition = (columnKey) =>
  BOARD_COLUMNS.find((column) => column.key === columnKey) || null;

const formatOrderCountLabel = (count) => `${count} pedido${count === 1 ? "" : "s"}`;

const getBoardOrderStageTimestamp = (order) => {
  const timestamp = new Date(order?.updatedAt || order?.createdAt || 0).getTime();
  return Number.isFinite(timestamp) ? timestamp : Number.MAX_SAFE_INTEGER;
};

const getOrderedBoardColumnOrders = (columnKey, orders = getVisibleOperationalOrders()) =>
  orders
    .map((order, index) => ({ order, index }))
    .filter((entry) => getBoardColumnKey(entry.order) === columnKey)
    .sort((left, right) => {
      const timestampDiff =
        getBoardOrderStageTimestamp(left.order) - getBoardOrderStageTimestamp(right.order);

      if (timestampDiff !== 0) {
        return timestampDiff;
      }

      return left.index - right.index;
    })
    .map((entry) => entry.order);

const getNavIconSvg = (sectionKey) => NAV_ICON_SVGS[sectionKey] || NAV_ICON_SVGS.dashboard;

const getOrderActions = (order) => {
  if (!order || isClosedOrder(order)) {
    return [];
  }

  const actions = [];

  if (order.status === "Recebido") {
    actions.push({
      label: "Aceitar pedido",
      status: "Aceito",
      tone: "primary",
      note: ACTION_NOTES.Aceito,
    });
  }

  if (order.status === "Aceito") {
    actions.push({
      label: "Iniciar preparo",
      status: "Em preparo",
      tone: "primary",
      note: ACTION_NOTES["Em preparo"],
    });
  }

  if (order.status === "Em preparo") {
    actions.push({
      label: "Marcar como pronto",
      status: "Pronto",
      tone: "success",
      note: ACTION_NOTES.Pronto,
    });
  }

  if (order.status === "Pronto" && isDiningOrder(order)) {
    actions.push({
      label: "Marcar como servido",
      status: "Entregue",
      tone: "success",
      note: "Pedido servido na mesa.",
    });
  } else if (order.status === "Pronto") {
    actions.push({
      label: order.fulfillmentMode === "pickup" ? "Concluir retirada" : "Despachar",
      status: order.fulfillmentMode === "pickup" ? "Retirada concluida" : "Saiu para entrega",
      tone: order.fulfillmentMode === "pickup" ? "success" : "info",
      note:
        order.fulfillmentMode === "pickup"
          ? ACTION_NOTES["Retirada concluida"]
          : ACTION_NOTES["Saiu para entrega"],
    });
  }

  if (order.status === "Saiu para entrega") {
    actions.push({
      label: "Concluir entrega",
      status: "Entregue",
      tone: "success",
      note: ACTION_NOTES.Entregue,
    });
  }

  actions.push({
    label: "Cancelar",
    status: "Cancelado",
    tone: "danger",
    note: ACTION_NOTES.Cancelado,
  });

  return actions;
};

const getPrimaryAction = (order) => getOrderActions(order).find((action) => action.tone !== "danger") || null;

const getOrderFlowStages = (order) => {
  if (!order) {
    return [];
  }

  if (order.status === "Cancelado") {
    return [{ label: "Cancelado", state: "cancelled" }];
  }

  const stages = ["Recebido", "Aceito", "Em preparo", "Pronto"];

  if (order.fulfillmentMode === "pickup") {
    stages.push("Retirada concluida");
  } else {
    stages.push("Saiu para entrega", "Entregue");
  }

  const currentStatus = resolveCanonicalOrderStatus(order.status, order.fulfillmentMode) || order.status;
  const currentIndex = stages.indexOf(currentStatus);

  return stages.map((status, index) => ({
    label: status,
    state:
      currentIndex === -1
        ? "upcoming"
        : index < currentIndex
          ? "done"
          : index === currentIndex
            ? "current"
            : "upcoming",
  }));
};

const renderOrderFlowStages = (order) =>
  getOrderFlowStages(order)
    .map(
      (stage) => `
        <span class="admin-detail-flow-step is-${escapeHtml(stage.state)}">${escapeHtml(stage.label)}</span>
      `
    )
    .join("");

const getManualStatusOptions = (order) =>
  ORDER_STATUSES.filter((status) => {
    if (isDiningOrder(order) && (status === "Saiu para entrega" || status === "Retirada concluida")) {
      return false;
    }

    if (status === "Saiu para entrega" && order?.fulfillmentMode === "pickup") {
      return false;
    }

    if (status === "Retirada concluida" && order?.fulfillmentMode !== "pickup") {
      return false;
    }

    if (status === "Entregue" && order?.fulfillmentMode === "pickup") {
      return false;
    }

    return true;
  });

const buildClientSideStats = (orders) => {
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
  const todayOrders = orders.filter((order) => {
    const orderDate = new Date(order.createdAt);

    if (Number.isNaN(orderDate.getTime())) {
      return false;
    }

    const orderKey = `${orderDate.getFullYear()}-${String(orderDate.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(orderDate.getDate()).padStart(2, "0")}`;
    return orderKey === todayKey;
  });

  const byStatus = ORDER_STATUSES.reduce((summary, status) => {
    summary[status] = orders.filter((order) => order.status === status).length;
    return summary;
  }, {});

  return {
    totalOrders: orders.length,
    activeOrders: orders.filter(
      (order) => !isClosedOrder(order) && !isScheduledAwaitingActivation(order)
    ).length,
    scheduledOrders: orders.filter(
      (order) => order.timingMode === "scheduled" && isScheduledAwaitingActivation(order)
    ).length,
    todayOrders: todayOrders.length,
    preparingOrders: byStatus["Em preparo"] || 0,
    readyOrders: byStatus.Pronto || 0,
    deliveryOrders: byStatus["Saiu para entrega"] || 0,
    todayRevenue: todayOrders
      .filter((order) => order.status !== "Cancelado")
      .reduce((sum, order) => sum + getOrderProductRevenue(order), 0),
    byStatus,
  };
};

const getStatsSnapshot = () => {
  const fallback = buildClientSideStats(adminState.orders);

  return {
    ...fallback,
    ...(adminState.stats || {}),
  };
};

const updateSidebarMeta = () => {
  const generatedAtNode = document.querySelector("[data-admin-generated-at]");
  const storageNode = document.querySelector("[data-admin-storage-mode]");
  const listSummaryNode = document.querySelector("[data-admin-list-summary]");
  const boardTotalNode = document.querySelector("[data-admin-board-total]");
  const boardFocusNode = document.querySelector("[data-admin-board-focus]");
  const searchSummaryNode = document.querySelector("[data-admin-search-summary]");
  const opsRibbonRoot = document.querySelector("[data-admin-ops-ribbon]");
  const visibleOrders = getVisibleOperationalOrders();
  const hasSearch = Boolean(String(adminState.searchQuery || "").trim());
  const sectionMeta = getSectionMeta();
  const dashboardOverview = getDashboardOverview();
  const metricsHeadline = getMetricsHeadlineStats();
  const metricsSnapshot = getMetricsSnapshot();
  const metricsFilters = metricsSnapshot?.filters || adminState.metricsFilters;
  const financeSnapshot = getFinanceSnapshot();
  const financeOverview = financeSnapshot.overview || {};
  const scheduledOrders = getVisibleScheduledOrders();
  const menuSections = getVisibleMenuSections();
  const promotions = getVisiblePromotions();
  const menuItemsCount = menuSections.reduce((sum, section) => sum + (section.items?.length || 0), 0);
  const userNameNode = document.querySelector("[data-admin-user-name]");
  const userInitialsNode = document.querySelector("[data-admin-user-initials]");

  if (generatedAtNode) {
    generatedAtNode.textContent = adminState.generatedAt
      ? `Atualizado em ${formatDateTime(adminState.generatedAt)}.`
      : "Atualizando leitura operacional...";
  }

  if (storageNode) {
    storageNode.textContent = buildStorageLabel(adminState.storageMode);
  }

  if (userNameNode) {
    userNameNode.textContent = adminState.adminDisplayName || "Administrador";
  }

  if (userInitialsNode) {
    userInitialsNode.textContent = getAdminDisplayInitials(adminState.adminDisplayName || "Administrador");
  }

  if (boardTotalNode) {
    boardTotalNode.textContent =
      adminState.activeSection === "dashboard"
        ? `${dashboardOverview.activeOrders} pedido(s) ativos e ${dashboardOverview.finalizados} concluído(s) no recorte atual.`
        : adminState.activeSection === "scheduled"
        ? `${scheduledOrders.length} pedido(s) agendado(s) aguardando liberacao para o fluxo ativo.`
        : adminState.activeSection === "menu"
        ? `${menuItemsCount} item(ns) visíveis para controle operacional do cardápio.`
        : adminState.activeSection === "promotions"
        ? `${promotions.length} promoção(ões) visível(is) no gestor.`
        : adminState.activeSection === "metrics" && metricsSnapshot
        ? `${metricsHeadline.totalOrders} pedido(s) analisado(s) no período.`
        : adminState.activeSection === "finance"
        ? `${financeOverview.paidOrders || 0} pedido(s) pago(s), ${financeOverview.pendingOrders || 0} pendente(s) e ${financeOverview.cancelledOrders || 0} cancelado(s).`
        : visibleOrders.length > 0
          ? `${visibleOrders.length} pedido(s) ativos em operação.`
          : "Nenhum pedido ativo no kanban.";
  }

  if (boardFocusNode) {
    boardFocusNode.textContent = hasSearch
      ? `Filtro ativo: ${adminState.searchQuery}`
      : adminState.activeSection === "dashboard"
        ? "Resumo executivo do turno com foco em volume, receita e conclusao."
      : adminState.activeSection === "metrics" && metricsSnapshot
        ? `${metricsSnapshot.filters.periodLabel} | ${metricsFilters.startDate} ate ${metricsFilters.endDate}`
      : adminState.activeSection === "finance"
        ? financeSnapshot.filters?.rangeLabel || "Período financeiro"
      : sectionMeta.focus;
  }

  if (listSummaryNode) {
    listSummaryNode.textContent = hasSearch
      ? adminState.activeSection === "menu"
        ? `${menuItemsCount} item(ns) encontrados com o filtro atual.`
        : adminState.activeSection === "scheduled"
          ? `${scheduledOrders.length} agendamento(s) encontrados com o filtro atual.`
          : adminState.activeSection === "promotions"
            ? `${promotions.length} promoção(ões) encontrada(s) com o filtro atual.`
          : `${visibleOrders.length} pedido(s) encontrado(s) com o filtro atual.`
      : adminState.activeSection === "dashboard"
        ? `Pedidos do dia, receita e fechamento consolidados para ${adminState.adminDisplayName || "o turno atual"}.`
      : adminState.activeSection === "scheduled"
        ? `${sectionMeta.title} com entrega, retirada e horários futuros separados da fila imediata.`
      : adminState.activeSection === "menu"
        ? `${sectionMeta.title} sincronizado com o site público e com a criação de pedidos.`
      : adminState.activeSection === "promotions"
        ? `${sectionMeta.title} com vigência automática, reflexo público e preço válido no fechamento.`
      : adminState.activeSection === "metrics" && metricsSnapshot
        ? `${metricsHeadline.totalFinalized} concluidos, ${metricsHeadline.totalCancelled} cancelados e ${metricsHeadline.totalPickedUp} retirados no recorte atual.`
      : adminState.activeSection === "finance"
        ? `Fechamento com ${formatMoney(financeOverview.receivedRevenue || 0)} recebido e ${formatMoney(financeOverview.deliveryPayout || 0)} em repasses.`
      : `${sectionMeta.title} sincronizado com os pedidos reais do gestor.`;
  }

  if (searchSummaryNode) {
    searchSummaryNode.textContent = hasSearch
      ? `Filtrando por: ${adminState.searchQuery}`
      : adminState.activeSection === "dashboard"
        ? "Os indicadores abaixo mostram uma leitura consolidada do turno."
      : adminState.activeSection === "scheduled"
        ? "Filtre por data para trabalhar a agenda futura sem misturar com pedidos imediatos."
      : adminState.activeSection === "menu"
        ? "A busca global encontra itens, categorias e estados operacionais do cardápio."
      : adminState.activeSection === "promotions"
        ? "A busca global encontra campanhas, períodos, categorias e itens afetados."
      : adminState.activeSection === "metrics" && metricsSnapshot
        ? "Os filtros deste modulo leem pedidos reais e trilha de auditoria do período."
      : adminState.activeSection === "finance"
        ? "Os filtros desta aba recalculam faturamento, pagamentos, repasses e fechamento."
      : "Buscando na operação ativa e nos pedidos recentes.";
  }

  if (opsRibbonRoot) {
    opsRibbonRoot.hidden = false;
    opsRibbonRoot.classList.toggle("is-dashboard-executive", adminState.activeSection === "dashboard");
    opsRibbonRoot.innerHTML =
      adminState.activeSection === "dashboard"
        ? renderDashboardExecutiveRow(dashboardOverview)
        : adminState.activeSection === "metrics" && metricsSnapshot
        ? `
          <article class="admin-ribbon-card is-accent">
            <span class="admin-chip">${escapeHtml(sectionMeta.chip)}</span>
            <strong>${escapeHtml(sectionMeta.title)}</strong>
            <p>${escapeHtml(sectionMeta.description)}</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Conclusao</span>
            <strong>${escapeHtml(formatPercent(metricsHeadline.completionRate))}</strong>
            <p>${escapeHtml(String(metricsHeadline.totalFinalized))} pedido(s) concluídos no período.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Cancelamento</span>
            <strong>${escapeHtml(formatPercent(metricsHeadline.cancellationRate))}</strong>
            <p>${escapeHtml(String(metricsHeadline.totalCancelled))} cancelamento(s) no recorte atual.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Resposta inicial</span>
            <strong>${escapeHtml(formatDuration(metricsHeadline.responseAverageMs))}</strong>
            <p>Tempo médio do primeiro toque administrativo.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Receita valida</span>
            <strong>${escapeHtml(formatMoney(metricsSnapshot.overview?.totalRevenue || 0))}</strong>
            <p>Ticket médio de ${escapeHtml(formatMoney(metricsSnapshot.overview?.averageTicket || 0))}.</p>
          </article>
        `
        : adminState.activeSection === "finance"
        ? `
          <article class="admin-ribbon-card is-accent">
            <span class="admin-chip">Financeiro</span>
            <strong>${escapeHtml(formatMoney(financeOverview.grossRevenue || 0))}</strong>
            <p>${escapeHtml(financeSnapshot.filters?.rangeLabel || "Período financeiro atual")}.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Líquido</span>
            <strong>${escapeHtml(formatMoney(financeOverview.netRevenue || 0))}</strong>
            <p>Produtos após taxas de entrega e descontos estimados.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Recebido</span>
            <strong>${escapeHtml(formatMoney(financeOverview.receivedRevenue || 0))}</strong>
            <p>${escapeHtml(String(financeOverview.paidOrders || 0))} pedido(s) pago(s) no período.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Repasse</span>
            <strong>${escapeHtml(formatMoney(financeOverview.deliveryPayout || 0))}</strong>
            <p>Calculado pela regra configurada em Entregas.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Pendente</span>
            <strong>${escapeHtml(formatMoney(financeOverview.pendingAmount || 0))}</strong>
            <p>Pedidos em aberto separados do fechamento recebido.</p>
          </article>
        `
        : `
          <article class="admin-ribbon-card is-accent">
            <span class="admin-chip">${escapeHtml(sectionMeta.chip)}</span>
            <strong>${escapeHtml(sectionMeta.title)}</strong>
            <p>Leitura rápida do fluxo principal com foco no kanban e no painel lateral.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Prontos</span>
            <strong>${escapeHtml(String(getStatsSnapshot().readyOrders ?? 0))}</strong>
            <p>Pedidos aguardando retirada ou saída para entrega.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Agendados</span>
            <strong>${escapeHtml(String(getStatsSnapshot().scheduledOrders ?? 0))}</strong>
            <p>Pedidos futuros separados da fila imediata.</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Atualização</span>
            <strong>${escapeHtml(
              adminState.generatedAt ? formatTime(adminState.generatedAt) : "--:--"
            )}</strong>
            <p>${escapeHtml(
              adminState.generatedAt
                ? `Sincronizado em ${formatDateTime(adminState.generatedAt)}.`
                : "Sincronizando a leitura do gestor."
            )}</p>
          </article>
          <article class="admin-ribbon-card">
            <span>Busca</span>
            <strong>${escapeHtml(hasSearch ? "Filtro ativo" : "Sem filtro")}</strong>
            <p>${escapeHtml(
              hasSearch ? `Resultados para: ${adminState.searchQuery}` : "Toda a operação visível no momento."
            )}</p>
          </article>
        `;
  }
};

const renderSidebarNav = () => {
  const navRoot = document.querySelector("[data-admin-nav]");
  const stats = getStatsSnapshot();
  const customerRecords = getCustomerRecords();
  const finance = getFinancialOverview();
  const dashboardOverview = getDashboardOverview();

  if (!navRoot) {
    return;
  }

  ensureActiveSectionAllowed();

  // Caixa e Pedidos continuam no HTML do menu, só escondidos: atalhos internos
  // (Financeiro "ver pedidos", aviso de pedido novo, abas de Resultados) abrem
  // a seção clicando no botão do menu.
  const sidebarKeys = new Set(getSidebarNavSections().map((section) => section.key));
  navRoot.innerHTML = getVisibleNavSections().map((section) => {
    const isActive = adminState.activeSection === section.key;
    const isHiddenInSidebar = !sidebarKeys.has(section.key);
    const isImplemented = IMPLEMENTED_SECTIONS.has(section.key);
    const badgeValue = (() => {
      if (section.key === "dashboard") {
        return String(dashboardOverview.stats.todayOrders ?? 0);
      }

      if (section.key === "orders") {
        return String(stats.activeOrders ?? 0);
      }

      if (section.key === "scheduled") {
        return String(stats.scheduledOrders ?? 0);
      }

      if (section.key === "menu") {
        return String(adminState.menuSnapshot?.summary?.totalItems || 0);
      }

      if (section.key === "promotions") {
        return String(adminState.promotionsSnapshot?.summary?.activePromotions || 0);
      }

      if (section.key === "reviews") {
        return String(adminState.reviewsSnapshot?.summary?.publishedReviews || 0);
      }

      if (section.key === "deliveries") {
        return String(getRouteOrders().length + getReadyForDispatchOrders().length + getPickupReadyOrders().length);
      }

      if (section.key === "customers") {
        return String(customerRecords.length);
      }

      if (section.key === "finance") {
        const roundedRevenue = Math.round(Number(finance.grossRevenue || 0));
        return `R$${roundedRevenue}`;
      }

      if (section.key === "metrics") {
        return String(getMetricsSnapshot()?.overview?.totalOrders || adminState.orders.length || 0);
      }

      if (section.key === "reports") {
        return String(adminState.orders.length);
      }

      if (section.key === "inventory") {
        const summary = getInventorySnapshot().summary || {};
        const alerts = Number(summary.criticalItems || 0) + Number(summary.lowItems || 0);
        return alerts > 0 ? `${alerts} ${alerts === 1 ? "alerta" : "alertas"}` : "0";
      }

      if (section.key === "settings") {
        return "Site";
      }

      if (section.key === "users") {
        return String(getUsersSnapshot().users?.length || 0);
      }

      if (section.key === "audit") {
        return String(adminState.auditEvents.length || 0);
      }

      return "Em breve";
    })();

    const isLocked = isPlanLockedSection(section.key);
    const cashRegisterSubmenu = section.key === "cash-register" && isActive && !isHiddenInSidebar && !isLocked
      ? `
        <div class="admin-nav-submenu" aria-label="Opções do caixa">
          <button type="button" data-cash-register-subview="floor">Salão</button>
          <button type="button" data-cash-register-subview="opening">Abertura de Caixa</button>
          <button type="button" data-cash-register-subview="closing">Fechamento de Caixa</button>
        </div>
      `
      : "";

    return `
      <button
        class="admin-nav-item${isActive ? " is-active" : ""}${!isImplemented ? " is-disabled" : ""}${isLocked ? " is-plan-locked" : ""}"
        type="button"
        data-admin-section="${escapeHtml(section.key)}"
        ${isActive ? 'aria-current="page"' : ""}
        ${isHiddenInSidebar ? 'hidden style="display:none" aria-hidden="true" tabindex="-1"' : ""}
      >
        <span class="admin-nav-icon" aria-hidden="true">${getNavIconSvg(section.key)}</span>
        <div>
          <strong>${escapeHtml(section.label)}</strong>
          <small>${escapeHtml(section.helper)}</small>
        </div>
        ${
          isLocked
            ? `<span class="admin-nav-badge is-plan-locked" title="Disponível no plano ${escapeHtml(FEATURE_MIN_PLAN[SECTION_FEATURE_MAP[section.key]]?.name || "superior")}">🔒 ${escapeHtml(FEATURE_MIN_PLAN[SECTION_FEATURE_MAP[section.key]]?.name || "Plano")}</span>`
            : (section.key === "inventory" && String(badgeValue) !== "0") || section.key === "settings"
            ? `<span class="admin-nav-badge${section.key === "inventory" ? " is-alert" : ""}">${escapeHtml(badgeValue)}</span>`
            : ""
        }
      </button>
      ${cashRegisterSubmenu}
    `;
  }).join("");
  appendNavGroupHeadings(navRoot);
};

const NAV_GROUPS = Object.freeze([
  { key: "operacao", label: "Operação", sections: ["orders", "scheduled", "deliveries"] },
  { key: "cardapio", label: "Cardápio", sections: ["menu", "inventory"] },
  { key: "clientes", label: "Clientes", sections: ["customers", "promotions", "reviews"] },
  { key: "resultados", label: "Resultados", sections: ["metrics", "finance", "fiscal", "reports", "forecast"] },
  { key: "ajustes", label: "Ajustes", sections: ["settings", "users", "audit"] },
]);

const appendNavGroupHeadings = (navRoot) => {
  const visibleKeys = new Set(getSidebarNavSections().map((section) => section.key));
  navRoot.insertAdjacentHTML(
    "beforeend",
    NAV_GROUPS.filter((group) => group.sections.some((key) => visibleKeys.has(key)))
      .map((group) => `<span class="gx-nav-heading" data-nav-group="${group.key}" role="presentation">${escapeHtml(group.label)}</span>`)
      .join("")
  );
};

const renderDashboardStats = () => {
  const statsRoot = document.querySelector("[data-admin-stats]");
  const overview = getDashboardOverview();
  const isDashboardSection = adminState.activeSection === "dashboard";
  const isOrdersSection = adminState.activeSection === "orders";

  if (!statsRoot) {
    return;
  }

  statsRoot.classList.toggle("is-stage-bar", isOrdersSection);
  if (isOrdersSection) {
    statsRoot.classList.add("is-orders-layout");
    renderOrdersStageBar(statsRoot);
    return;
  }

  const renderStatIcon = (iconKey) => {
    const icons = {
      received:
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 6.5h10M8 4h8l1 2.5V20a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V6.5L8 4Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /><path d="M9.5 11h5M9.5 15h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg>',
      accepted:
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8 12 2.5 2.5L16 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8" /></svg>',
      preparing:
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 14h10M6 10h12M9 6h6M8 18h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /><path d="M5 18h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>',
      ready:
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.5 12.5 11 15l4.5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /><path d="M19 8.5V19a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8.5M9 5h6l1 3H8l1-3Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>',
      delivery:
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 7.5h11v8H3zM14 10h3.5l2.5 2.5v3H14z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /><circle cx="8" cy="18" r="1.8" stroke="currentColor" stroke-width="1.8" /><circle cx="18" cy="18" r="1.8" stroke="currentColor" stroke-width="1.8" /></svg>',
      finished:
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /><rect x="5" y="4" width="14" height="16" rx="2" stroke="currentColor" stroke-width="1.8" /></svg>',
      revenue:
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16M16 7.5c0-1.38-1.79-2.5-4-2.5s-4 1.12-4 2.5 1.79 2.5 4 2.5 4 1.12 4 2.5-1.79 2.5-4 2.5-4-1.12-4-2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>',
    };

    return icons[iconKey] || icons.received;
  };

  const cards = isOrdersSection
    ? (() => {
        const visibleOrders = getVisibleOperationalOrders();
        const buildStageStat = (status, config) => {
          const orders = visibleOrders.filter((order) => order.status === status);
          return {
            ...config,
            value: orders.length,
            helper: formatMoney(orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)),
          };
        };

        return [
          buildStageStat("Recebido", {
            label: "Recebidos",
            toneClass: "is-neutral",
            iconKey: "received",
            summary: "Aguardando aceite",
          }),
          buildStageStat("Aceito", {
            label: "Aceitos",
            toneClass: "is-revenue",
            iconKey: "accepted",
            summary: "Fila confirmada",
          }),
          buildStageStat("Em preparo", {
            label: "Em preparo",
            toneClass: "is-preparing",
            iconKey: "preparing",
            summary: "Execucao da cozinha",
          }),
          buildStageStat("Pronto", {
            label: "Prontos",
            toneClass: "is-ready",
            iconKey: "ready",
            summary: "Liberados para saída",
          }),
          buildStageStat("Saiu para entrega", {
            label: "Saiu para entrega",
            toneClass: "is-delivery",
            iconKey: "delivery",
            summary: "Pedidos em rota",
          }),
          {
            label: "Finalizados hoje",
            value: overview.finalizados,
            helper: formatMoney(overview.finance.closedRevenue || 0),
            summary: "Concluídos no recorte",
            toneClass: "is-revenue",
            iconKey: "finished",
          },
        ];
      })()
    : isDashboardSection
      ? [
        {
          label: "Pedidos do dia",
          value: overview.stats.todayOrders ?? 0,
          helper: "volume monitorado hoje",
          toneClass: "is-neutral",
          iconKey: "received",
        },
        {
          label: "Em preparo",
          value: overview.stats.preparingOrders ?? 0,
          helper: "na cozinha agora",
          toneClass: "is-preparing",
          iconKey: "preparing",
        },
        {
          label: "Em rota",
          value: overview.stats.deliveryOrders ?? 0,
          helper: "com motoboy",
          toneClass: "is-delivery",
          iconKey: "delivery",
        },
        {
          label: "Faturamento hoje",
          value: formatMoney(overview.stats.todayRevenue ?? 0),
          helper: "receita valida hoje",
          toneClass: "is-revenue",
          iconKey: "revenue",
        },
      ]
      : [
          {
            label: "Pedidos do dia",
            value: overview.stats.todayOrders ?? 0,
            helper: "volume monitorado hoje",
            toneClass: "is-neutral",
            iconKey: "received",
          },
          {
            label: "Em preparo",
            value: overview.stats.preparingOrders ?? 0,
            helper: "na cozinha agora",
            toneClass: "is-preparing",
            iconKey: "preparing",
          },
          {
            label: "Em rota",
            value: overview.stats.deliveryOrders ?? 0,
            helper: "com motoboy",
            toneClass: "is-delivery",
            iconKey: "delivery",
          },
          {
            label: "Faturamento",
            value: formatMoney(overview.stats.todayRevenue ?? 0),
            helper: "receita valida hoje",
            toneClass: "is-revenue",
            iconKey: "revenue",
          },
          {
            label: "Valor bruto vendido",
            value: formatMoney(overview.finance.grossRevenue || 0),
            helper: "pedidos não cancelados",
            toneClass: "is-neutral",
            iconKey: "revenue",
          },
          {
            label: "Finalizados",
            value: overview.finalizados,
            helper: "pedidos concluídos",
            toneClass: "is-ready",
            iconKey: "finished",
          },
          {
            label: "Cancelados",
            value: overview.cancelados,
            helper: "perdas operacionais",
            toneClass: "is-danger",
            iconKey: "accepted",
          },
          {
            label: "Ticket médio",
            value: formatMoney(overview.finance.averageTicket || 0),
            helper: "média por pedido válido",
            toneClass: "is-revenue",
            iconKey: "revenue",
          },
        ];

  statsRoot.classList.toggle("is-orders-layout", isOrdersSection);

  statsRoot.innerHTML = cards
    .map(
      (card) => `
        <article class="admin-stat-card ${card.toneClass}">
          <div class="admin-stat-card-topline">
            <span class="admin-stat-card-icon" aria-hidden="true">${renderStatIcon(card.iconKey)}</span>
            <span>${escapeHtml(card.label)}</span>
          </div>
          <strong>${escapeHtml(String(card.value))}</strong>
          <small>${escapeHtml(card.helper)}</small>
          ${card.summary ? `<em class="admin-stat-card-summary">${escapeHtml(card.summary)}</em>` : ""}
        </article>
      `
    )
    .join("");
};

const renderDashboardSummaryBars = (items, maxValue) =>
  items
    .map(
      (item) => `
        <div class="admin-dashboard-status-row is-${escapeHtml(item.tone || "neutral")}">
          <strong>${escapeHtml(item.label)}</strong>
          <span>${escapeHtml(`${item.value} pedido(s)`)}</span>
          <div class="admin-dashboard-status-track">
            <span style="width: ${escapeHtml(String(Math.max(0, Math.min(100, item.percent || 0))))}%"></span>
          </div>
          <strong>${escapeHtml(formatPercent(item.percent || 0))}</strong>
        </div>
      `
    )
    .join("");

const renderDashboardFlowRows = (items) =>
  items
    .map(
      (item) => `
        <div class="admin-dashboard-flow-row is-${escapeHtml(item.key || "default")}">
          <span class="admin-dashboard-flow-row-icon" aria-hidden="true">${renderDashboardFlowIcon(
            item.key
          )}</span>
          <div class="admin-dashboard-flow-row-copy">
            <strong>${escapeHtml(item.label)}</strong>
            <small>${escapeHtml(item.helper)}</small>
          </div>
          <strong class="admin-dashboard-flow-row-value">${escapeHtml(String(item.value))}</strong>
        </div>
      `
    )
    .join("");

const renderDashboardFlowIcon = (key) => {
  const icons = {
    delivery:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7.5h10v8H4zM14 10h3l3 3v2h-6z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /><circle cx="8" cy="18" r="1.6" stroke="currentColor" stroke-width="1.8" /><circle cx="18" cy="18" r="1.6" stroke="currentColor" stroke-width="1.8" /></svg>',
    pickup:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 11h10l-1 8H8l-1-8Zm2-3V6a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>',
    active:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 17c2.1-3.7 4.5-5.5 7-5.5S16.9 13.3 19 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /><path d="m9 14 2.2-4 1.6 2 2.2-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>',
    scheduled:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3v3M17 3v3M4 9h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm6 7v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /><circle cx="12" cy="12" r="0.9" fill="currentColor" /></svg>',
  };

  return icons[key] || icons.delivery;
};

const renderDashboardExecutiveRow = (overview) => {
  const cancellationPercent = Math.round((overview.cancelados / Math.max(overview.visibleOrders.length, 1)) * 100);

  return `
    <article class="admin-dashboard-block admin-dashboard-summary-block">
      <div class="admin-dashboard-block-head">
        <h3>Resumo do turno</h3>
      </div>
      <div class="admin-dashboard-summary-grid">
        <article class="admin-dashboard-summary-card is-green">
          <div class="admin-dashboard-summary-card-head">
            <span class="admin-dashboard-summary-card-icon" aria-hidden="true">${renderDashboardMetricIcon("revenue")}</span>
            <span>Receita validada</span>
          </div>
          <strong>${escapeHtml(formatMoney(overview.finance.grossRevenue || 0))}</strong>
          <small>Pedidos validados no recorte</small>
        </article>
        <article class="admin-dashboard-summary-card is-blue">
          <div class="admin-dashboard-summary-card-head">
            <span class="admin-dashboard-summary-card-icon" aria-hidden="true">${renderDashboardMetricIcon("ticket")}</span>
            <span>Ticket médio</span>
          </div>
          <strong>${escapeHtml(formatMoney(overview.finance.averageTicket || 0))}</strong>
          <small>Média por pedido válido</small>
        </article>
        <article class="admin-dashboard-summary-card is-purple">
          <div class="admin-dashboard-summary-card-head">
            <span class="admin-dashboard-summary-card-icon" aria-hidden="true">${renderDashboardMetricIcon("completed")}</span>
            <span>Pedidos concluídos</span>
          </div>
          <strong>${escapeHtml(String(overview.finalizados))}</strong>
          <small>Encerrados com sucesso</small>
        </article>
        <article class="admin-dashboard-summary-card is-red">
          <div class="admin-dashboard-summary-card-head">
            <span class="admin-dashboard-summary-card-icon" aria-hidden="true">${renderDashboardMetricIcon("cancelled")}</span>
            <span>Cancelados</span>
          </div>
          <strong>${escapeHtml(String(overview.cancelados))}</strong>
          <small>${escapeHtml(`${formatPercent(cancellationPercent)} do total`)}</small>
        </article>
      </div>
    </article>
    <article class="admin-dashboard-block admin-dashboard-distribution-block">
      <div class="admin-dashboard-block-head">
        <h3>Distribuição por status</h3>
        <span>${escapeHtml(`${overview.visibleOrders.length} pedido(s) no recorte`)}</span>
      </div>
      <div class="admin-dashboard-status-list">
        ${renderDashboardSummaryBars(overview.statusBreakdown, overview.statusTotal)}
      </div>
    </article>
  `;
};

const renderDashboardMetricIcon = (key) => {
  const icons = {
    revenue:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16M16 7.5c0-1.38-1.79-2.5-4-2.5s-4 1.12-4 2.5 1.79 2.5 4 2.5 4 1.12 4 2.5-1.79 2.5-4 2.5-4-1.12-4-2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>',
    ticket:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16M8.5 8.5A3.5 3.5 0 0 1 12 5c1.93 0 3.5 1.12 3.5 2.5S13.93 10 12 10s-3.5 1.12-3.5 2.5S10.07 15 12 15a3.5 3.5 0 0 0 3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>',
    completed:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8.5 12.5 2.2 2.2 4.8-5.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8" /></svg>',
    cancelled:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 9 6 6M15 9l-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8" /></svg>',
  };

  return icons[key] || icons.revenue;
};

const formatDashboardAxisValue = (value) => {
  const numericValue = Number(value || 0);

  if (numericValue <= 0) {
    return "R$ 0";
  }

  if (numericValue >= 1000) {
    const compactValue = numericValue / 1000;
    const hasDecimal = Math.abs(compactValue % 1) > 0.01;
    return `R$ ${String(compactValue.toFixed(hasDecimal ? 1 : 0)).replace(".", ",")}k`;
  }

  return `R$ ${Math.round(numericValue)}`;
};

const getDashboardRevenuePeriodMeta = (periodKey) =>
  DASHBOARD_REVENUE_PERIODS.find((period) => period.key === periodKey) || DASHBOARD_REVENUE_PERIODS[0];

const buildDashboardRevenueXAxisTicks = (labels) => {
  if (labels.length <= 5) {
    return labels;
  }

  const indexes = Array.from(
    new Set([
      0,
      Math.round((labels.length - 1) * 0.25),
      Math.round((labels.length - 1) * 0.5),
      Math.round((labels.length - 1) * 0.75),
      labels.length - 1,
    ])
  );

  return indexes.map((index) => labels[index]);
};

const formatDashboardDayLabel = (value) =>
  new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  }).format(value);

const buildDashboardRevenueTrend = (orders, periodKey = adminState.dashboardRevenuePeriod) => {
  const referenceDate = adminState.generatedAt ? new Date(adminState.generatedAt) : new Date();
  const normalizedReferenceDate = new Date(referenceDate);
  normalizedReferenceDate.setHours(0, 0, 0, 0);
  const period = getDashboardRevenuePeriodMeta(periodKey);
  let chartValues = [];
  let xAxisLabels = [];
  let periodRevenue = 0;

  if (period.key === "today") {
    const hourlyRevenue = Array.from({ length: 24 }, () => 0);

    orders
      .filter((order) => order.status !== "Cancelado")
      .forEach((order) => {
        const createdAt = new Date(order.createdAt);

        if (
          Number.isNaN(createdAt.getTime()) ||
          createdAt.getFullYear() !== referenceDate.getFullYear() ||
          createdAt.getMonth() !== referenceDate.getMonth() ||
          createdAt.getDate() !== referenceDate.getDate()
        ) {
          return;
        }

        hourlyRevenue[createdAt.getHours()] += getOrderProductRevenue(order);
      });

    chartValues = [];
    hourlyRevenue.reduce((sum, amount) => {
      const nextValue = sum + amount;
      chartValues.push(nextValue);
      return nextValue;
    }, 0);
    periodRevenue = chartValues[chartValues.length - 1] || 0;
    xAxisLabels = ["00h", "06h", "12h", "18h", "23h"];
  } else {
    const totalDays = period.key === "7d" ? 7 : 30;
    const startDate = new Date(normalizedReferenceDate);
    startDate.setDate(startDate.getDate() - (totalDays - 1));
    const dayRevenue = Array.from({ length: totalDays }, () => 0);
    const dayLabels = Array.from({ length: totalDays }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);
      return formatDashboardDayLabel(date);
    });

    orders
      .filter((order) => order.status !== "Cancelado")
      .forEach((order) => {
        const createdAt = new Date(order.createdAt);

        if (Number.isNaN(createdAt.getTime())) {
          return;
        }

        const normalizedCreatedAt = new Date(createdAt);
        normalizedCreatedAt.setHours(0, 0, 0, 0);

        if (normalizedCreatedAt < startDate || normalizedCreatedAt > normalizedReferenceDate) {
          return;
        }

        const dayIndex = Math.floor(
          (normalizedCreatedAt.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)
        );

        if (dayIndex < 0 || dayIndex >= totalDays) {
          return;
        }

        dayRevenue[dayIndex] += getOrderProductRevenue(order);
      });

    chartValues = dayRevenue;
    periodRevenue = dayRevenue.reduce((sum, value) => sum + value, 0);
    xAxisLabels = buildDashboardRevenueXAxisTicks(dayLabels);
  }

  const chartWidth = 440;
  const chartHeight = 182;
  const maxValue = Math.max(...chartValues, 0);
  const scaledMax = maxValue > 0 ? Math.ceil(maxValue / 500) * 500 : 3000;
  const points = chartValues.map((value, index) => {
    const denominator = Math.max(chartValues.length - 1, 1);
    const x = Number(((index / denominator) * chartWidth).toFixed(2));
    const y = Number((chartHeight - (value / Math.max(scaledMax, 1)) * chartHeight).toFixed(2));
    return { x, y, value };
  });
  const polylinePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPath = `M0 ${chartHeight} ${points
    .map((point) => `L${point.x} ${point.y}`)
    .join(" ")} L${chartWidth} ${chartHeight} Z`;
  const yAxis = Array.from({ length: 6 }, (_, index) => {
    const ratio = 1 - index / 5;
    return {
      label: formatDashboardAxisValue(scaledMax * ratio),
      offset: Number((ratio * chartHeight).toFixed(2)),
    };
  });

  return {
    period,
    chartWidth,
    chartHeight,
    areaPath,
    polylinePoints,
    scaledMax,
    currentValue: periodRevenue,
    xAxisLabels,
    yAxis,
  };
};

const renderDashboardModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const overview = getDashboardOverview();

  if (!moduleRoot) {
    return;
  }

  const revenueTrend = buildDashboardRevenueTrend(overview.visibleOrders, adminState.dashboardRevenuePeriod);

  moduleRoot.innerHTML = `
    <section class="admin-dashboard-bottom-grid">
      <article class="admin-dashboard-block admin-dashboard-flow-panel">
        <div class="admin-dashboard-block-head">
          <div>
            <h3>Fluxo do turno</h3>
            <small>${escapeHtml(`${overview.validOrders.length} pedido(s) válidos`)}</small>
          </div>
        </div>
        <div class="admin-dashboard-flow-list">
          ${renderDashboardFlowRows(overview.flowBreakdown)}
        </div>
      </article>

      <article class="admin-dashboard-block admin-dashboard-revenue-panel">
        <div class="admin-dashboard-block-head">
          <h3>Receita e fechamento</h3>
          <span>${escapeHtml(`${overview.finalizados} finalizado(s)`)}</span>
        </div>
        <div class="admin-dashboard-revenue-grid">
          <article class="admin-dashboard-revenue-card">
            <span>Faturamento</span>
            <strong>${escapeHtml(formatMoney(overview.stats.todayRevenue || 0))}</strong>
          </article>
          <article class="admin-dashboard-revenue-card">
            <span>Bruto vendido</span>
            <strong>${escapeHtml(formatMoney(overview.finance.grossRevenue || 0))}</strong>
          </article>
          <article class="admin-dashboard-revenue-card">
            <span>Ticket médio</span>
            <strong>${escapeHtml(formatMoney(overview.finance.averageTicket || 0))}</strong>
          </article>
          <article class="admin-dashboard-revenue-card">
            <span>Valor de entrega</span>
            <strong>${escapeHtml(formatMoney(overview.finance.deliveryFees || 0))}</strong>
          </article>
        </div>
      </article>

      <article class="admin-dashboard-block admin-dashboard-notes-panel">
        <div class="admin-dashboard-block-head">
          <h3>Leitura rápida</h3>
          <span>${escapeHtml(adminState.searchQuery ? "Filtro ativo" : "Visao completa")}</span>
        </div>
        <div class="admin-dashboard-note-list">
          <article class="admin-dashboard-note-card">
            <span class="admin-dashboard-note-icon" aria-hidden="true">i</span>
            <div>
              <strong>Pedidos do dia</strong>
              <small>${escapeHtml(`${overview.stats.todayOrders || 0} pedido(s) entraram hoje no gestor.`)}</small>
            </div>
            <span class="admin-dashboard-note-arrow" aria-hidden="true">›</span>
          </article>
          <article class="admin-dashboard-note-card">
            <span class="admin-dashboard-note-icon" aria-hidden="true">i</span>
            <div>
              <strong>Fila ativa</strong>
              <small>${escapeHtml(`${overview.activeOrders} pedido(s) seguem em andamento no turno atual.`)}</small>
            </div>
            <span class="admin-dashboard-note-arrow" aria-hidden="true">›</span>
          </article>
          <article class="admin-dashboard-note-card">
            <span class="admin-dashboard-note-icon" aria-hidden="true">i</span>
            <div>
              <strong>Dados sincronizados</strong>
              <small>${escapeHtml(
                adminState.generatedAt
                  ? `Dados sincronizados em ${formatDateTime(adminState.generatedAt)}.`
                  : "Aguardando sincronização inicial do turno."
              )}</small>
            </div>
            <span class="admin-dashboard-note-arrow" aria-hidden="true">›</span>
          </article>
        </div>
      </article>

      <article class="admin-dashboard-block admin-dashboard-chart-panel">
        <div class="admin-dashboard-block-head">
          <h3>Evolucao do faturamento</h3>
          <div class="admin-dashboard-chart-period" data-dashboard-period-dropdown>
            <button
              class="admin-dashboard-chart-filter"
              type="button"
              data-dashboard-period-toggle
              aria-haspopup="menu"
              aria-expanded="${adminState.dashboardRevenueMenuOpen ? "true" : "false"}"
            >
              <span>${escapeHtml(revenueTrend.period.label)}</span>
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="m5 7.5 5 5 5-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            ${
              adminState.dashboardRevenueMenuOpen
                ? `
                  <div class="admin-dashboard-chart-menu" role="menu">
                    ${DASHBOARD_REVENUE_PERIODS.map(
                      (period) => `
                        <button
                          class="admin-dashboard-chart-menu-option${
                            period.key === revenueTrend.period.key ? " is-active" : ""
                          }"
                          type="button"
                          role="menuitemradio"
                          aria-checked="${period.key === revenueTrend.period.key ? "true" : "false"}"
                          data-dashboard-period-option="${escapeHtml(period.key)}"
                        >
                          ${escapeHtml(period.label)}
                        </button>
                      `
                    ).join("")}
                  </div>
                `
                : ""
            }
          </div>
        </div>
        <div class="admin-dashboard-chart">
          <div class="admin-dashboard-chart-y-axis">
            ${revenueTrend.yAxis
              .map(
                (tick) => `
                  <span style="bottom:${escapeHtml(String(tick.offset))}px">${escapeHtml(tick.label)}</span>
                `
              )
              .join("")}
          </div>
          <div class="admin-dashboard-chart-plot">
            <svg viewBox="0 0 ${escapeHtml(String(revenueTrend.chartWidth))} ${escapeHtml(
              String(revenueTrend.chartHeight)
            )}" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="gxRevenueArea" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stop-color="#ff6a00" stop-opacity="0.38"></stop>
                  <stop offset="60%" stop-color="#ffb020" stop-opacity="0.12"></stop>
                  <stop offset="100%" stop-color="#ffb020" stop-opacity="0"></stop>
                </linearGradient>
                <linearGradient id="gxRevenueLine" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stop-color="#ffb020"></stop>
                  <stop offset="55%" stop-color="#ff6a00"></stop>
                  <stop offset="100%" stop-color="#e5341b"></stop>
                </linearGradient>
              </defs>
              <g class="admin-dashboard-chart-grid">
                <line x1="0" y1="0" x2="${escapeHtml(String(revenueTrend.chartWidth))}" y2="0"></line>
                <line x1="0" y1="36.4" x2="${escapeHtml(String(revenueTrend.chartWidth))}" y2="36.4"></line>
                <line x1="0" y1="72.8" x2="${escapeHtml(String(revenueTrend.chartWidth))}" y2="72.8"></line>
                <line x1="0" y1="109.2" x2="${escapeHtml(String(revenueTrend.chartWidth))}" y2="109.2"></line>
                <line x1="0" y1="145.6" x2="${escapeHtml(String(revenueTrend.chartWidth))}" y2="145.6"></line>
                <line x1="0" y1="${escapeHtml(String(revenueTrend.chartHeight))}" x2="${escapeHtml(
                  String(revenueTrend.chartWidth)
                )}" y2="${escapeHtml(String(revenueTrend.chartHeight))}"></line>
              </g>
              <path class="admin-dashboard-chart-area" d="${escapeHtml(revenueTrend.areaPath)}"></path>
              <polyline class="admin-dashboard-chart-line" points="${escapeHtml(
                revenueTrend.polylinePoints
              )}"></polyline>
            </svg>
            <div class="admin-dashboard-chart-x-axis">
              ${revenueTrend.xAxisLabels
                .map((label) => `<span>${escapeHtml(label)}</span>`)
                .join("")}
            </div>
          </div>
        </div>
        <div class="admin-dashboard-chart-total">
          <span>Faturamento atual</span>
          <strong>${escapeHtml(formatMoney(revenueTrend.currentValue || 0))}</strong>
        </div>
      </article>
    </section>
  `;
};

const renderOrdersModuleShell = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");

  if (!moduleRoot) {
    return;
  }

  // Encerrados (Finalizados/Cancelados) viraram filtros no topo da tela.
  moduleRoot.innerHTML = `<div class="admin-board gx-orders-grid" data-admin-board></div>`;
};

const renderClosedOrders = () => {
  const completedRoot = document.querySelector("[data-admin-completed-orders]");
  const cancelledRoot = document.querySelector("[data-admin-cancelled-orders]");

  if (!completedRoot || !cancelledRoot) {
    return;
  }

  const renderClosedList = (root, orders, emptyTitle, emptyCopy) => {
    root.innerHTML = orders.length === 0
      ? `
      <div class="admin-empty-state admin-empty-state-inline">
        <strong>${escapeHtml(emptyTitle)}</strong>
        <span>${escapeHtml(emptyCopy)}</span>
      </div>
    `
      : orders
          .map(
            (order) => `
        <button
          class="admin-closed-card${adminState.selectedOrderId === order.id ? " is-selected" : ""}"
          type="button"
          data-order-select="${escapeHtml(order.id)}"
        >
          <div>
            <strong>${escapeHtml(order.publicId)}</strong>
            <small>${escapeHtml(order.customerName)}</small>
          </div>
          <div class="admin-closed-card-meta">
            <span class="${getStatusClassName(order.status)}">${escapeHtml(order.status)}</span>
            <small>${escapeHtml(formatDateTime(order.updatedAt || order.createdAt))}</small>
          </div>
          <div class="admin-closed-card-summary">
            <span>${escapeHtml(getOrderTypeLabel(order))}</span>
            <span>${escapeHtml(`${formatMoney(order.totalAmount || 0)} | ${getOrderWaitLabel(order)}`)}</span>
          </div>
        </button>
      `
          )
          .join("");
  };

  renderClosedList(
    completedRoot,
    getCompletedOrders(),
    "Nenhum pedido finalizado",
    "Entregas concluidas e retiradas finalizadas aparecem aqui."
  );
  renderClosedList(
    cancelledRoot,
    getCancelledOrders(),
    "Nenhum pedido cancelado",
    "Quando houver cancelamentos, eles ficam separados para consulta rápida."
  );
};

const renderScheduledOrderCard = (order) => {
  const isSelected = adminState.selectedOrderId === order.id;
  const scheduleState = getScheduledStatusLabel(order);
  const scheduleDistance = getScheduledTimeDistanceLabel(order);
  const quickNote = getOrderQuickNote(order);
  const orderTypeLabel = getOrderKindLabel(order);

  return `
    <button
      class="admin-scheduled-card${isSelected ? " is-selected" : ""}${order.isDueSoon ? " is-due-soon" : ""}"
      type="button"
      data-order-select="${escapeHtml(order.id)}"
    >
      <div class="admin-scheduled-card-top">
        <div>
          <strong>${escapeHtml(order.publicId)}</strong>
          <small>${escapeHtml(order.customerName)}</small>
        </div>
        <span class="admin-inline-chip${order.isDueSoon ? " is-due-soon" : ""}">${escapeHtml(
          scheduleState
        )}</span>
      </div>

      <div class="admin-scheduled-card-grid">
        <span><strong>Horário</strong>${escapeHtml(order.scheduledLabel || formatDateTime(order.scheduledFor))}</span>
        <span><strong>Fluxo</strong>${escapeHtml(orderTypeLabel)}</span>
        <span><strong>Pagamento</strong>${escapeHtml(getOrderPaymentLabel(order))}</span>
        <span><strong>Total</strong>${escapeHtml(formatMoney(order.totalAmount || 0))}</span>
      </div>

      <div class="admin-scheduled-card-footer">
        <small>${escapeHtml(quickNote)}</small>
        <strong>${escapeHtml(scheduleDistance)}</strong>
      </div>
    </button>
  `;
};

const renderScheduledModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const snapshot = getScheduledSnapshot();
  const visibleOrders = getVisibleScheduledOrders();
  const deliveryOrders = visibleOrders.filter((order) => order.fulfillmentMode === "delivery");
  const pickupOrders = visibleOrders.filter((order) => order.fulfillmentMode === "pickup");

  if (!moduleRoot) {
    return;
  }

  if (adminState.isLoadingScheduled && !snapshot.orders.length) {
    moduleRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-loading">
        <strong>Carregando agendamentos</strong>
        <span>O gestor esta buscando os pedidos futuros com persistencia real.</span>
      </div>
    `;
    return;
  }

  moduleRoot.innerHTML = `
    <header class="admin-module-head">
      <div>
        <span class="admin-chip">Agendamentos</span>
        <h2>Pedidos futuros fora do fluxo imediato</h2>
        <p>Use a agenda para acompanhar entrega, retirada e o momento exato em que cada pedido entra na fila ativa.</p>
      </div>
      <div class="admin-module-head-meta">
        <span>Próximo horário</span>
        <strong>${escapeHtml(
          snapshot.summary?.nextScheduledAt ? formatDateTime(snapshot.summary.nextScheduledAt) : "Sem agenda futura"
        )}</strong>
      </div>
    </header>

    <section class="admin-module-kpis">
      <article class="admin-mini-stat is-blue">
        <span>Total futuro</span>
        <strong>${escapeHtml(String(snapshot.summary?.totalOrders || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-warm">
        <span>Próximos do horário</span>
        <strong>${escapeHtml(String(snapshot.summary?.dueSoonOrders || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-cyan">
        <span>Entrega</span>
        <strong>${escapeHtml(String(snapshot.summary?.deliveryOrders || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-green">
        <span>Retirada</span>
        <strong>${escapeHtml(String(snapshot.summary?.pickupOrders || 0))}</strong>
      </article>
    </section>

    <section class="admin-module-card admin-scheduled-toolbar">
      <label class="admin-field">
        <span>Data programada</span>
        <input
          class="admin-input"
          type="date"
          value="${escapeHtml(adminState.scheduledFilters.date || "")}"
          data-scheduled-filter="date"
        />
      </label>

      <label class="admin-field">
        <span>Modalidade</span>
        <select class="admin-input" data-scheduled-filter="fulfillmentMode">
          <option value="">Entrega e retirada</option>
          <option value="delivery" ${adminState.scheduledFilters.fulfillmentMode === "delivery" ? "selected" : ""}>Entrega</option>
          <option value="pickup" ${adminState.scheduledFilters.fulfillmentMode === "pickup" ? "selected" : ""}>Retirada</option>
        </select>
      </label>
    </section>

    <section class="admin-scheduled-grid">
      <article class="admin-module-card">
        <div class="admin-module-card-head">
          <h3>Entrega agendada</h3>
          <span>${escapeHtml(String(deliveryOrders.length))}</span>
        </div>
        <div class="admin-scheduled-list">
          ${
            deliveryOrders.length > 0
              ? deliveryOrders.map(renderScheduledOrderCard).join("")
              : `
                <div class="admin-empty-inline">
                  <span>Nenhuma entrega agendada no filtro atual.</span>
                </div>
              `
          }
        </div>
      </article>

      <article class="admin-module-card">
        <div class="admin-module-card-head">
          <h3>Retirada agendada</h3>
          <span>${escapeHtml(String(pickupOrders.length))}</span>
        </div>
        <div class="admin-scheduled-list">
          ${
            pickupOrders.length > 0
              ? pickupOrders.map(renderScheduledOrderCard).join("")
              : `
                <div class="admin-empty-inline">
                  <span>Nenhuma retirada agendada no filtro atual.</span>
                </div>
              `
          }
        </div>
      </article>
    </section>
  `;
};

const getMenuItemStateCopy = (item) => {
  if (item.availabilityState === "paused") {
    return "Pausado";
  }

  if (item.availabilityState === "unavailable") {
    return "Indisponível";
  }

  return "Ativo";
};

const getMenuItemPriceLabel = (value) =>
  typeof value === "number" ? formatMoney(value) : "Sem preço";

const getMenuSnapshot = () =>
  adminState.menuSnapshot || {
    summary: {
      totalSections: 0,
      totalItems: 0,
      activeItems: 0,
      pausedItems: 0,
      unavailableItems: 0,
      highlightedItems: 0,
      itemsWithoutPrice: 0,
    },
    sections: [],
    featuredItemId: "",
    featuredItemIds: [],
    catalogOptions: {
      sections: [],
      categories: [],
    },
  };

const getMenuFeaturedItemIds = (snapshot = getMenuSnapshot()) => {
  const featuredItemIds = Array.isArray(snapshot?.featuredItemIds)
    ? snapshot.featuredItemIds
    : [];

  if (featuredItemIds.length > 0) {
    return featuredItemIds;
  }

  const featuredItemId = String(snapshot?.featuredItemId || "").trim();
  return featuredItemId ? [featuredItemId] : [];
};

const getMenuBusyKey = (type, value = "") => `${type}:${value || "new"}`;

const renderMenuItemPreview = (item) => {
  const imageUrl = resolveAdminAssetUrl(item.image || "");

  if (!imageUrl) {
    return '<div class="admin-menu-item-media admin-menu-item-media-empty"><span>Sem foto</span></div>';
  }

  return `
    <div class="admin-menu-item-media">
      <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(item.name || "Prato do cardápio")}" loading="lazy" decoding="async" />
    </div>
  `;
};

const renderMenuItemCard = (item, section, options = {}) => {
  const isNew = options.isNew === true;
  const busyKey = getMenuBusyKey("item", isNew ? `new-${section.id}` : item.id);
  const isBusy = adminState.menuBusyKey === busyKey;
  const itemId = isNew ? "" : item.id;
  const featuredItemIds = getMenuFeaturedItemIds();
  const highlightPosition = itemId ? featuredItemIds.indexOf(itemId) : -1;
  const itemName = isNew ? "" : item.name;
  const itemCategory = isNew ? section.title : item.category;
  const itemDescription = isNew ? "" : item.description || "";
  const itemDetail = isNew ? "" : item.detail || "";
  const itemBadge = isNew ? "Consulte" : item.baseBadge || item.badge || "Consulte";
  const itemPrice = isNew ? "" : typeof item.regularPrice === "number" ? item.regularPrice.toFixed(2) : typeof item.price === "number" ? item.price.toFixed(2) : "";
  const availabilityState = isNew ? "active" : item.availabilityState || "active";
  const isHighlighted = isNew ? false : item.isHighlighted === true;
  const canSelectHighlight = isHighlighted || featuredItemIds.length < MENU_HOME_HIGHLIGHT_LIMIT;
  const highlightDisabled = isBusy || !canSelectHighlight;
  const highlightHelpCopy = isHighlighted
    ? `Este prato participa da rotacao da home na posicao ${highlightPosition + 1}.`
    : featuredItemIds.length >= MENU_HOME_HIGHLIGHT_LIMIT
      ? `Limite de ${MENU_HOME_HIGHLIGHT_LIMIT} destaques atingido. Remova um destaque atual para incluir outro prato.`
      : `Você pode destacar até ${MENU_HOME_HIGHLIGHT_LIMIT} pratos para rotacionar na home.`;
  const imageValue = isNew ? "" : item.image || "";
  const imageTextValue = imageValue.startsWith("data:") ? "" : imageValue;
  const openKey = isNew ? `new:${section.id}` : `item:${itemId}`;
  const isOpen = adminState.menuOpenKeys instanceof Set && adminState.menuOpenKeys.has(openKey);
  const thumbUrl = isNew ? "" : resolveAdminAssetUrl(item.image || "");
  const searchText = isNew
    ? ""
    : [item.name, item.category, item.detail, item.description, section.title].filter(Boolean).join(" ").toLowerCase();
  const stateTone = isNew ? "" : availabilityState === "active" ? "is-ok" : availabilityState === "paused" ? "is-warn" : "is-off";

  // Linha compacta por prato: o formulário completo só abre ao clicar.
  const summary = isNew
    ? `
      <summary class="admin-menu-row-summary is-new">
        <span class="admin-menu-row-plus" aria-hidden="true">+</span>
        <span class="admin-menu-row-name"><strong>Adicionar prato</strong><small>${escapeHtml(`em ${section.title}`)}</small></span>
      </summary>`
    : `
      <summary class="admin-menu-row-summary">
        <span class="admin-menu-row-thumb">${
          thumbUrl
            ? `<img src="${escapeHtml(thumbUrl)}" alt="" loading="lazy" decoding="async" />`
            : '<span aria-hidden="true">Sem foto</span>'
        }</span>
        <span class="admin-menu-row-name"><strong>${escapeHtml(itemName || "Prato sem nome")}</strong><small>${escapeHtml(
          [itemCategory, itemDetail].filter(Boolean).join(" · ") || section.title
        )}</small></span>
        <span class="admin-menu-row-price">${escapeHtml(getMenuItemPriceLabel(item.price))}</span>
        <span class="admin-menu-row-chips">
          <span class="admin-menu-row-state ${stateTone}">${escapeHtml(getMenuItemStateCopy(item))}</span>
          ${isHighlighted ? `<span class="admin-menu-row-state is-star">Destaque ${escapeHtml(String(highlightPosition + 1))}</span>` : ""}
        </span>
        <span class="admin-menu-row-edit" aria-hidden="true">Editar</span>
      </summary>`;

  return `
    <details class="admin-menu-line${isNew ? " is-new" : ""}" data-menu-open-key="${escapeHtml(openKey)}" data-menu-search-text="${escapeHtml(searchText)}" ${isOpen ? "open" : ""}>
    ${summary}
    <form class="admin-menu-item-card${isNew ? " is-new" : ""}" data-menu-item-form="${escapeHtml(itemId || `new-${section.id}`)}">
      <input type="hidden" name="sectionId" value="${escapeHtml(section.id)}" />
      <input type="hidden" name="itemId" value="${escapeHtml(itemId)}" />

      <div class="admin-menu-item-main">
        ${renderMenuItemPreview({
          image: imageValue,
          name: itemName || `${section.title} novo item`,
        })}

        <div class="admin-menu-item-copy">
          <div class="admin-menu-item-copy-top">
            <div>
              <strong>${escapeHtml(isNew ? "Novo prato" : itemName)}</strong>
              <small>${escapeHtml(isNew ? `será criado em ${section.title}` : `${itemCategory || "Categoria"} | ${item.id}`)}</small>
            </div>
            <div class="admin-menu-item-badges">
              ${
                isNew
                  ? '<span class="admin-inline-chip">Novo</span>'
                  : `<span class="admin-inline-chip">${escapeHtml(getMenuItemStateCopy(item))}</span>`
              }
              ${
                !isNew && item.isHighlighted
                  ? `<span class="admin-inline-chip is-promo">Destaque ${escapeHtml(String(highlightPosition + 1))}/${MENU_HOME_HIGHLIGHT_LIMIT}</span>`
                  : ""
              }
              ${
                !isNew && typeof item.price !== "number"
                  ? '<span class="admin-inline-chip is-warning">Sem preço</span>'
                  : ""
              }
            </div>
          </div>

          <div class="admin-menu-item-form-grid">
            <label class="admin-field">
              <span>Nome do prato</span>
              <input class="admin-input" type="text" name="name" value="${escapeHtml(itemName)}" placeholder="Ex.: Combinado Sakura" ${isBusy ? "disabled" : ""} />
            </label>

            <label class="admin-field">
              <span>Categoria</span>
              <input class="admin-input" type="text" name="category" value="${escapeHtml(itemCategory)}" placeholder="Ex.: Combinados" ${isBusy ? "disabled" : ""} />
            </label>

            <label class="admin-field admin-field-wide">
              <span>Descrição</span>
              <textarea class="admin-input admin-textarea" name="description" placeholder="Descreva o prato para o site." ${isBusy ? "disabled" : ""}>${escapeHtml(itemDescription)}</textarea>
            </label>

            <label class="admin-field">
              <span>Preço</span>
              <input class="admin-input" type="text" name="price" inputmode="decimal" value="${escapeHtml(itemPrice)}" placeholder="Ex.: 39.90" ${isBusy ? "disabled" : ""} />
            </label>

            <label class="admin-field">
              <span>Detalhe curto</span>
              <input class="admin-input" type="text" name="detail" value="${escapeHtml(itemDetail)}" placeholder="Ex.: 20 peças" ${isBusy ? "disabled" : ""} />
            </label>

            <label class="admin-field">
              <span>Badge</span>
              <input class="admin-input" type="text" name="badge" value="${escapeHtml(itemBadge)}" placeholder="Ex.: Consulte" ${isBusy ? "disabled" : ""} />
            </label>

            <label class="admin-field">
              <span>Estado operacional</span>
              <select class="admin-input" name="availabilityState" ${isBusy ? "disabled" : ""}>
                <option value="active" ${availabilityState === "active" ? "selected" : ""}>Ativo</option>
                <option value="paused" ${availabilityState === "paused" ? "selected" : ""}>Pausado</option>
                <option value="unavailable" ${availabilityState === "unavailable" ? "selected" : ""}>Indisponível</option>
              </select>
            </label>

            <label class="admin-field admin-field-wide">
              <span>Foto do prato</span>
              <input class="admin-input" type="text" name="image" value="${escapeHtml(imageTextValue)}" placeholder="Cole uma URL/caminho ou envie um arquivo abaixo." ${isBusy ? "disabled" : ""} />
            </label>
          </div>

          <div class="admin-menu-item-upload-row">
            <label class="admin-field admin-field-wide">
              <span>Enviar nova foto</span>
              <input class="admin-input admin-menu-file-input" type="file" accept="image/*" data-menu-image-upload ${isBusy ? "disabled" : ""} />
            </label>
          </div>

          <div class="admin-menu-item-footer">
            <div class="admin-menu-price-meta">
              <span><strong>Preço atual</strong>${escapeHtml(isNew ? "Será definido ao salvar" : getMenuItemPriceLabel(item.price))}</span>
              <span><strong>Base original</strong>${escapeHtml(isNew ? "Novo item" : getMenuItemPriceLabel(item.basePrice))}</span>
              <span><strong>Última alteração</strong>${escapeHtml(
                !isNew && item.overrideUpdatedAt ? formatDateTime(item.overrideUpdatedAt) : "Catálogo atual"
              )}</span>
            </div>

            <div class="admin-menu-item-controls">
              <label class="admin-menu-checkbox">
                <input
                  type="checkbox"
                  name="isHighlighted"
                  ${isHighlighted ? "checked" : ""}
                  ${highlightDisabled ? "disabled" : ""}
                  title="${escapeHtml(highlightHelpCopy)}"
                />
                <span>Destacar</span>
              </label>
              <small class="admin-menu-highlight-note">${escapeHtml(highlightHelpCopy)}</small>

              <div class="admin-menu-item-actions">
                <button class="admin-button admin-button-primary" type="submit" name="intent" value="save-item" ${isBusy ? "disabled" : ""}>
                  ${isBusy ? "Salvando..." : isNew ? "Criar prato" : "Salvar prato"}
                </button>
                ${
                  isNew
                    ? ""
                    : `<button class="admin-button admin-button-secondary" type="submit" name="intent" value="delete-item" ${isBusy ? "disabled" : ""}>Remover prato</button>`
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
    </details>
  `;
};

const renderMenuSectionCard = (section) => {
  const busyKey = getMenuBusyKey("section", section.id);
  const isBusy = adminState.menuBusyKey === busyKey;
  const categories = [...new Set((section.items || []).map((item) => item.category).filter(Boolean))];
  const editKey = `section:${section.id}`;
  const editOpen = adminState.menuOpenKeys instanceof Set && adminState.menuOpenKeys.has(editKey);
  const count = section.items.length;

  return `
    <article class="admin-module-card admin-menu-section-card" data-menu-section-card>
      <div class="admin-menu-section-head">
        <div>
          <h3>${escapeHtml(section.title)}</h3>
          <p>${escapeHtml(section.description || "Categoria do site e do cardápio público.")}</p>
        </div>
        <span class="admin-menu-section-count">${escapeHtml(`${count} ${count === 1 ? "prato" : "pratos"}`)}</span>
      </div>
      <details class="admin-menu-section-edit" data-menu-open-key="${escapeHtml(editKey)}" ${editOpen ? "open" : ""}>
      <summary>Editar categoria</summary>
      <form class="admin-menu-section-editor" data-menu-section-form="${escapeHtml(section.id)}">
        <input type="hidden" name="sectionId" value="${escapeHtml(section.id)}" />

        <div class="admin-menu-section-form-grid">
          <label class="admin-field">
            <span>Nome da categoria</span>
            <input class="admin-input" type="text" name="title" value="${escapeHtml(section.title)}" ${isBusy ? "disabled" : ""} />
          </label>

          <label class="admin-field">
            <span>Badge/apoio</span>
            <input class="admin-input" type="text" name="kicker" value="${escapeHtml(section.kicker || "")}" placeholder="Ex.: Especialidades" ${isBusy ? "disabled" : ""} />
          </label>

          <label class="admin-field admin-field-wide">
            <span>Descrição da categoria</span>
            <textarea class="admin-input admin-textarea" name="description" placeholder="Explique rapidamente o setor no site." ${isBusy ? "disabled" : ""}>${escapeHtml(section.description || "")}</textarea>
          </label>
        </div>

        <div class="admin-menu-section-meta">
          <div class="admin-menu-categories">
            ${categories.length > 0 ? categories.map((category) => `<span class="admin-inline-chip">${escapeHtml(category)}</span>`).join("") : '<span class="admin-inline-chip">Sem categorias internas</span>'}
          </div>

          <div class="admin-menu-item-actions">
            <button class="admin-button admin-button-secondary" type="submit" name="intent" value="delete-section" ${isBusy ? "disabled" : ""}>Remover categoria</button>
            <button class="admin-button admin-button-primary" type="submit" name="intent" value="save-section" ${isBusy ? "disabled" : ""}>
              ${isBusy ? "Salvando..." : "Salvar categoria"}
            </button>
          </div>
        </div>
      </form>
      </details>

      <div class="admin-menu-item-list">
        ${(section.items || []).map((item) => renderMenuItemCard(item, section)).join("")}
        ${renderMenuItemCard({}, section, { isNew: true })}
      </div>
    </article>
  `;
};

// ---------- Pizzaria: montagem de pizza ----------
// O dono liga "Monte sua pizza" no site, diz quais categorias são os sabores
// (cada prato = pizza inteira daquele sabor), quantos sabores a pizza aceita e
// as bordas recheadas com preço. Preço cobrado = sabor mais caro + borda.
const PIZZA_BUILDER_DEFAULT_BORDERS = [
  { name: "Catupiry", price: "" },
  { name: "Cheddar", price: "" },
  { name: "Muçarela", price: "" },
];
const pizzaBuilderState = { loaded: false, loading: false, config: null, message: "", tone: "" };

const loadPizzaBuilderConfig = async () => {
  if (pizzaBuilderState.loading) return;
  pizzaBuilderState.loading = true;
  try {
    const payload = await fetchJson("/api/admin/catalog/pizza-builder");
    pizzaBuilderState.config = payload?.pizzaBuilder || null;
  } catch (error) {
    pizzaBuilderState.config = null;
  }
  pizzaBuilderState.loaded = true;
  pizzaBuilderState.loading = false;
  const holder = document.querySelector("[data-pizza-builder-card]");
  if (holder) holder.outerHTML = renderPizzaBuilderCard(getMenuSnapshot());
};

const renderPizzaBuilderCard = (snapshot) => {
  if (!pizzaBuilderState.loaded) {
    void loadPizzaBuilderConfig();
  }
  const config = pizzaBuilderState.config || {};
  const enabled = config.enabled === true;
  const counts = Array.isArray(config.flavorCounts) && config.flavorCounts.length ? config.flavorCounts : [1, 2];
  const sectionIds = new Set(Array.isArray(config.flavorSectionIds) ? config.flavorSectionIds : []);
  const borders = Array.isArray(config.borders) && config.borders.length ? config.borders : PIZZA_BUILDER_DEFAULT_BORDERS;
  const isOpen = adminState.menuOpenKeys instanceof Set && adminState.menuOpenKeys.has("pizza-builder");
  const sections = snapshot.sections || [];
  const formatBorderPrice = (value) =>
    value === "" || value === null || value === undefined ? "" : Number(value).toFixed(2).replace(".", ",");
  return `
    <details class="admin-module-card admin-pizza-builder" data-pizza-builder-card data-menu-open-key="pizza-builder" ${isOpen ? "open" : ""}>
      <summary>
        <span><strong>Montagem de pizza</strong><small>Pizzaria: o cliente escolhe 1, 2 ou 4 sabores e paga pelo mais caro</small></span>
        <span class="admin-pizza-builder-status ${enabled ? "is-on" : ""}">${enabled ? "Ligada no site" : "Desligada"}</span>
      </summary>
      ${
        !pizzaBuilderState.loaded
          ? '<p class="admin-pizza-builder-note">Carregando…</p>'
          : `
      <form class="admin-pizza-builder-form" data-pizza-builder-form novalidate>
        <label class="admin-pizza-builder-switch">
          <input type="checkbox" name="enabled" ${enabled ? "checked" : ""} />
          <span>Mostrar <b>“Monte sua pizza”</b> no topo do cardápio do site</span>
        </label>

        <div class="admin-pizza-builder-grid">
          <label class="admin-field">
            <span>Tamanho da pizza</span>
            <input class="admin-input" name="sizeLabel" maxlength="40" value="${escapeHtml(config.sizeLabel || "8 pedaços")}" />
          </label>
          <fieldset class="admin-pizza-builder-fieldset">
            <legend>Quantos sabores o cliente pode escolher</legend>
            ${[1, 2, 3, 4]
              .map(
                (count) => `<label><input type="checkbox" name="flavorCounts" value="${count}" ${counts.includes(count) ? "checked" : ""} /> ${count === 1 ? "1 sabor" : `${count} sabores`}</label>`
              )
              .join("")}
          </fieldset>
        </div>

        <fieldset class="admin-pizza-builder-fieldset">
          <legend>Categorias que são sabores de pizza</legend>
          <p class="admin-pizza-builder-note">Cada prato dessas categorias vira um sabor, com o preço da pizza inteira daquele sabor.</p>
          ${
            sections.length
              ? sections
                  .map(
                    (section) => `<label><input type="checkbox" name="flavorSectionIds" value="${escapeHtml(section.id)}" ${sectionIds.has(section.id) ? "checked" : ""} /> ${escapeHtml(section.title)} <small>(${escapeHtml(String((section.items || []).length))} itens)</small></label>`
                  )
                  .join("")
              : '<p class="admin-pizza-builder-note">Cadastre as categorias do cardápio primeiro.</p>'
          }
        </fieldset>

        <fieldset class="admin-pizza-builder-fieldset">
          <legend>Bordas recheadas (deixe o preço vazio para não oferecer)</legend>
          <div class="admin-pizza-builder-borders" data-pizza-builder-borders>
            ${borders
              .map(
                (border) => `
              <div class="admin-pizza-builder-border" data-pizza-builder-border>
                <input class="admin-input" name="borderName" maxlength="40" placeholder="Recheio (ex.: Catupiry)" value="${escapeHtml(border.name || "")}" aria-label="Recheio da borda" />
                <input class="admin-input" name="borderPrice" inputmode="decimal" placeholder="Preço (ex.: 9,00)" value="${escapeHtml(formatBorderPrice(border.price))}" aria-label="Preço da borda" />
                <button type="button" class="admin-button admin-button-ghost" data-pizza-builder-remove-border aria-label="Remover borda">✕</button>
              </div>`
              )
              .join("")}
          </div>
          <button type="button" class="admin-button admin-button-ghost" data-pizza-builder-add-border>+ Adicionar borda</button>
        </fieldset>

        <div class="admin-pizza-builder-actions">
          <p class="admin-pizza-builder-note ${pizzaBuilderState.tone ? `is-${pizzaBuilderState.tone}` : ""}" data-pizza-builder-message role="status">${escapeHtml(
            pizzaBuilderState.message || "Preço cobrado = sabor mais caro + borda. O servidor confere tudo no pedido."
          )}</p>
          <button type="submit" class="admin-button admin-button-primary">Salvar montagem</button>
        </div>
      </form>`
      }
    </details>
  `;
};

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-pizza-builder-add-border]")) {
    const list = document.querySelector("[data-pizza-builder-borders]");
    if (!list || list.children.length >= 8) return;
    const row = document.createElement("div");
    row.className = "admin-pizza-builder-border";
    row.setAttribute("data-pizza-builder-border", "");
    row.innerHTML = `<input class="admin-input" name="borderName" maxlength="40" placeholder="Recheio" aria-label="Recheio da borda" /><input class="admin-input" name="borderPrice" inputmode="decimal" placeholder="Preço" aria-label="Preço da borda" /><button type="button" class="admin-button admin-button-ghost" data-pizza-builder-remove-border aria-label="Remover borda">✕</button>`;
    list.appendChild(row);
    row.querySelector("input")?.focus();
    return;
  }
  const remove = event.target.closest("[data-pizza-builder-remove-border]");
  if (remove) remove.closest("[data-pizza-builder-border]")?.remove();
});

document.addEventListener("submit", async (event) => {
  const form = event.target.closest("[data-pizza-builder-form]");
  if (!form) return;
  event.preventDefault();
  const message = form.querySelector("[data-pizza-builder-message]");
  const checked = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value);
  const borders = [...form.querySelectorAll("[data-pizza-builder-border]")]
    .map((row) => ({
      name: row.querySelector('[name="borderName"]').value.trim(),
      price: row.querySelector('[name="borderPrice"]').value.trim().replace(/\./g, "").replace(",", "."),
    }))
    .filter((border) => border.name && border.price !== "");
  const pizzaBuilder = {
    enabled: form.elements.enabled.checked,
    sizeLabel: form.elements.sizeLabel.value,
    flavorCounts: checked("flavorCounts").map(Number),
    flavorSectionIds: checked("flavorSectionIds"),
    borders,
  };
  if (pizzaBuilder.enabled && !pizzaBuilder.flavorSectionIds.length) {
    message.textContent = "Marque pelo menos uma categoria de sabores.";
    message.className = "admin-pizza-builder-note is-error";
    return;
  }
  if (!pizzaBuilder.flavorCounts.length) {
    message.textContent = "Marque quantos sabores a pizza pode ter.";
    message.className = "admin-pizza-builder-note is-error";
    return;
  }
  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  try {
    const payload = await fetchJson("/api/admin/catalog/pizza-builder", {
      method: "POST",
      body: JSON.stringify({ pizzaBuilder }),
    });
    pizzaBuilderState.config = payload?.pizzaBuilder || pizzaBuilder;
    pizzaBuilderState.message = pizzaBuilderState.config.enabled
      ? "Montagem salva. “Monte sua pizza” já aparece no site."
      : "Montagem salva (desligada no site).";
    pizzaBuilderState.tone = "ok";
  } catch (error) {
    pizzaBuilderState.message = error.message || "Não foi possível salvar.";
    pizzaBuilderState.tone = "error";
  }
  const holder = document.querySelector("[data-pizza-builder-card]");
  if (holder) holder.outerHTML = renderPizzaBuilderCard(getMenuSnapshot());
});

const renderMenuModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const snapshot = getMenuSnapshot();
  const visibleSections = getVisibleMenuSections();
  const newSectionBusy = adminState.menuBusyKey === getMenuBusyKey("section", "new");
  const featuredItemIds = getMenuFeaturedItemIds(snapshot);
  const featuredSelectionCopy =
    featuredItemIds.length === 0
      ? `Escolha até ${MENU_HOME_HIGHLIGHT_LIMIT} pratos para rotacionar no card principal da home do cliente.`
      : featuredItemIds.length >= MENU_HOME_HIGHLIGHT_LIMIT
        ? `Limite de ${MENU_HOME_HIGHLIGHT_LIMIT} destaques ativo. Remova um prato atual para incluir outro.`
        : `${featuredItemIds.length} de ${MENU_HOME_HIGHLIGHT_LIMIT} destaques ativos na rotacao principal da home.`;

  if (!moduleRoot) {
    return;
  }

  if (adminState.isLoadingMenu && !snapshot.sections.length) {
    moduleRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-loading">
        <strong>Carregando catálogo</strong>
        <span>O gestor esta preparando categorias, pratos, fotos e controles do cardápio público.</span>
      </div>
    `;
    return;
  }

  moduleRoot.innerHTML = `
    <header class="admin-module-head">
      <div>
        <span class="admin-chip">Cardápio</span>
        <h2>Controle vivo do cardápio do site</h2>
        <p>Crie categorias, cadastre pratos, ajuste foto, preço, descrição, pausa e destaque o item que vai aparecer na capa do cliente.</p>
      </div>
      <div class="admin-module-head-meta">
        <span>Itens publicados</span>
        <strong>${escapeHtml(String(snapshot.summary?.totalItems || 0))}</strong>
      </div>
    </header>

    <section class="admin-module-kpis admin-module-kpis-wide admin-menu-kpis">
      <article class="admin-mini-stat is-blue">
        <span>Categorias</span>
        <strong>${escapeHtml(String(snapshot.summary?.totalSections || snapshot.sections.length || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-green">
        <span>Ativos</span>
        <strong>${escapeHtml(String(snapshot.summary?.activeItems || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-warm">
        <span>Pausados</span>
        <strong>${escapeHtml(String(snapshot.summary?.pausedItems || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-danger">
        <span>Indisponíveis</span>
        <strong>${escapeHtml(String(snapshot.summary?.unavailableItems || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-cyan">
        <span>Destaques na home</span>
        <strong>${escapeHtml(String(snapshot.summary?.highlightedItems || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-gold">
        <span>Sem preço</span>
        <strong>${escapeHtml(String(snapshot.summary?.itemsWithoutPrice || 0))}</strong>
      </article>
    </section>

    <section class="admin-module-card admin-menu-toolbar-card">
      <div class="admin-menu-toolbar">
        <label class="admin-field admin-menu-quick-search">
          <span>Buscar prato</span>
          <input class="admin-input" type="search" data-menu-quick-search value="${escapeHtml(adminState.menuQuickSearch || "")}" placeholder="Nome, categoria ou descrição" autocomplete="off" />
        </label>

        <label class="admin-field">
          <span>Categoria</span>
          <select class="admin-input" data-menu-filter="sectionId">
            <option value="">Todas as categorias</option>
            ${(snapshot.sections || [])
              .map(
                (section) => `
                  <option value="${escapeHtml(section.id)}" ${section.id === adminState.menuFilters.sectionId ? "selected" : ""}>
                    ${escapeHtml(section.title)}
                  </option>
                `
              )
              .join("")}
          </select>
        </label>

        <label class="admin-field">
          <span>Estado</span>
          <select class="admin-input" data-menu-filter="availabilityState">
            <option value="">Todos</option>
            <option value="active" ${adminState.menuFilters.availabilityState === "active" ? "selected" : ""}>Ativos</option>
            <option value="paused" ${adminState.menuFilters.availabilityState === "paused" ? "selected" : ""}>Pausados</option>
            <option value="unavailable" ${adminState.menuFilters.availabilityState === "unavailable" ? "selected" : ""}>Indisponíveis</option>
          </select>
        </label>
      </div>

      <div class="admin-menu-toolbar-copy">
        <strong>${escapeHtml(featuredSelectionCopy)}</strong>
        <p>Itens pausados somem do site do cliente, mas continuam aqui para reativação posterior. Clique em um prato para editar.</p>
      </div>
    </section>

    ${renderPizzaBuilderCard(snapshot)}

    <details class="admin-module-card admin-menu-create-section" data-menu-open-key="new-section" ${
      adminState.menuOpenKeys instanceof Set && adminState.menuOpenKeys.has("new-section") ? "open" : ""
    }>
      <summary class="admin-menu-create-summary"><span aria-hidden="true">+</span>Nova categoria<small>Crie um novo setor do cardápio sem editar o código do site.</small></summary>
      <form class="admin-menu-section-editor is-new" data-menu-section-form="new">

        <div class="admin-menu-section-form-grid">
          <label class="admin-field">
            <span>Nome da categoria</span>
            <input class="admin-input" type="text" name="title" placeholder="Ex.: Temakis especiais" ${newSectionBusy ? "disabled" : ""} />
          </label>

          <label class="admin-field">
            <span>Badge/apoio</span>
            <input class="admin-input" type="text" name="kicker" placeholder="Ex.: Novidades" ${newSectionBusy ? "disabled" : ""} />
          </label>

          <label class="admin-field admin-field-wide">
            <span>Descrição</span>
            <textarea class="admin-input admin-textarea" name="description" placeholder="Explique rapidamente essa categoria para o site." ${newSectionBusy ? "disabled" : ""}></textarea>
          </label>
        </div>

        <div class="admin-menu-item-actions">
          <button class="admin-button admin-button-primary" type="submit" name="intent" value="save-section" ${newSectionBusy ? "disabled" : ""}>
            ${newSectionBusy ? "Salvando..." : "Criar categoria"}
          </button>
        </div>
      </form>
    </details>

    <section class="admin-menu-grid">
      ${
        visibleSections.length > 0
          ? visibleSections.map(renderMenuSectionCard).join("")
          : `
            <div class="admin-empty-state">
              <strong>Nenhum item encontrado</strong>
              <span>Ajuste a busca global ou os filtros do cardápio para ampliar a lista.</span>
            </div>
          `
      }
    </section>
    <p class="admin-menu-search-empty" data-menu-search-empty hidden>Nenhum prato encontrado para essa busca.</p>
  `;
  applyMenuQuickSearch();
  if (adminState.menuScrollToKey && !adminState.menuBusyKey) {
    // A tela pode ser redesenhada de novo logo em seguida; por isso o prato é
    // procurado no momento de rolar, e não guardado agora.
    const selector = `[data-menu-open-key="${CSS.escape(adminState.menuScrollToKey)}"]`;
    adminState.menuScrollToKey = "";
    requestAnimationFrame(() => {
      document.querySelector(selector)?.scrollIntoView({ block: "start" });
    });
  }
};

// Busca rápida do Cardápio: filtra as linhas já desenhadas, sem redesenhar a
// tela (assim o campo não perde o foco enquanto a pessoa digita).
const applyMenuQuickSearch = () => {
  const query = String(adminState.menuQuickSearch || "").trim().toLowerCase();
  const root = document.querySelector("[data-admin-module-content]");
  if (!root) return;
  let anyVisible = false;
  root.querySelectorAll("[data-menu-section-card]").forEach((card) => {
    let visibleInCard = 0;
    card.querySelectorAll(".admin-menu-line:not(.is-new)").forEach((row) => {
      const match = !query || String(row.dataset.menuSearchText || "").includes(query);
      row.hidden = !match;
      if (match) visibleInCard += 1;
    });
    const newRow = card.querySelector(".admin-menu-line.is-new");
    if (newRow) newRow.hidden = Boolean(query);
    card.hidden = Boolean(query) && visibleInCard === 0;
    if (!card.hidden) anyVisible = true;
  });
  const empty = root.querySelector("[data-menu-search-empty]");
  if (empty) empty.hidden = !query || anyVisible;
};

document.addEventListener("input", (event) => {
  const field = event.target.closest?.("[data-menu-quick-search]");
  if (!field) return;
  adminState.menuQuickSearch = field.value;
  applyMenuQuickSearch();
});

// Lembra quais pratos/categorias estavam abertos para manter depois de salvar.
document.addEventListener(
  "toggle",
  (event) => {
    const details = event.target;
    if (!(details instanceof HTMLElement) || !details.matches("details[data-menu-open-key]")) return;
    if (!(adminState.menuOpenKeys instanceof Set)) adminState.menuOpenKeys = new Set();
    const key = details.dataset.menuOpenKey;
    if (details.open) adminState.menuOpenKeys.add(key);
    else adminState.menuOpenKeys.delete(key);
  },
  true
);

const syncPromotionFormVisibility = (form) => {
  if (!form) {
    return;
  }

  const scopeType = String(form.elements.scopeType?.value || "item").trim();
  const pricingType = String(form.elements.pricingType?.value || "fixed_price").trim();

  form.querySelectorAll("[data-promotion-target-group]").forEach((node) => {
    const shouldShow = node.dataset.promotionTargetGroup === scopeType;
    node.hidden = !shouldShow;
    node.querySelectorAll("select, input").forEach((field) => {
      field.disabled = !shouldShow && field.name !== "scopeType" && field.name !== "pricingType";
    });
  });

  form.querySelectorAll("[data-promotion-pricing-group]").forEach((node) => {
    const shouldShow = node.dataset.promotionPricingGroup === pricingType;
    node.hidden = !shouldShow;
    node.querySelectorAll("select, input").forEach((field) => {
      field.disabled = !shouldShow && field.name !== "scopeType" && field.name !== "pricingType";
    });
  });
};

const renderPromotionCard = (promotion) => {
  const isSelected = adminState.selectedPromotionId === promotion.id;
  const previewNames = Array.isArray(promotion.affectedItemsPreview)
    ? promotion.affectedItemsPreview.slice(0, 3).join(" | ")
    : "";

  return `
    <article class="admin-promotion-card${isSelected ? " is-selected" : ""}">
      <button
        class="admin-promotion-card-select"
        type="button"
        data-promotion-select="${escapeHtml(promotion.id)}"
      >
        <div class="admin-promotion-card-top">
          <div>
            <strong>${escapeHtml(promotion.internalName)}</strong>
            <small>${escapeHtml(`${promotion.scopeLabel}: ${promotion.targetLabel}`)}</small>
          </div>
          <span class="${getPromotionStatusClassName(promotion.status)}">${escapeHtml(
            promotion.statusLabel
          )}</span>
        </div>

        <div class="admin-promotion-card-grid">
          <span><strong>Tipo</strong>${escapeHtml(promotion.pricingLabel)}</span>
          <span><strong>Valor</strong>${escapeHtml(getPromotionPricingValueLabel(promotion))}</span>
          <span><strong>Preço final</strong>${escapeHtml(getPromotionPricePreviewLabel(promotion))}</span>
          <span><strong>Validade</strong>${escapeHtml(getPromotionDateRangeLabel(promotion))}</span>
        </div>

        <div class="admin-promotion-card-footer">
          <small>${escapeHtml(
            previewNames || "Sem itens vinculados visíveis no recorte atual."
          )}</small>
          <strong>${escapeHtml(
            `${promotion.appliedItemsCount || 0}/${promotion.affectedItemsCount || 0} item(ns) afetado(s)`
          )}</strong>
        </div>
      </button>

      <div class="admin-promotion-card-actions">
        <button
          class="admin-button admin-button-secondary"
          type="button"
          data-promotion-select="${escapeHtml(promotion.id)}"
          ${adminState.promotionSaving ? "disabled" : ""}
        >
          Editar
        </button>
        <button
          class="admin-button admin-button-secondary"
          type="button"
          data-promotion-toggle="${escapeHtml(promotion.id)}"
          data-promotion-enabled="${promotion.isEnabled ? "false" : "true"}"
          ${adminState.promotionSaving || adminState.promotionBusyId === promotion.id ? "disabled" : ""}
        >
          ${promotion.isEnabled ? "Desativar" : "Ativar"}
        </button>
        <button
          class="admin-button admin-button-secondary"
          type="button"
          data-promotion-delete="${escapeHtml(promotion.id)}"
          ${adminState.promotionSaving || adminState.promotionBusyId === promotion.id ? "disabled" : ""}
        >
          Remover
        </button>
      </div>
    </article>
  `;
};

const renderPromotionsModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const snapshot = getPromotionsSnapshot();
  const visiblePromotions = getVisiblePromotions();
  const selectedPromotion = getSelectedPromotion();
  const promotionDraft = selectedPromotion || createPromotionDraft();

  if (!moduleRoot) {
    return;
  }

  if (adminState.isLoadingPromotions && !snapshot.promotions.length) {
    moduleRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-loading">
        <strong>Carregando promoções</strong>
        <span>O gestor esta preparando campanhas, vigência e reflexo operacional no site.</span>
      </div>
    `;
    return;
  }

  moduleRoot.innerHTML = `
    <header class="admin-module-head">
      <div>
        <span class="admin-chip">Promoções</span>
        <h2>Campanhas com validade e preço aplicado no pedido</h2>
        <p>Crie promoções por item ou categoria com ativação automática, expiração por período e valor válido no fechamento.</p>
      </div>
      <div class="admin-module-head-meta">
        <span>Promoções ativas</span>
        <strong>${escapeHtml(String(snapshot.summary?.activePromotions || 0))}</strong>
      </div>
    </header>

    <section class="admin-module-kpis">
      <article class="admin-mini-stat is-green">
        <span>Ativas</span>
        <strong>${escapeHtml(String(snapshot.summary?.activePromotions || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-blue">
        <span>Agendadas</span>
        <strong>${escapeHtml(String(snapshot.summary?.scheduledPromotions || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-danger">
        <span>Encerradas</span>
        <strong>${escapeHtml(String(snapshot.summary?.endedPromotions || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-cyan">
        <span>Itens afetados</span>
        <strong>${escapeHtml(String(snapshot.summary?.affectedItems || 0))}</strong>
      </article>
    </section>

    <section class="admin-module-card admin-promotion-toolbar">
      <label class="admin-field">
        <span>Status</span>
        <select class="admin-input" data-promotion-filter="status">
          <option value="">Todas</option>
          <option value="active" ${adminState.promotionsFilters.status === "active" ? "selected" : ""}>Ativas</option>
          <option value="scheduled" ${adminState.promotionsFilters.status === "scheduled" ? "selected" : ""}>Agendadas</option>
          <option value="ended" ${adminState.promotionsFilters.status === "ended" ? "selected" : ""}>Encerradas</option>
        </select>
      </label>

      <div class="admin-promotion-toolbar-actions">
        <button
          class="admin-button admin-button-primary"
          type="button"
          data-promotion-new
          ${adminState.promotionSaving ? "disabled" : ""}
        >
          Nova promoção
        </button>
      </div>
    </section>

    <section class="admin-promotion-layout">
      <article class="admin-module-card">
        <div class="admin-module-card-head">
          <div>
            <h3>Promoções cadastradas</h3>
            <p>Veja validade, escopo, itens afetados e estado operacional de cada campanha.</p>
          </div>
          <span>${escapeHtml(`${visiblePromotions.length} registro(s)`)}</span>
        </div>

        <div class="admin-promotion-list">
          ${
            visiblePromotions.length > 0
              ? visiblePromotions.map(renderPromotionCard).join("")
              : `
                <div class="admin-empty-state admin-empty-state-inline">
                  <strong>Nenhuma promoção encontrada</strong>
                  <span>Ajuste a busca, altere o filtro ou cadastre uma nova campanha.</span>
                </div>
              `
          }
        </div>
      </article>

      <article class="admin-module-card">
        <div class="admin-module-card-head">
          <div>
            <h3>${escapeHtml(selectedPromotion ? "Editar promoção" : "Nova promoção")}</h3>
            <p>Defina validade, escopo e valor promocional sem quebrar o preço operacional do cardápio.</p>
          </div>
          <span>${escapeHtml(selectedPromotion ? selectedPromotion.statusLabel : "Rascunho")}</span>
        </div>

        <form class="admin-form admin-promotion-form" data-promotion-form>
          <input type="hidden" name="id" value="${escapeHtml(promotionDraft.id || "")}" />

          <label class="admin-field admin-field-wide">
            <span>Nome interno</span>
            <input
              class="admin-input"
              type="text"
              name="internalName"
              value="${escapeHtml(promotionDraft.internalName || "")}"
              placeholder="Ex.: Combo executivo almoco"
              ${adminState.promotionSaving ? "disabled" : ""}
            />
          </label>

          <label class="admin-field">
            <span>Vincular em</span>
            <select class="admin-input" name="scopeType" data-promotion-form-toggle ${adminState.promotionSaving ? "disabled" : ""}>
              <option value="item" ${promotionDraft.scopeType === "item" ? "selected" : ""}>Item</option>
              <option value="category" ${promotionDraft.scopeType === "category" ? "selected" : ""}>Categoria</option>
            </select>
          </label>

          <label class="admin-field">
            <span>Tipo da promoção</span>
            <select class="admin-input" name="pricingType" data-promotion-form-toggle ${adminState.promotionSaving ? "disabled" : ""}>
              <option value="fixed_price" ${promotionDraft.pricingType === "fixed_price" ? "selected" : ""}>Preço fixo</option>
              <option value="percent_discount" ${promotionDraft.pricingType === "percent_discount" ? "selected" : ""}>Desconto percentual</option>
            </select>
          </label>

          <label class="admin-field admin-field-wide" data-promotion-target-group="item">
            <span>Item vinculado</span>
            <select class="admin-input" name="itemId" ${adminState.promotionSaving ? "disabled" : ""}>
              <option value="">Selecione um item</option>
              ${(snapshot.catalogOptions?.items || [])
                .map(
                  (item) => `
                    <option value="${escapeHtml(item.id)}" ${
                      promotionDraft.scopeType === "item" && promotionDraft.targetValue === item.id ? "selected" : ""
                    }>
                      ${escapeHtml(`${item.name} | ${item.category || item.sectionTitle || item.id}`)}
                    </option>
                  `
                )
                .join("")}
            </select>
          </label>

          <label class="admin-field admin-field-wide" data-promotion-target-group="category">
            <span>Categoria vinculada</span>
            <select class="admin-input" name="category" ${adminState.promotionSaving ? "disabled" : ""}>
              <option value="">Selecione uma categoria</option>
              ${(snapshot.catalogOptions?.categories || [])
                .map(
                  (category) => `
                    <option value="${escapeHtml(category.value)}" ${
                      promotionDraft.scopeType === "category" && promotionDraft.targetValue === category.value ? "selected" : ""
                    }>
                      ${escapeHtml(`${category.label} | ${category.itemsCount} item(ns)`)}
                    </option>
                  `
                )
                .join("")}
            </select>
          </label>

          <label class="admin-field" data-promotion-pricing-group="fixed_price">
            <span>Preço promocional</span>
            <input
              class="admin-input"
              type="text"
              name="fixedPrice"
              inputmode="decimal"
              value="${escapeHtml(
                typeof promotionDraft.fixedPrice === "number" ? String(promotionDraft.fixedPrice.toFixed(2)) : ""
              )}"
              placeholder="Ex.: 29.90"
              ${adminState.promotionSaving ? "disabled" : ""}
            />
          </label>

          <label class="admin-field" data-promotion-pricing-group="percent_discount">
            <span>Desconto percentual</span>
            <input
              class="admin-input"
              type="text"
              name="discountPercent"
              inputmode="decimal"
              value="${escapeHtml(
                typeof promotionDraft.discountPercent === "number"
                  ? String(promotionDraft.discountPercent.toFixed(2))
                  : ""
              )}"
              placeholder="Ex.: 15"
              ${adminState.promotionSaving ? "disabled" : ""}
            />
          </label>

          <label class="admin-field">
            <span>Início</span>
            <input
              class="admin-input"
              type="datetime-local"
              name="startsAt"
              value="${escapeHtml(getDateTimeInputValue(promotionDraft.startsAt))}"
              ${adminState.promotionSaving ? "disabled" : ""}
            />
          </label>

          <label class="admin-field">
            <span>Termino</span>
            <input
              class="admin-input"
              type="datetime-local"
              name="endsAt"
              value="${escapeHtml(getDateTimeInputValue(promotionDraft.endsAt))}"
              ${adminState.promotionSaving ? "disabled" : ""}
            />
          </label>

          <label class="admin-menu-checkbox admin-field-wide">
            <input type="checkbox" name="isEnabled" ${promotionDraft.isEnabled !== false ? "checked" : ""} ${adminState.promotionSaving ? "disabled" : ""} />
            <span>Promoção habilitada para ativar automaticamente no período válido</span>
          </label>

          <div class="admin-menu-item-actions admin-field-wide">
            <button class="admin-button admin-button-primary" type="submit" ${adminState.promotionSaving ? "disabled" : ""}>
              ${adminState.promotionSaving ? "Salvando..." : selectedPromotion ? "Salvar promoção" : "Criar promoção"}
            </button>
            <button class="admin-button admin-button-secondary" type="button" data-promotion-new ${adminState.promotionSaving ? "disabled" : ""}>
              Limpar formulario
            </button>
          </div>
        </form>
      </article>
    </section>
  `;

  syncPromotionFormVisibility(moduleRoot.querySelector("[data-promotion-form]"));
};

const renderReviewCard = (review) => {
  const isSelected = adminState.selectedReviewId === review.id;
  const isManuallyHidden = review.visibilityState === "hidden";
  const detailsOpen = adminState.reviewDetailsOpenId === review.id;
  const reviewPhone = review.linkedPhone || review.customerPhone || "";
  const contactLabel = reviewPhone
    ? formatReviewPhone(reviewPhone)
    : review.customerContact || review.customerEmail || "Sem contato";
  const orderLabel = review.linkedOrder ? `Pedido ${formatReviewOrderNumber(review.linkedOrder)}` : "";

  return `
    <article class="admin-review-card${isSelected ? " is-selected" : ""}">
      <button
        class="admin-review-card-select"
        type="button"
        data-review-select="${escapeHtml(review.id)}"
      >
        <div class="admin-review-card-top">
          <div>
            <strong>${escapeHtml(review.customerName || "Cliente sem nome")}</strong>
            <small>${escapeHtml(formatDateTime(review.createdAt))}</small>
          </div>
          <span class="${getReviewStatusClassName(review.status)}">${escapeHtml(
            review.statusLabel || "Avaliação"
          )}</span>
        </div>

        <div class="admin-review-card-meta">
          ${renderReviewStarsHtml(review.rating)}
          <span>${escapeHtml(`${review.rating || 0}/5`)}</span>
          <span>${escapeHtml(review.publicationLabel || "Janela automática")}</span>
        </div>

        <p class="admin-review-card-message">${escapeHtml(review.message || "Sem comentário.")}</p>

        <div class="admin-review-card-footer">
          <small class="gx-rv-who" data-review-contact>${escapeHtml(contactLabel)}${
            orderLabel ? ` · <b data-review-order>${escapeHtml(orderLabel)}</b>` : ""
          }</small>
          <strong>${escapeHtml(review.remainingLabel || "Sem janela ativa")}</strong>
        </div>
      </button>

      <div class="admin-review-card-actions">
        <button
          class="admin-button admin-button-secondary"
          type="button"
          data-review-select="${escapeHtml(review.id)}"
          data-review-details-toggle
          aria-expanded="${detailsOpen ? "true" : "false"}"
          ${adminState.reviewBusyId === review.id ? "disabled" : ""}
        >
          ${detailsOpen ? "Fechar detalhes" : "Detalhes"}
        </button>
        <button
          class="admin-button admin-button-secondary"
          type="button"
          data-review-visibility="${escapeHtml(review.id)}"
          data-review-next-visibility="${isManuallyHidden ? "automatic" : "hidden"}"
          ${adminState.reviewBusyId === review.id ? "disabled" : ""}
        >
          ${isManuallyHidden ? "Restaurar" : "Ocultar"}
        </button>
        <button
          class="admin-button admin-button-secondary"
          type="button"
          data-review-delete="${escapeHtml(review.id)}"
          ${adminState.reviewBusyId === review.id ? "disabled" : ""}
        >
          Remover
        </button>
      </div>
      ${detailsOpen ? `<div class="gx-rv-inline-detail" data-review-inline-detail>${renderReviewOrderCard(review)}</div>` : ""}
    </article>
  `;
};

const renderReviewsModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const snapshot = getReviewsSnapshot();
  const visibleReviews = getVisibleReviews();

  if (!moduleRoot) {
    return;
  }

  if (adminState.isLoadingReviews && !snapshot.reviews.length) {
    moduleRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-loading">
        <strong>Carregando avaliações</strong>
        <span>O gestor esta buscando feedbacks reais, janela de publicação e leitura recente do site.</span>
      </div>
    `;
    return;
  }

  moduleRoot.innerHTML = `
    <header class="admin-module-head">
      <div>
        <span class="admin-chip">Avaliações</span>
        <h2>Feedback real com publicação automática no site</h2>
        <p>Consulte as notas recebidas, a janela de exibição por estrelas e o que está visível agora para o cliente.</p>
      </div>
      <div class="admin-module-head-meta">
        <span>Média visual</span>
        <strong>${escapeHtml(String(Number(snapshot.summary?.displayAverage || 0).toFixed(1)))}</strong>
      </div>
    </header>

    <section class="admin-module-kpis admin-module-kpis-wide">
      <article class="admin-mini-stat is-green">
        <span>Publicadas</span>
        <strong>${escapeHtml(String(snapshot.summary?.publishedReviews || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-warm">
        <span>Ocultas</span>
        <strong>${escapeHtml(String(snapshot.summary?.hiddenReviews || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-blue">
        <span>Recentes 60d</span>
        <strong>${escapeHtml(String(snapshot.summary?.recentReviews || 0))}</strong>
      </article>
      <article class="admin-mini-stat is-cyan">
        <span>Média interna</span>
        <strong>${escapeHtml(String(Number(snapshot.summary?.internalAverage || 0).toFixed(1)))}</strong>
      </article>
      <article class="admin-mini-stat is-danger">
        <span>Encerradas</span>
        <strong>${escapeHtml(String(snapshot.summary?.expiredReviews || 0))}</strong>
      </article>
    </section>

    <section class="admin-module-card admin-review-toolbar">
      <label class="admin-field">
        <span>Status</span>
        <select class="admin-input" data-review-filter="status">
          <option value="">Todas</option>
          <option value="published" ${adminState.reviewsFilters.status === "published" ? "selected" : ""}>Publicadas</option>
          <option value="hidden" ${adminState.reviewsFilters.status === "hidden" ? "selected" : ""}>Ocultas</option>
          <option value="expired" ${adminState.reviewsFilters.status === "expired" ? "selected" : ""}>Encerradas</option>
          <option value="unlinked" ${adminState.reviewsFilters.status === "unlinked" ? "selected" : ""}>Sem pedido (não publicadas)</option>
          <option value="recent" ${adminState.reviewsFilters.status === "recent" ? "selected" : ""}>Recentes 60d</option>
        </select>
      </label>

      <label class="admin-field">
        <span>Nota</span>
        <select class="admin-input" data-review-filter="rating">
          <option value="">Todas</option>
          ${[5, 4, 3, 2, 1]
            .map(
              (rating) => `
                <option value="${escapeHtml(String(rating))}" ${
                  adminState.reviewsFilters.rating === String(rating) ? "selected" : ""
                }>
                  ${escapeHtml(`${rating} estrela${rating === 1 ? "" : "s"}`)}
                </option>
              `
            )
            .join("")}
        </select>
      </label>
    </section>

    <section class="admin-review-layout">
      <article class="admin-module-card">
        <div class="admin-module-card-head">
          <div>
            <h3>Avaliações registradas</h3>
            <p>Só aparece no site a avaliação ligada a um pedido feito no sistema. O admin pode ocultar ou remover quando necessário.</p>
          </div>
          <span>${escapeHtml(`${visibleReviews.length} registro(s)`)}</span>
        </div>

        <div class="admin-review-list">
          ${
            visibleReviews.length > 0
              ? visibleReviews.map(renderReviewCard).join("")
              : `
                <div class="admin-empty-state admin-empty-state-inline">
                  <strong>Nenhuma avaliação encontrada</strong>
                  <span>Ajuste a busca global ou altere os filtros para ampliar a consulta.</span>
                </div>
              `
          }
        </div>
      </article>
    </section>
  `;
};

const cloneDeliverySettingsDraft = (settings = DELIVERY_SETTINGS_DEFAULT_DRAFT) =>
  JSON.parse(JSON.stringify(settings || DELIVERY_SETTINGS_DEFAULT_DRAFT));

const getDeliverySettingsDraft = () => {
  if (!adminState.deliverySettingsDraft) {
    adminState.deliverySettingsDraft = cloneDeliverySettingsDraft();
  }

  return adminState.deliverySettingsDraft;
};

const getDeliverySettingsSnapshot = () =>
  adminState.deliverySettingsSnapshot || {
    summary: {
      totalBands: DELIVERY_SETTINGS_DEFAULT_DRAFT.distanceBands.length,
      activeBands: DELIVERY_SETTINGS_DEFAULT_DRAFT.distanceBands.length,
      inactiveBands: 0,
      activeCouriers: 0,
      totalCouriers: 0,
      deliveriesEnabled: true,
      pickupEnabled: true,
      freeShippingEnabled: false,
      maxRadiusKm: 14.9,
    },
    settings: cloneDeliverySettingsDraft(),
  };

const normalizeAdminNumber = (value, fallback = 0) => {
  const normalizedValue = normalizeDecimalInput(value);
  const numericValue = Number(normalizedValue);
  return Number.isFinite(numericValue) ? numericValue : fallback;
};

const formatAdminNumberValue = (value) => {
  if (value === null || typeof value === "undefined" || value === "") {
    return "";
  }

  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? String(numericValue) : "";
};

const createDeliveryDraftId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const formatDeliveryBandLabel = (band) => {
  const minKm = Number(band?.minKm || 0);
  const maxKm =
    band?.maxKm === null || typeof band?.maxKm === "undefined" || band?.maxKm === ""
      ? null
      : Number(band.maxKm);

  if (maxKm === null || !Number.isFinite(maxKm)) {
    return `Acima de ${String(minKm).replace(".", ",")} km`;
  }

  if (minKm <= 0) {
    return `Até ${String(maxKm).replace(".", ",")} km`;
  }

  return `${String(minKm).replace(".", ",")} a ${String(maxKm).replace(".", ",")} km`;
};

const splitDeliveryAdminList = (value) =>
  String(value || "")
    .split(/\r?\n|;/g)
    .flatMap((entry) => entry.split(","))
    .map((entry) => entry.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);

const joinDeliveryAdminList = (entries = []) =>
  (Array.isArray(entries) ? entries : []).map((entry) => String(entry || "").trim()).filter(Boolean).join("\n");

const getDeliveryField = (root, fieldName) =>
  root?.querySelector(`[data-delivery-field="${fieldName}"]`) || null;

const readDeliverySettingsDraftFromDom = () => {
  const root = document.querySelector("[data-delivery-settings-root]");
  const currentDraft = cloneDeliverySettingsDraft(getDeliverySettingsDraft());

  if (!root) {
    return currentDraft;
  }

  const distanceBands = Array.from(root.querySelectorAll("[data-delivery-band-row]")).map(
    (row, index) => {
      const getBandField = (fieldName) =>
        row.querySelector(`[data-delivery-band-field="${fieldName}"]`);
      const minKm = Math.max(0, normalizeAdminNumber(getBandField("minKm")?.value, 0));
      const maxValue = String(getBandField("maxKm")?.value || "").trim();
      const maxKm = maxValue ? Math.max(minKm, normalizeAdminNumber(maxValue, minKm)) : null;

      return {
        id: String(row.dataset.deliveryBandId || "").trim() || createDeliveryDraftId("band"),
        minKm,
        maxKm,
        customerFee: Math.max(0, normalizeAdminNumber(getBandField("customerFee")?.value, 0)),
        courierFee: Math.max(0, normalizeAdminNumber(getBandField("courierFee")?.value, 0)),
        minimumOrder: Math.max(0, normalizeAdminNumber(getBandField("minimumOrder")?.value, 0)),
        isActive: Boolean(getBandField("isActive")?.checked),
      };
    }
  );
  const freeShippingBandIds = Array.from(root.querySelectorAll("[data-delivery-free-band]"))
    .filter((field) => field.checked)
    .map((field) => String(field.value || "").trim())
    .filter(Boolean);
  const couriers = Array.from(root.querySelectorAll("[data-delivery-courier-row]"))
    .map((row) => {
      const getCourierField = (fieldName) =>
        row.querySelector(`[data-delivery-courier-field="${fieldName}"]`);

      return {
        id: String(row.dataset.deliveryCourierId || "").trim() || createDeliveryDraftId("courier"),
        name: String(getCourierField("name")?.value || "").trim(),
        phone: String(getCourierField("phone")?.value || "").trim(),
        defaultFee: Math.max(0, normalizeAdminNumber(getCourierField("defaultFee")?.value, 0)),
        isActive: Boolean(getCourierField("isActive")?.checked),
      };
    })
    .filter((courier) => courier.name || courier.phone);

  return {
    ...currentDraft,
    distanceBands,
    deliveryTime: {
      minMinutes: Math.max(0, Math.round(normalizeAdminNumber(getDeliveryField(root, "deliveryTime.minMinutes")?.value, 0))),
      maxMinutes: Math.max(0, Math.round(normalizeAdminNumber(getDeliveryField(root, "deliveryTime.maxMinutes")?.value, 0))),
      message: String(getDeliveryField(root, "deliveryTime.message")?.value || "").trim(),
    },
    serviceArea: {
      maxRadiusKm: Math.max(0, normalizeAdminNumber(getDeliveryField(root, "serviceArea.maxRadiusKm")?.value, 0)),
      servedNeighborhoods: splitDeliveryAdminList(getDeliveryField(root, "serviceArea.servedNeighborhoods")?.value),
      blockedNeighborhoods: splitDeliveryAdminList(getDeliveryField(root, "serviceArea.blockedNeighborhoods")?.value),
      outOfAreaMessage: String(getDeliveryField(root, "serviceArea.outOfAreaMessage")?.value || "").trim(),
    },
    freeShipping: {
      enabled: Boolean(getDeliveryField(root, "freeShipping.enabled")?.checked),
      minimumOrder: Math.max(0, normalizeAdminNumber(getDeliveryField(root, "freeShipping.minimumOrder")?.value, 0)),
      appliesToAllBands: String(getDeliveryField(root, "freeShipping.appliesToAllBands")?.value || "true") === "true",
      bandIds: freeShippingBandIds,
    },
    pickup: {
      enabled: Boolean(getDeliveryField(root, "pickup.enabled")?.checked),
      estimateMinutes: Math.max(0, Math.round(normalizeAdminNumber(getDeliveryField(root, "pickup.estimateMinutes")?.value, 0))),
      message: String(getDeliveryField(root, "pickup.message")?.value || "").trim(),
    },
    status: {
      deliveriesEnabled: Boolean(getDeliveryField(root, "status.deliveriesEnabled")?.checked),
      pausedMessage: String(getDeliveryField(root, "status.pausedMessage")?.value || "").trim(),
    },
    couriers,
    courierPayout: {
      mode: String(getDeliveryField(root, "courierPayout.mode")?.value || "fixed_by_band").trim(),
      percentage: Math.max(0, normalizeAdminNumber(getDeliveryField(root, "courierPayout.percentage")?.value, 0)),
      manualAmount: Math.max(0, normalizeAdminNumber(getDeliveryField(root, "courierPayout.manualAmount")?.value, 0)),
    },
  };
};

const syncDeliverySettingsDraftFromDom = () => {
  adminState.deliverySettingsDraft = readDeliverySettingsDraftFromDom();
  return adminState.deliverySettingsDraft;
};

const renderDeliveryField = ({
  label,
  field,
  value,
  type = "text",
  step = "",
  placeholder = "",
  disabled = false,
}) => `
  <label class="admin-delivery-field">
    <span>${escapeHtml(label)}</span>
    <input
      class="admin-input"
      type="${escapeHtml(type)}"
      ${step ? `step="${escapeHtml(step)}"` : ""}
      data-delivery-field="${escapeHtml(field)}"
      value="${escapeHtml(value)}"
      placeholder="${escapeHtml(placeholder)}"
      ${disabled ? "disabled" : ""}
    />
  </label>
`;

const renderDeliveryTextarea = ({ label, field, value, placeholder = "", disabled = false }) => `
  <label class="admin-delivery-field is-wide">
    <span>${escapeHtml(label)}</span>
    <textarea
      class="admin-input admin-textarea"
      data-delivery-field="${escapeHtml(field)}"
      placeholder="${escapeHtml(placeholder)}"
      ${disabled ? "disabled" : ""}
    >${escapeHtml(value)}</textarea>
  </label>
`;

const renderDeliveryToggle = ({ label, field, checked, disabled = false }) => `
  <label class="admin-delivery-toggle">
    <input
      type="checkbox"
      data-delivery-field="${escapeHtml(field)}"
      ${checked ? "checked" : ""}
      ${disabled ? "disabled" : ""}
    />
    <span>${escapeHtml(label)}</span>
  </label>
`;

const renderDeliveryBandRow = (band, index, { isBusy = false } = {}) => `
  <article class="admin-delivery-band-row" data-delivery-band-row data-delivery-band-id="${escapeHtml(band.id)}">
    <div class="admin-delivery-row-title">
      <strong>Faixa ${escapeHtml(String(index + 1))}</strong>
      <span>${escapeHtml(formatDeliveryBandLabel(band))}</span>
    </div>
    <label class="admin-delivery-field">
      <span>Km inicial</span>
      <input class="admin-input" type="number" step="0.1" data-delivery-band-field="minKm" value="${escapeHtml(formatAdminNumberValue(band.minKm))}" ${isBusy ? "disabled" : ""} />
    </label>
    <label class="admin-delivery-field">
      <span>Km final</span>
      <input class="admin-input" type="number" step="0.1" data-delivery-band-field="maxKm" value="${escapeHtml(formatAdminNumberValue(band.maxKm))}" placeholder="Sem limite" ${isBusy ? "disabled" : ""} />
    </label>
    <label class="admin-delivery-field">
      <span>Valor cliente</span>
      <input class="admin-input" type="number" step="0.01" data-delivery-band-field="customerFee" value="${escapeHtml(formatAdminNumberValue(band.customerFee))}" ${isBusy ? "disabled" : ""} />
    </label>
    <label class="admin-delivery-field">
      <span>Repasse entregador</span>
      <input class="admin-input" type="number" step="0.01" data-delivery-band-field="courierFee" value="${escapeHtml(formatAdminNumberValue(band.courierFee))}" ${isBusy ? "disabled" : ""} />
    </label>
    <label class="admin-delivery-field">
      <span>Pedido mínimo</span>
      <input class="admin-input" type="number" step="0.01" data-delivery-band-field="minimumOrder" value="${escapeHtml(formatAdminNumberValue(band.minimumOrder))}" ${isBusy ? "disabled" : ""} />
    </label>
    <label class="admin-delivery-toggle">
      <input type="checkbox" data-delivery-band-field="isActive" ${band.isActive !== false ? "checked" : ""} ${isBusy ? "disabled" : ""} />
      <span>Ativa</span>
    </label>
    <button class="admin-button admin-button-secondary" type="button" data-delivery-settings-action="remove-band" data-delivery-band-id="${escapeHtml(band.id)}" ${isBusy ? "disabled" : ""}>
      Remover
    </button>
  </article>
`;

const renderDeliveryCourierRow = (courier, index, { isBusy = false } = {}) => `
  <article class="admin-delivery-courier-row" data-delivery-courier-row data-delivery-courier-id="${escapeHtml(courier.id)}">
    <div class="admin-delivery-row-title">
      <strong>Entregador ${escapeHtml(String(index + 1))}</strong>
      <span>${escapeHtml(courier.isActive === false ? "Inativo" : "Ativo")}</span>
    </div>
    <label class="admin-delivery-field">
      <span>Nome</span>
      <input class="admin-input" type="text" data-delivery-courier-field="name" value="${escapeHtml(courier.name || "")}" ${isBusy ? "disabled" : ""} />
    </label>
    <label class="admin-delivery-field">
      <span>Telefone</span>
      <input class="admin-input" type="text" data-delivery-courier-field="phone" value="${escapeHtml(courier.phone || "")}" ${isBusy ? "disabled" : ""} />
    </label>
    <label class="admin-delivery-field">
      <span>Taxa padrão</span>
      <input class="admin-input" type="number" step="0.01" data-delivery-courier-field="defaultFee" value="${escapeHtml(formatAdminNumberValue(courier.defaultFee))}" ${isBusy ? "disabled" : ""} />
    </label>
    <label class="admin-delivery-toggle">
      <input type="checkbox" data-delivery-courier-field="isActive" ${courier.isActive !== false ? "checked" : ""} ${isBusy ? "disabled" : ""} />
      <span>Ativo</span>
    </label>
    <button class="admin-button admin-button-secondary" type="button" data-delivery-settings-action="remove-courier" data-delivery-courier-id="${escapeHtml(courier.id)}" ${isBusy ? "disabled" : ""}>
      Remover
    </button>
  </article>
`;

const renderDeliveriesModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");

  if (!moduleRoot) {
    return;
  }

  const snapshot = getDeliverySettingsSnapshot();
  const summary = snapshot.summary || {};
  const draft = getDeliverySettingsDraft();
  const isBusy = adminState.isLoadingDeliverySettings || adminState.deliverySettingsSaving;
  const bandIdsWithFreeShipping = new Set(draft.freeShipping?.bandIds || []);
  const updatedLabel = draft.updatedAt ? formatDateTime(draft.updatedAt) : "Ainda não salvo";

  moduleRoot.innerHTML = `
    <header class="admin-module-head">
      <div>
        <span class="admin-chip">Central de entregas</span>
        <h2>Configuração operacional de entregas</h2>
        <p>Controle de taxas, prazos, área atendida, retirada, pausa temporária e entregadores usados pelo checkout.</p>
      </div>
      <div class="admin-module-head-meta">
        <span>Última atualização</span>
        <strong>${escapeHtml(adminState.isLoadingDeliverySettings ? "Carregando..." : updatedLabel)}</strong>
      </div>
    </header>

    <section class="admin-module-kpis">
      <article class="admin-mini-stat is-blue">
        <span>Faixas ativas</span>
        <strong>${escapeHtml(String(summary.activeBands ?? draft.distanceBands.length))}</strong>
      </article>
      <article class="admin-mini-stat is-cyan">
        <span>Raio máximo</span>
        <strong>${escapeHtml(String(draft.serviceArea?.maxRadiusKm || 0).replace(".", ","))} km</strong>
      </article>
      <article class="admin-mini-stat is-gold">
        <span>Frete gratis</span>
        <strong>${escapeHtml(draft.freeShipping?.enabled ? "Ativo" : "Inativo")}</strong>
      </article>
      <article class="admin-mini-stat is-warm">
        <span>Entregadores</span>
        <strong>${escapeHtml(String(summary.activeCouriers ?? 0))}</strong>
      </article>
    </section>

    <section class="admin-delivery-settings" data-delivery-settings-root>
      ${
        adminState.actionMessage
          ? `<div class="admin-feedback is-${escapeHtml(adminState.actionTone || "success")}">${escapeHtml(adminState.actionMessage)}</div>`
          : ""
      }

      <div class="admin-delivery-savebar">
        <div>
          <strong>Regras publicadas no checkout/site</strong>
          <span>${escapeHtml(draft.status?.deliveriesEnabled === false ? "Entrega pausada" : "Entrega ativa")} | ${escapeHtml(draft.pickup?.enabled === false ? "Retirada desativada" : "Retirada ativa")}</span>
        </div>
        <div class="admin-delivery-savebar-actions">
          <button class="admin-button admin-button-secondary" type="button" data-delivery-settings-action="reset" ${isBusy ? "disabled" : ""}>Descartar alterações</button>
          <button class="admin-button admin-button-primary" type="button" data-delivery-settings-action="save" ${isBusy ? "disabled" : ""}>
            ${adminState.deliverySettingsSaving ? "Salvando..." : "Salvar entregas"}
          </button>
        </div>
      </div>

      <article class="admin-delivery-card is-wide">
        <header class="admin-delivery-card-head">
          <div>
            <span class="admin-chip">Taxas por distancia</span>
            <h3>Faixas de entrega</h3>
            <p>O checkout usa a primeira faixa ativa compativel com a distancia calculada do cliente.</p>
          </div>
          <button class="admin-button admin-button-secondary" type="button" data-delivery-settings-action="add-band" ${isBusy ? "disabled" : ""}>Adicionar faixa</button>
        </header>
        <div class="admin-delivery-band-list">
          ${
            draft.distanceBands.length
              ? draft.distanceBands.map((band, index) => renderDeliveryBandRow(band, index, { isBusy })).join("")
              : '<div class="admin-empty-inline"><span>Nenhuma faixa configurada.</span></div>'
          }
        </div>
      </article>

      <article class="admin-delivery-card">
        <header class="admin-delivery-card-head">
          <div>
            <span class="admin-chip">Tempo de entrega</span>
            <h3>Prazo exibido ao cliente</h3>
          </div>
        </header>
        <div class="admin-delivery-form-grid">
          ${renderDeliveryField({ label: "Tempo mínimo", field: "deliveryTime.minMinutes", value: formatAdminNumberValue(draft.deliveryTime?.minMinutes), type: "number", step: "1", disabled: isBusy })}
          ${renderDeliveryField({ label: "Tempo máximo", field: "deliveryTime.maxMinutes", value: formatAdminNumberValue(draft.deliveryTime?.maxMinutes), type: "number", step: "1", disabled: isBusy })}
          ${renderDeliveryTextarea({ label: "Mensagem exibida", field: "deliveryTime.message", value: draft.deliveryTime?.message || "", placeholder: "Entrega estimada entre 40 e 60 minutos", disabled: isBusy })}
        </div>
      </article>

      <article class="admin-delivery-card">
        <header class="admin-delivery-card-head">
          <div>
            <span class="admin-chip">Área de entrega</span>
            <h3>Raio e bairros</h3>
          </div>
        </header>
        <div class="admin-delivery-form-grid">
          ${renderDeliveryField({ label: "Raio máximo (km)", field: "serviceArea.maxRadiusKm", value: formatAdminNumberValue(draft.serviceArea?.maxRadiusKm), type: "number", step: "0.1", disabled: isBusy })}
          ${renderDeliveryTextarea({ label: "Bairros atendidos", field: "serviceArea.servedNeighborhoods", value: joinDeliveryAdminList(draft.serviceArea?.servedNeighborhoods), placeholder: "Um bairro por linha. Vazio libera pelo raio.", disabled: isBusy })}
          ${renderDeliveryTextarea({ label: "Bairros bloqueados", field: "serviceArea.blockedNeighborhoods", value: joinDeliveryAdminList(draft.serviceArea?.blockedNeighborhoods), placeholder: "Um bairro por linha.", disabled: isBusy })}
          ${renderDeliveryTextarea({ label: "Mensagem fora da área", field: "serviceArea.outOfAreaMessage", value: draft.serviceArea?.outOfAreaMessage || "", placeholder: "No momento não entregamos nessa região.", disabled: isBusy })}
        </div>
      </article>

      <article class="admin-delivery-card">
        <header class="admin-delivery-card-head">
          <div>
            <span class="admin-chip">Frete gratis</span>
            <h3>Regra promocional de entrega</h3>
          </div>
        </header>
        <div class="admin-delivery-form-grid">
          ${renderDeliveryToggle({ label: "Frete gratis ativo", field: "freeShipping.enabled", checked: draft.freeShipping?.enabled === true, disabled: isBusy })}
          ${renderDeliveryField({ label: "Valor mínimo do pedido", field: "freeShipping.minimumOrder", value: formatAdminNumberValue(draft.freeShipping?.minimumOrder), type: "number", step: "0.01", disabled: isBusy })}
          <label class="admin-delivery-field">
            <span>Aplicacao</span>
            <select class="admin-input" data-delivery-field="freeShipping.appliesToAllBands" ${isBusy ? "disabled" : ""}>
              <option value="true" ${draft.freeShipping?.appliesToAllBands !== false ? "selected" : ""}>Todas as faixas</option>
              <option value="false" ${draft.freeShipping?.appliesToAllBands === false ? "selected" : ""}>Apenas faixas escolhidas</option>
            </select>
          </label>
          <div class="admin-delivery-checkbox-stack is-wide">
            ${draft.distanceBands
              .map(
                (band) => `
                  <label class="admin-delivery-toggle">
                    <input type="checkbox" data-delivery-free-band value="${escapeHtml(band.id)}" ${bandIdsWithFreeShipping.has(band.id) ? "checked" : ""} ${isBusy ? "disabled" : ""} />
                    <span>${escapeHtml(formatDeliveryBandLabel(band))}</span>
                  </label>
                `
              )
              .join("")}
          </div>
        </div>
      </article>

      <article class="admin-delivery-card">
        <header class="admin-delivery-card-head">
          <div>
            <span class="admin-chip">Retirada</span>
            <h3>Balcão</h3>
          </div>
        </header>
        <div class="admin-delivery-form-grid">
          ${renderDeliveryToggle({ label: "Retirada habilitada", field: "pickup.enabled", checked: draft.pickup?.enabled !== false, disabled: isBusy })}
          ${renderDeliveryField({ label: "Tempo estimado", field: "pickup.estimateMinutes", value: formatAdminNumberValue(draft.pickup?.estimateMinutes), type: "number", step: "1", disabled: isBusy })}
          ${renderDeliveryTextarea({ label: "Mensagem exibida", field: "pickup.message", value: draft.pickup?.message || "", placeholder: "Retirada disponível em 25 minutos", disabled: isBusy })}
        </div>
      </article>

      <article class="admin-delivery-card">
        <header class="admin-delivery-card-head">
          <div>
            <span class="admin-chip">Status da entrega</span>
            <h3>Pausa temporária</h3>
          </div>
        </header>
        <div class="admin-delivery-form-grid">
          ${renderDeliveryToggle({ label: "Entregas habilitadas", field: "status.deliveriesEnabled", checked: draft.status?.deliveriesEnabled !== false, disabled: isBusy })}
          ${renderDeliveryTextarea({ label: "Mensagem quando pausado", field: "status.pausedMessage", value: draft.status?.pausedMessage || "", placeholder: "Entregas pausadas temporariamente. Retirada no balcão disponível.", disabled: isBusy })}
        </div>
      </article>

      <article class="admin-delivery-card is-wide">
        <header class="admin-delivery-card-head">
          <div>
            <span class="admin-chip">Entregadores</span>
            <h3>Cadastro básico</h3>
            <p>Cadastro preparado para uso operacional e financeiro, sem rastreamento em tempo real nesta etapa.</p>
          </div>
          <button class="admin-button admin-button-secondary" type="button" data-delivery-settings-action="add-courier" ${isBusy ? "disabled" : ""}>Cadastrar entregador</button>
        </header>
        <div class="admin-delivery-courier-list">
          ${
            draft.couriers?.length
              ? draft.couriers.map((courier, index) => renderDeliveryCourierRow(courier, index, { isBusy })).join("")
              : '<div class="admin-empty-inline"><span>Nenhum entregador cadastrado.</span></div>'
          }
        </div>
      </article>

      <article class="admin-delivery-card is-wide">
        <header class="admin-delivery-card-head">
          <div>
            <span class="admin-chip">Repasse ao entregador</span>
            <h3>Regra financeira</h3>
            <p>Esta regra fica salva para o Dashboard/Financeiro consumir depois.</p>
          </div>
        </header>
        <div class="admin-delivery-form-grid">
          <label class="admin-delivery-field">
            <span>Modelo de repasse</span>
            <select class="admin-input" data-delivery-field="courierPayout.mode" ${isBusy ? "disabled" : ""}>
              ${DELIVERY_PAYOUT_MODES.map(
                (mode) => `<option value="${escapeHtml(mode.id)}" ${draft.courierPayout?.mode === mode.id ? "selected" : ""}>${escapeHtml(mode.label)}</option>`
              ).join("")}
            </select>
          </label>
          ${renderDeliveryField({ label: "Percentual da taxa", field: "courierPayout.percentage", value: formatAdminNumberValue(draft.courierPayout?.percentage), type: "number", step: "0.01", disabled: isBusy })}
          ${renderDeliveryField({ label: "Valor manual", field: "courierPayout.manualAmount", value: formatAdminNumberValue(draft.courierPayout?.manualAmount), type: "number", step: "0.01", disabled: isBusy })}
        </div>
      </article>
    </section>
  `;
};

// ---------- Clientes (esboço "Nova tela de Clientes") ----------
const CRM_SEGMENTS = Object.freeze([
  { key: "", label: "Todos" },
  { key: "novo", label: "Novos", badge: "Novo", tone: "is-blue" },
  { key: "recorrente", label: "Recorrentes", badge: "Recorrente", tone: "is-orange" },
  { key: "vip", label: "VIP", badge: "VIP", tone: "is-gold" },
  { key: "em-risco", label: "Em risco", badge: "Em risco", tone: "is-red" },
  { key: "sumido", label: "Sumidos", badge: "Sumido", tone: "is-gray" },
]);
const CRM_SORTS = Object.freeze([
  { key: "recent", label: "Última compra" },
  { key: "spend-desc", label: "Mais gasto" },
  { key: "orders-desc", label: "Mais pedidos" },
]);
const CRM_CHANNEL_LABELS = Object.freeze({ delivery: "Delivery", pickup: "Retirada", retirada: "Retirada", dining: "Salão" });

const getCrmSegmentMeta = (key) => CRM_SEGMENTS.find((segment) => segment.key === key) || CRM_SEGMENTS[1];
const getCrmFirstName = (name) => String(name || "").trim().split(/\s+/)[0] || "tudo bem";
const getCrmInitials = (name) =>
  String(name || "?")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

const getCrmChannelLabel = (order) => {
  const mode = String(order?.fulfillmentMode || "").toLowerCase();
  if (CRM_CHANNEL_LABELS[mode]) return CRM_CHANNEL_LABELS[mode];
  const type = String(order?.orderType || "").trim();
  return type || "Pedido";
};

const getCrmMainChannel = (customer) => {
  const counts = new Map();
  (customer.orders || []).forEach((order) => {
    const label = getCrmChannelLabel(order);
    counts.set(label, (counts.get(label) || 0) + 1);
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
};

// "Hoje, 19:26", "Ontem", "Há 3 dias", "Há 4 meses".
const formatCrmWhen = (value) => {
  const date = new Date(value || 0);
  if (!value || Number.isNaN(date.getTime())) return "—";
  const today = new Date();
  const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(today) - startOf(date)) / 86400000);
  const time = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (days <= 0) return `Hoje, ${time}`;
  if (days === 1) return `Ontem, ${time}`;
  if (days < 60) return `Há ${days} dias`;
  const months = Math.floor(days / 30);
  return `Há ${months} meses`;
};

const formatCrmOrderDate = (value) => {
  const date = new Date(value || 0);
  if (!value || Number.isNaN(date.getTime())) return "—";
  const today = new Date();
  if (date.toDateString() === today.toDateString()) {
    return `Hoje, ${date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
  }
  return `${date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}, ${date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
};

// Próxima ação e mensagem sugerida, por segmento. A mensagem é só um ponto de partida: dá para editar.
const getCrmNextAction = (customer) => {
  const name = getCrmFirstName(customer.customerName);
  const days = typeof customer.daysSinceLastPurchase === "number" ? customer.daysSinceLastPurchase : null;
  if (customer.tags.includes("bloqueado")) {
    return { title: "Cliente bloqueado: revise o cadastro antes de aceitar um novo pedido.", message: "" };
  }
  switch (customer.segment) {
    case "vip":
      return {
        title:
          days === 0
            ? "Cliente VIP comprou hoje: agradeça e ofereça um mimo no próximo pedido."
            : "Cliente VIP: agradeça a preferência e mantenha por perto.",
        message: `${name}, valeu demais pela preferência! No seu próximo pedido tem um mimo por nossa conta.`,
      };
    case "recorrente":
      return {
        title: "Cliente fiel: agradeça por voltar.",
        message: `Oi, ${name}! Obrigado por pedir com a gente de novo. Bom apetite!`,
      };
    case "em-risco":
      return {
        title: `${days} dias sem pedir: chame antes que vire cliente sumido.`,
        message: `Oi, ${name}! Sentimos sua falta por aqui. Que tal matar a saudade hoje?`,
      };
    case "sumido":
      return {
        title: `Sumiu há ${days} dias: tente reconquistar com uma condição especial.`,
        message: `Oi, ${name}! Faz tempo que você não pede com a gente. Preparamos uma condição especial pra você voltar — quer saber?`,
      };
    default:
      return {
        title: "Primeiro pedido: dê as boas-vindas e convide para voltar.",
        message: `Oi, ${name}! Obrigado pelo seu primeiro pedido. Conta pra gente o que achou?`,
      };
  }
};

const buildCrmWhatsappUrl = (customer, message) => {
  const base = String(customer?.whatsappUrl || "").trim();
  if (!base) return "";
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
};

const getCrmMessageDraft = (customer) => {
  const drafts = adminState.crmMessageDrafts || {};
  return typeof drafts[customer.customerKey] === "string" ? drafts[customer.customerKey] : getCrmNextAction(customer).message;
};

const renderCrmSegmentBadge = (customer) => {
  const meta = getCrmSegmentMeta(customer.segment);
  const blocked = customer.tags.includes("bloqueado")
    ? '<span class="gx-crm-badge is-dark">Bloqueado</span>'
    : "";
  return `<span class="gx-crm-badge ${meta.tone}">${escapeHtml(meta.badge)}</span>${blocked}`;
};

const renderCrmPanel = (customer) => {
  if (!customer) {
    return `
      <aside class="gx-crm-panel is-empty">
        <strong>Nenhum cliente selecionado</strong>
        <span>Escolha um cliente na lista para ver a próxima ação.</span>
      </aside>`;
  }
  const action = getCrmNextAction(customer);
  const message = getCrmMessageDraft(customer);
  const editing = adminState.crmEditingKey === customer.customerKey;
  const sendUrl = buildCrmWhatsappUrl(customer, message);
  const favorite = customer.topItems?.[0]?.name || "—";
  const recent = (customer.orders || []).slice(0, 3);
  const showFull = adminState.crmFullKey === customer.customerKey;
  const saving = adminState.isSavingCustomerProfile;

  return `
    <aside class="gx-crm-panel" data-crm-panel>
      <header class="gx-crm-panel-head">
        <span class="gx-crm-avatar is-lg" aria-hidden="true">${escapeHtml(getCrmInitials(customer.customerName))}</span>
        <div>
          <h3>${escapeHtml(customer.customerName)}</h3>
          <p>${renderCrmSegmentBadge(customer)}<span>${escapeHtml(customer.customerPhone || customer.customerEmail || "Sem contato")}</span></p>
        </div>
      </header>
      <div class="gx-crm-panel-stats">
        <div><small>Pedidos</small><strong>${escapeHtml(String(customer.revenueOrderCount))}</strong></div>
        <div><small>Gasto</small><strong>${escapeHtml(formatMoney(customer.totalSpent || 0))}</strong></div>
        <div><small>Ticket</small><strong>${escapeHtml(formatMoney(customer.averageTicket || 0))}</strong></div>
      </div>

      <section class="gx-crm-action">
        <span class="gx-crm-eyebrow">Próxima ação</span>
        <strong>${escapeHtml(action.title)}</strong>
        ${
          action.message
            ? `${
                editing
                  ? `<textarea class="gx-crm-message-input" rows="4" data-crm-message aria-label="Mensagem para ${escapeHtml(customer.customerName)}">${escapeHtml(message)}</textarea>`
                  : `<p class="gx-crm-message">“${escapeHtml(message)}”</p>`
              }
              <div class="gx-crm-action-buttons">
                ${
                  sendUrl
                    ? `<a class="gx-crm-btn is-whatsapp" href="${escapeHtml(sendUrl)}" target="_blank" rel="noopener" data-crm-send>Enviar no WhatsApp</a>`
                    : '<span class="gx-crm-muted">Sem telefone para WhatsApp.</span>'
                }
                <button class="gx-crm-btn is-ghost" type="button" data-crm-edit>${editing ? "Pronto" : "Editar mensagem"}</button>
              </div>`
            : ""
        }
      </section>

      ${
        adminState.actionMessage && adminState.activeSection === "customers"
          ? `<div class="gx-crm-feedback is-${escapeHtml(adminState.actionTone || "success")}">${escapeHtml(adminState.actionMessage)}</div>`
          : ""
      }

      <section class="gx-crm-recent">
        <span class="gx-crm-eyebrow is-muted">Últimos pedidos</span>
        ${
          recent.length
            ? recent
                .map(
                  (order) => `
                    <div class="gx-crm-recent-row">
                      <span><strong>${escapeHtml(formatCrmOrderDate(order.createdAt))}</strong><small>${escapeHtml(getCrmChannelLabel(order))}${String(order.status || "").toLowerCase() === "cancelado" ? " · cancelado" : ""}</small></span>
                      <strong>${escapeHtml(formatMoney(order.totalAmount || 0))}</strong>
                    </div>`
                )
                .join("")
            : '<span class="gx-crm-muted">Sem pedidos registrados.</span>'
        }
      </section>

      <dl class="gx-crm-facts">
        <div><dt>Prato favorito</dt><dd>${escapeHtml(favorite)}</dd></div>
        <div><dt>Canal</dt><dd>${escapeHtml(getCrmMainChannel(customer))}</dd></div>
        <div class="is-wide"><dt>Endereço</dt><dd>${escapeHtml(customer.mostUsedAddress || "Não informado")}</dd></div>
      </dl>

      <button class="gx-crm-link" type="button" data-crm-full aria-expanded="${showFull ? "true" : "false"}">${showFull ? "Fechar ficha" : "Ver ficha completa"}</button>

      ${
        showFull
          ? `
            <section class="gx-crm-full">
              <div class="gx-crm-full-block">
                <span class="gx-crm-eyebrow is-muted">Marcações</span>
                <div class="gx-crm-tags">
                  ${CUSTOMER_CRM_TAG_OPTIONS.filter((option) => option.key)
                    .map(
                      (option) => `<button type="button" class="gx-crm-tag${customer.tags.includes(option.key) ? " is-active" : ""}" aria-pressed="${customer.tags.includes(option.key) ? "true" : "false"}" data-crm-tag="${escapeHtml(option.key)}" ${saving ? "disabled" : ""}>${escapeHtml(option.label)}</button>`
                    )
                    .join("")}
                </div>
              </div>
              <form class="gx-crm-full-block" data-crm-notes-form>
                <label class="gx-crm-eyebrow is-muted" for="gx-crm-notes">Observações da equipe</label>
                <textarea id="gx-crm-notes" name="notes" rows="4" placeholder="Ex.: prefere sem cebolinha; entregar no portão lateral." ${saving ? "disabled" : ""}>${escapeHtml(customer.notes || "")}</textarea>
                <button class="gx-crm-btn is-primary" type="submit" ${saving ? "disabled" : ""}>${saving ? "Salvando…" : "Salvar observação"}</button>
              </form>
              <div class="gx-crm-full-block">
                <span class="gx-crm-eyebrow is-muted">Mais pedidos por este cliente</span>
                ${
                  customer.topItems?.length
                    ? `<ul class="gx-crm-items">${customer.topItems
                        .slice(0, 5)
                        .map((item) => `<li><span>${escapeHtml(item.name || "Item")}</span><strong>${escapeHtml(String(item.quantity || item.ordersCount || 0))}x</strong></li>`)
                        .join("")}</ul>`
                    : '<span class="gx-crm-muted">Os itens aparecem quando os pedidos trazem o carrinho.</span>'
                }
              </div>
              <div class="gx-crm-full-block">
                <span class="gx-crm-eyebrow is-muted">Histórico</span>
                <ul class="gx-crm-history">${(customer.orders || [])
                  .slice(0, 12)
                  .map(
                    (order) => `<li><span>${escapeHtml(order.publicId || "Pedido")} · ${escapeHtml(formatCrmOrderDate(order.createdAt))}</span><span>${escapeHtml(order.status || "")}</span><strong>${escapeHtml(formatMoney(order.totalAmount || 0))}</strong></li>`
                  )
                  .join("")}</ul>
              </div>
            </section>`
          : ""
      }
    </aside>`;
};

const renderCrmCampaignDialog = () => {
  const atRisk = getCustomerCrmSnapshot().customers.filter((customer) => customer.segment === "em-risco");
  const template = adminState.crmCampaignTemplate || "Oi, {nome}! Sentimos sua falta por aqui. Que tal matar a saudade hoje?";
  return `
    <dialog class="gx-crm-dialog" data-crm-campaign-dialog aria-labelledby="gx-crm-campaign-title">
      <header>
        <div>
          <span class="gx-crm-eyebrow">Campanha</span>
          <h3 id="gx-crm-campaign-title">Clientes “Em risco” (${atRisk.length})</h3>
          <p>30 a 59 dias sem pedir. O WhatsApp não permite envio em massa: abra uma conversa por vez — a mensagem já vai preenchida.</p>
        </div>
        <button type="button" class="gx-crm-close" aria-label="Fechar" data-crm-campaign-close>×</button>
      </header>
      <label class="gx-crm-eyebrow is-muted" for="gx-crm-template">Mensagem ({nome} vira o primeiro nome)</label>
      <textarea id="gx-crm-template" rows="3" data-crm-template>${escapeHtml(template)}</textarea>
      <ul class="gx-crm-campaign-list">
        ${
          atRisk.length
            ? atRisk
                .map(
                  (customer) => `
                    <li>
                      <span><strong>${escapeHtml(customer.customerName)}</strong><small>${escapeHtml(customer.customerPhone || "Sem telefone")} · ${escapeHtml(String(customer.daysSinceLastPurchase))} dias</small></span>
                      ${
                        customer.whatsappUrl
                          ? `<a class="gx-crm-btn is-whatsapp is-sm" href="${escapeHtml(customer.whatsappUrl)}" target="_blank" rel="noopener" data-crm-campaign-send="${escapeHtml(customer.customerKey)}">Abrir WhatsApp</a>`
                          : '<span class="gx-crm-muted">Sem WhatsApp</span>'
                      }
                    </li>`
                )
                .join("")
            : '<li class="gx-crm-muted">Nenhum cliente em risco agora.</li>'
        }
      </ul>
    </dialog>`;
};

const renderCustomerModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");

  if (!moduleRoot) {
    return;
  }

  if (adminState.isLoadingCustomers && !adminState.customersSnapshot) {
    moduleRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-loading">
        <strong>Carregando clientes</strong>
        <span>Consolidando pedidos, recorrência, gastos e histórico de relacionamento.</span>
      </div>
    `;
    return;
  }

  const snapshot = getCustomerCrmSnapshot();
  const summary = snapshot.summary || {};
  const all = snapshot.customers || [];
  const customers = getVisibleCustomerCrmRecords();
  const selectedCustomer = getSelectedCustomerCrmRecord();
  const segmentCounts = summary.segments || {};
  const activeSegment = adminState.customerFilters.segment || "";
  const dining = summary.unidentifiedDining || { orders: 0, total: 0 };
  const atRiskCount = Number(segmentCounts["em-risco"] || 0);

  moduleRoot.innerHTML = `
    <section class="gx-crm">
      <header class="gx-crm-head">
        <div>
          <span class="gx-crm-eyebrow">CRM · Relacionamento e fidelização</span>
          <h2>Clientes</h2>
          <p>Quem compra, quem voltou e quem sumiu — com a próxima ação pronta pra enviar.</p>
        </div>
        <div class="gx-crm-head-actions">
          <button class="gx-crm-btn is-ghost" type="button" data-crm-export ${customers.length ? "" : "disabled"}>Exportar lista</button>
          <button class="gx-crm-btn is-primary" type="button" data-crm-campaign ${atRiskCount ? "" : "disabled"}>Campanha para “Em risco”</button>
        </div>
      </header>

      <div class="gx-crm-kpis">
        <article><span>Clientes identificados</span><strong>${escapeHtml(String(summary.totalCustomers || 0))}</strong><small>sem contar mesas do salão</small></article>
        <article><span>Taxa de retorno</span><strong>${escapeHtml(String(summary.returnRate || 0))}%</strong><small>compraram 2+ vezes</small></article>
        <article class="${atRiskCount ? "is-alert" : ""}"><span>Em risco agora</span><strong>${escapeHtml(String(atRiskCount))}</strong><small>30–59 dias sem pedir</small></article>
        <article><span>Gasto total</span><strong>${escapeHtml(formatMoney(summary.totalSpent || 0))}</strong><small>ticket médio ${escapeHtml(formatMoney(summary.averageTicket || 0))}</small></article>
      </div>

      ${
        dining.orders > 0
          ? `<p class="gx-crm-notice" data-crm-dining><strong>Salão sem identificação:</strong> ${escapeHtml(String(dining.orders))} ${dining.orders === 1 ? "pedido de mesa" : "pedidos de mesa"} (${escapeHtml(formatMoney(dining.total))}) ${dining.orders === 1 ? "fica" : "ficam"} fora da base de clientes, porque a comanda não tem telefone do cliente.</p>`
          : ""
      }

      <div class="gx-crm-segments" role="tablist" aria-label="Segmentos">
        ${CRM_SEGMENTS.map((segment) => {
          const count = segment.key ? Number(segmentCounts[segment.key] || 0) : all.length;
          const on = segment.key === activeSegment;
          return `<button type="button" role="tab" class="gx-crm-seg${on ? " is-active" : ""}" aria-selected="${on ? "true" : "false"}" data-crm-segment="${escapeHtml(segment.key)}">${escapeHtml(segment.label)}<span>${escapeHtml(String(count))}</span></button>`;
        }).join("")}
      </div>

      <div class="gx-crm-filters">
        <label class="gx-crm-search"><span>Buscar</span><input type="search" placeholder="Nome ou telefone" value="${escapeHtml(adminState.customerFilters.query || "")}" data-crm-search /></label>
        <label class="gx-crm-sort"><span>Ordenar por</span>
          <select data-customer-filter="sortBy">
            ${CRM_SORTS.map((option) => `<option value="${option.key}" ${(adminState.customerFilters.sortBy || "recent") === option.key ? "selected" : ""}>${escapeHtml(option.label)}</option>`).join("")}
          </select>
        </label>
      </div>

      <div class="gx-crm-body">
        <div class="gx-crm-table-wrap">
          <table class="gx-crm-table">
            <thead><tr><th scope="col">Cliente</th><th scope="col">Segmento</th><th scope="col" class="is-num">Pedidos</th><th scope="col" class="is-num">Gasto</th><th scope="col" class="is-num">Ticket</th><th scope="col">Última compra</th></tr></thead>
            <tbody>
              ${
                customers.length
                  ? customers
                      .map(
                        (customer) => `
                          <tr class="${customer.key === selectedCustomer?.key ? "is-selected" : ""}" data-customer-key="${escapeHtml(customer.key)}" tabindex="0" aria-selected="${customer.key === selectedCustomer?.key ? "true" : "false"}">
                            <td><span class="gx-crm-who"><span class="gx-crm-avatar" aria-hidden="true">${escapeHtml(getCrmInitials(customer.customerName))}</span><span><strong>${escapeHtml(customer.customerName)}</strong><small>${escapeHtml(customer.customerPhone || customer.customerEmail || "Sem contato")}</small></span></span></td>
                            <td data-label="Segmento">${renderCrmSegmentBadge(customer)}</td>
                            <td class="is-num" data-label="Pedidos">${escapeHtml(String(customer.revenueOrderCount))}</td>
                            <td class="is-num is-strong" data-label="Gasto">${escapeHtml(formatMoney(customer.totalSpent || 0))}</td>
                            <td class="is-num" data-label="Ticket">${escapeHtml(formatMoney(customer.averageTicket || 0))}</td>
                            <td data-label="Última compra">${escapeHtml(formatCrmWhen(customer.lastPurchaseAt || customer.lastOrderAt))}</td>
                          </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="6" class="gx-crm-empty">${all.length ? "Nenhum cliente neste filtro." : "Ainda não há clientes identificados. Eles aparecem quando chegam pedidos com nome e telefone."}</td></tr>`
              }
            </tbody>
          </table>
          <p class="gx-crm-foot">Mostrando ${escapeHtml(String(customers.length))} de ${escapeHtml(String(all.length))}</p>
        </div>
        ${renderCrmPanel(selectedCustomer)}
      </div>
      ${renderCrmCampaignDialog()}
    </section>
  `;
};

const exportCrmCsv = () => {
  const rows = getVisibleCustomerCrmRecords();
  const header = ["nome", "telefone", "email", "segmento", "pedidos", "gasto", "ticket_medio", "ultima_compra", "endereco"];
  const lines = [
    header.join(";"),
    ...rows.map((customer) =>
      [
        customer.customerName,
        customer.customerPhone,
        customer.customerEmail,
        getCrmSegmentMeta(customer.segment).badge,
        customer.revenueOrderCount,
        Number(customer.totalSpent || 0).toFixed(2),
        Number(customer.averageTicket || 0).toFixed(2),
        customer.lastPurchaseAt ? formatDateTime(customer.lastPurchaseAt) : "",
        customer.mostUsedAddress,
      ]
        .map(escapeCsvValue)
        .join(";")
    ),
  ];
  downloadTextFile(`clientes-${new Date().toISOString().slice(0, 10)}.csv`, `﻿${lines.join("\r\n")}`, "text/csv;charset=utf-8");
};

const rerenderCrm = () => {
  renderModuleContent();
  renderOrderDetails();
  updateSidebarMeta();
};

document.addEventListener("click", (event) => {
  if (adminState.activeSection !== "customers") return;
  const target = event.target;
  if (!(target instanceof Element)) return;

  const segmentButton = target.closest("[data-crm-segment]");
  if (segmentButton) {
    adminState.customerFilters = { ...adminState.customerFilters, segment: segmentButton.dataset.crmSegment || "" };
    adminState.selectedCustomerKey = "";
    rerenderCrm();
    return;
  }

  if (target.closest("[data-crm-export]")) {
    exportCrmCsv();
    return;
  }

  if (target.closest("[data-crm-campaign]")) {
    document.querySelector("[data-crm-campaign-dialog]")?.showModal();
    return;
  }

  if (target.closest("[data-crm-campaign-close]") || (target instanceof HTMLDialogElement && target.matches("[data-crm-campaign-dialog]"))) {
    target.closest("dialog")?.close();
    return;
  }

  const campaignSend = target.closest("[data-crm-campaign-send]");
  if (campaignSend) {
    const customer = getCustomerCrmSnapshot().customers.find((entry) => entry.customerKey === campaignSend.dataset.crmCampaignSend);
    const template = document.querySelector("[data-crm-template]")?.value || "";
    adminState.crmCampaignTemplate = template;
    if (customer) {
      campaignSend.href = buildCrmWhatsappUrl(customer, template.replaceAll("{nome}", getCrmFirstName(customer.customerName)));
    }
    return;
  }

  const editButton = target.closest("[data-crm-edit]");
  if (editButton) {
    const customer = getSelectedCustomerCrmRecord();
    if (!customer) return;
    const field = document.querySelector("[data-crm-message]");
    if (field) {
      adminState.crmMessageDrafts = { ...(adminState.crmMessageDrafts || {}), [customer.customerKey]: field.value };
    }
    adminState.crmEditingKey = adminState.crmEditingKey === customer.customerKey ? "" : customer.customerKey;
    renderModuleContent();
    if (adminState.crmEditingKey) document.querySelector("[data-crm-message]")?.focus();
    return;
  }

  const sendLink = target.closest("[data-crm-send]");
  if (sendLink) {
    const customer = getSelectedCustomerCrmRecord();
    const field = document.querySelector("[data-crm-message]");
    if (customer && field) {
      sendLink.href = buildCrmWhatsappUrl(customer, field.value);
    }
    return;
  }

  if (target.closest("[data-crm-full]")) {
    const customer = getSelectedCustomerCrmRecord();
    adminState.crmFullKey = customer && adminState.crmFullKey !== customer.customerKey ? customer.customerKey : "";
    renderModuleContent();
    return;
  }

  const tagButton = target.closest("[data-crm-tag]");
  if (tagButton) {
    const customer = getSelectedCustomerCrmRecord();
    const tag = String(tagButton.dataset.crmTag || "").toLowerCase();
    if (!customer || !tag) return;
    const current = normalizeCustomerTags(customer.tags || []);
    const notesField = document.querySelector("[data-crm-notes-form] textarea[name='notes']");
    void saveCustomerProfile({
      customerKey: customer.customerKey,
      notes: notesField ? notesField.value.trim() : customer.notes || "",
      tags: current.includes(tag) ? current.filter((entry) => entry !== tag) : [...current, tag],
    });
  }
});

document.addEventListener("keydown", (event) => {
  if (adminState.activeSection !== "customers" || (event.key !== "Enter" && event.key !== " ")) return;
  const row = event.target instanceof Element ? event.target.closest("tr[data-customer-key]") : null;
  if (!row) return;
  event.preventDefault();
  row.click();
});

document.addEventListener("submit", (event) => {
  const form = event.target instanceof Element ? event.target.closest("[data-crm-notes-form]") : null;
  if (!form) return;
  event.preventDefault();
  const customer = getSelectedCustomerCrmRecord();
  if (!customer) return;
  void saveCustomerProfile({
    customerKey: customer.customerKey,
    notes: String(new FormData(form).get("notes") || "").trim(),
    tags: customer.tags || [],
  });
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (target.matches("[data-crm-search]")) {
    const caret = target.selectionStart;
    adminState.customerFilters = { ...adminState.customerFilters, query: target.value };
    rerenderCrm();
    const field = document.querySelector("[data-crm-search]");
    if (field) {
      field.focus();
      field.setSelectionRange(caret, caret);
    }
    return;
  }
  if (target.matches("[data-crm-message]")) {
    const customer = getSelectedCustomerCrmRecord();
    if (customer) {
      adminState.crmMessageDrafts = { ...(adminState.crmMessageDrafts || {}), [customer.customerKey]: target.value };
    }
    return;
  }
  if (target.matches("[data-crm-template]")) {
    adminState.crmCampaignTemplate = target.value;
  }
});

const FIN_WEEKDAY_PAST = ["domingo passado", "segunda passada", "terça passada", "quarta passada", "quinta passada", "sexta passada", "sábado passado"];
const FIN_PAYMENT_TONES = Object.freeze({ pix: "is-orange", cartao: "is-blue", dinheiro: "is-green", online_outros: "is-purple" });

const parseFinanceDateKey = (key) => {
  const [y, m, d] = String(key || "").split("-").map(Number);
  return y ? new Date(y, (m || 1) - 1, d || 1) : null;
};

const getFinanceSubtitle = (filters = {}) => {
  const start = parseFinanceDateKey(filters.startDate);
  const end = parseFinanceDateKey(filters.endDate);
  if (!start) return "";
  if (filters.period === "today" || filters.startDate === filters.endDate) {
    const text = start.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    return `${text.charAt(0).toUpperCase()}${text.slice(1)} · dia operacional`;
  }
  const short = (date) => date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  return `${short(start)} a ${short(end || start)}${filters.dayCount ? ` · ${filters.dayCount} dias` : ""}`;
};

const formatFinanceMoneyInput = (value) =>
  typeof value === "number" && Number.isFinite(value) ? value.toFixed(2).replace(".", ",") : "";

// Comparação do faturamento líquido: hoje x mesmo dia da semana passada; demais períodos x período anterior.
const loadFinanceCompare = async (snapshot) => {
  const filters = snapshot?.filters || {};
  const key = filters.periodKey || "";
  if (!filters.startDate || !key || adminState.financeCompare?.key === key) return;
  let range = null;
  let label = "período anterior";
  if (filters.period === "today") {
    const day = shiftDateKey(filters.startDate, -7);
    range = { startDate: day, endDate: day };
    label = FIN_WEEKDAY_PAST[parseFinanceDateKey(day).getDay()];
  } else {
    const previous = getPreviousRange(filters);
    if (!previous) return;
    range = { startDate: previous.startDate, endDate: previous.endDate };
    label = filters.period === "7d" ? "semana anterior" : filters.period === "30d" ? "30 dias anteriores" : "período anterior";
  }
  adminState.financeCompare = { key, label, overview: null };
  let overview = null;
  try {
    const payload = await fetchJson(`/api/admin/finance?${new URLSearchParams({ period: "custom", ...range }).toString()}`);
    overview = payload?.overview || null;
  } catch (error) {
    overview = null;
  }
  if (adminState.financeCompare?.key !== key) return;
  adminState.financeCompare = { key, label, overview };
  const slot = document.querySelector("[data-fin-compare]");
  if (slot && adminState.activeSection === "finance") {
    slot.innerHTML = renderFinanceDelta(Number(getFinanceSnapshot().overview?.netRevenue || 0));
  }
};

const renderFinanceDelta = (current) => {
  const compare = adminState.financeCompare;
  const snapshotKey = getFinanceSnapshot().filters?.periodKey || "";
  if (!compare || compare.key !== snapshotKey || !compare.overview) return "";
  const previous = Number(compare.overview.netRevenue || 0);
  const label = escapeHtml(compare.label);
  if (!previous) {
    return current > 0 ? `<span class="gx-fin-delta is-up">▲ novo vs. ${label}</span>` : "";
  }
  const percent = ((current - previous) / previous) * 100;
  const text = `${percent >= 0 ? "+" : "−"}${Math.abs(percent).toFixed(1).replace(".", ",")}%`;
  return `<span class="gx-fin-delta ${percent >= 0 ? "is-up" : "is-down"}">${percent >= 0 ? "▲" : "▼"} ${text} vs. ${label}</span>`;
};

// Vendas por hora no fuso de quem está vendo (os pedidos vêm com data/hora completas).
const getFinanceHourly = (snapshot) => {
  const buckets = Array.from({ length: 24 }, (_, hour) => ({ hour, total: 0, count: 0 }));
  (Array.isArray(snapshot.reportOrders) ? snapshot.reportOrders : []).forEach((order) => {
    const date = new Date(order.createdAt);
    if (Number.isNaN(date.getTime())) return;
    const bucket = buckets[date.getHours()];
    bucket.total += Number(order.total || 0);
    bucket.count += 1;
  });
  const used = buckets.filter((bucket) => bucket.count > 0);
  if (!used.length) return [];
  let first = used[0].hour;
  let last = used[used.length - 1].hour;
  while (last - first < 7) {
    if (first > 0) first -= 1;
    if (last - first < 7 && last < 23) last += 1;
    if (first === 0 && last === 23) break;
  }
  return buckets.slice(first, last + 1);
};

// Repasse do pagamento online (modelo iFood): extrato da semana com tudo
// discriminado (vendas por forma, taxas, devoluções, mensalidade, débitos) e
// o valor que cai na conta do restaurante no dia do repasse.
const payoutState = { week: "", statement: null, loading: false, hidden: false, error: "", showOrders: false };
const PAYOUT_STATUS_LABEL = {
  OPEN: ["Semana em andamento", "is-warn"],
  SCHEDULED: ["Repasse agendado", "is-ok"],
  NOTHING_TO_PAY: ["Nada a repassar", "is-warn"],
  PAID: ["Repasse pago", "is-ok"],
  FAILED: ["Falha no repasse", "is-bad"],
};
const payoutMoney = (cents) => formatMoney(Number(cents || 0) / 100);
const payoutDateLabel = (isoDate, options = { day: "2-digit", month: "2-digit" }) => {
  const date = new Date(`${String(isoDate).slice(0, 10)}T12:00:00-03:00`);
  return Number.isFinite(date.getTime()) ? date.toLocaleDateString("pt-BR", options) : "";
};
const shiftPayoutWeek = (weekKey, deltaWeeks) => {
  const date = new Date(`${weekKey}T12:00:00-03:00`);
  date.setUTCDate(date.getUTCDate() + deltaWeeks * 7);
  return date.toISOString().slice(0, 10);
};

const loadPayoutStatement = async (week = payoutState.week) => {
  payoutState.loading = true;
  try {
    const query = week ? `?week=${encodeURIComponent(week)}` : "";
    const payload = await fetchJson(`/api/admin/payouts/statement${query}`);
    payoutState.statement = payload.statement || null;
    payoutState.week = payload.statement?.period?.weekKey || week;
    // Restaurante que ainda não usa pagamento online: Financeiro fica como antes.
    // (só na primeira carga: navegar para uma semana vazia não esconde o bloco).
    if (!week) payoutState.hidden = payload.hasActivity === false;
    payoutState.error = "";
  } catch (error) {
    // Pagamento online ainda não ativado (ou sem permissão): bloco escondido.
    if (["payouts_not_configured", "admin_permission_denied"].includes(error.errorCode) || error.status === 403) {
      payoutState.hidden = true;
    } else {
      payoutState.error = error.message || "Não foi possível carregar o repasse.";
    }
  } finally {
    payoutState.loading = false;
    if (adminState.activeSection === "finance") renderPayoutInto();
  }
};

const renderPayoutBlock = () => {
  if (payoutState.hidden) return "";
  const statement = payoutState.statement;
  if (!statement) {
    return `<section class="gx-payout" data-admin-payout aria-label="Repasse do pagamento online">
      <div class="gx-payout-head"><h2>Repasse do pagamento online</h2></div>
      <p class="gx-fin-muted">${escapeHtml(payoutState.error || "Carregando o extrato…")}</p>
    </section>`;
  }
  const period = statement.period || {};
  const [statusLabel, statusTone] = PAYOUT_STATUS_LABEL[statement.status] || PAYOUT_STATUS_LABEL.OPEN;
  const lines = Array.isArray(statement.lines) ? statement.lines : [];
  const orders = Array.isArray(statement.orders) ? statement.orders : [];
  const carry = Number(statement.carryOverCents || 0);
  const isCurrent = statement.status === "OPEN";
  const amountLine = (cents) =>
    `<span class="${cents < 0 ? "gx-fin-bad" : ""}">${cents < 0 ? "− " : ""}${escapeHtml(payoutMoney(Math.abs(cents)))}</span>`;
  return `<section class="gx-payout" data-admin-payout aria-label="Repasse do pagamento online">
    <div class="gx-payout-head">
      <div>
        <h2>Repasse do pagamento online</h2>
        <p class="gx-fin-muted">Semana ${escapeHtml(payoutDateLabel(period.weekKey))} a ${escapeHtml(payoutDateLabel(period.lastDay))} · repasse em ${escapeHtml(payoutDateLabel(period.payoutDate, { weekday: "long", day: "2-digit", month: "2-digit" }))}</p>
      </div>
      <div class="gx-payout-nav">
        <button type="button" class="gx-fin-chip is-ghost" data-payout-week="-1" aria-label="Semana anterior">‹</button>
        <button type="button" class="gx-fin-chip is-ghost" data-payout-week="1" aria-label="Próxima semana">›</button>
      </div>
    </div>
    <div class="gx-payout-total">
      <span class="gx-payout-status ${statusTone}">${escapeHtml(statusLabel)}</span>
      <strong>${escapeHtml(payoutMoney(statement.payoutCents))}</strong>
      <span class="gx-fin-muted">${isCurrent ? "previsto até agora" : "valor do repasse"}</span>
      ${carry < 0 ? `<span class="gx-fin-bad">Saldo devedor para a próxima semana: ${escapeHtml(payoutMoney(Math.abs(carry)))}</span>` : ""}
    </div>
    ${
      lines.length
        ? `<table class="gx-payout-lines">
            <tbody>
              ${lines.map((line) => `<tr><td>${escapeHtml(line.label)}</td><td>${amountLine(Number(line.amountCents || 0))}</td></tr>`).join("")}
            </tbody>
            <tfoot><tr><th>Total da semana</th><th>${amountLine(Number(statement.netCents || 0))}</th></tr></tfoot>
          </table>`
        : '<p class="gx-fin-muted">Nenhuma venda online nesta semana.</p>'
    }
    ${
      orders.length
        ? `<button type="button" class="gx-fin-chip is-ghost" data-payout-orders>${payoutState.showOrders ? "Esconder" : "Ver"} pedidos (${orders.length})</button>
          ${
            payoutState.showOrders
              ? `<div class="gx-payout-orders"><table>
                  <thead><tr><th>Pedido</th><th>Forma</th><th>Valor</th><th>Taxa</th><th>Devolução</th><th>Líquido</th></tr></thead>
                  <tbody>${orders
                    .map(
                      (row) => `<tr>
                        <td>${escapeHtml(row.orderPublicId || row.orderId || "—")}</td>
                        <td>${escapeHtml(row.methodLabel || "")}</td>
                        <td>${escapeHtml(payoutMoney(row.grossCents))}</td>
                        <td>${row.feeCents ? `− ${escapeHtml(payoutMoney(row.feeCents))}` : "—"}</td>
                        <td>${row.refundCents ? `− ${escapeHtml(payoutMoney(row.refundCents))}` : "—"}</td>
                        <td>${amountLine(Number(row.netCents || 0))}</td>
                      </tr>`
                    )
                    .join("")}</tbody>
                </table></div>`
              : ""
          }`
        : ""
    }
  </section>`;
};

const renderPayoutInto = () => {
  const node = document.querySelector("[data-admin-payout-slot]");
  if (node) node.innerHTML = renderPayoutBlock();
};

document.addEventListener("click", (event) => {
  const weekButton = event.target.closest?.("[data-payout-week]");
  if (weekButton && payoutState.week) {
    void loadPayoutStatement(shiftPayoutWeek(payoutState.week, Number(weekButton.dataset.payoutWeek)));
    return;
  }
  if (event.target.closest?.("[data-payout-orders]")) {
    payoutState.showOrders = !payoutState.showOrders;
    renderPayoutInto();
  }
});

const renderFinanceModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");

  if (!moduleRoot) {
    return;
  }

  const snapshot = getFinanceSnapshot();
  const filters = snapshot.filters || {};
  const header = renderResultsHeader("finance", { subtitle: getFinanceSubtitle(filters) });

  if (adminState.isLoadingFinance && !adminState.financeSnapshot) {
    moduleRoot.innerHTML = `
      ${header}
      <div class="admin-empty-state admin-empty-state-loading">
        <strong>Carregando financeiro</strong>
        <span>Somando pedidos, formas de pagamento, taxas e fechamento.</span>
      </div>
    `;
    return;
  }

  const overview = snapshot.overview || {};
  const closing = snapshot.closing || {};
  const periodOptions = Array.isArray(snapshot.periodOptions) && snapshot.periodOptions.length
    ? snapshot.periodOptions
    : FINANCE_PERIOD_FALLBACK_OPTIONS;
  const gross = Number(overview.grossRevenue || 0);
  const net = Number(overview.netRevenue || 0);
  const fees = Number(overview.deliveryFees || 0);
  const discounts = Number(overview.discountAmount || 0);
  const share = (value) => (gross > 0 ? Math.max(0, Math.min(100, (value / gross) * 100)) : 0);
  const hourly = getFinanceHourly(snapshot);
  const maxHour = Math.max(1, ...hourly.map((bucket) => bucket.total));
  const peak = hourly.reduce((best, bucket) => (bucket.total > (best?.total || 0) ? bucket : best), null);
  const isSingleDay = filters.period === "today" || filters.startDate === filters.endDate;
  const allOrders = Number(overview.validOrders || 0) + Number(overview.cancelledOrders || 0);
  const cancelShare = allOrders > 0 ? Math.round((Number(overview.cancelledOrders || 0) / allOrders) * 100) : 0;
  const payments = (Array.isArray(snapshot.paymentBreakdown) ? snapshot.paymentBreakdown : [])
    .filter((entry) => Number(entry.total || 0) > 0 || Number(entry.count || 0) > 0)
    .sort((left, right) => Number(right.total || 0) - Number(left.total || 0));
  const receivedTotal = Number(overview.receivedRevenue || 0);
  const counted = typeof closing.countedCash === "number" ? closing.countedCash : null;
  const cashExpected = Number(closing.cashExpected || 0);
  const cashDiff = counted === null ? null : Number((counted - cashExpected).toFixed(2));
  const totalDiff = Number(closing.difference || 0);
  const diffCell = (value) =>
    value === null
      ? '<span class="gx-fin-muted">—</span>'
      : Math.abs(value) < 0.005
        ? `<span class="gx-fin-ok">${escapeHtml(formatMoney(0))}</span>`
        : `<span class="${value < 0 ? "gx-fin-bad" : "gx-fin-warn"}">${value < 0 ? "− " : "+ "}${escapeHtml(formatMoney(Math.abs(value)))}</span>`;
  const closingBadge =
    counted === null
      ? '<span class="gx-fin-badge is-warn">Aguardando conferência</span>'
      : Math.abs(totalDiff) < 0.005
        ? '<span class="gx-fin-badge is-ok">Conferido</span>'
        : '<span class="gx-fin-badge is-bad">Conferido com diferença</span>';
  const closingRows = [
    { label: "Dinheiro", expected: cashExpected, checked: counted, diff: cashDiff },
    { label: "Pix", expected: Number(closing.pixReceived || 0), checked: Number(closing.pixReceived || 0), diff: 0 },
    { label: "Cartão", expected: Number(closing.cardReceived || 0), checked: Number(closing.cardReceived || 0), diff: 0 },
  ];
  if (Number(closing.otherReceived || 0) > 0) {
    const other = Number(closing.otherReceived || 0);
    closingRows.push({ label: "Vale / outros", expected: other, checked: other, diff: 0 });
  }
  const showNotes = (cashDiff !== null && Math.abs(cashDiff) >= 0.005) || Boolean(closing.notes);
  const payout = Number(overview.deliveryPayout || 0);
  const deliveryBalance = Number((fees - payout).toFixed(2));
  const deliveryCount = Number(overview.deliveredOrders || 0);
  const payoutRuleLabel = getFinancePayoutRuleLabel(snapshot.deliveryPayoutSettings || {});
  const pendingOrders = Number(overview.pendingOrders || 0);

  moduleRoot.innerHTML = `
    ${header}
    <div data-admin-payout-slot>${renderPayoutBlock()}</div>
    <section class="gx-fin-toolbar" aria-label="Período e exportações">
      <div class="gx-fin-periods" role="group" aria-label="Período">
        ${periodOptions
          .map(
            (option) =>
              `<button type="button" class="gx-fin-chip${filters.period === option.key ? " is-active" : ""}" aria-pressed="${filters.period === option.key}" data-finance-period="${escapeHtml(option.key)}">${escapeHtml(option.label)}</button>`
          )
          .join("")}
      </div>
      <div class="gx-fin-actions">
        <button type="button" class="gx-fin-chip is-ghost" data-finance-export="csv">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          Exportar CSV
        </button>
        <button type="button" class="gx-fin-chip is-ghost" data-finance-export="closing">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
          Resumo do fechamento
        </button>
      </div>
    </section>
    ${
      filters.period === "custom"
        ? `<section class="gx-fin-custom" aria-label="Datas do período">
            <label>De <input type="date" value="${escapeHtml(filters.startDate || adminState.financeFilters.startDate || "")}" data-finance-filter="startDate" /></label>
            <label>Até <input type="date" value="${escapeHtml(filters.endDate || adminState.financeFilters.endDate || "")}" data-finance-filter="endDate" /></label>
          </section>`
        : ""
    }

    <section class="gx-fin-row is-top">
      <article class="gx-fin-card gx-fin-net">
        <div class="gx-fin-net-head">
          <div>
            <span class="gx-fin-label">Faturamento líquido</span>
            <strong class="gx-fin-big">${escapeHtml(formatMoney(net))}</strong>
            <small class="gx-fin-help">Bruto menos taxas de entrega e descontos · ${escapeHtml(String(overview.validOrders || 0))} pedido(s) válidos</small>
          </div>
          <span data-fin-compare>${renderFinanceDelta(net)}</span>
        </div>
        <div class="gx-fin-stack" aria-hidden="true">
          <i class="is-orange" style="width:${share(net).toFixed(2)}%"></i>
          <i class="is-blue" style="width:${share(fees).toFixed(2)}%"></i>
          <i class="is-purple" style="width:${share(discounts).toFixed(2)}%"></i>
        </div>
        <div class="gx-fin-parts">
          <div><span>Bruto</span><strong>${escapeHtml(formatMoney(gross))}</strong></div>
          <div><span><i class="gx-fin-dot is-blue"></i>Taxas de entrega</span><strong>− ${escapeHtml(formatMoney(fees))}</strong></div>
          <div><span><i class="gx-fin-dot is-purple"></i>Descontos</span><strong>− ${escapeHtml(formatMoney(discounts))}</strong></div>
          <div class="is-net"><span><i class="gx-fin-dot is-orange"></i>Líquido</span><strong>${escapeHtml(formatMoney(net))}</strong></div>
        </div>
      </article>

      <article class="gx-fin-card gx-fin-hours">
        <div class="gx-fin-card-head">
          <h3>Vendas por hora</h3>
          <span>${peak ? `Pico às ${peak.hour}h · ${escapeHtml(formatMoney(peak.total))}` : ""}</span>
        </div>
        ${
          hourly.length
            ? `<div class="gx-fin-hour-bars" role="img" aria-label="Vendas por hora${isSingleDay ? "" : " (soma do período)"}">
                ${hourly
                  .map(
                    (bucket) => `
                      <div class="gx-fin-hour${peak && bucket.hour === peak.hour ? " is-peak" : ""}" title="${bucket.hour}h · ${escapeHtml(formatMoney(bucket.total))} · ${bucket.count} pedido(s)">
                        <span class="gx-fin-hour-bar" style="height:${bucket.total > 0 ? Math.max(4, Math.round((bucket.total / maxHour) * 100)) : 2}%"></span>
                        <small>${bucket.hour}</small>
                      </div>`
                  )
                  .join("")}
              </div>
              ${isSingleDay ? "" : '<p class="gx-fin-note">Soma de todos os dias do período, por horário.</p>'}`
            : '<p class="gx-fin-empty">Sem vendas no período.</p>'
        }
      </article>
    </section>

    <section class="gx-fin-kpis">
      <article class="gx-fin-card gx-fin-kpi">
        <span class="gx-fin-label">Ticket médio</span>
        <strong>${escapeHtml(formatMoney(overview.averageTicket || 0))}</strong>
        <small>Média dos pedidos válidos</small>
      </article>
      <article class="gx-fin-card gx-fin-kpi">
        <span class="gx-fin-label">Pedidos pagos</span>
        <strong>${escapeHtml(String(overview.paidOrders || 0))}</strong>
        <small>de ${escapeHtml(String(overview.validOrders || 0))} válidos · ${escapeHtml(formatMoney(receivedTotal))}</small>
      </article>
      <article class="gx-fin-card gx-fin-kpi">
        <span class="gx-fin-label"><i class="gx-fin-dot is-red"></i>Cancelamentos</span>
        <strong>${escapeHtml(String(overview.cancelledOrders || 0))}</strong>
        <small>${escapeHtml(formatMoney(overview.cancelledRevenue || 0))} · ${cancelShare}% dos pedidos</small>
      </article>
      <article class="gx-fin-card gx-fin-kpi is-pending">
        <span class="gx-fin-label">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2"/><path d="M12 8v4l2.5 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          A receber
        </span>
        <strong>${escapeHtml(formatMoney(overview.pendingAmount || 0))}</strong>
        ${
          pendingOrders > 0
            ? `<button type="button" class="gx-fin-link" data-fin-goto="orders">${pendingOrders} pedido(s) em aberto · ver pedidos</button>`
            : "<small>Nenhum pedido em aberto</small>"
        }
      </article>
    </section>

    <section class="gx-fin-row is-half">
      <article class="gx-fin-card">
        <div class="gx-fin-card-head">
          <h3>Meios de pagamento</h3>
          <span>${escapeHtml(formatMoney(receivedTotal))} recebidos</span>
        </div>
        ${
          payments.length
            ? `<div class="gx-fin-stack is-thin" aria-hidden="true">
                ${payments
                  .map((entry) => `<i class="${FIN_PAYMENT_TONES[entry.key] || "is-purple"}" style="width:${Math.max(0, Math.min(100, Number(entry.percent || 0))).toFixed(2)}%"></i>`)
                  .join("")}
              </div>
              <div class="gx-fin-table gx-fin-pay-table" role="table">
                <div class="gx-fin-tr is-head" role="row"><span>Meio</span><span>Pedidos</span><span>Total</span><span>%</span></div>
                ${payments
                  .map(
                    (entry) => `
                      <div class="gx-fin-tr" role="row">
                        <span class="gx-fin-name"><i class="gx-fin-dot ${FIN_PAYMENT_TONES[entry.key] || "is-purple"}"></i>${escapeHtml(RESULTS_PAYMENT_LABELS[entry.key] || entry.label || "Outros")}</span>
                        <span class="gx-fin-soft">${escapeHtml(String(entry.count || 0))}</span>
                        <strong>${escapeHtml(formatMoney(entry.total || 0))}</strong>
                        <span class="gx-fin-soft">${escapeHtml(formatPercent(entry.percent || 0))}</span>
                      </div>`
                  )
                  .join("")}
              </div>`
            : '<p class="gx-fin-empty">Nenhum pagamento recebido no período.</p>'
        }
      </article>

      <article class="gx-fin-card">
        <div class="gx-fin-card-head">
          <h3>Fechamento de caixa</h3>
          ${closingBadge}
        </div>
        <form class="gx-fin-closing" data-finance-closing-form>
          <div class="gx-fin-table gx-fin-close-table" role="table">
            <div class="gx-fin-tr is-head" role="row"><span>Meio</span><span>Esperado</span><span>Conferido</span><span>Diferença</span></div>
            ${closingRows
              .map(
                (row) => `
                  <div class="gx-fin-tr" role="row">
                    <strong>${escapeHtml(row.label)}</strong>
                    <span class="gx-fin-soft">${escapeHtml(formatMoney(row.expected))}</span>
                    <span>${row.checked === null ? '<span class="gx-fin-muted">a contar</span>' : escapeHtml(formatMoney(row.checked))}</span>
                    ${diffCell(row.diff)}
                  </div>`
              )
              .join("")}
            <div class="gx-fin-tr is-total" role="row">
              <strong>Total</strong>
              <strong>${escapeHtml(formatMoney(closing.totalExpected || 0))}</strong>
              <strong>${escapeHtml(formatMoney(closing.totalReceived || 0))}</strong>
              ${diffCell(counted === null ? null : totalDiff)}
            </div>
          </div>
          ${
            cashDiff !== null && Math.abs(cashDiff) >= 0.005
              ? `<p class="gx-fin-alert">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4 2.5 20h19L12 4Zm0 6v4m0 3v.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  ${cashDiff < 0 ? "Faltam" : "Sobram"} ${escapeHtml(formatMoney(Math.abs(cashDiff)))} no dinheiro. Confira a gaveta ou registre o motivo abaixo.
                </p>`
              : ""
          }
          <label class="gx-fin-field-label" for="gx-fin-counted">Dinheiro contado na gaveta</label>
          <div class="gx-fin-closing-line">
            <input id="gx-fin-counted" class="gx-fin-input" type="text" inputmode="decimal" name="countedCash" value="${escapeHtml(formatFinanceMoneyInput(counted))}" placeholder="${escapeHtml(formatMoney(cashExpected))}" autocomplete="off" />
            <button type="submit" class="gx-fin-primary" ${adminState.isSavingFinanceClosing ? "disabled" : ""}>${adminState.isSavingFinanceClosing ? "Salvando..." : "Conferir e salvar"}</button>
          </div>
          ${
            showNotes
              ? `<label class="gx-fin-field-label" for="gx-fin-notes">Motivo / observação</label>
                <textarea id="gx-fin-notes" class="gx-fin-input gx-fin-notes" name="notes" rows="2" placeholder="Ex.: troco a mais, sangria, vale do funcionário.">${escapeHtml(closing.notes || "")}</textarea>`
              : `<input type="hidden" name="notes" value="${escapeHtml(closing.notes || "")}" />`
          }
          ${closing.updatedAt ? `<small class="gx-fin-help">Salvo em ${escapeHtml(formatDateTime(closing.updatedAt))}${closing.updatedByDisplayName ? ` por ${escapeHtml(closing.updatedByDisplayName)}` : ""}</small>` : ""}
        </form>
      </article>
    </section>

    <section class="gx-fin-card gx-fin-delivery" aria-label="Entregas">
      <div class="gx-fin-delivery-title">
        <span class="gx-fin-delivery-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><circle cx="6" cy="17" r="3" stroke="currentColor" stroke-width="1.8"/><circle cx="18" cy="17" r="3" stroke="currentColor" stroke-width="1.8"/><path d="M6 17h4l3-6h3l2 6M13 11l-1-4h-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
        <div><strong>Entregas</strong><small>${deliveryCount} entrega(s) no período</small></div>
      </div>
      <div class="gx-fin-delivery-math">
        <div><span>Taxas cobradas</span><strong>${escapeHtml(formatMoney(fees))}</strong></div>
        <b aria-hidden="true">−</b>
        <div title="${escapeHtml(payoutRuleLabel)}"><span>Repasse aos entregadores</span><strong>${escapeHtml(formatMoney(payout))}</strong></div>
        <b aria-hidden="true">=</b>
        <div><span>Saldo da entrega</span><strong class="${deliveryBalance < 0 ? "gx-fin-bad" : "gx-fin-ok"}">${deliveryBalance < 0 ? "− " : ""}${escapeHtml(formatMoney(Math.abs(deliveryBalance)))}</strong></div>
      </div>
      <button type="button" class="gx-fin-link" data-fin-goto="deliveries">Ver entregadores</button>
    </section>
  `;
};

const renderReportsModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const reports = getReportOverview();

  if (!moduleRoot) {
    return;
  }

  moduleRoot.innerHTML = `
    <header class="admin-module-head">
      <div>
        <span class="admin-chip">Relatórios</span>
        <h2>Performance do turno e gargalos</h2>
        <p>Panorama de volume, status, canal de atendimento e distribuição ao longo do turno.</p>
      </div>
      <div class="admin-module-head-meta">
        <span>Pedidos analisados</span>
        <strong>${escapeHtml(String(reports.visibleOrders.length))}</strong>
      </div>
    </header>

    <section class="admin-reports-grid">
      <article class="admin-module-card">
        <div class="admin-module-card-head">
          <h3>Distribuição por status</h3>
          <span>Onde o fluxo trava</span>
        </div>
        <div class="admin-report-bars">
          ${reports.statusBreakdown
            .map((entry) => {
              const percent = reports.visibleOrders.length
                ? Math.round((entry.value / reports.visibleOrders.length) * 100)
                : 0;
              return `
                <div class="admin-report-bar-row">
                  <div>
                    <strong>${escapeHtml(entry.label)}</strong>
                    <small>${escapeHtml(String(entry.value))} pedido(s)</small>
                  </div>
                  <div class="admin-report-bar">
                    <span style="width:${escapeHtml(String(percent))}%"></span>
                  </div>
                  <strong>${escapeHtml(`${percent}%`)}</strong>
                </div>
              `;
            })
            .join("")}
        </div>
      </article>

      <article class="admin-module-card">
        <div class="admin-module-card-head">
          <h3>Canal e modalidade</h3>
          <span>Entrega x retirada</span>
        </div>
        <div class="admin-dual-metric-list">
          ${reports.fulfillmentBreakdown
            .map(
              (entry) => `
                <div class="admin-dual-metric-row">
                  <strong>${escapeHtml(entry.label)}</strong>
                  <span>${escapeHtml(String(entry.value))}</span>
                </div>
              `
            )
            .join("")}
        </div>

        <div class="admin-module-card-head admin-module-card-head-secondary">
          <h3>Faixas de horário</h3>
          <span>Picos recentes</span>
        </div>
        <div class="admin-dual-metric-list">
          ${reports.hourlyBreakdown
            .map(
              (entry) => `
                <div class="admin-dual-metric-row">
                  <strong>${escapeHtml(entry.label)}</strong>
                  <span>${escapeHtml(String(entry.value))}</span>
                </div>
              `
            )
            .join("")}
        </div>
      </article>
    </section>
    ${renderOrdersHeatmap(reports.visibleOrders)}
  `;
};

/* Mapa de calor: pedidos por dia da semana x faixa de horário. */
const HEATMAP_DAYS = Object.freeze(["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]);
const HEATMAP_HOURS = Object.freeze([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]);

const renderOrdersHeatmap = (orders = []) => {
  const counts = HEATMAP_DAYS.map(() => HEATMAP_HOURS.map(() => 0));
  let total = 0;
  for (const order of orders) {
    const date = new Date(order?.createdAt || 0);
    if (Number.isNaN(date.getTime())) continue;
    const hourIndex = HEATMAP_HOURS.indexOf(Math.min(23, Math.max(10, date.getHours())));
    if (hourIndex === -1) continue;
    counts[date.getDay()][hourIndex] += 1;
    total += 1;
  }
  const max = Math.max(1, ...counts.flat());
  const level = (value) => (value === 0 ? 0 : Math.min(5, Math.ceil((value / max) * 5)));
  let peak = { day: 0, hour: 0, value: 0 };
  counts.forEach((row, dayIndex) =>
    row.forEach((value, hourIndex) => {
      if (value > peak.value) peak = { day: dayIndex, hour: hourIndex, value };
    })
  );

  return `
    <article class="admin-module-card gx-heatmap-card">
      <div class="admin-module-card-head">
        <h3>Mapa de calor dos pedidos</h3>
        <span>${
          total
            ? escapeHtml(`Pico: ${HEATMAP_DAYS[peak.day]} às ${HEATMAP_HOURS[peak.hour]}h (${peak.value} pedido(s))`)
            : "Sem pedidos no recorte"
        }</span>
      </div>
      <div class="gx-heatmap" role="table" aria-label="Pedidos por dia da semana e horário">
        <div class="gx-heatmap-row is-head" role="row">
          <span role="columnheader"></span>
          ${HEATMAP_HOURS.map((hour) => `<span role="columnheader">${hour}h</span>`).join("")}
        </div>
        ${counts
          .map(
            (row, dayIndex) => `
              <div class="gx-heatmap-row" role="row">
                <span role="rowheader">${HEATMAP_DAYS[dayIndex]}</span>
                ${row
                  .map(
                    (value, hourIndex) =>
                      `<span role="cell" class="gx-heat is-l${level(value)}" title="${escapeHtml(
                        `${HEATMAP_DAYS[dayIndex]} ${HEATMAP_HOURS[hourIndex]}h: ${value} pedido(s)`
                      )}" aria-label="${escapeHtml(`${HEATMAP_DAYS[dayIndex]} ${HEATMAP_HOURS[hourIndex]}h: ${value} pedido(s)`)}">${
                        value || ""
                      }</span>`
                  )
                  .join("")}
              </div>`
          )
          .join("")}
      </div>
      <div class="gx-heatmap-legend" aria-hidden="true">
        <span>Menos</span>
        ${[0, 1, 2, 3, 4, 5].map((step) => `<i class="gx-heat is-l${step}"></i>`).join("")}
        <span>Mais</span>
      </div>
    </article>
  `;
};

const renderMetricsStageList = (stageMetrics) => {
  if (!Array.isArray(stageMetrics) || stageMetrics.length === 0) {
    return `
      <div class="admin-empty-inline">
        Nenhuma etapa com amostragem suficiente neste recorte.
      </div>
    `;
  }

  return `
    <div class="admin-metrics-stage-list">
      ${stageMetrics
        .map(
          (entry) => `
            <div class="admin-metrics-stage-row">
              <div>
                <strong>${escapeHtml(entry.label)}</strong>
                <small>${escapeHtml(String(entry.sampleCount || 0))} amostra(s)</small>
              </div>
              <strong>${escapeHtml(formatDuration(entry.averageMs))}</strong>
            </div>
          `
        )
        .join("")}
    </div>
  `;
};

const renderMetricsHighlights = (snapshot) => {
  const highlights = snapshot?.highlights || {};

  return `
    <div class="admin-metrics-highlight-grid">
      <article class="admin-metrics-highlight-card">
        <span>Admin mais ativo</span>
        <strong>${escapeHtml(highlights.mostActiveAdmin?.adminDisplayName || "Sem leitura")}</strong>
        <small>${
          highlights.mostActiveAdmin
            ? escapeHtml(`${highlights.mostActiveAdmin.totalActions} acao(oes) no período`)
            : "Ainda não ha ações suficientes para ranquear."
        }</small>
      </article>

      <article class="admin-metrics-highlight-card">
        <span>Melhor resposta inicial</span>
        <strong>${escapeHtml(highlights.bestResponseAdmin?.adminDisplayName || "Sem leitura")}</strong>
        <small>${
          highlights.bestResponseAdmin
            ? escapeHtml(formatDuration(highlights.bestResponseAdmin.averageMs))
            : "Sem base suficiente para comparar resposta inicial."
        }</small>
      </article>

      <article class="admin-metrics-highlight-card">
        <span>Lider de conclusoes</span>
        <strong>${escapeHtml(highlights.completionLeader?.adminDisplayName || "Sem leitura")}</strong>
        <small>${
          highlights.completionLeader
            ? escapeHtml(`${highlights.completionLeader.finalizedOrders} pedido(s) encerrados`)
            : "Nenhuma conclusao atribuida no período."
        }</small>
      </article>

      <article class="admin-metrics-highlight-card">
        <span>Cobertura de auditoria</span>
        <strong>${escapeHtml(formatPercent(highlights.auditCoverageRate || 0))}</strong>
        <small>${escapeHtml(formatPercent(highlights.responseCoverageRate || 0))} com resposta inicial rastreavel.</small>
      </article>
    </div>
  `;
};

const renderMetricsAdminRows = (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    return `
      <div class="admin-empty-state admin-empty-state-soft">
        <strong>Sem leitura por admin neste recorte</strong>
        <span>Ajuste período, fluxo ou usuário para carregar a participacao operacional.</span>
      </div>
    `;
  }

  return `
    <div class="admin-metrics-admin-table">
      <div class="admin-metrics-admin-row is-head">
        <span>Admin</span>
        <span>Ações</span>
        <span>Aceitos</span>
        <span>Concluídos</span>
        <span>Cancelados</span>
        <span>Resposta</span>
        <span>Participacao</span>
      </div>
      ${rows
        .map(
          (entry) => `
            <div class="admin-metrics-admin-row">
              <div class="admin-metrics-admin-cell">
                <strong>${escapeHtml(entry.adminDisplayName || entry.adminLogin)}</strong>
                <small>${escapeHtml(entry.adminLogin)}</small>
              </div>
              <span>${escapeHtml(String(entry.totalActions || 0))}</span>
              <span>${escapeHtml(String(entry.acceptedOrders || 0))}</span>
              <span>${escapeHtml(String(entry.finalizedOrders || 0))}</span>
              <span>${escapeHtml(String(entry.cancelledOrders || 0))}</span>
              <span>${escapeHtml(formatDuration(entry.initialResponseAverageMs))}</span>
              <strong>${escapeHtml(formatPercent(entry.participationRate || 0))}</strong>
            </div>
          `
        )
        .join("")}
    </div>
  `;
};

const renderMetricsBreakdownRows = (rows, formatter = (value) => String(value)) => `
  <div class="admin-metrics-breakdown">
    ${rows
      .map(
        (entry) => `
          <div class="admin-metrics-breakdown-row">
            <span>${escapeHtml(entry.label)}</span>
            <strong>${escapeHtml(formatter(entry.value))}</strong>
          </div>
        `
      )
      .join("")}
  </div>
`;

const renderMetricsComparisonCards = (comparison) => {
  const metrics = comparison?.metrics || {};
  const timeMetric =
    Number.isFinite(metrics.completionTime?.currentValue) || Number.isFinite(metrics.completionTime?.previousValue)
      ? metrics.completionTime
      : metrics.firstResponse;
  const cards = [
    metrics.totalOrders,
    metrics.totalRevenue,
    metrics.cancellationRate,
    timeMetric,
  ].filter(Boolean);

  return `
    <section class="admin-metrics-trend-grid">
      ${cards
        .map(
          (metric) => `
            <article class="admin-metrics-trend-card ${getMetricToneClass(metric)}">
              <div class="admin-metrics-trend-top">
                <span>${escapeHtml(metric.label)}</span>
                <strong>${escapeHtml(formatMetricUnitValue(metric.currentValue, metric.unit))}</strong>
              </div>
              <div class="admin-metrics-trend-meta">
                <small>${escapeHtml(comparison.currentRangeLabel || "Período atual")}</small>
                <span class="admin-metrics-trend-pill ${getMetricToneClass(metric)}">
                  ${escapeHtml(getMetricDirectionLabel(metric))} ${escapeHtml(formatMetricDeltaPercent(metric))}
                </span>
              </div>
              <p>
                Período anterior: ${escapeHtml(formatMetricUnitValue(metric.previousValue, metric.unit))} em
                ${escapeHtml(comparison.previousRangeLabel || "período anterior")}.
              </p>
            </article>
          `
        )
        .join("")}
    </section>
  `;
};

const renderMetricsLineChart = (currentSeries = [], previousSeries = [], options = {}) => {
  const currentValues = currentSeries.map((entry) => Number(entry.value || 0));
  const previousValues = previousSeries.map((entry) => Number(entry.value || 0));
  const maxValue = Math.max(1, ...currentValues, ...previousValues);
  const width = 640;
  const height = 220;
  const paddingX = 24;
  const paddingY = 18;
  const plotWidth = width - paddingX * 2;
  const plotHeight = height - paddingY * 2;
  const currentPoints = currentSeries.map((entry, index) => {
    const x =
      currentSeries.length <= 1 ? width / 2 : paddingX + (index * plotWidth) / (currentSeries.length - 1);
    const y = height - paddingY - ((Number(entry.value || 0) / maxValue) * plotHeight || 0);
    return { ...entry, x, y };
  });
  const previousPoints = previousSeries.map((entry, index) => {
    const x =
      previousSeries.length <= 1 ? width / 2 : paddingX + (index * plotWidth) / (previousSeries.length - 1);
    const y = height - paddingY - ((Number(entry.value || 0) / maxValue) * plotHeight || 0);
    return { ...entry, x, y };
  });
  const currentPolyline = currentPoints.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const previousPolyline = previousPoints.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const currentArea = currentPoints.length
    ? `M ${currentPoints[0].x.toFixed(1)} ${(height - paddingY).toFixed(1)} L ${currentPoints
        .map((point) => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
        .join(" L ")} L ${currentPoints[currentPoints.length - 1].x.toFixed(1)} ${(height - paddingY).toFixed(
        1
      )} Z`
    : "";
  const labelIndexes = Array.from(
    new Set([0, Math.floor((currentSeries.length - 1) / 2), Math.max(currentSeries.length - 1, 0)])
  ).filter((index) => index >= 0 && index < currentSeries.length);
  const currentTotal = currentValues.reduce((sum, value) => sum + value, 0);
  const previousTotal = previousValues.reduce((sum, value) => sum + value, 0);

  return `
    <div class="admin-metrics-chart-shell">
      <div class="admin-metrics-chart-legend">
        <span><i class="is-current"></i>${escapeHtml(options.currentLabel || "Período atual")}</span>
        <span><i class="is-previous"></i>${escapeHtml(options.previousLabel || "Período anterior")}</span>
      </div>
      <svg class="admin-metrics-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(
        options.title || "Gráfico operacional"
      )}">
        <defs>
          <linearGradient id="adminMetricsArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color="rgba(79, 132, 255, 0.28)"></stop>
            <stop offset="100%" stop-color="rgba(79, 132, 255, 0)"></stop>
          </linearGradient>
        </defs>
        ${[0.25, 0.5, 0.75].map((ratio) => {
          const y = paddingY + plotHeight * ratio;
          return `<line x1="${paddingX}" y1="${y.toFixed(1)}" x2="${width - paddingX}" y2="${y.toFixed(
            1
          )}" class="admin-metrics-grid-line" />`;
        }).join("")}
        ${
          currentArea
            ? `<path d="${currentArea}" fill="url(#adminMetricsArea)" class="admin-metrics-area-path"></path>`
            : ""
        }
        ${
          previousPolyline
            ? `<polyline points="${previousPolyline}" class="admin-metrics-line admin-metrics-line-previous"></polyline>`
            : ""
        }
        ${
          currentPolyline
            ? `<polyline points="${currentPolyline}" class="admin-metrics-line admin-metrics-line-current"></polyline>`
            : ""
        }
        ${currentPoints
          .map(
            (point) => `
              <circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="4" class="admin-metrics-point"></circle>
            `
          )
          .join("")}
      </svg>
      <div class="admin-metrics-chart-footer">
        ${labelIndexes
          .map(
            (index) => `
              <span>${escapeHtml(currentSeries[index]?.label || "--/--")}</span>
            `
          )
          .join("")}
      </div>
      <div class="admin-metrics-chart-summary">
        <span>Atual: <strong>${escapeHtml(String(currentTotal))}</strong></span>
        <span>Anterior: <strong>${escapeHtml(String(previousTotal))}</strong></span>
        <span>Pico: <strong>${escapeHtml(String(maxValue))}</strong></span>
      </div>
    </div>
  `;
};

const renderMetricsDistributionChart = (rows = []) => {
  const maxValue = Math.max(1, ...rows.map((entry) => Number(entry.value || 0)));
  const total = rows.reduce((sum, entry) => sum + Number(entry.value || 0), 0);

  return `
    <div class="admin-metrics-distribution">
      ${rows
        .map((entry) => {
          const value = Number(entry.value || 0);
          const widthPercent = Math.max(4, Math.round((value / maxValue) * 100));
          const share = total > 0 ? Math.round((value / total) * 100) : 0;
          return `
            <div class="admin-metrics-distribution-row">
              <div class="admin-metrics-distribution-copy">
                <strong>${escapeHtml(entry.label)}</strong>
                <small>${escapeHtml(`${share}% do recorte`)}</small>
              </div>
              <div class="admin-metrics-distribution-bar">
                <span style="width:${escapeHtml(String(widthPercent))}%"></span>
              </div>
              <strong>${escapeHtml(String(value))}</strong>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
};

const renderMetricsModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const snapshot = getMetricsSnapshot();
  const comparison = snapshot?.comparison || null;
  const charts = snapshot?.charts || {};
  const filters = snapshot?.filters || adminState.metricsFilters;
  const periodOptions = Array.isArray(snapshot?.periodOptions)
    ? snapshot.periodOptions
    : [
        { key: "today", label: "Hoje" },
        { key: "7d", label: "Últimos 7 dias" },
        { key: "30d", label: "Últimos 30 dias" },
        { key: "custom", label: "Período customizado" },
      ];
  const adminOptions = Array.isArray(snapshot?.adminOptions) ? snapshot.adminOptions : [];
  const statusOptions = Array.isArray(snapshot?.statusOptions)
    ? snapshot.statusOptions
    : [{ key: "", label: "Todos os status" }, ...ORDER_STATUSES.map((status) => ({ key: status, label: status }))];
  const flowOptions = Array.isArray(snapshot?.flowOptions)
    ? snapshot.flowOptions
    : [
        { key: "", label: "Todos os fluxos" },
        { key: "delivery", label: "Entrega" },
        { key: "pickup", label: "Retirada" },
        { key: "scheduled", label: "Agendados" },
      ];

  if (!moduleRoot) {
    return;
  }

  if (adminState.isLoadingMetrics && !snapshot) {
    moduleRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-loading">
        <strong>Carregando métricas operacionais</strong>
        <span>Consolidando pedidos e trilha de auditoria para montar a leitura gerencial.</span>
      </div>
    `;
    return;
  }

  moduleRoot.innerHTML = `
    <header class="admin-module-head">
      <div>
        <span class="admin-chip">Métricas</span>
        <h2>Desempenho operacional por período e por admin</h2>
        <p>Indicadores reais calculados a partir dos pedidos do recorte e da trilha de auditoria do gestor.</p>
      </div>
      <div class="admin-module-head-meta">
        <span>Escopo atual</span>
        <strong>${escapeHtml(snapshot?.filters?.periodLabel || "Últimos 7 dias")}</strong>
      </div>
    </header>

    <section class="admin-metrics-toolbar">
      <label class="admin-field">
        <span>Período</span>
        <select class="admin-input" data-metrics-filter="period">
          ${periodOptions
            .map(
              (option) => `
                <option value="${escapeHtml(option.key)}" ${option.key === filters.period ? "selected" : ""}>
                  ${escapeHtml(option.label)}
                </option>
              `
            )
            .join("")}
        </select>
      </label>

      <label class="admin-field">
        <span>Admin</span>
        <select class="admin-input" data-metrics-filter="adminLogin">
          <option value="">Todos os admins</option>
          ${adminOptions
            .map(
              (option) => `
                <option value="${escapeHtml(option.login)}" ${option.login === filters.adminLogin ? "selected" : ""}>
                  ${escapeHtml(option.displayName || option.login)}
                </option>
              `
            )
            .join("")}
        </select>
      </label>

      <label class="admin-field">
        <span>Status</span>
        <select class="admin-input" data-metrics-filter="status">
          ${statusOptions
            .map(
              (option) => `
                <option value="${escapeHtml(option.key)}" ${option.key === filters.status ? "selected" : ""}>
                  ${escapeHtml(option.label)}
                </option>
              `
            )
            .join("")}
        </select>
      </label>

      <label class="admin-field">
        <span>Fluxo</span>
        <select class="admin-input" data-metrics-filter="flow">
          ${flowOptions
            .map(
              (option) => `
                <option value="${escapeHtml(option.key)}" ${option.key === filters.flow ? "selected" : ""}>
                  ${escapeHtml(option.label)}
                </option>
              `
            )
            .join("")}
        </select>
      </label>

      <label class="admin-field">
        <span>Data inicial</span>
        <input class="admin-input" type="date" value="${escapeHtml(filters.startDate || "")}" data-metrics-filter="startDate" />
      </label>

      <label class="admin-field">
        <span>Data final</span>
        <input class="admin-input" type="date" value="${escapeHtml(filters.endDate || "")}" data-metrics-filter="endDate" />
      </label>
    </section>

    ${
      !snapshot || Number(snapshot.overview?.totalOrders || 0) === 0
        ? `
          <div class="admin-empty-state">
            <strong>Nenhum pedido encontrado neste recorte</strong>
            <span>Ajuste período, fluxo ou admin para consultar outra faixa da operação.</span>
          </div>
        `
        : `
          <section class="admin-module-kpis admin-metrics-kpis">
            <article class="admin-mini-stat is-warm">
              <span>Total de pedidos</span>
              <strong>${escapeHtml(String(snapshot.overview.totalOrders || 0))}</strong>
            </article>
            <article class="admin-mini-stat is-green">
              <span>Finalizados</span>
              <strong>${escapeHtml(String(snapshot.overview.totalFinalized || 0))}</strong>
            </article>
            <article class="admin-mini-stat is-danger">
              <span>Cancelados</span>
              <strong>${escapeHtml(String(snapshot.overview.totalCancelled || 0))}</strong>
            </article>
            <article class="admin-mini-stat is-cyan">
              <span>Retirados</span>
              <strong>${escapeHtml(String(snapshot.overview.totalPickedUp || 0))}</strong>
            </article>
            <article class="admin-mini-stat is-blue">
              <span>Em entrega</span>
              <strong>${escapeHtml(String(snapshot.overview.totalInDelivery || 0))}</strong>
            </article>
            <article class="admin-mini-stat is-gold">
              <span>Taxa de conclusao</span>
              <strong>${escapeHtml(formatPercent(snapshot.overview.completionRate || 0))}</strong>
            </article>
          </section>

          ${comparison ? renderMetricsComparisonCards(comparison) : ""}

          <section class="admin-metrics-chart-grid">
            <article class="admin-module-card">
              <div class="admin-module-card-head">
                <h3>Pedidos por dia</h3>
                <span>Atual x período anterior</span>
              </div>
              ${renderMetricsLineChart(charts.ordersByDay?.current || [], charts.ordersByDay?.previous || [], {
                title: "Pedidos por dia",
                currentLabel: comparison?.currentRangeLabel || "Período atual",
                previousLabel: comparison?.previousRangeLabel || "Período anterior",
              })}
            </article>

            <article class="admin-module-card">
              <div class="admin-module-card-head">
                <h3>Evolucao do período</h3>
                <span>Crescimento acumulado</span>
              </div>
              ${renderMetricsLineChart(
                charts.cumulativeOrders?.current || [],
                charts.cumulativeOrders?.previous || [],
                {
                  title: "Evolucao acumulada dos pedidos",
                  currentLabel: comparison?.currentRangeLabel || "Período atual",
                  previousLabel: comparison?.previousRangeLabel || "Período anterior",
                }
              )}
            </article>
          </section>

          <section class="admin-metrics-chart-grid">
            <article class="admin-module-card">
              <div class="admin-module-card-head">
                <h3>Status dos pedidos</h3>
                <span>Distribuição visual do recorte</span>
              </div>
              ${renderMetricsDistributionChart(charts.status || [])}
            </article>

            <article class="admin-module-card">
              <div class="admin-module-card-head">
                <h3>Volume por fluxo</h3>
                <span>Entrega, retirada e agendados</span>
              </div>
              ${renderMetricsDistributionChart(charts.flows || [])}
            </article>
          </section>

          <section class="admin-metrics-grid">
            <article class="admin-module-card">
              <div class="admin-module-card-head">
                <h3>Tempo médio entre etapas</h3>
                <span>Base real do fluxo</span>
              </div>
              ${renderMetricsStageList(snapshot.stageMetrics || [])}
            </article>

            <article class="admin-module-card">
              <div class="admin-module-card-head">
                <h3>Destaques de desempenho</h3>
                <span>Quem puxou a operação</span>
              </div>
              ${renderMetricsHighlights(snapshot)}
            </article>
          </section>

          <section class="admin-metrics-grid">
            <article class="admin-module-card admin-metrics-admin-card">
              <div class="admin-module-card-head">
                <h3>Ranking operacional por admin</h3>
                <span>${escapeHtml(String((snapshot.byAdmin || []).length))} usuário(s) no período</span>
              </div>
              ${renderMetricsAdminRows(snapshot.byAdmin || [])}
            </article>

            <article class="admin-module-card">
              <div class="admin-module-card-head">
                <h3>Leitura do recorte</h3>
                <span>Status, fluxo e cobertura</span>
              </div>

              <div class="admin-module-card-head admin-module-card-head-secondary">
                <h3>Status atual</h3>
                <span>Pedidos criados no período</span>
              </div>
              ${renderMetricsBreakdownRows(snapshot.statusBreakdown || [])}

              <div class="admin-module-card-head admin-module-card-head-secondary">
                <h3>Fluxos</h3>
                <span>Entrega x retirada x agendamento</span>
              </div>
              ${renderMetricsBreakdownRows(snapshot.flowBreakdown || [])}

              <div class="admin-module-card-head admin-module-card-head-secondary">
                <h3>Efetividade</h3>
                <span>Leitura gerencial rápida</span>
              </div>
              <div class="admin-metrics-breakdown">
                <div class="admin-metrics-breakdown-row">
                  <span>Taxa de cancelamento</span>
                  <strong>${escapeHtml(formatPercent(snapshot.overview.cancellationRate || 0))}</strong>
                </div>
                <div class="admin-metrics-breakdown-row">
                  <span>Cobertura de auditoria</span>
                  <strong>${escapeHtml(formatPercent(snapshot.highlights?.auditCoverageRate || 0))}</strong>
                </div>
                <div class="admin-metrics-breakdown-row">
                  <span>Receita valida</span>
                  <strong>${escapeHtml(formatMoney(snapshot.overview.totalRevenue || 0))}</strong>
                </div>
                <div class="admin-metrics-breakdown-row">
                  <span>Ticket médio</span>
                  <strong>${escapeHtml(formatMoney(snapshot.overview.averageTicket || 0))}</strong>
                </div>
              </div>
            </article>
          </section>
        `
    }
  `;
};

const renderInventoryStatusBadge = (item) => {
  const statusMeta = getInventoryStatusMeta(item.status);

  return `
    <span class="admin-inventory-status ${escapeHtml(statusMeta.className)}">
      <span class="admin-inventory-status-dot" aria-hidden="true"></span>
      ${escapeHtml(statusMeta.label)}
    </span>
  `;
};

const renderInventoryValidity = (item) => {
  const expiration = item.expiration || {};
  const validityClass = expiration.isExpired
    ? "is-expired"
    : expiration.isExpiringSoon
      ? "is-soon"
      : "is-neutral";

  return `
    <span class="admin-inventory-validity ${escapeHtml(validityClass)}">
      ${escapeHtml(expiration.label || "Sem validade")}
    </span>
  `;
};

const renderInventoryItemCard = (item) => {
  const isSelected = adminState.selectedInventoryItemId === item.id;
  const statusMeta = getInventoryStatusMeta(item.status);

  return `
    <article class="admin-inventory-item ${escapeHtml(statusMeta.className)}${isSelected ? " is-selected" : ""}">
      <button
        class="admin-inventory-item-main"
        type="button"
        data-inventory-select="${escapeHtml(item.id)}"
      >
        <div class="admin-inventory-item-top">
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <small>${escapeHtml(item.category)}</small>
          </div>
          ${renderInventoryStatusBadge(item)}
        </div>
        <div class="admin-inventory-quantity-row">
          <span>
            <strong>${escapeHtml(formatInventoryQuantity(item.quantity))}</strong>
            ${escapeHtml(item.unit)}
          </span>
          <small>Mínimo: ${escapeHtml(formatInventoryQuantity(item.minimumQuantity))} ${escapeHtml(item.unit)}</small>
        </div>
        <div class="admin-inventory-item-footer">
          ${renderInventoryValidity(item)}
          <span>${escapeHtml(item.source === "docx" ? "Importado do checklist" : "Manual")}</span>
        </div>
      </button>
      <div class="admin-inventory-card-actions">
        <button
          class="admin-action-button is-compact is-primary"
          type="button"
          data-inventory-adjust-start="${escapeHtml(item.id)}"
          data-inventory-adjust-intent="add"
        >
          Adicionar estoque
        </button>
        <button
          class="admin-action-button is-compact admin-button-secondary"
          type="button"
          data-inventory-adjust-start="${escapeHtml(item.id)}"
          data-inventory-adjust-intent="remove"
        >
          Dar baixa
        </button>
      </div>
    </article>
  `;
};

const renderInventoryGroups = () => {
  const groups = getInventoryGroups();

  if (adminState.isLoadingInventory && getInventorySnapshot().items.length === 0) {
    return `
      <div class="admin-empty-state admin-empty-state-soft admin-empty-state-loading">
        <strong>Carregando estoque</strong>
        <span>Sincronizando itens, quantidades e validade.</span>
      </div>
    `;
  }

  if (groups.length === 0) {
    return `
      <div class="admin-empty-state admin-empty-state-soft">
        <strong>Nenhum item encontrado</strong>
        <span>Ajuste busca, categoria ou status para ver os itens do estoque.</span>
      </div>
    `;
  }

  return groups
    .map(
      (group) => `
        <section class="admin-inventory-category">
          <div class="admin-inventory-category-head">
            <div>
              <span class="admin-chip">Categoria</span>
              <h3>${escapeHtml(group.category)}</h3>
            </div>
            <strong>${escapeHtml(String(group.items.length))} item(ns)</strong>
          </div>
          <div class="admin-inventory-grid">
            ${group.items.map(renderInventoryItemCard).join("")}
          </div>
        </section>
      `
    )
    .join("");
};

const getInventoryStockPercent = (item) => {
  const quantity = Number(item.quantity || 0);
  const minimum = Number(item.minimumQuantity || 0);
  if (minimum <= 0) return quantity > 0 ? 100 : 0;
  return Math.max(quantity > 0 ? 4 : 2, Math.min(100, Math.round((quantity / (minimum * 2)) * 100)));
};

const renderInventoryRow = (item) => {
  const statusMeta = getInventoryStatusMeta(item.status);
  const isSelected = adminState.selectedInventoryItemId === item.id;
  return `
    <div class="gx-inv-row ${escapeHtml(statusMeta.className)}${isSelected ? " is-selected" : ""}" role="row">
      <div class="gx-inv-cell gx-inv-item" role="cell">
        <button type="button" class="gx-inv-name" data-inventory-select="${escapeHtml(item.id)}">${escapeHtml(item.name)}</button>
        <small>${escapeHtml([item.category, item.source === "docx" ? "Importado do checklist" : "Manual"].filter(Boolean).join(" · "))}</small>
      </div>
      <div class="gx-inv-cell gx-inv-stock" role="cell">
        <span><b>${escapeHtml(formatInventoryQuantity(item.quantity))}</b> ${escapeHtml(item.unit)}</span>
        <span class="gx-inv-bar ${escapeHtml(statusMeta.className)}" aria-hidden="true"><i style="width:${getInventoryStockPercent(item)}%"></i></span>
      </div>
      <div class="gx-inv-cell gx-inv-min" role="cell"><span class="gx-inv-label">Mínimo</span>${escapeHtml(formatInventoryQuantity(item.minimumQuantity))} ${escapeHtml(item.unit)}</div>
      <div class="gx-inv-cell" role="cell">${renderInventoryValidity(item)}</div>
      <div class="gx-inv-cell" role="cell">${renderInventoryStatusBadge(item)}</div>
      <div class="gx-inv-cell gx-inv-actions" role="cell">
        <button type="button" class="gx-inv-move-btn" data-inventory-adjust-start="${escapeHtml(item.id)}" data-inventory-adjust-intent="add">+ Entrada</button>
        <button type="button" class="gx-inv-move-btn" data-inventory-adjust-start="${escapeHtml(item.id)}" data-inventory-adjust-intent="remove">− Baixa</button>
      </div>
    </div>`;
};

const renderInventoryListContent = () => {
  const items = getVisibleInventoryItems().sort((left, right) => {
    const rank = { critical: 0, low: 1, ok: 2 };
    const byStatus = (rank[left.status?.key] ?? 3) - (rank[right.status?.key] ?? 3);
    return byStatus || left.name.localeCompare(right.name, "pt-BR");
  });
  const filters = adminState.inventoryFilters;
  const statusTitles = { ok: "Itens OK", low: "Itens com estoque baixo", critical: "Itens críticos", expiring: "Validade próxima" };
  const title = filters.category || statusTitles[filters.status] || "Todos os itens";

  if (adminState.isLoadingInventory && getInventorySnapshot().items.length === 0) {
    return `<div class="admin-empty-state admin-empty-state-soft admin-empty-state-loading"><strong>Carregando estoque</strong><span>Sincronizando itens, quantidades e validade.</span></div>`;
  }

  return `
    <h3 class="gx-inv-title">${escapeHtml(title)} <span>· ${escapeHtml(String(items.length))} ${items.length === 1 ? "item" : "itens"}</span></h3>
    ${
      items.length === 0
        ? `<div class="admin-empty-state admin-empty-state-soft"><strong>Nenhum item encontrado</strong><span>Ajuste a busca, a categoria ou o filtro de situação.</span></div>`
        : adminState.inventoryView === "grid"
          ? `<div class="admin-inventory-grid gx-inv-grid">${items.map(renderInventoryItemCard).join("")}</div>`
          : `<div class="gx-inv-table" role="table" aria-label="Itens do estoque">
              <div class="gx-inv-row gx-inv-row-head" role="row">
                <div role="columnheader">Item</div><div role="columnheader">Em estoque</div><div role="columnheader">Mínimo</div>
                <div role="columnheader">Validade</div><div role="columnheader">Situação</div><div role="columnheader" class="gx-inv-actions">Movimentar</div>
              </div>
              ${items.map(renderInventoryRow).join("")}
            </div>`
    }`;
};

const renderInventoryModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const snapshot = getInventorySnapshot();
  const summary = snapshot.summary || {};
  const filters = adminState.inventoryFilters;
  const allItems = snapshot.items || [];

  if (!moduleRoot) {
    return;
  }

  const categoryCounts = new Map();
  allItems.forEach((item) => {
    const category = item.category || "Sem categoria";
    categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
  });
  const stat = (key, label, value, tone) => `
    <button type="button" class="gx-inv-stat is-${tone}${filters.status === key ? " is-active" : ""}" data-inventory-status="${key}" aria-pressed="${filters.status === key}">
      <span><i aria-hidden="true"></i>${escapeHtml(label)}</span>
      <strong>${escapeHtml(String(value || 0))}</strong>
    </button>`;
  const seedCount = snapshot.seedSummary?.items || 0;

  moduleRoot.innerHTML = `
    <header class="gx-inv-head">
      <div>
        <p class="gx-inv-crumb">Cardápio / Estoque</p>
        <h2>Controle diário de insumos</h2>
        <p class="gx-inv-sub">Entradas, baixas, mínimo por item e validade${
          seedCount ? ` · base inicial: ${escapeHtml(String(seedCount))} produtos do ${escapeHtml(snapshot.sourceDocument || "checklist")}` : ""
        }</p>
      </div>
      <div class="gx-inv-head-actions">
        <button type="button" class="gx-inv-btn" data-inventory-export>Exportar</button>
        <button type="button" class="gx-inv-btn is-primary" data-inventory-new>+ Novo item</button>
      </div>
    </header>

    <section class="gx-inv-stats" aria-label="Resumo do estoque">
      ${stat("", "Total de itens", summary.totalItems, "total")}
      ${stat("ok", "OK", summary.okItems, "ok")}
      ${stat("low", "Baixo", summary.lowItems, "low")}
      ${stat("critical", "Crítico", summary.criticalItems, "critical")}
      ${stat("expiring", "Validade próxima", summary.expiringSoonItems, "expiring")}
    </section>

    <section class="gx-inv-toolbar">
      <label class="gx-inv-search">
        <span class="admin-sr-only">Buscar item</span>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <input type="search" placeholder="Buscar item" value="${escapeHtml(filters.query || "")}" data-inventory-search autocomplete="off" />
      </label>
      <div class="gx-inv-chips" role="group" aria-label="Categorias">
        <button type="button" class="gx-inv-chip${!filters.category ? " is-active" : ""}" data-inventory-category="">Todas <span>${escapeHtml(String(allItems.length))}</span></button>
        ${Array.from(categoryCounts.entries())
          .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0], "pt-BR"))
          .map(
            ([category, count]) =>
              `<button type="button" class="gx-inv-chip${filters.category === category ? " is-active" : ""}" data-inventory-category="${escapeHtml(category)}">${escapeHtml(category)} <span>${escapeHtml(String(count))}</span></button>`
          )
          .join("")}
      </div>
      <div class="gx-inv-view" role="group" aria-label="Exibição">
        <button type="button" data-inventory-view="list" aria-pressed="${adminState.inventoryView !== "grid"}" aria-label="Lista"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
        <button type="button" data-inventory-view="grid" aria-pressed="${adminState.inventoryView === "grid"}" aria-label="Grade"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" stroke="currentColor" stroke-width="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" stroke-width="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" stroke-width="1.8"/></svg></button>
      </div>
    </section>

    ${adminState.actionMessage ? `<div class="admin-feedback is-${escapeHtml(adminState.actionTone || "success")}">${escapeHtml(adminState.actionMessage)}</div>` : ""}

    <section class="gx-inv-list" data-inventory-list>${renderInventoryListContent()}</section>
    <div class="gx-inv-backdrop" data-inventory-drawer-backdrop aria-hidden="true"></div>
  `;
};

// Exporta os itens visíveis como planilha (CSV com ; para abrir direto no Excel).
const exportInventoryCsv = () => {
  const rows = getVisibleInventoryItems();
  const quote = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const lines = [
    ["Item", "Categoria", "Em estoque", "Unidade", "Mínimo", "Validade", "Situação"].map(quote).join(";"),
    ...rows.map((item) =>
      [
        item.name,
        item.category,
        formatInventoryQuantity(item.quantity),
        item.unit,
        formatInventoryQuantity(item.minimumQuantity),
        item.expiration?.label || "Sem validade",
        getInventoryStatusMeta(item.status).label,
      ]
        .map(quote)
        .join(";")
    ),
  ];
  const blob = new Blob([`\ufeff${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `estoque-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

// Painel lateral do Estoque (entrada/baixa ou cadastro).
const syncInventoryDrawer = () => {
  const open = adminState.activeSection === "inventory" && Boolean(adminState.inventoryDrawer);
  document.body.classList.toggle("gx-inv-drawer-open", open);
};

const closeInventoryDrawer = () => {
  adminState.inventoryDrawer = "";
  adminState.inventoryMove = null;
  syncInventoryDrawer();
};

const getInventoryMovePreview = (item, move) => {
  const amount = Math.max(0, Number(normalizeDecimalInput(move.amount)) || 0);
  const next = move.mode === "add" ? Number(item.quantity || 0) + amount : Math.max(0, Number(item.quantity || 0) - amount);
  if (move.mode === "loss") {
    return `Fica com <b>${escapeHtml(formatInventoryQuantity(next))} ${escapeHtml(item.unit)}</b>. A perda entra no histórico de sobras da Previsão.`;
  }
  return `Fica com <b>${escapeHtml(formatInventoryQuantity(next))} ${escapeHtml(item.unit)}</b> depois de confirmar`;
};

const renderInventoryMovePanel = (detailRoot, item) => {
  const move = adminState.inventoryMove;
  const isAdd = move.mode === "add";
  const isLoss = move.mode === "loss";
  const isBusy = Boolean(adminState.inventoryBusyKey);
  detailRoot.innerHTML = `
    <div class="gx-inv-move">
      <header class="gx-inv-move-head">
        <div>
          <small>${isAdd ? "Entrada de estoque" : isLoss ? "Perda ou descarte" : "Baixa de estoque"}</small>
          <h2>${escapeHtml(item.name)}</h2>
          <p>Em estoque agora: <b>${escapeHtml(formatInventoryQuantity(item.quantity))} ${escapeHtml(item.unit)}</b></p>
        </div>
        <button type="button" class="gx-inv-close" data-inventory-drawer-close aria-label="Fechar">×</button>
      </header>
      <div class="gx-inv-tabs" role="tablist">
        <button type="button" role="tab" aria-selected="${isAdd}" data-inv-move-mode="add">Entrada</button>
        <button type="button" role="tab" aria-selected="${move.mode === "remove"}" data-inv-move-mode="remove">Baixa</button>
        <button type="button" role="tab" aria-selected="${isLoss}" data-inv-move-mode="loss">Perda</button>
      </div>
      <form class="gx-inv-move-form" data-inventory-adjust-form data-inventory-adjust-mode="${move.mode}">
        <input type="hidden" name="itemId" value="${escapeHtml(item.id)}" />
        <span class="gx-inv-field-label">Quantidade</span>
        <div class="gx-inv-stepper">
          <button type="button" data-inv-step="-1" aria-label="Menos">−</button>
          <label class="gx-inv-amount"><input name="amount" inputmode="decimal" value="${escapeHtml(String(move.amount))}" data-inv-amount aria-label="Quantidade" /><span>${escapeHtml(item.unit)}</span></label>
          <button type="button" data-inv-step="1" aria-label="Mais">+</button>
        </div>
        ${
          isAdd
            ? `<label class="gx-inv-field"><span class="gx-inv-field-label">Validade do lote (opcional)</span><input type="date" name="expirationDate" value="${escapeHtml(move.expirationDate || "")}" data-inv-expiration /></label>`
            : ""
        }
        <p class="gx-inv-preview" data-inv-preview>${getInventoryMovePreview(item, move)}</p>
        <button type="submit" class="gx-inv-btn is-primary gx-inv-confirm" ${isBusy ? "disabled" : ""}>${isAdd ? "Confirmar entrada" : isLoss ? "Registrar perda" : "Confirmar baixa"}</button>
      </form>
      ${adminState.actionMessage && adminState.actionTone === "error" ? `<div class="admin-feedback is-error">${escapeHtml(adminState.actionMessage)}</div>` : ""}
    </div>`;
};

const refreshInventoryMovePreview = () => {
  const move = adminState.inventoryMove;
  const item = move && (getInventorySnapshot().items || []).find((entry) => entry.id === move.itemId);
  const preview = document.querySelector("[data-inv-preview]");
  if (item && preview) preview.innerHTML = getInventoryMovePreview(item, move);
};

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target || adminState.activeSection !== "inventory") return;
  if (target.closest("[data-inventory-drawer-close]") || target.closest("[data-inventory-drawer-backdrop]")) {
    closeInventoryDrawer();
    renderModuleContent();
    return;
  }
  const modeButton = target.closest("[data-inv-move-mode]");
  if (modeButton && adminState.inventoryMove) {
    const requested = modeButton.dataset.invMoveMode;
    adminState.inventoryMove.mode = requested === "remove" || requested === "loss" ? requested : "add";
    renderOrderDetails();
    return;
  }
  const stepButton = target.closest("[data-inv-step]");
  if (stepButton && adminState.inventoryMove) {
    const current = Number(normalizeDecimalInput(adminState.inventoryMove.amount)) || 0;
    const next = Math.max(1, Math.round((current + Number(stepButton.dataset.invStep)) * 1000) / 1000);
    adminState.inventoryMove.amount = String(next);
    const input = document.querySelector("[data-inv-amount]");
    if (input) input.value = formatInventoryQuantity(next);
    refreshInventoryMovePreview();
    return;
  }
  const exportButton = target.closest("[data-inventory-export]");
  if (exportButton) {
    exportInventoryCsv();
    return;
  }
  const statusButton = target.closest("[data-inventory-status]");
  if (statusButton) {
    const value = statusButton.dataset.inventoryStatus || "";
    adminState.inventoryFilters = { ...adminState.inventoryFilters, status: adminState.inventoryFilters.status === value ? "" : value };
    renderModuleContent();
    return;
  }
  const categoryButton = target.closest("[data-inventory-category]");
  if (categoryButton) {
    adminState.inventoryFilters = { ...adminState.inventoryFilters, category: categoryButton.dataset.inventoryCategory || "" };
    renderModuleContent();
    return;
  }
  const viewButton = target.closest("[data-inventory-view]");
  if (viewButton) {
    adminState.inventoryView = viewButton.dataset.inventoryView === "grid" ? "grid" : "list";
    renderModuleContent();
  }
});

document.addEventListener("input", (event) => {
  const target = event.target instanceof HTMLInputElement ? event.target : null;
  if (!target || adminState.activeSection !== "inventory") return;
  if (target.matches("[data-inventory-search]")) {
    adminState.inventoryFilters = { ...adminState.inventoryFilters, query: target.value };
    const list = document.querySelector("[data-inventory-list]");
    if (list) list.innerHTML = renderInventoryListContent();
    return;
  }
  if (target.matches("[data-inv-amount]") && adminState.inventoryMove) {
    adminState.inventoryMove.amount = target.value;
    refreshInventoryMovePreview();
    return;
  }
  if (target.matches("[data-inv-expiration]") && adminState.inventoryMove) {
    adminState.inventoryMove.expirationDate = target.value;
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && adminState.inventoryDrawer && adminState.activeSection === "inventory") {
    closeInventoryDrawer();
    renderModuleContent();
  }
});

// ===================== Resultados (esboço "Resultados claro e escuro") =====================
const RESULTS_PERIODS = Object.freeze([
  ["today", "Hoje"],
  ["7d", "7 dias"],
  ["30d", "30 dias"],
  ["custom", "Personalizado"],
]);
const RESULTS_TABS = Object.freeze([
  ["metrics", "Resumo"],
  ["finance", "Financeiro"],
  ["reports", "Relatórios"],
  ["forecast", "Previsão"],
]);
const RESULTS_WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const RESULTS_PAYMENT_TONES = Object.freeze({ pix: "is-pix", cartao: "is-card", dinheiro: "is-cash", online_outros: "is-other" });
const RESULTS_PAYMENT_LABELS = Object.freeze({ pix: "Pix", cartao: "Cartão", dinheiro: "Dinheiro", online_outros: "Vale / outros" });

const toLocalDateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const shiftDateKey = (key, days) => {
  const [y, m, d] = String(key).split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  date.setDate(date.getDate() + days);
  return toLocalDateKey(date);
};

const getPreviousRange = (filters = {}) => {
  const start = String(filters.startDate || "").trim();
  const end = String(filters.endDate || "").trim();
  if (!start || !end) return null;
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  const days = Math.max(1, Math.round((new Date(ey, em - 1, ed) - new Date(sy, sm - 1, sd)) / 86400000) + 1);
  return { startDate: shiftDateKey(start, -days), endDate: shiftDateKey(start, -1), days };
};

const loadResults = async () => {
  const filters = adminState.resultsFilters;
  const query = new URLSearchParams({ period: filters.period });
  if (filters.period === "custom") {
    if (!filters.startDate || !filters.endDate) return;
    query.set("startDate", filters.startDate);
    query.set("endDate", filters.endDate);
  }
  adminState.isLoadingResults = true;
  if (["metrics", "reports"].includes(adminState.activeSection)) renderModuleContent();
  try {
    const current = await fetchJson(`/api/admin/finance?${query.toString()}`);
    const previousRange = getPreviousRange(current.filters);
    const [previous, week] = await Promise.all([
      previousRange
        ? fetchJson(`/api/admin/finance?${new URLSearchParams({ period: "custom", ...previousRange }).toString()}`).catch(() => null)
        : Promise.resolve(null),
      // "Hoje" sozinho vira uma barra só: o gráfico mostra os últimos 7 dias.
      filters.period === "today" ? fetchJson("/api/admin/finance?period=7d").catch(() => null) : Promise.resolve(null),
    ]);
    adminState.resultsData = { current, previous, week, previousDays: previousRange?.days || 0 };
  } catch (error) {
    if (error.status === 401) {
      redirectToLogin();
      return;
    }
    adminState.resultsData = { error: error.message || "Não foi possível carregar os resultados." };
  } finally {
    adminState.isLoadingResults = false;
    if (["metrics", "reports"].includes(adminState.activeSection)) renderModuleContent();
  }
};

const RESULTS_SUBTITLES = Object.freeze({
  metrics: "Como o restaurante está indo, sem tabela gigante.",
  reports: "Escolha um relatório para ver os detalhes.",
  forecast: "O que deve vender, quem está pedindo menos e o que comprar. Calculado com os pedidos do restaurante.",
});

const renderResultsHeader = (activeTab, { subtitle } = {}) => {
  const filters = adminState.resultsFilters;
  const title = (RESULTS_TABS.find(([key]) => key === activeTab) || [])[1] || "Resultados";
  return `
    <header class="gx-res-head">
      <div class="gx-res-head-copy">
        <span class="gx-res-eyebrow">Resultados</span>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(subtitle ?? RESULTS_SUBTITLES[activeTab] ?? "")}</p>
      </div>
      <div class="gx-res-tabs" role="tablist" aria-label="Resultados">
        ${RESULTS_TABS.map(
          ([key, label]) =>
            `<button type="button" role="tab" aria-selected="${activeTab === key}" class="${activeTab === key ? "is-active" : ""}" data-results-tab="${key}">${escapeHtml(label)}</button>`
        ).join("")}
      </div>
    </header>
    ${
        !["finance", "forecast"].includes(activeTab)
          ? `<div class="gx-res-toolbar"><div class="gx-res-periods" role="group" aria-label="Período">
              ${RESULTS_PERIODS.map(
                ([key, label]) =>
                  `<button type="button" class="gx-res-chip${filters.period === key ? " is-active" : ""}" aria-pressed="${filters.period === key}" data-results-period="${key}">${escapeHtml(label)}</button>`
              ).join("")}
              <button type="button" class="gx-res-chip is-download" data-results-download>Baixar planilha</button>
            </div></div>`
          : ""
      }
    ${
      !["finance", "forecast"].includes(activeTab) && filters.period === "custom"
        ? `<form class="gx-res-custom" data-results-custom>
            <label>De <input type="date" name="startDate" value="${escapeHtml(filters.startDate)}" required /></label>
            <label>Até <input type="date" name="endDate" value="${escapeHtml(filters.endDate)}" required /></label>
            <button type="submit" class="gx-res-chip is-active">Aplicar</button>
          </form>`
        : ""
    }`;
};

const formatResultsChange = (current, previous, { money = false, lowerIsBetter = false, label = "" } = {}) => {
  if (previous === null || previous === undefined) return `<span class="gx-res-delta is-flat">Sem comparação</span>`;
  if (lowerIsBetter) {
    const diff = Math.round(current - previous);
    if (diff === 0) return `<span class="gx-res-delta is-flat">Igual ao período anterior</span>`;
    const better = diff < 0;
    return `<span class="gx-res-delta ${better ? "is-up" : "is-down"}">${diff < 0 ? "▼" : "▲"} ${Math.abs(diff)} a ${diff < 0 ? "menos" : "mais"} que antes</span>`;
  }
  if (!previous) return current > 0 ? `<span class="gx-res-delta is-up">▲ novo no período</span>` : `<span class="gx-res-delta is-flat">Sem movimento</span>`;
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return `<span class="gx-res-delta is-flat">Igual ${escapeHtml(label)}</span>`;
  return `<span class="gx-res-delta ${percent > 0 ? "is-up" : "is-down"}">${percent > 0 ? "▲" : "▼"} ${Math.abs(percent)}% vs. ${escapeHtml(label)}</span>`;
};

const getResultsTrend = (data) => {
  const source = adminState.resultsFilters.period === "today" && data.week ? data.week : data.current;
  const buckets = Array.isArray(source?.charts?.revenueTrend) ? source.charts.revenueTrend : [];
  const todayKey = toLocalDateKey(new Date());
  return buckets.map((bucket) => {
    const [y, m, d] = String(bucket.key || "").split("-").map(Number);
    const date = new Date(y, (m || 1) - 1, d || 1);
    const isToday = bucket.key === todayKey;
    return {
      key: bucket.key,
      total: Number(bucket.total || 0),
      isToday,
      label: isToday ? "Hoje" : buckets.length > 10 ? String(d).padStart(2, "0") : RESULTS_WEEKDAYS[date.getDay()],
      longLabel: isToday ? "hoje" : ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][date.getDay()],
    };
  });
};

const formatCompactMoney = (value) => {
  const amount = Math.round(Number(value || 0));
  return `R$ ${amount.toLocaleString("pt-BR")}`;
};

const renderResultsModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  if (!moduleRoot) return;
  const data = adminState.resultsData;
  const header = renderResultsHeader("metrics");

  if (!data || (adminState.isLoadingResults && !data.current)) {
    moduleRoot.innerHTML = `${header}<div class="admin-empty-state admin-empty-state-soft admin-empty-state-loading"><strong>Carregando resultados</strong><span>Somando vendas, pedidos e pagamentos do período.</span></div>`;
    if (!data && !adminState.isLoadingResults) void loadResults();
    return;
  }
  if (data.error) {
    moduleRoot.innerHTML = `${header}<div class="admin-feedback is-error">${escapeHtml(data.error)}</div>`;
    return;
  }

  const overview = data.current.overview || {};
  const previous = data.previous?.overview || null;
  const period = adminState.resultsFilters.period;
  const compareLabel = period === "today" ? "ontem" : period === "7d" ? "semana anterior" : period === "30d" ? "30 dias anteriores" : "período anterior";
  const trend = getResultsTrend(data);
  const maxTotal = Math.max(1, ...trend.map((entry) => entry.total));
  const bestDays = [...trend].filter((entry) => entry.total > 0 && !entry.isToday).sort((a, b) => b.total - a.total).slice(0, 2);
  const payments = (data.current.paymentBreakdown || []).filter((entry) => entry.key);
  const statusSummary = data.current.statusSummary || {};
  const topProducts = data.current.topProducts || [];
  const closings = data.current.recentCashClosings || [];
  const trendTitle = period === "30d" ? "Últimos 30 dias" : period === "custom" ? "Período escolhido" : "Últimos 7 dias";

  const kpi = (label, value, change) => `
    <article class="gx-res-card gx-res-kpi"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>${change}</article>`;

  moduleRoot.innerHTML = `
    ${header}
    <section class="gx-res-kpis">
      ${kpi("Vendas", formatMoney(overview.grossRevenue || 0), formatResultsChange(overview.grossRevenue || 0, previous ? previous.grossRevenue || 0 : null, { label: compareLabel }))}
      ${kpi("Pedidos", String(overview.validOrders || 0), formatResultsChange(overview.validOrders || 0, previous ? previous.validOrders || 0 : null, { label: compareLabel }))}
      ${kpi("Ticket médio", formatMoney(overview.averageTicket || 0), formatResultsChange(overview.averageTicket || 0, previous ? previous.averageTicket || 0 : null, { label: compareLabel }))}
      ${kpi("Cancelados", String(overview.cancelledOrders || 0), formatResultsChange(overview.cancelledOrders || 0, previous ? previous.cancelledOrders || 0 : null, { lowerIsBetter: true }))}
    </section>

    <section class="gx-res-row is-wide">
      <article class="gx-res-card gx-res-chart">
        <div class="gx-res-card-head"><h3>Vendas por dia</h3><span>${escapeHtml(trendTitle)}</span></div>
        <div class="gx-res-bars${trend.length > 10 ? " is-dense" : ""}" role="img" aria-label="Vendas por dia">
          ${trend
            .map(
              (entry) => `
                <div class="gx-res-bar-col${entry.isToday ? " is-today" : ""}" style="--h:${Math.max(2, Math.round((entry.total / maxTotal) * 82))}%">
                  <span class="gx-res-bar-value">${entry.total > 0 ? escapeHtml(formatCompactMoney(entry.total)) : ""}</span>
                  <span class="gx-res-bar" style="height:var(--h)"></span>
                  <span class="gx-res-bar-label">${escapeHtml(entry.label)}</span>
                </div>`
            )
            .join("")}
        </div>
        <p class="gx-res-note">${
          trend.some((entry) => entry.isToday) ? "Hoje está destacado em laranja. " : ""
        }${
          bestDays.length === 2
            ? `${escapeHtml(bestDays[0].longLabel.charAt(0).toUpperCase() + bestDays[0].longLabel.slice(1))} e ${escapeHtml(bestDays[1].longLabel)} foram os melhores dias do período.`
            : bestDays.length === 1
              ? `${escapeHtml(bestDays[0].longLabel.charAt(0).toUpperCase() + bestDays[0].longLabel.slice(1))} foi o melhor dia do período.`
              : "Ainda sem vendas finalizadas no período."
        }</p>
      </article>

      <article class="gx-res-card">
        <div class="gx-res-card-head"><h3>Como pagaram</h3></div>
        <div class="gx-res-pay">
          ${payments
            .map(
              (entry) => `
                <div class="gx-res-pay-row">
                  <div><strong>${escapeHtml(RESULTS_PAYMENT_LABELS[entry.key] || entry.label)}</strong><span>${escapeHtml(formatMoney(entry.total || 0))} · ${escapeHtml(String(Math.round(entry.percent || 0)))}%</span></div>
                  <span class="gx-res-pay-bar ${RESULTS_PAYMENT_TONES[entry.key] || "is-other"}"><i style="width:${Math.max(0, Math.min(100, Number(entry.percent || 0)))}%"></i></span>
                </div>`
            )
            .join("")}
        </div>
      </article>
    </section>

    <section class="gx-res-row is-thirds">
      <article class="gx-res-card">
        <div class="gx-res-card-head"><h3>Pedidos por situação</h3></div>
        <ul class="gx-res-list">
          <li><span class="gx-res-pill is-ok">Entregues</span><strong>${escapeHtml(String(statusSummary.delivered || 0))}</strong></li>
          <li><span class="gx-res-pill is-info">Em andamento</span><strong>${escapeHtml(String(statusSummary.inProgress || 0))}</strong></li>
          <li><span class="gx-res-pill is-bad">Cancelados</span><strong>${escapeHtml(String(statusSummary.cancelled || 0))}</strong></li>
        </ul>
      </article>
      <article class="gx-res-card">
        <div class="gx-res-card-head"><h3>Mais vendidos</h3></div>
        ${
          topProducts.length
            ? `<ul class="gx-res-list">${topProducts
                .map(
                  (product, index) =>
                    `<li><span class="gx-res-rank">${index + 1}</span><span class="gx-res-product">${escapeHtml(product.name)}</span><span class="gx-res-qty">${escapeHtml(formatInventoryQuantity(product.quantity))} un.</span></li>`
                )
                .join("")}</ul>`
            : `<p class="gx-res-empty">Nenhuma venda finalizada no período.</p>`
        }
      </article>
      <article class="gx-res-card">
        <div class="gx-res-card-head"><h3>Últimos fechamentos de caixa</h3></div>
        ${
          closings.length
            ? `<ul class="gx-res-list">${closings
                .map((closing) => {
                  const counted = closing.countedCash;
                  const diff = Number(closing.differenceAmount || 0);
                  const badge =
                    counted === null || counted === undefined
                      ? '<span class="gx-res-pill is-muted">Sem contagem</span>'
                      : Math.abs(diff) < 0.005
                        ? '<span class="gx-res-pill is-ok">Confere</span>'
                        : diff > 0
                          ? `<span class="gx-res-pill is-warn">Sobrou ${escapeHtml(formatMoney(diff))}</span>`
                          : `<span class="gx-res-pill is-bad">Faltou ${escapeHtml(formatMoney(Math.abs(diff)))}</span>`;
                  return `<li><span class="gx-res-closing"><strong>${escapeHtml(closing.closedAt ? new Date(closing.closedAt).toLocaleDateString("pt-BR") : "--")}</strong><small>Contado ${escapeHtml(formatMoney(counted || 0))}</small></span>${badge}</li>`;
                })
                .join("")}</ul>`
            : `<p class="gx-res-empty">Nenhum caixa fechado ainda.</p>`
        }
      </article>
    </section>
  `;
};

const downloadResultsCsv = () => {
  const data = adminState.resultsData;
  if (!data?.current) return;
  const quote = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const money = (value) => Number(value || 0).toFixed(2).replace(".", ",");
  const overview = data.current.overview || {};
  const lines = [
    ["Resultados", data.current.filters?.startDate || "", data.current.filters?.endDate || ""].map(quote).join(";"),
    "",
    ["Indicador", "Valor"].map(quote).join(";"),
    ["Vendas", money(overview.grossRevenue)].map(quote).join(";"),
    ["Pedidos", overview.validOrders || 0].map(quote).join(";"),
    ["Ticket médio", money(overview.averageTicket)].map(quote).join(";"),
    ["Cancelados", overview.cancelledOrders || 0].map(quote).join(";"),
    "",
    ["Dia", "Vendas"].map(quote).join(";"),
    ...getResultsTrend(data).map((entry) => [entry.key, money(entry.total)].map(quote).join(";")),
    "",
    ["Pagamento", "Total", "%"].map(quote).join(";"),
    ...(data.current.paymentBreakdown || []).map((entry) =>
      [RESULTS_PAYMENT_LABELS[entry.key] || entry.label, money(entry.total), Math.round(entry.percent || 0)].map(quote).join(";")
    ),
    "",
    ["Mais vendidos", "Quantidade"].map(quote).join(";"),
    ...(data.current.topProducts || []).map((product) => [product.name, product.quantity].map(quote).join(";")),
  ];
  const blob = new Blob([`\ufeff${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `resultados-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const tab = target.closest("[data-results-tab]");
  if (tab) {
    const key = tab.dataset.resultsTab;
    if (key && key !== adminState.activeSection) {
      document.querySelector(`.admin-nav [data-admin-section="${key}"]`)?.click();
    }
    return;
  }
  const periodButton = target.closest("[data-results-period]");
  if (periodButton) {
    const period = periodButton.dataset.resultsPeriod;
    adminState.resultsFilters = { ...adminState.resultsFilters, period };
    if (period === "custom") {
      renderModuleContent();
      return;
    }
    void loadResults();
    return;
  }
  if (target.closest("[data-results-download]")) {
    if (adminState.activeSection === "reports") downloadReportCsv();
    else downloadResultsCsv();
  }
});

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest("[data-fin-goto]") : null;
  if (!target) return;
  const section = target.dataset.finGoto;
  const navButton = document.querySelector(`.admin-nav [data-admin-section="${section}"]`);
  if (navButton) navButton.click();
});

document.addEventListener("submit", (event) => {
  const form = event.target instanceof HTMLFormElement && event.target.matches("[data-results-custom]") ? event.target : null;
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  adminState.resultsFilters = {
    period: "custom",
    startDate: String(data.get("startDate") || ""),
    endDate: String(data.get("endDate") || ""),
  };
  void loadResults();
});

// ===================== Relatórios (esboço "Resultados" v2) =====================
const REPORT_CHANNELS = Object.freeze([
  ["site", "Site próprio"],
  ["salao", "Salão (mesas)"],
  ["retirada", "Retirada"],
  ["balcao", "Balcão"],
]);
const REPORT_DEFS = Object.freeze([
  { key: "peak", title: "Horários de pico", text: "Que dia e hora mais vende. Ajuda a montar a escala.", icon: "clock", tone: "is-orange" },
  { key: "abc", title: "Curva ABC dos pratos", text: "Quais pratos trazem o dinheiro e quais só ocupam o cardápio.", icon: "bars", tone: "is-blue" },
  { key: "channels", title: "Vendas por canal", text: "Site, salão, retirada e balcão comparados.", icon: "pulse", tone: "is-green" },
  { key: "cancel", title: "Cancelamentos e motivos", text: "Por que os pedidos são cancelados.", icon: "x", tone: "is-red", soon: "Para mostrar os motivos, o cancelamento precisa pedir o motivo. Hoje o sistema não registra." },
  { key: "customers", title: "Clientes novos e que voltam", text: "Quem é primeira vez e quem já é da casa.", icon: "user", tone: "is-purple" },
  { key: "dre", title: "Lucro do período (DRE)", text: "Vendas, custos e o que sobrou, em linhas simples.", icon: "money", tone: "is-green", soon: "O lucro depende do cadastro de despesas (insumos, equipe, aluguel), que ainda não existe no sistema." },
]);
const REPORT_ICONS = Object.freeze({
  clock: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8"/><path d="M12 8v4l2.5 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  bars: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 20h14M7 16v-5M11 16V7M15 16v-3M19 16V9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  pulse: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12h4l2-5 4 10 2-5h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="9" r="3.5" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  money: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16M16 8.5c0-1.4-1.8-2.5-4-2.5s-4 1.1-4 2.5 1.8 2.3 4 2.5 4 1.1 4 2.5-1.8 2.5-4 2.5-4-1.1-4-2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
});
const REPORT_WEEK = [
  [1, "Seg"], [2, "Ter"], [3, "Qua"], [4, "Qui"], [5, "Sex"], [6, "Sáb"], [0, "Dom"],
];

const getReportData = () => {
  const current = adminState.resultsData?.current || {};
  return {
    orders: Array.isArray(current.reportOrders) ? current.reportOrders : [],
    ranking: Array.isArray(current.productRanking) ? current.productRanking : [],
  };
};

const buildPeakReport = (orders) => {
  const grid = new Map();
  let minHour = 11;
  let maxHour = 23;
  orders.forEach((order) => {
    const date = new Date(order.createdAt);
    if (Number.isNaN(date.getTime())) return;
    const key = `${date.getDay()}-${date.getHours()}`;
    grid.set(key, (grid.get(key) || 0) + 1);
    minHour = Math.min(minHour, date.getHours());
    maxHour = Math.max(maxHour, date.getHours());
  });
  const hours = Array.from({ length: maxHour - minHour + 1 }, (_, index) => minHour + index);
  const max = Math.max(0, ...grid.values());
  const cells = [];
  REPORT_WEEK.forEach(([day, label]) => hours.forEach((hour) => cells.push({ day, label, hour, count: grid.get(`${day}-${hour}`) || 0 })));
  const ranked = cells.filter((cell) => cell.count > 0).sort((a, b) => b.count - a.count);
  const insight = ranked.length
    ? `Os horários com mais pedidos: ${ranked
        .slice(0, 3)
        .map((cell) => `${cell.label} às ${cell.hour}h (${cell.count})`)
        .join(", ")}.`
    : "Sem pedidos no período escolhido.";
  return { hours, max, cells, insight };
};

const buildAbcReport = (ranking) => {
  const total = ranking.reduce((sum, item) => sum + Number(item.total || 0), 0);
  let accumulated = 0;
  const rows = ranking.map((item) => {
    const share = total > 0 ? (Number(item.total || 0) / total) * 100 : 0;
    const before = accumulated;
    accumulated += share;
    const klass = before < 70 ? "A" : before < 90 ? "B" : "C";
    return { ...item, share, accumulated, klass };
  });
  const aRows = rows.filter((row) => row.klass === "A");
  const aShare = aRows.reduce((sum, row) => sum + row.share, 0);
  const insight = rows.length
    ? `${aRows.length} ${aRows.length === 1 ? "prato" : "pratos"} (classe A) ${aRows.length === 1 ? "faz" : "fazem"} ${Math.round(aShare)}% das vendas. Os de classe C são candidatos a sair do cardápio.`
    : "Sem vendas finalizadas no período escolhido.";
  return { rows, insight };
};

const buildChannelReport = (orders) => {
  const totals = new Map(REPORT_CHANNELS.map(([key]) => [key, { total: 0, count: 0 }]));
  orders.forEach((order) => {
    const entry = totals.get(order.channel) || totals.get("site");
    entry.total += Number(order.total || 0);
    entry.count += 1;
  });
  const grand = Array.from(totals.values()).reduce((sum, entry) => sum + entry.total, 0);
  const rows = REPORT_CHANNELS.map(([key, label]) => ({
    key,
    label,
    ...totals.get(key),
    share: grand > 0 ? (totals.get(key).total / grand) * 100 : 0,
  }));
  const best = [...rows].sort((a, b) => b.total - a.total)[0];
  const insight = grand > 0 ? `${best.label} é o maior canal do período, com ${Math.round(best.share)}% das vendas.` : "Sem vendas no período escolhido.";
  return { rows, insight };
};

const buildCustomerReport = (orders) => {
  const returning = orders.filter((order) => order.returningCustomer).length;
  const first = orders.length - returning;
  const share = orders.length ? Math.round((returning / orders.length) * 100) : 0;
  return {
    rows: [
      { key: "returning", label: "Já compraram antes", count: returning, share },
      { key: "first", label: "Primeira compra", count: first, share: orders.length ? 100 - share : 0 },
    ],
    insight: orders.length ? `${share}% dos pedidos vieram de clientes que já tinham comprado antes.` : "Sem pedidos no período escolhido.",
  };
};

const renderReportBody = (key) => {
  const { orders, ranking } = getReportData();
  const def = REPORT_DEFS.find((entry) => entry.key === key) || REPORT_DEFS[0];
  if (def.soon) {
    return { insight: def.soon, body: `<div class="gx-rep-soon"><strong>Em breve</strong><span>${escapeHtml(def.soon)}</span></div>`, exportable: false };
  }
  if (key === "abc") {
    const report = buildAbcReport(ranking);
    return {
      insight: report.insight,
      exportable: report.rows.length > 0,
      body: report.rows.length
        ? `<div class="gx-rep-table" role="table">
            <div class="gx-rep-tr is-head" role="row"><span>Prato</span><span>Vendas</span><span>% do total</span><span>Acumulado</span><span>Classe</span></div>
            ${report.rows
              .map(
                (row) =>
                  `<div class="gx-rep-tr" role="row"><span>${escapeHtml(row.name)}</span><span>${escapeHtml(formatMoney(row.total))}</span><span>${Math.round(row.share)}%</span><span>${Math.round(row.accumulated)}%</span><span><b class="gx-rep-class is-${row.klass.toLowerCase()}">${row.klass}</b></span></div>`
              )
              .join("")}
          </div>`
        : `<p class="gx-res-empty">Sem vendas finalizadas no período.</p>`,
    };
  }
  if (key === "channels" || key === "customers") {
    const report = key === "channels" ? buildChannelReport(orders) : buildCustomerReport(orders);
    return {
      insight: report.insight,
      exportable: orders.length > 0,
      body: `<div class="gx-res-pay gx-rep-bars">${report.rows
        .map(
          (row, index) => `
            <div class="gx-res-pay-row">
              <div><strong>${escapeHtml(row.label)}</strong><span>${
                key === "channels"
                  ? `${escapeHtml(formatMoney(row.total))} · ${Math.round(row.share)}%`
                  : `${row.count} ${row.count === 1 ? "pedido" : "pedidos"} · ${Math.round(row.share)}%`
              }</span></div>
              <span class="gx-res-pay-bar ${["is-cash", "is-card", "is-pix", "is-other"][index % 4]}"><i style="width:${Math.max(0, Math.min(100, row.share))}%"></i></span>
            </div>`
        )
        .join("")}</div>`,
    };
  }
  const report = buildPeakReport(orders);
  return {
    insight: report.insight,
    exportable: orders.length > 0,
    body: `
      <div class="gx-rep-heat" style="--cols:${report.hours.length}">
        <span></span>${report.hours.map((hour) => `<span class="gx-rep-hour">${hour}h</span>`).join("")}
        ${REPORT_WEEK.map(
          ([day, label]) =>
            `<span class="gx-rep-day">${label}</span>${report.hours
              .map((hour) => {
                const cell = report.cells.find((entry) => entry.day === day && entry.hour === hour);
                const level = report.max > 0 ? cell.count / report.max : 0;
                return `<span class="gx-rep-cell${level > 0.6 ? " is-strong" : ""}" style="--level:${level.toFixed(3)}" title="${label} ${hour}h: ${cell.count} pedido(s)">${cell.count || ""}</span>`;
              })
              .join("")}`
        ).join("")}
      </div>
      <div class="gx-rep-legend"><span>menos pedidos</span><i aria-hidden="true"></i><span>mais pedidos</span></div>`,
  };
};

const renderReportsV2 = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  if (!moduleRoot) return;
  const header = renderResultsHeader("reports");
  const data = adminState.resultsData;
  if (!data || (adminState.isLoadingResults && !data.current)) {
    moduleRoot.innerHTML = `${header}<div class="admin-empty-state admin-empty-state-soft admin-empty-state-loading"><strong>Carregando relatórios</strong><span>Somando os pedidos do período.</span></div>`;
    if (!data && !adminState.isLoadingResults) void loadResults();
    return;
  }
  if (data.error) {
    moduleRoot.innerHTML = `${header}<div class="admin-feedback is-error">${escapeHtml(data.error)}</div>`;
    return;
  }
  const active = REPORT_DEFS.find((entry) => entry.key === adminState.reportKey) || REPORT_DEFS[0];
  const view = renderReportBody(active.key);
  moduleRoot.innerHTML = `
    ${header}
    <section class="gx-rep-picker" aria-label="Relatórios">
      ${REPORT_DEFS.map(
        (def) => `
          <button type="button" class="gx-rep-card${def.key === active.key ? " is-active" : ""}${def.soon ? " is-soon" : ""}" data-report-key="${def.key}" aria-pressed="${def.key === active.key}">
            <span class="gx-rep-icon ${def.tone}">${REPORT_ICONS[def.icon]}</span>
            <span class="gx-rep-card-copy"><strong>${escapeHtml(def.title)}${def.soon ? ' <em>em breve</em>' : ""}</strong><small>${escapeHtml(def.text)}</small></span>
          </button>`
      ).join("")}
    </section>
    <article class="gx-res-card gx-rep-view" data-report-view>
      <div class="gx-rep-view-head">
        <div><h3>${escapeHtml(active.title)}</h3><p>${escapeHtml(view.insight)}</p></div>
        ${
          view.exportable
            ? `<div class="gx-rep-actions"><button type="button" class="gx-res-chip is-download" data-report-print>Baixar PDF</button><button type="button" class="gx-res-chip is-download" data-report-csv>Baixar planilha</button></div>`
            : ""
        }
      </div>
      ${view.body}
    </article>`;
};

const downloadReportCsv = () => {
  const { orders, ranking } = getReportData();
  const key = adminState.reportKey;
  const quote = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const money = (value) => Number(value || 0).toFixed(2).replace(".", ",");
  let lines = [];
  if (key === "abc") {
    lines = [["Prato", "Vendas", "% do total", "Acumulado", "Classe"], ...buildAbcReport(ranking).rows.map((row) => [row.name, money(row.total), Math.round(row.share), Math.round(row.accumulated), row.klass])];
  } else if (key === "channels") {
    lines = [["Canal", "Vendas", "Pedidos", "%"], ...buildChannelReport(orders).rows.map((row) => [row.label, money(row.total), row.count, Math.round(row.share)])];
  } else if (key === "customers") {
    lines = [["Grupo", "Pedidos", "%"], ...buildCustomerReport(orders).rows.map((row) => [row.label, row.count, row.share])];
  } else {
    const report = buildPeakReport(orders);
    lines = [["Dia", ...report.hours.map((hour) => `${hour}h`)], ...REPORT_WEEK.map(([day, label]) => [label, ...report.hours.map((hour) => report.cells.find((cell) => cell.day === day && cell.hour === hour)?.count || 0)])];
  }
  const csv = lines.map((row) => row.map(quote).join(";")).join("\r\n");
  const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `relatorio-${key}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target || adminState.activeSection !== "reports") return;
  const card = target.closest("[data-report-key]");
  if (card) {
    adminState.reportKey = card.dataset.reportKey;
    renderModuleContent();
    return;
  }
  if (target.closest("[data-report-csv]")) {
    downloadReportCsv();
    return;
  }
  if (target.closest("[data-report-print]")) {
    document.body.classList.add("gx-printing-report");
    window.print();
    window.setTimeout(() => document.body.classList.remove("gx-printing-report"), 500);
  }
});

// ===================== Previsão inteligente =====================
const loadForecast = async () => {
  if (adminState.isLoadingForecast) return;
  adminState.isLoadingForecast = true;
  if (adminState.activeSection === "forecast") renderModuleContent();
  try {
    const payload = await fetchJson("/api/admin/forecast");
    adminState.forecastData = payload.forecast || null;
    adminState.forecastError = "";
  } catch (error) {
    if (error.status === 401) {
      redirectToLogin();
      return;
    }
    adminState.forecastError = error.message || "Não foi possível calcular a previsão.";
  } finally {
    adminState.isLoadingForecast = false;
    if (adminState.activeSection === "forecast") renderModuleContent();
  }
};

const fcMoney = (value) => formatMoney(Number(value || 0));
const fcMoneyShort = (value) => {
  const n = Number(value || 0);
  return n >= 1000 ? `R$ ${(n / 1000).toFixed(1).replace(".", ",")} mil` : fcMoney(n);
};
const fcPct = (value, { suffix = "" } = {}) => {
  if (value === null || value === undefined) return `<strong class="gx-fc-kpi-value is-flat">—</strong>`;
  const tone = value > 0 ? "is-up" : value < 0 ? "is-down" : "is-flat";
  return `<strong class="gx-fc-kpi-value ${tone}">${value > 0 ? "+" : ""}${value}%${suffix}</strong>`;
};

// Gráfico de linhas em SVG. series: [{ values:[n|null], className, dashed }]; band: {low:[], high:[]}
const fcLineChart = ({ count, maxValue, series = [], band = null, todayIndex = -1, height = 260, labels = [], yFormat = fcMoneyShort, ariaLabel = "" }) => {
  const W = 1000;
  const H = height;
  const L = 8;
  const R = W - 8;
  const T = 12;
  const B = H - 8;
  const max = Math.max(1, maxValue);
  const x = (i) => L + ((R - L) * i) / Math.max(1, count - 1);
  const y = (v) => B - ((B - T) * v) / max;
  const path = (values) => {
    let d = "";
    let pen = false;
    values.forEach((v, i) => {
      if (v === null || v === undefined || Number.isNaN(v)) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)} `;
      pen = true;
    });
    return d;
  };
  let bandPath = "";
  if (band) {
    const idx = band.high.map((v, i) => (v === null || v === undefined ? -1 : i)).filter((i) => i >= 0);
    if (idx.length > 1) {
      bandPath = idx.map((i, k) => `${k ? "L" : "M"}${x(i).toFixed(1)} ${y(band.high[i]).toFixed(1)}`).join(" ");
      bandPath += " " + [...idx].reverse().map((i) => `L${x(i).toFixed(1)} ${y(band.low[i]).toFixed(1)}`).join(" ") + " Z";
    }
  }
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => `M${L} ${y(max * f).toFixed(1)} L${R} ${y(max * f).toFixed(1)}`).join(" ");
  const todayX = todayIndex >= 0 ? x(todayIndex) : null;
  const pct = (px, total) => ((px / total) * 100).toFixed(2);
  const yTicks = [0.5, 1].map((f) => `<span class="gx-fc-ytick" style="top:${pct(y(max * f), H)}%">${escapeHtml(yFormat(max * f))}</span>`).join("");
  const step = Math.max(1, Math.ceil(labels.length / 8));
  const xTicks = labels
    .map((label, i) => (i % step === 0 || i === todayIndex ? `<span class="gx-fc-xtick${i === todayIndex ? " is-today" : ""}" style="left:${pct(x(i), W)}%">${escapeHtml(i === todayIndex ? "Hoje" : label)}</span>` : ""))
    .join("");
  return `
    <div class="gx-fc-chart" style="--h:${H}px">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${escapeHtml(ariaLabel)}">
        ${todayX !== null ? `<rect class="gx-fc-future" x="${todayX.toFixed(1)}" y="${T}" width="${(R - todayX).toFixed(1)}" height="${B - T}"></rect>` : ""}
        <path class="gx-fc-grid" d="${grid}"></path>
        ${bandPath ? `<path class="gx-fc-band" d="${bandPath}"></path>` : ""}
        ${series.map((s) => `<path class="gx-fc-line ${s.className}" d="${path(s.values)}"></path>`).join("")}
        ${todayX !== null ? `<path class="gx-fc-today" d="M${todayX.toFixed(1)} ${T} L${todayX.toFixed(1)} ${B}"></path>` : ""}
      </svg>
      ${yTicks}
    </div>
    <div class="gx-fc-xaxis">${xTicks}</div>`;
};

const fcLegend = (items) =>
  `<div class="gx-fc-legend">${items.map(([className, label]) => `<span><i class="gx-fc-key ${className}"></i>${escapeHtml(label)}</span>`).join("")}</div>`;

const fcGuide = (text, { tone = "" } = {}) =>
  `<div class="gx-fc-guide ${tone}"><span>${tone === "is-danger" ? "ATENÇÃO" : "ORIENTAÇÃO"}</span><strong>${escapeHtml(text)}</strong></div>`;

const fcWhatsappLink = (customer) => {
  if (!customer.whatsapp) return "";
  const first = String(customer.name || "").trim().split(/\s+/)[0] || "";
  const restaurant = String(adminState.adminRestaurantName || "").trim();
  const message = `Oi${first ? `, ${first}` : ""}! Sentimos sua falta${restaurant ? ` aqui no ${restaurant}` : ""}. ${
    customer.favorite ? `Que tal pedir seu ${customer.favorite} hoje?` : "Que tal pedir hoje?"
  }`;
  return `https://wa.me/${encodeURIComponent(customer.whatsapp)}?text=${encodeURIComponent(message)}`;
};

const renderForecastSales = (sales) => {
  const days = sales.days || [];
  const todayIndex = days.findIndex((d) => d.isToday);
  const max = Math.max(
    1,
    ...days.map((d) => Math.max(d.revenue || 0, d.lastWeek || 0, d.lastYear || 0, d.high || 0, d.forecast || 0))
  ) * 1.08;
  const hasLastYear = days.some((d) => d.lastYear > 0);
  const history = days.map((d, i) => (i <= todayIndex ? (i === todayIndex ? d.forecast ?? d.revenue : d.revenue) : null));
  const forecast = days.map((d, i) => (i >= todayIndex ? d.forecast : null));
  if (todayIndex > 0) forecast[todayIndex - 1] = days[todayIndex - 1].revenue;
  const k = sales.kpis || {};
  return `
    <section class="gx-res-card gx-fc-card">
      <div class="gx-fc-card-head">
        <div><h3>Vendas por dia: como foi e para onde vai</h3><p>Últimos 28 dias e previsão dos próximos 14. A faixa laranja é o mínimo e o máximo provável.</p></div>
        ${fcLegend([
          ["is-history", "Vendido"],
          ["is-lastweek", "Semana passada"],
          ...(hasLastYear ? [["is-lastyear", "Ano passado"]] : []),
          ["is-forecast", "Previsão"],
          ["is-band", "Faixa provável"],
        ])}
      </div>
      ${fcLineChart({
        count: days.length,
        maxValue: max,
        todayIndex,
        labels: days.map((d) => d.label),
        band: { low: days.map((d) => d.low), high: days.map((d) => d.high) },
        series: [
          ...(hasLastYear ? [{ values: days.map((d) => d.lastYear), className: "is-lastyear" }] : []),
          { values: days.map((d) => d.lastWeek), className: "is-lastweek" },
          { values: history.map((v, i) => (i < todayIndex ? v : null)), className: "is-history" },
          { values: forecast, className: "is-forecast" },
        ],
        ariaLabel: "Vendas por dia nos últimos 28 dias e previsão dos próximos 14",
      })}
    </section>
    <div class="gx-fc-grid2">
      <section class="gx-res-card gx-fc-card">
        <div class="gx-fc-card-head"><div><h3>${sales.peak ? `${escapeHtml(sales.peak.weekdayName[0].toUpperCase() + sales.peak.weekdayName.slice(1))} ${escapeHtml(sales.peak.label.slice(4))}: o que vai sair` : "Pratos previstos"}</h3><p>Dia mais forte da semana que vem. Quantidade média desse dia nas últimas 6 semanas.</p></div></div>
        ${
          sales.dishes?.length
            ? `<div class="gx-rep-table gx-fc-table" role="table">
                <div class="gx-rep-tr is-head" role="row"><span>Prato</span><span>Previsto</span><span>Por quê</span></div>
                ${sales.dishes.map((d) => `<div class="gx-rep-tr" role="row"><span>${escapeHtml(d.name)}</span><span><b>${d.forecastQty}</b></span><span>${escapeHtml(d.reason)}</span></div>`).join("")}
              </div>`
            : `<p class="gx-res-empty">Ainda não há pedidos suficientes desse dia da semana.</p>`
        }
      </section>
      <section class="gx-res-card gx-fc-card">
        <div class="gx-fc-card-head"><div><h3>Acerto da previsão</h3><p>Previsto x vendido, semana a semana (refeito só com o que se sabia antes).</p></div></div>
        ${
          sales.accuracy?.length
            ? (() => {
                const top = Math.max(1, ...sales.accuracy.map((w) => Math.max(w.predicted, w.actual)));
                return `<div class="gx-fc-acc">${sales.accuracy
                  .map(
                    (w) => `<div class="gx-fc-acc-col"><span class="gx-fc-acc-pct">${w.pct === null ? "—" : `${w.pct}%`}</span><div class="gx-fc-acc-bars"><i class="is-pred" style="height:${((w.predicted / top) * 100).toFixed(1)}%" title="Previsto ${escapeHtml(fcMoney(w.predicted))}"></i><i class="is-real" style="height:${((w.actual / top) * 100).toFixed(1)}%" title="Vendido ${escapeHtml(fcMoney(w.actual))}"></i></div><span class="gx-fc-acc-label">${escapeHtml(w.label)}</span></div>`
                  )
                  .join("")}</div>${fcLegend([["is-pred-key", "Previsto"], ["is-real-key", "Vendido"]])}`;
              })()
            : `<p class="gx-res-empty">O acerto aparece depois de 2 semanas de pedidos.</p>`
        }
        ${k.accuracyPct !== null && k.accuracyPct !== undefined ? `<p class="gx-fc-note">Média de acerto: <b>${k.accuracyPct}%</b>. Quanto mais pedidos, mais precisa fica.</p>` : ""}
      </section>
    </div>`;
};

const renderForecastInventory = (inventory) => {
  const more = inventory?.buyMore || [];
  const less = inventory?.buyLess || [];
  const row = (item, kind) => `
    <div class="gx-fc-mp-row">
      <div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(
        kind === "more"
          ? `tem ${item.quantity} ${item.unit} · mínimo ${item.minimum} ${item.unit}`
          : `tem ${item.quantity} ${item.unit} · ${item.text}`
      )}</small></div>
      <span class="gx-fc-mp-tip ${kind === "more" ? "is-more" : "is-less"}">${kind === "more" ? `▲ Comprar · ${escapeHtml(item.text)}` : "▼ Não comprar agora · usar primeiro"}</span>
    </div>`;
  return `
    <section class="gx-res-card gx-fc-card">
      <div class="gx-fc-card-head">
        <div><h3>Matéria-prima: comprar mais ou menos</h3><p>Com o estoque de hoje: o que está perto de faltar (ruptura) e o que está sobrando ou perto de vencer (excesso).</p></div>
        <div class="gx-fc-pills"><span class="gx-fc-pill is-danger">${more.length} para comprar</span><span class="gx-fc-pill is-warn">${less.length} para não comprar</span></div>
      </div>
      ${
        more.length || less.length
          ? `<div class="gx-fc-grid2 is-tight">
              <div class="gx-fc-mp-col"><h4 class="is-danger">Vai faltar</h4>${more.length ? more.slice(0, 8).map((item) => row(item, "more")).join("") : `<p class="gx-res-empty">Nada perto de faltar.</p>`}</div>
              <div class="gx-fc-mp-col"><h4 class="is-warn">Está sobrando ou vencendo</h4>${less.length ? less.slice(0, 8).map((item) => row(item, "less")).join("") : `<p class="gx-res-empty">Nada sobrando ou vencendo.</p>`}</div>
            </div>`
          : `<p class="gx-res-empty">${inventory?.tracked ? "Todo o estoque está na faixa certa." : "Cadastre o estoque mínimo dos itens em Cardápio › Estoque para o sistema avisar o que comprar."}</p>`
      }
      <p class="gx-fc-note">Próximo passo: com a ficha técnica (quanto de cada ingrediente vai em cada prato), o sistema calcula o consumo pela previsão de vendas, mostra o histórico de faltas e sobras e diz quanto comprar de cada item.</p>
    </section>`;
};



const renderForecastCustomers = (customers) => {
  const list = customers?.customers || [];
  const monthly = customers?.monthly || [];
  const proj = customers?.projection || { withAction: [], withoutAction: [] };
  const count = monthly.length + 2;
  const hist = monthly.map((m) => m.orders);
  const lastIdx = monthly.length - 1;
  const withA = Array(count).fill(null);
  const withoutA = Array(count).fill(null);
  if (lastIdx >= 0) {
    withA[lastIdx] = hist[lastIdx];
    withoutA[lastIdx] = hist[lastIdx];
    proj.withAction.forEach((v, i) => (withA[lastIdx + 1 + i] = v));
    proj.withoutAction.forEach((v, i) => (withoutA[lastIdx + 1 + i] = v));
  }
  const max = Math.max(1, ...hist, ...proj.withAction, ...proj.withoutAction) * 1.15;
  const scaleMax = Math.max(1, ...list.map((c) => c.beforeMonthly)) * 1.1;
  const p = (v) => (4 + (v / scaleMax) * 90).toFixed(1);
  return `
    <section class="gx-res-card gx-fc-card">
      <div class="gx-fc-card-head">
        <div><h3>Clientes com frequência caindo</h3><p>Ainda pedem, mas bem menos que antes. Antes = média dos 3 meses anteriores. Agora = últimos 30 dias.</p></div>
        ${list.length ? `<span class="gx-fc-pill is-danger">${customers.count} ${customers.count === 1 ? "cliente caiu" : "clientes caíram"} mais da metade · −${escapeHtml(fcMoney(customers.lostRevenueMonth))} por mês</span>` : ""}
      </div>
      ${
        list.length
          ? `<div class="gx-fc-cust">
              <div class="gx-fc-cust-list">
                <div class="gx-fc-cust-row is-head"><span>Cliente</span><span>Pedidos por mês: antes → agora</span><span>Último pedido</span><span></span></div>
                ${list
                  .slice(0, 12)
                  .map((c) => {
                    const link = fcWhatsappLink(c);
                    return `<div class="gx-fc-cust-row">
                      <div><strong>${escapeHtml(c.name)}</strong><small>${escapeHtml(c.favorite ? `pede ${c.favorite}` : "")}</small></div>
                      <div class="gx-fc-dumb" aria-label="Antes ${c.beforeMonthly} por mês, agora ${c.nowMonthly}">
                        <i class="gx-fc-dumb-line" style="left:${p(c.nowMonthly)}%;width:${(p(c.beforeMonthly) - p(c.nowMonthly)).toFixed(1)}%"></i>
                        <i class="gx-fc-dumb-dot is-before" style="left:${p(c.beforeMonthly)}%"></i>
                        <i class="gx-fc-dumb-dot is-now" style="left:${p(c.nowMonthly)}%"></i>
                        <b class="is-before" style="left:${p(c.beforeMonthly)}%">${String(c.beforeMonthly).replace(".", ",")}</b>
                        <b class="is-now" style="left:${p(c.nowMonthly)}%">${c.nowMonthly}</b>
                      </div>
                      <span>há ${c.lastOrderDays} ${c.lastOrderDays === 1 ? "dia" : "dias"}</span>
                      ${link ? `<a class="gx-fc-wa" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : `<span class="gx-fc-muted">sem telefone</span>`}
                    </div>`;
                  })
                  .join("")}
              </div>
              <div class="gx-fc-cust-side">
                <h4>Pedidos por mês desses clientes</h4>
                ${fcLineChart({
                  count,
                  maxValue: max,
                  height: 200,
                  todayIndex: lastIdx,
                  labels: [...monthly.map((m) => m.label), "+30d", "+60d"],
                  yFormat: (v) => String(Math.round(v)),
                  series: [
                    { values: [...hist, null, null], className: "is-history" },
                    { values: withoutA, className: "is-nothing" },
                    { values: withA, className: "is-forecast" },
                  ],
                  ariaLabel: "Pedidos por mês dos clientes com frequência caindo, com projeção",
                })}
                ${fcLegend([["is-history", "Como foi"], ["is-forecast", "Mandando mensagem (estimativa)"], ["is-nothing", "Sem fazer nada"]])}
                ${fcGuide("Mande uma mensagem com o prato favorito de cada um. Comece por quem pedia mais. O botão abre o WhatsApp com o texto pronto.")}
              </div>
            </div>`
          : `<p class="gx-res-empty">Nenhum cliente frequente diminuiu os pedidos. Ótimo sinal.</p>`
      }
    </section>`;
};

const renderForecastMonth = (month) => {
  const count = month.daysInMonth;
  const actual = month.actual;
  const lastIdx = actual.reduce((acc, v, i) => (v !== null ? i : acc), -1);
  const projected = month.projected.map((v, i) => (i === lastIdx ? actual[i] : v));
  const max = Math.max(1, ...month.lastMonth, ...month.projected.filter((v) => v !== null), ...actual.filter((v) => v !== null)) * 1.1;
  return `
    <section class="gx-res-card gx-fc-card">
      <div class="gx-fc-card-head">
        <div><h3>Fechamento do mês (${escapeHtml(month.label)})</h3><p>Acumulado até ontem e previsão até o último dia, comparado com o mês passado.</p></div>
        <span class="gx-fc-pill ${month.vsLastMonthPct >= 0 ? "is-ok" : "is-danger"}">previsto ${escapeHtml(fcMoneyShort(month.projectedClose))}${month.vsLastMonthPct !== null ? ` (${month.vsLastMonthPct > 0 ? "+" : ""}${month.vsLastMonthPct}%)` : ""}</span>
      </div>
      ${fcLineChart({
        count,
        maxValue: max,
        height: 200,
        todayIndex: lastIdx + 1 < count ? lastIdx + 1 : -1,
        labels: Array.from({ length: count }, (_, i) => String(i + 1)),
        series: [
          { values: month.lastMonth, className: "is-lastweek" },
          { values: actual, className: "is-history" },
          { values: projected, className: "is-forecast" },
        ],
        ariaLabel: "Faturamento acumulado do mês com previsão e mês passado",
      })}
      ${fcLegend([["is-history", "Este mês"], ["is-forecast", "Previsão"], ["is-lastweek", "Mês passado"]])}
      <p class="gx-fc-note">Até agora: <b>${escapeHtml(fcMoney(month.actualToDate))}</b> · mês passado inteiro: <b>${escapeHtml(fcMoney(month.lastMonthTotal))}</b>.</p>
    </section>`;
};

const renderForecastToday = (today) => {
  const series = today.series || [];
  if (!series.length) {
    return `<section class="gx-res-card gx-fc-card"><div class="gx-fc-card-head"><div><h3>Hoje x o normal</h3><p>Pedidos por hora comparados com o normal de ${escapeHtml(today.weekdayName)}.</p></div></div><p class="gx-res-empty">Ainda sem histórico desse dia da semana.</p></section>`;
  }
  const max = Math.max(1, ...series.map((h) => Math.max(h.high, h.actual || 0))) * 1.15;
  return `
    <section class="gx-res-card gx-fc-card">
      <div class="gx-fc-card-head">
        <div><h3>Hoje x o normal</h3><p>Pedidos por hora de hoje comparados com o normal de ${escapeHtml(today.weekdayName)}.</p></div>
        ${today.alert ? `<span class="gx-fc-pill is-danger">fora do normal</span>` : `<span class="gx-fc-pill is-ok">dentro do normal</span>`}
      </div>
      ${fcLineChart({
        count: series.length,
        maxValue: max,
        height: 180,
        labels: series.map((h) => `${h.hour}h`),
        yFormat: (v) => String(Math.round(v)),
        band: { low: series.map((h) => h.low), high: series.map((h) => h.high) },
        series: [
          { values: series.map((h) => h.expected), className: "is-lastweek" },
          { values: series.map((h) => h.actual), className: "is-history" },
        ],
        ariaLabel: "Pedidos por hora de hoje contra a faixa normal",
      })}
      ${fcLegend([["is-history", "Hoje"], ["is-band-gray", "Faixa normal"]])}
      ${today.alert ? fcGuide(`${today.alert.title}. ${today.alert.text}`, { tone: "is-danger" }) : ""}
    </section>`;
};

// ---- Fase 2: ficha técnica, lucro por prato e matéria-prima ----
const FC_FEE_CHANNELS = Object.freeze([
  ["site", "Site próprio"],
  ["ifood", "iFood"],
  ["99food", "99Food"],
  ["keeta", "Keeta"],
  ["ubereats", "Uber Eats"],
]);

const canEditRecipes = () => hasAdminPermission("inventory_edit");

const loadRecipeBook = async () => {
  try {
    const payload = await fetchJson("/api/admin/inventory/costs");
    adminState.recipeBook = { recipes: payload.recipes || [], settings: payload.settings || {}, items: payload.items || [] };
  } catch (error) {
    adminState.recipeBook = { recipes: [], settings: {}, items: [], error: error.message || "Não foi possível carregar a ficha técnica." };
  }
};

const fcDishKey = (value) =>
  String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);

const openRecipeEditor = async (dishName) => {
  if (!adminState.recipeBook) await loadRecipeBook();
  const existing = (adminState.recipeBook.recipes || []).find((recipe) => recipe.key === fcDishKey(dishName));
  adminState.recipeEditor = {
    dishName,
    packagingCost: existing?.packagingCost ? String(existing.packagingCost).replace(".", ",") : "",
    ingredients: existing?.ingredients?.length
      ? existing.ingredients.map((entry) => ({ itemId: entry.itemId, quantity: String(entry.quantity).replace(".", ",") }))
      : [{ itemId: "", quantity: "" }],
    message: "",
    busy: false,
    justChanged: true,
  };
  renderModuleContent();
  window.requestAnimationFrame(() => document.querySelector("[data-recipe-editor]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
};

const readRecipeEditorForm = () => {
  const editor = adminState.recipeEditor;
  const form = document.querySelector("[data-recipe-editor]");
  if (!editor || !form) return;
  editor.packagingCost = form.querySelector("[name=packagingCost]")?.value || "";
  editor.ingredients = Array.from(form.querySelectorAll("[data-recipe-row]")).map((row) => ({
    itemId: row.querySelector("select")?.value || "",
    quantity: row.querySelector("input")?.value || "",
  }));
};

const computeRecipeCost = (editor) => {
  const itemById = new Map((adminState.recipeBook?.items || []).map((item) => [item.id, item]));
  let cost = Number(normalizeDecimalInput(editor.packagingCost)) || 0;
  let missingCost = false;
  editor.ingredients.forEach((entry) => {
    const item = itemById.get(entry.itemId);
    const qty = Number(normalizeDecimalInput(entry.quantity)) || 0;
    if (item && qty > 0) {
      if (!item.unitCost) missingCost = true;
      cost += qty * Number(item.unitCost || 0);
    }
  });
  return { cost, missingCost, itemById };
};

const recipeCostHtml = ({ cost, missingCost }) =>
  `Custo do prato: <b>${escapeHtml(fcMoney(cost))}</b>${missingCost ? ' · <em class="gx-fc-warn-text">algum item está sem custo: preencha em Cardápio › Estoque</em>' : ""}`;

const recipeUnitHtml = (item) =>
  item ? `${escapeHtml(item.unit)} · ${item.unitCost ? `${escapeHtml(fcMoney(item.unitCost))}/${escapeHtml(item.unit)}` : "sem custo"}` : "";

// Atualiza só o custo e as unidades, sem redesenhar a tela (não perde foco nem clique).
const refreshRecipeEditorCost = () => {
  readRecipeEditorForm();
  const editor = adminState.recipeEditor;
  const form = document.querySelector("[data-recipe-editor]");
  if (!editor || !form) return;
  const result = computeRecipeCost(editor);
  const foot = form.querySelector("[data-recipe-cost]");
  if (foot) foot.innerHTML = recipeCostHtml(result);
  form.querySelectorAll("[data-recipe-row]").forEach((row, index) => {
    const label = row.querySelector("[data-recipe-unit]");
    if (label) label.innerHTML = recipeUnitHtml(result.itemById.get(editor.ingredients[index]?.itemId));
  });
};

const renderRecipeEditor = () => {
  const editor = adminState.recipeEditor;
  if (!editor) return "";
  const items = (adminState.recipeBook?.items || []).slice().sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const costResult = computeRecipeCost(editor);
  const itemById = costResult.itemById;
  return `
    <form class="gx-fc-recipe" data-recipe-editor>
      <div class="gx-fc-card-head">
        <div><h4>Ficha técnica: ${escapeHtml(editor.dishName)}</h4><p>Quanto de cada matéria-prima vai em <b>1 unidade</b> do prato, na unidade do estoque (ex.: 0,12 kg).</p></div>
        <button type="button" class="gx-fc-link" data-recipe-cancel>Fechar</button>
      </div>
      <div class="gx-fc-recipe-rows">
        ${editor.ingredients
          .map((entry, index) => {
            const item = itemById.get(entry.itemId);
            return `<div class="gx-fc-recipe-row" data-recipe-row>
              <select aria-label="Matéria-prima ${index + 1}">
                <option value="">Escolha a matéria-prima</option>
                ${items.map((option) => `<option value="${escapeHtml(option.id)}"${option.id === entry.itemId ? " selected" : ""}>${escapeHtml(option.name)} (${escapeHtml(option.unit)})</option>`).join("")}
              </select>
              <input inputmode="decimal" placeholder="quantidade" value="${escapeHtml(entry.quantity)}" aria-label="Quantidade ${index + 1}" />
              <span class="gx-fc-muted" data-recipe-unit>${recipeUnitHtml(item)}</span>
              <button type="button" class="gx-fc-link" data-recipe-remove="${index}" aria-label="Remover linha">Remover</button>
            </div>`;
          })
          .join("")}
      </div>
      <button type="button" class="gx-fc-link" data-recipe-add>+ Adicionar matéria-prima</button>
      <label class="gx-fc-recipe-pack">Embalagem e descartáveis por unidade (R$) <input name="packagingCost" inputmode="decimal" value="${escapeHtml(editor.packagingCost)}" placeholder="0,00" /></label>
      <div class="gx-fc-recipe-foot">
        <span data-recipe-cost>${recipeCostHtml(costResult)}</span>
        <button type="submit" class="admin-button admin-button-primary" ${editor.busy ? "disabled" : ""}>Salvar ficha</button>
      </div>
      ${editor.message ? `<div class="admin-feedback ${editor.messageTone === "error" ? "is-error" : ""}">${escapeHtml(editor.message)}</div>` : ""}
    </form>`;
};

const saveRecipeEditor = async () => {
  readRecipeEditorForm();
  const editor = adminState.recipeEditor;
  if (!editor) return;
  editor.busy = true;
  editor.message = "";
  renderModuleContent();
  try {
    const payload = await fetchJson("/api/admin/inventory/save-recipe", {
      method: "POST",
      body: JSON.stringify({
        dishName: editor.dishName,
        packagingCost: normalizeDecimalInput(editor.packagingCost),
        ingredients: editor.ingredients
          .filter((entry) => entry.itemId)
          .map((entry) => ({ itemId: entry.itemId, quantity: normalizeDecimalInput(entry.quantity) })),
      }),
    });
    adminState.recipeBook = { ...(adminState.recipeBook || {}), recipes: payload.recipes || [] };
    adminState.recipeEditor = null;
    adminState.forecastNotice = payload.message || "Ficha técnica salva.";
    await loadForecast();
  } catch (error) {
    editor.busy = false;
    editor.message = error.message || "Não foi possível salvar a ficha técnica.";
    editor.messageTone = "error";
    renderModuleContent();
  }
};

const saveChannelFees = async (form) => {
  const channelFees = {};
  FC_FEE_CHANNELS.forEach(([key]) => {
    const value = form.querySelector(`[name="fee-${key}"]`)?.value;
    if (value !== undefined) channelFees[key] = normalizeDecimalInput(value);
  });
  try {
    await fetchJson("/api/admin/inventory/save-cost-settings", { method: "POST", body: JSON.stringify({ channelFees }) });
    adminState.forecastNotice = "Taxas dos canais salvas.";
    adminState.feesOpen = false;
    await loadForecast();
  } catch (error) {
    adminState.forecastNotice = error.message || "Não foi possível salvar as taxas.";
    renderModuleContent();
  }
};

const renderChannelFeesForm = (settings = {}) => {
  if (!adminState.feesOpen) return "";
  const fees = settings.channelFees || {};
  return `<form class="gx-fc-fees" data-channel-fees>
    <span>Taxa que cada canal cobra sobre o valor do pedido (%):</span>
    ${FC_FEE_CHANNELS.map(([key, label]) => `<label>${escapeHtml(label)} <input name="fee-${key}" inputmode="decimal" value="${escapeHtml(String(fees[key] ?? 0).replace(".", ","))}" /></label>`).join("")}
    <button type="submit" class="admin-button admin-button-primary">Salvar taxas</button>
  </form>`;
};

const renderForecastProfit = (profit = {}, recipes = {}) => {
  const rows = profit.rows || [];
  const missing = profit.withoutRecipe || [];
  const editable = canEditRecipes();
  const head = `
    <div class="gx-fc-card-head">
      <div><h3>Lucro e prejuízo de cada prato: últimos 30 dias</h3><p>Preço − matéria-prima (ficha técnica) − taxa do canal − embalagem, vezes o que vendeu.</p></div>
      ${
        profit.hasRecipes
          ? `<div class="gx-fc-pills">
              <span class="gx-fc-pill">30 dias antes: ${escapeHtml(fcMoneyShort(profit.previousTotal))}</span>
              <span class="gx-fc-pill">últimos 30 dias: ${escapeHtml(fcMoneyShort(profit.currentTotal))}</span>
              <span class="gx-fc-pill is-brand">seguindo a orientação: ${escapeHtml(fcMoneyShort(profit.followTotal))}</span>
            </div>`
          : ""
      }
    </div>`;
  const maxPos = Math.max(1, ...rows.map((row) => Math.max(row.profit, row.previousProfit || 0)));
  const maxNeg = Math.max(0, ...rows.map((row) => Math.max(-row.profit, -(row.previousProfit || 0))));
  const zero = maxNeg > 0 ? Math.min(35, Math.max(14, (maxNeg / (maxNeg + maxPos)) * 100)) : 2;
  const pos = (value) => zero + (value >= 0 ? (value / maxPos) * (76 - zero) : (value / Math.max(1, maxNeg)) * (zero - 2));
  const chart = rows.length
    ? `<div class="gx-fc-profit">
        <div class="gx-fc-profit-row is-head"><span>Prato</span><span>Vendidos</span><span>← prejuízo · lucro no período →</span><span>Por unidade</span><span>Orientação</span></div>
        ${rows
          .map((row) => {
            const neg = row.profit < 0;
            const left = Math.min(pos(row.profit), zero);
            const width = Math.max(0.6, Math.abs(pos(row.profit) - zero));
            const prev = row.previousProfit;
            const prevLeft = prev === null ? 0 : Math.min(pos(prev), zero);
            const prevWidth = prev === null ? 0 : Math.abs(pos(prev) - zero);
            return `<div class="gx-fc-profit-row${neg ? " is-loss" : ""}">
              <strong>${escapeHtml(row.name)}${row.missingCost ? ' <em class="gx-fc-warn-text" title="Algum ingrediente sem custo">*</em>' : ""}</strong>
              <span>${row.qty}</span>
              <div class="gx-fc-profit-bar" style="--zero:${zero.toFixed(1)}%">
                ${prev === null ? "" : `<i class="is-prev" style="left:${prevLeft.toFixed(1)}%;width:${prevWidth.toFixed(1)}%" title="30 dias antes: ${escapeHtml(fcMoney(prev))}"></i>`}
                <i class="${neg ? "is-neg" : "is-pos"}" style="left:${left.toFixed(1)}%;width:${width.toFixed(1)}%"></i>
                <b style="${neg ? `right:${(100 - left + 1).toFixed(1)}%` : `left:${(Math.max(pos(row.profit), prev === null ? 0 : pos(prev)) + 1).toFixed(1)}%`}">${escapeHtml(fcMoney(row.profit))}</b>
              </div>
              <span class="${neg ? "gx-fc-neg" : ""}">${escapeHtml(fcMoney(row.unitProfit))}<small>custo ${escapeHtml(fcMoney(row.unitCost))}</small></span>
              <span class="gx-fc-tip is-${row.tone}">${escapeHtml(row.tip)}${editable ? ` <button type="button" class="gx-fc-link" data-recipe-edit="${escapeHtml(row.name)}">ficha</button>` : ""}</span>
            </div>`;
          })
          .join("")}
      </div>
      ${fcLegend([["is-pos-key", "Lucro"], ["is-neg-key", "Prejuízo"], ["is-prev-key", "30 dias antes (como era)"]])}
      ${
        profit.losing
          ? fcGuide(`${profit.losing} ${profit.losing === 1 ? "prato dá" : "pratos dão"} prejuízo. Ajustando os pratos marcados para 30% de margem, o lucro do período vai de ${fcMoney(profit.currentTotal)} para cerca de ${fcMoney(profit.followTotal)}.`, { tone: "is-danger" })
          : fcGuide(`Nenhum prato com ficha dá prejuízo. ${rows.some((row) => row.tone === "warn") ? "Os de margem baixa podem ser reajustados." : ""}`)
      }`
    : `<div class="gx-rep-soon"><strong>Cadastre a ficha técnica dos pratos</strong><span>Para cada prato, diga quanto de cada matéria-prima vai nele. Com o custo de cada item do estoque, o sistema calcula o lucro ou prejuízo de cada venda. Comece pelos mais vendidos abaixo.</span></div>`;
  const missingList = missing.length
    ? `<div class="gx-fc-missing">
        <span>${missing.length} ${missing.length === 1 ? "prato vendido está" : "pratos vendidos estão"} sem ficha técnica:</span>
        <div>${missing
          .slice(0, 16)
          .map((row) =>
            editable
              ? `<button type="button" class="gx-fc-chip" data-recipe-edit="${escapeHtml(row.name)}">${escapeHtml(row.name)} <small>${row.qty}×</small></button>`
              : `<span class="gx-fc-chip">${escapeHtml(row.name)} <small>${row.qty}×</small></span>`
          )
          .join("")}</div>
      </div>`
    : "";
  const feesButton = editable
    ? `<button type="button" class="gx-fc-link" data-fees-toggle>${adminState.feesOpen ? "Fechar taxas" : "Taxas dos canais (iFood, 99Food...)"}</button>`
    : "";
  return `<section class="gx-res-card gx-fc-card" data-forecast-profit>${head}${chart}${missingList}${renderRecipeEditor()}<div class="gx-fc-row-actions">${feesButton}</div>${renderChannelFeesForm(recipes.settings)}</section>`;
};

const renderForecastRawMaterials = (raw = {}, fallback = {}) => {
  const rows = raw.rows || [];
  if (!rows.length) return renderForecastInventory(fallback);
  const maxLoss = Math.max(1, ...rows.map((row) => row.lossValue));
  const maxRup = Math.max(1, ...rows.map((row) => row.ruptures));
  const more = rows.filter((row) => row.kind === "more").map((row) => row.name);
  const less = rows.filter((row) => row.kind === "less").map((row) => row.name);
  const months = raw.monthly || [];
  const topMonth = Math.max(1, ...months.map((m) => Math.max(m.ruptures * 100, m.lossValue)));
  return `
    <section class="gx-res-card gx-fc-card">
      <div class="gx-fc-card-head">
        <div><h3>Matéria-prima: comprar mais ou menos</h3><p>Últimos 60 dias. À esquerda, quantas vezes zerou (ruptura). À direita, o que foi perdido ou jogado fora (excesso). A compra considera a previsão de vendas × ficha técnica dos próximos 7 dias.</p></div>
        <div class="gx-fc-pills"><span class="gx-fc-pill is-danger">${raw.ruptures60} ${raw.ruptures60 === 1 ? "falta" : "faltas"}</span><span class="gx-fc-pill is-warn">${escapeHtml(fcMoney(raw.lossValue60))} perdidos</span></div>
      </div>
      <div class="gx-fc-mp">
        <div class="gx-fc-mp-line is-head"><span>Matéria-prima</span><span>Faltou ←</span><span>→ Sobrou / perdeu</span><span>Orientação de compra</span></div>
        ${rows
          .slice(0, 14)
          .map(
            (row) => `<div class="gx-fc-mp-line">
              <div><strong>${escapeHtml(row.name)}</strong><small>tem ${escapeHtml(formatInventoryQuantity(row.quantity))} ${escapeHtml(row.unit)}${row.need7 ? ` · usa ${escapeHtml(formatInventoryQuantity(row.need7))} em 7 dias` : ""}</small></div>
              <div class="gx-fc-div is-left"><i style="width:${((row.ruptures / maxRup) * 62).toFixed(1)}%"></i><b style="right:calc(${((row.ruptures / maxRup) * 62).toFixed(1)}% + 6px)">${row.ruptures ? `${row.ruptures}×` : "—"}</b></div>
              <div class="gx-fc-div is-right"><i style="width:${((row.lossValue / maxLoss) * 62).toFixed(1)}%"></i><b style="left:calc(${((row.lossValue / maxLoss) * 62).toFixed(1)}% + 6px)">${row.lossValue ? escapeHtml(fcMoney(row.lossValue)) : "—"}</b></div>
              <span class="gx-fc-mp-tip is-${row.kind}">${row.kind === "more" ? "▲" : row.kind === "less" ? "▼" : "●"} ${escapeHtml(row.tip)}</span>
            </div>`
          )
          .join("")}
      </div>
      <div class="gx-fc-grid2 is-tight">
        <div class="gx-fc-months">
          <h4>Faltas e perdas por mês</h4>
          <div class="gx-fc-months-bars">
            ${months
              .map(
                (m) => `<div><div class="gx-fc-months-pair"><i class="is-rup" style="height:${Math.max(3, (m.ruptures * 100 / topMonth) * 110).toFixed(0)}px" title="${m.ruptures} falta(s)"></i><i class="is-loss" style="height:${Math.max(3, (m.lossValue / topMonth) * 110).toFixed(0)}px" title="${escapeHtml(fcMoney(m.lossValue))} perdidos"></i></div><span>${escapeHtml(m.label)}</span><small>${m.ruptures} · ${escapeHtml(fcMoneyShort(m.lossValue))}</small></div>`
              )
              .join("")}
          </div>
          ${fcLegend([["is-rup-key", "Faltas (vezes que zerou)"], ["is-loss-key", "Perdas (R$)"]])}
        </div>
        ${fcGuide(
          [more.length ? `Comprar mais: ${more.slice(0, 4).join(", ")}.` : "", less.length ? `Comprar menos: ${less.slice(0, 4).join(", ")}.` : "", !more.length && !less.length ? "Estoque na medida: manter as compras." : ""]
            .filter(Boolean)
            .join(" ")
        )}
      </div>
      ${raw.hasMovements ? "" : `<p class="gx-fc-note">O histórico de faltas e perdas começa a contar a partir de agora: registre entradas, baixas e perdas em Cardápio › Estoque.</p>`}
    </section>`;
};

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target || adminState.activeSection !== "forecast") return;
  const edit = target.closest("[data-recipe-edit]");
  if (edit) {
    void openRecipeEditor(edit.dataset.recipeEdit);
    return;
  }
  if (target.closest("[data-recipe-cancel]")) {
    adminState.recipeEditor = null;
    renderModuleContent();
    return;
  }
  if (target.closest("[data-recipe-add]")) {
    readRecipeEditorForm();
    adminState.recipeEditor.ingredients.push({ itemId: "", quantity: "" });
    adminState.recipeEditor.justChanged = true;
    renderModuleContent();
    return;
  }
  const remove = target.closest("[data-recipe-remove]");
  if (remove) {
    readRecipeEditorForm();
    adminState.recipeEditor.ingredients.splice(Number(remove.dataset.recipeRemove), 1);
    if (!adminState.recipeEditor.ingredients.length) adminState.recipeEditor.ingredients.push({ itemId: "", quantity: "" });
    adminState.recipeEditor.justChanged = true;
    renderModuleContent();
    return;
  }
  if (target.closest("[data-fees-toggle]")) {
    adminState.feesOpen = !adminState.feesOpen;
    renderModuleContent();
  }
});

document.addEventListener("change", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target || adminState.activeSection !== "forecast" || !target.closest("[data-recipe-editor]")) return;
  refreshRecipeEditorCost();
});

document.addEventListener("input", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target || adminState.activeSection !== "forecast" || !target.closest("[data-recipe-editor]")) return;
  refreshRecipeEditorCost();
});

document.addEventListener("submit", (event) => {
  const form = event.target instanceof HTMLFormElement ? event.target : null;
  if (!form || adminState.activeSection !== "forecast") return;
  if (form.matches("[data-recipe-editor]")) {
    event.preventDefault();
    void saveRecipeEditor();
  } else if (form.matches("[data-channel-fees]")) {
    event.preventDefault();
    void saveChannelFees(form);
  }
});

const renderForecastModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  if (!moduleRoot) return;
  // Guarda o que já foi digitado na ficha antes de redesenhar a tela.
  // (exceto quando a própria ação acabou de mudar a ficha).
  if (adminState.recipeEditor && !adminState.recipeEditor.justChanged) readRecipeEditorForm();
  if (adminState.recipeEditor) adminState.recipeEditor.justChanged = false;
  const header = renderResultsHeader("forecast");
  const data = adminState.forecastData;
  if (adminState.forecastError && !data) {
    moduleRoot.innerHTML = `${header}<div class="admin-feedback is-error">${escapeHtml(adminState.forecastError)}</div>`;
    return;
  }
  if (!data) {
    moduleRoot.innerHTML = `${header}<div class="admin-empty-state admin-empty-state-soft admin-empty-state-loading"><strong>Calculando a previsão</strong><span>Lendo os pedidos dos últimos meses.</span></div>`;
    if (!adminState.isLoadingForecast) void loadForecast();
    return;
  }
  const sales = data.sales || {};
  const k = sales.kpis || {};
  const tips = sales.tips || [];
  const notice = adminState.forecastNotice;
  adminState.forecastNotice = "";
  moduleRoot.innerHTML = `
    ${header}
    <div class="gx-fc">
      ${notice ? `<div class="admin-feedback">${escapeHtml(notice)}</div>` : ""}
      ${
        !data.hasEnoughHistory
          ? `<div class="admin-feedback">A previsão fica precisa com pelo menos 2 semanas de pedidos. Hoje o sistema tem ${data.salesDays} ${data.salesDays === 1 ? "dia" : "dias"} com vendas.</div>`
          : ""
      }
      <section class="gx-fc-banner" aria-label="O que o sistema orienta">
        <div class="gx-fc-banner-copy">
          <span>O QUE O SISTEMA ORIENTA</span>
          <strong>${escapeHtml(tips[0] || "Sem destaque para esta semana: o movimento previsto está dentro do normal.")}</strong>
        </div>
        ${tips.length > 1 ? `<ul>${tips.slice(1).map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : ""}
      </section>
      <div class="gx-fc-kpis">
        <article class="gx-fc-kpi"><span>Previsão próximos 7 dias</span><strong class="gx-fc-kpi-value">${escapeHtml(fcMoney(k.next7))}</strong><small>faixa provável ${escapeHtml(fcMoney(k.next7Low))} a ${escapeHtml(fcMoney(k.next7High))}</small></article>
        <article class="gx-fc-kpi"><span>x últimos 7 dias</span>${fcPct(k.vsLastWeekPct)}<small>${escapeHtml(fcMoney(k.lastWeek))} vendidos</small></article>
        <article class="gx-fc-kpi"><span>x mesma semana do mês passado</span>${fcPct(k.vsLastMonthPct)}<small>${escapeHtml(fcMoney(k.lastMonthSame))}</small></article>
        <article class="gx-fc-kpi"><span>x mesma semana do ano passado</span>${fcPct(k.vsLastYearPct)}<small>${k.lastYearSame > 0 ? escapeHtml(fcMoney(k.lastYearSame)) : "sem pedidos no ano passado"}</small></article>
        <article class="gx-fc-kpi is-accent"><span>Acerto da previsão</span><strong class="gx-fc-kpi-value">${k.accuracyPct === null || k.accuracyPct === undefined ? "—" : `${k.accuracyPct}%`}</strong><small>média das últimas semanas</small></article>
      </div>
      ${renderForecastSales(sales)}
      ${renderForecastRawMaterials(data.rawMaterials, data.inventory)}
      ${renderForecastProfit(data.profit, data.recipes)}
      ${renderForecastCustomers(data.customers)}
      <div class="gx-fc-grid2">
        ${renderForecastMonth(data.month)}
        ${renderForecastToday(data.todayAlert)}
      </div>
      <p class="gx-fc-note">Calculado em ${escapeHtml(new Date(data.generatedAt).toLocaleString("pt-BR"))} com os pedidos não cancelados. É uma estimativa: serve para orientar, não é garantia.</p>
    </div>`;
};

const renderAuditModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const auditOverview = getAuditOverview();
  const auditEvents = getFilteredAuditEvents();

  if (!moduleRoot) {
    return;
  }

  moduleRoot.innerHTML = `
    <header class="admin-module-head">
      <div>
        <span class="admin-chip">Auditoria</span>
        <h2>Logs operacionais por usuário</h2>
        <p>Trilha real de ações do gestor conectada aos pedidos em produção.</p>
      </div>
      <div class="admin-module-head-meta">
        <span>Eventos carregados</span>
        <strong>${escapeHtml(String(auditOverview.totalEvents))}</strong>
      </div>
    </header>

    <section class="admin-module-kpis">
      <article class="admin-mini-stat is-blue">
        <span>Usuários ativos</span>
        <strong>${escapeHtml(String(auditOverview.uniqueAdmins))}</strong>
      </article>
      <article class="admin-mini-stat is-cyan">
        <span>Pedidos auditados</span>
        <strong>${escapeHtml(String(auditOverview.uniqueOrders))}</strong>
      </article>
      <article class="admin-mini-stat is-warm">
        <span>Último evento</span>
        <strong>${escapeHtml(
          auditOverview.lastEventAt ? formatTime(auditOverview.lastEventAt) : "--:--"
        )}</strong>
      </article>
      <article class="admin-mini-stat is-green">
        <span>Limite atual</span>
        <strong>${escapeHtml(String(adminState.auditFilters.limit || 60))}</strong>
      </article>
    </section>

    <section class="admin-audit-toolbar">
      <label class="admin-field">
        <span>Usuário</span>
        <select class="admin-input" name="adminLogin" data-audit-filter="adminLogin">
          <option value="">Todos os usuários</option>
          ${adminState.auditAdminOptions
            .map(
              (entry) => `
                <option
                  value="${escapeHtml(entry.login)}"
                  ${entry.login === adminState.auditFilters.adminLogin ? "selected" : ""}
                >
                  ${escapeHtml(entry.displayName || entry.login)}
                </option>
              `
            )
            .join("")}
        </select>
      </label>

      <label class="admin-field">
        <span>Ação</span>
        <select class="admin-input" name="action" data-audit-filter="action">
          <option value="">Todas as ações</option>
          ${adminState.auditActionOptions
            .map(
              (entry) => `
                <option
                  value="${escapeHtml(entry.key)}"
                  ${entry.key === adminState.auditFilters.action ? "selected" : ""}
                >
                  ${escapeHtml(entry.label)}
                </option>
              `
            )
            .join("")}
        </select>
      </label>

      <label class="admin-field">
        <span>Pedido</span>
        <input
          class="admin-input"
          type="search"
          value="${escapeHtml(adminState.auditFilters.orderQuery || "")}"
          placeholder="Buscar por número, id ou cliente"
          data-audit-filter="orderQuery"
        />
      </label>

      <label class="admin-field">
        <span>Limite</span>
        <select class="admin-input" name="limit" data-audit-filter="limit">
          ${[40, 60, 80, 120].map((value) => `
            <option value="${escapeHtml(String(value))}" ${Number(adminState.auditFilters.limit) === value ? "selected" : ""}>
              ${escapeHtml(String(value))}
            </option>
          `).join("")}
        </select>
      </label>
    </section>

    <section class="admin-module-card admin-audit-panel">
      <div class="admin-module-card-head">
        <h3>Eventos recentes</h3>
        <span>${adminState.isLoadingAudit ? "Atualizando..." : `${auditOverview.totalEvents} registro(s)`}</span>
      </div>
      <div class="admin-audit-list">
        ${adminState.isLoadingAudit && auditEvents.length === 0
          ? `
            <div class="admin-empty-state admin-empty-state-soft admin-empty-state-loading">
              <strong>Carregando auditoria</strong>
              <span>Buscando os eventos reais mais recentes do gestor.</span>
            </div>
          `
          : renderAuditList(auditEvents)}
      </div>
    </section>
  `;
};

const cloneRestaurantSettingsDraft = (settings = RESTAURANT_SETTINGS_DEFAULT_DRAFT) =>
  JSON.parse(JSON.stringify(settings || RESTAURANT_SETTINGS_DEFAULT_DRAFT));

const getRestaurantSettingsDraft = () => {
  if (!adminState.restaurantSettingsDraft) {
    adminState.restaurantSettingsDraft = cloneRestaurantSettingsDraft();
  }

  return adminState.restaurantSettingsDraft;
};

const getRestaurantSettingsSnapshot = () =>
  adminState.restaurantSettingsSnapshot || {
    summary: {
      restaurantKey: RESTAURANT_SETTINGS_DEFAULT_DRAFT.restaurantKey,
      restaurantName: RESTAURANT_SETTINGS_DEFAULT_DRAFT.restaurantName,
      hasLogo: true,
      hasBanner: true,
      whatsappConfigured: true,
      defaultDeliveryFee: RESTAURANT_SETTINGS_DEFAULT_DRAFT.defaultDeliveryFee,
      maxDeliveryRadiusKm: RESTAURANT_SETTINGS_DEFAULT_DRAFT.deliveryBase.maxDeliveryRadiusKm,
      fixedDeliveryFee: RESTAURANT_SETTINGS_DEFAULT_DRAFT.deliveryBase.fixedDeliveryFee,
      pricePerKm: RESTAURANT_SETTINGS_DEFAULT_DRAFT.deliveryBase.pricePerKm,
      minimumDeliveryOrder: RESTAURANT_SETTINGS_DEFAULT_DRAFT.deliveryBase.minimumDeliveryOrder,
      pickupEnabled: RESTAURANT_SETTINGS_DEFAULT_DRAFT.deliveryBase.pickupEnabled,
      deliveryEnabled: RESTAURANT_SETTINGS_DEFAULT_DRAFT.deliveryBase.deliveryEnabled,
      hasDeliveryCoordinates: false,
      averagePreparationTimeMinutes:
        RESTAURANT_SETTINGS_DEFAULT_DRAFT.averagePreparationTimeMinutes,
      businessHours: RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessHours,
      hasStructuredBusinessSchedule: RESTAURANT_SETTINGS_DEFAULT_DRAFT.hasStructuredBusinessSchedule,
      acceptOrdersOutsideHours:
        RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule.acceptOrdersOutsideHours,
      peakPreparationExtraMinutes:
        RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule.peakPreparationExtraMinutes,
      updatedAt: "",
    },
    settings: cloneRestaurantSettingsDraft(),
  };

const getRestaurantSettingsField = (root, fieldName) =>
  root?.querySelector(`[data-restaurant-settings-field="${fieldName}"]`) || null;

const normalizeAdminTimeValue = (value, fallback = "") => {
  const match = String(value || "").match(/^(\d{1,2}):(\d{2})$/);

  if (!match) {
    return fallback;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return fallback;
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

const normalizeAdminDateValue = (value, fallback = "") => {
  const normalizedValue = String(value || "").trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(normalizedValue)) {
    return normalizedValue;
  }

  return fallback;
};

const createRestaurantSpecialDateDraft = () => ({
  id: createDeliveryDraftId("special-date"),
  date: "",
  name: "",
  isOpen: false,
  openTime: "18:00",
  closeTime: "23:00",
  pauseStart: "",
  pauseEnd: "",
  message: "",
});

const readRestaurantSpecialDatesDraftFromDom = (root, currentSchedule = {}) => {
  const fallbackSpecialDates = Array.isArray(currentSchedule.specialDates)
    ? currentSchedule.specialDates
    : [];

  return Array.from(root?.querySelectorAll("[data-restaurant-special-date-id]") || [])
    .map((row, index) => {
      const fallbackEntry = fallbackSpecialDates[index] || createRestaurantSpecialDateDraft();
      const getSpecialField = (fieldName) =>
        row.querySelector(`[data-restaurant-special-date-field="${fieldName}"]`);

      return {
        id: String(row.dataset.restaurantSpecialDateId || fallbackEntry.id || "").trim() ||
          createDeliveryDraftId("special-date"),
        date: normalizeAdminDateValue(getSpecialField("date")?.value, fallbackEntry.date || ""),
        name: String(getSpecialField("name")?.value || "").trim(),
        isOpen: Boolean(getSpecialField("isOpen")?.checked),
        openTime: normalizeAdminTimeValue(getSpecialField("openTime")?.value, fallbackEntry.openTime || "18:00"),
        closeTime: normalizeAdminTimeValue(getSpecialField("closeTime")?.value, fallbackEntry.closeTime || "23:00"),
        pauseStart: normalizeAdminTimeValue(getSpecialField("pauseStart")?.value, ""),
        pauseEnd: normalizeAdminTimeValue(getSpecialField("pauseEnd")?.value, ""),
        message: String(getSpecialField("message")?.value || "").trim(),
      };
    })
    .sort((left, right) => {
      if (!left.date || !right.date) {
        return left.date ? -1 : right.date ? 1 : 0;
      }

      return left.date.localeCompare(right.date);
    });
};

const readRestaurantBusinessScheduleDraftFromDom = (root, currentSchedule = {}) => {
  const fallbackSchedule =
    currentSchedule && typeof currentSchedule === "object"
      ? currentSchedule
      : RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule;
  const fallbackDays = fallbackSchedule.days || RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule.days;
  const days = BUSINESS_SCHEDULE_DAY_KEYS.reduce((scheduleDays, dayKey) => {
    const fallbackDay = fallbackDays[dayKey] || RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule.days[dayKey];

    scheduleDays[dayKey] = {
      isOpen: Boolean(getRestaurantSettingsField(root, `businessSchedule.days.${dayKey}.isOpen`)?.checked),
      openTime: normalizeAdminTimeValue(
        getRestaurantSettingsField(root, `businessSchedule.days.${dayKey}.openTime`)?.value,
        fallbackDay.openTime
      ),
      closeTime: normalizeAdminTimeValue(
        getRestaurantSettingsField(root, `businessSchedule.days.${dayKey}.closeTime`)?.value,
        fallbackDay.closeTime
      ),
      pauseStart: normalizeAdminTimeValue(
        getRestaurantSettingsField(root, `businessSchedule.days.${dayKey}.pauseStart`)?.value,
        ""
      ),
      pauseEnd: normalizeAdminTimeValue(
        getRestaurantSettingsField(root, `businessSchedule.days.${dayKey}.pauseEnd`)?.value,
        ""
      ),
    };

    return scheduleDays;
  }, {});

  return {
    ...fallbackSchedule,
    acceptOrdersOutsideHours: Boolean(
      getRestaurantSettingsField(root, "businessSchedule.acceptOrdersOutsideHours")?.checked
    ),
    closedMessage: String(
      getRestaurantSettingsField(root, "businessSchedule.closedMessage")?.value || ""
    ).trim(),
    peakPreparationExtraMinutes: Math.max(
      0,
      Math.round(
        normalizeAdminNumber(
          getRestaurantSettingsField(root, "businessSchedule.peakPreparationExtraMinutes")?.value,
          0
        )
      )
    ),
    specialDates: readRestaurantSpecialDatesDraftFromDom(root, fallbackSchedule),
    days,
  };
};

const readRestaurantSettingsDraftFromDom = () => {
  const root = document.querySelector("[data-restaurant-settings-root]");
  const currentDraft = cloneRestaurantSettingsDraft(getRestaurantSettingsDraft());

  if (!root) {
    return currentDraft;
  }

  return {
    ...currentDraft,
    restaurantName: String(getRestaurantSettingsField(root, "restaurantName")?.value || "").trim(),
    logoUrl: String(getRestaurantSettingsField(root, "logoUrl")?.value || "").trim(),
    bannerUrl: String(getRestaurantSettingsField(root, "bannerUrl")?.value || "").trim(),
    primaryColor: String(getRestaurantSettingsField(root, "primaryColor")?.value || "").trim(),
    secondaryColor: String(getRestaurantSettingsField(root, "secondaryColor")?.value || "").trim(),
    accentColor: String(getRestaurantSettingsField(root, "accentColor")?.value || "").trim(),
    gradientStart: String(getRestaurantSettingsField(root, "gradientStart")?.value || "").trim(),
    gradientEnd: String(getRestaurantSettingsField(root, "gradientEnd")?.value || "").trim(),
    useGradient: Boolean(getRestaurantSettingsField(root, "useGradient")?.checked),
    siteLayout: String(getRestaurantSettingsField(root, "siteLayout")?.value || "MODERN").trim(),
    siteTheme: String(getRestaurantSettingsField(root, "siteTheme")?.value || "DARK").trim(),
    slogan: String(getRestaurantSettingsField(root, "slogan")?.value || "").trim(),
    description: String(getRestaurantSettingsField(root, "description")?.value || "").trim(),
    instagram: String(getRestaurantSettingsField(root, "instagram")?.value || "").trim(),
    facebook: String(getRestaurantSettingsField(root, "facebook")?.value || "").trim(),
    tiktok: String(getRestaurantSettingsField(root, "tiktok")?.value || "").trim(),
    site: String(getRestaurantSettingsField(root, "site")?.value || "").trim(),
    seoTitle: String(getRestaurantSettingsField(root, "seoTitle")?.value || "").trim(),
    seoDescription: String(getRestaurantSettingsField(root, "seoDescription")?.value || "").trim(),
    seoShareImage: String(getRestaurantSettingsField(root, "seoShareImage")?.value || "").trim(),
    seoKeywords: String(getRestaurantSettingsField(root, "seoKeywords")?.value || "")
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean),
    seoOpenGraph: {
      ...(currentDraft.seoOpenGraph || RESTAURANT_SETTINGS_DEFAULT_DRAFT.seoOpenGraph),
      title: String(getRestaurantSettingsField(root, "seoOpenGraph.title")?.value || "").trim(),
      description: String(getRestaurantSettingsField(root, "seoOpenGraph.description")?.value || "").trim(),
      image: String(getRestaurantSettingsField(root, "seoOpenGraph.image")?.value || "").trim(),
      type: String(getRestaurantSettingsField(root, "seoOpenGraph.type")?.value || "website").trim(),
    },
    // Rodapé INOVAS é fixo e não editável pelo restaurante (o servidor também ignora).
    whatsapp: String(getRestaurantSettingsField(root, "whatsapp")?.value || "").trim(),
    addressFields: {
      ...(currentDraft.addressFields || {}),
      postalCode: String(getRestaurantSettingsField(root, "addressFields.postalCode")?.value || "").trim(),
      street: String(getRestaurantSettingsField(root, "addressFields.street")?.value || "").trim(),
      number: String(getRestaurantSettingsField(root, "addressFields.number")?.value || "").trim(),
      complement: String(getRestaurantSettingsField(root, "addressFields.complement")?.value || "").trim(),
      neighborhood: String(getRestaurantSettingsField(root, "addressFields.neighborhood")?.value || "").trim(),
      city: String(getRestaurantSettingsField(root, "addressFields.city")?.value || "").trim(),
      state: String(getRestaurantSettingsField(root, "addressFields.state")?.value || "").trim(),
    },
    deliveryBase: {
      ...(currentDraft.deliveryBase || {}),
      latitude: String(getRestaurantSettingsField(root, "deliveryBase.latitude")?.value || "").trim(),
      longitude: String(getRestaurantSettingsField(root, "deliveryBase.longitude")?.value || "").trim(),
      maxDeliveryRadiusKm: Math.max(
        0,
        normalizeAdminNumber(getRestaurantSettingsField(root, "deliveryBase.maxDeliveryRadiusKm")?.value, 0)
      ),
      fixedDeliveryFee: Math.max(
        0,
        normalizeAdminNumber(getRestaurantSettingsField(root, "deliveryBase.fixedDeliveryFee")?.value, 0)
      ),
      pricePerKm: Math.max(
        0,
        normalizeAdminNumber(getRestaurantSettingsField(root, "deliveryBase.pricePerKm")?.value, 0)
      ),
      minimumDeliveryOrder: Math.max(
        0,
        normalizeAdminNumber(getRestaurantSettingsField(root, "deliveryBase.minimumDeliveryOrder")?.value, 0)
      ),
      pickupEnabled: Boolean(getRestaurantSettingsField(root, "deliveryBase.pickupEnabled")?.checked),
      deliveryEnabled: Boolean(getRestaurantSettingsField(root, "deliveryBase.deliveryEnabled")?.checked),
    },
    businessHours: String(getRestaurantSettingsField(root, "businessHours")?.value || "").trim(),
    businessSchedule: readRestaurantBusinessScheduleDraftFromDom(
      root,
      currentDraft.businessSchedule || RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule
    ),
    hasStructuredBusinessSchedule: true,
    defaultDeliveryFee: Math.max(
      0,
      normalizeAdminNumber(getRestaurantSettingsField(root, "deliveryBase.fixedDeliveryFee")?.value, 0)
    ),
    averagePreparationTimeMinutes: Math.max(
      0,
      Math.round(
        normalizeAdminNumber(
          getRestaurantSettingsField(root, "averagePreparationTimeMinutes")?.value,
          0
        )
      )
    ),
    presentationText: String(getRestaurantSettingsField(root, "presentationText")?.value || "").trim(),
  };
};

const syncRestaurantSettingsDraftFromDom = () => {
  adminState.restaurantSettingsDraft = readRestaurantSettingsDraftFromDom();
  return adminState.restaurantSettingsDraft;
};

const renderRestaurantSettingsField = ({
  label,
  field,
  value,
  type = "text",
  step = "",
  placeholder = "",
  disabled = false,
}) => `
  <label class="admin-delivery-field">
    <span>${escapeHtml(label)}</span>
    <input
      class="admin-input"
      type="${escapeHtml(type)}"
      ${step ? `step="${escapeHtml(step)}"` : ""}
      data-restaurant-settings-field="${escapeHtml(field)}"
      value="${escapeHtml(value)}"
      placeholder="${escapeHtml(placeholder)}"
      ${disabled ? "disabled" : ""}
    />
  </label>
`;

const renderRestaurantSettingsSelect = ({
  label,
  field,
  value,
  options = [],
  disabled = false,
}) => `
  <label class="admin-delivery-field">
    <span>${escapeHtml(label)}</span>
    <select
      class="admin-input"
      data-restaurant-settings-field="${escapeHtml(field)}"
      ${disabled ? "disabled" : ""}
    >
      ${options
        .map(
          (option) => `
            <option value="${escapeHtml(option.key)}" ${option.key === value ? "selected" : ""}>
              ${escapeHtml(option.label)}
            </option>
          `
        )
        .join("")}
    </select>
  </label>
`;

const renderRestaurantSettingsTextarea = ({
  label,
  field,
  value,
  placeholder = "",
  disabled = false,
}) => `
  <label class="admin-delivery-field is-wide">
    <span>${escapeHtml(label)}</span>
    <textarea
      class="admin-input admin-textarea"
      data-restaurant-settings-field="${escapeHtml(field)}"
      placeholder="${escapeHtml(placeholder)}"
      ${disabled ? "disabled" : ""}
    >${escapeHtml(value)}</textarea>
  </label>
`;

const renderRestaurantSettingsToggle = ({ label, field, checked, disabled = false }) => `
  <label class="admin-delivery-toggle">
    <input
      type="checkbox"
      data-restaurant-settings-field="${escapeHtml(field)}"
      ${checked ? "checked" : ""}
      ${disabled ? "disabled" : ""}
    />
    <span>${escapeHtml(label)}</span>
  </label>
`;

const renderRestaurantScheduleDayRow = (dayKey, day = {}, isBusy = false) => `
  <div class="admin-settings-schedule-row">
    <div class="admin-settings-schedule-day">
      <strong>${escapeHtml(BUSINESS_SCHEDULE_DAY_LABELS[dayKey] || dayKey)}</strong>
      ${renderRestaurantSettingsToggle({
        label: "Aberto",
        field: `businessSchedule.days.${dayKey}.isOpen`,
        checked: day.isOpen !== false,
        disabled: isBusy,
      })}
    </div>
    ${renderRestaurantSettingsField({
      label: "Abertura",
      field: `businessSchedule.days.${dayKey}.openTime`,
      value: day.openTime || "18:00",
      type: "time",
      disabled: isBusy,
    })}
    ${renderRestaurantSettingsField({
      label: "Fechamento",
      field: `businessSchedule.days.${dayKey}.closeTime`,
      value: day.closeTime || "23:00",
      type: "time",
      disabled: isBusy,
    })}
    ${renderRestaurantSettingsField({
      label: "Pausa 1 início",
      field: `businessSchedule.days.${dayKey}.pauseStart`,
      value: day.pauseStart || "",
      type: "time",
      disabled: isBusy,
    })}
    ${renderRestaurantSettingsField({
      label: "Pausa 1 fim",
      field: `businessSchedule.days.${dayKey}.pauseEnd`,
      value: day.pauseEnd || "",
      type: "time",
      disabled: isBusy,
    })}
  </div>
`;

const renderRestaurantSpecialDateRow = (entry = {}, index = 0, isBusy = false) => {
  const specialDateId =
    String(entry.id || "").trim() || `special-date-render-${index}`;

  return `
    <div class="admin-settings-special-date-row" data-restaurant-special-date-id="${escapeHtml(specialDateId)}">
      ${renderRestaurantSettingsField({
        label: "Data",
        field: `businessSchedule.specialDates.${index}.date`,
        value: entry.date || "",
        type: "date",
        disabled: isBusy,
      }).replace(
        "data-restaurant-settings-field",
        "data-restaurant-special-date-field"
      ).replace(
        `businessSchedule.specialDates.${index}.date`,
        "date"
      )}
      ${renderRestaurantSettingsField({
        label: "Nome/descricao",
        field: `businessSchedule.specialDates.${index}.name`,
        value: entry.name || "",
        placeholder: "Feriado, evento, manutenção...",
        disabled: isBusy,
      }).replace(
        "data-restaurant-settings-field",
        "data-restaurant-special-date-field"
      ).replace(
        `businessSchedule.specialDates.${index}.name`,
        "name"
      )}
      ${renderRestaurantSettingsToggle({
        label: "Aberto nesta data",
        field: `businessSchedule.specialDates.${index}.isOpen`,
        checked: entry.isOpen === true,
        disabled: isBusy,
      }).replace(
        "data-restaurant-settings-field",
        "data-restaurant-special-date-field"
      ).replace(
        `businessSchedule.specialDates.${index}.isOpen`,
        "isOpen"
      )}
      ${renderRestaurantSettingsField({
        label: "Abertura especial",
        field: `businessSchedule.specialDates.${index}.openTime`,
        value: entry.openTime || "18:00",
        type: "time",
        disabled: isBusy,
      }).replace(
        "data-restaurant-settings-field",
        "data-restaurant-special-date-field"
      ).replace(
        `businessSchedule.specialDates.${index}.openTime`,
        "openTime"
      )}
      ${renderRestaurantSettingsField({
        label: "Fechamento especial",
        field: `businessSchedule.specialDates.${index}.closeTime`,
        value: entry.closeTime || "23:00",
        type: "time",
        disabled: isBusy,
      }).replace(
        "data-restaurant-settings-field",
        "data-restaurant-special-date-field"
      ).replace(
        `businessSchedule.specialDates.${index}.closeTime`,
        "closeTime"
      )}
      ${renderRestaurantSettingsField({
        label: "Pausa especial início",
        field: `businessSchedule.specialDates.${index}.pauseStart`,
        value: entry.pauseStart || "",
        type: "time",
        disabled: isBusy,
      }).replace(
        "data-restaurant-settings-field",
        "data-restaurant-special-date-field"
      ).replace(
        `businessSchedule.specialDates.${index}.pauseStart`,
        "pauseStart"
      )}
      ${renderRestaurantSettingsField({
        label: "Pausa especial fim",
        field: `businessSchedule.specialDates.${index}.pauseEnd`,
        value: entry.pauseEnd || "",
        type: "time",
        disabled: isBusy,
      }).replace(
        "data-restaurant-settings-field",
        "data-restaurant-special-date-field"
      ).replace(
        `businessSchedule.specialDates.${index}.pauseEnd`,
        "pauseEnd"
      )}
      <button
        class="admin-button admin-button-secondary"
        type="button"
        data-restaurant-settings-action="remove-special-date"
        data-restaurant-special-date-id="${escapeHtml(specialDateId)}"
        ${isBusy ? "disabled" : ""}
      >
        Remover
      </button>
      ${renderRestaurantSettingsTextarea({
        label: "Mensagem especial para o cliente",
        field: `businessSchedule.specialDates.${index}.message`,
        value: entry.message || "",
        placeholder: "Mensagem exibida no site quando esta data estiver ativa.",
        disabled: isBusy,
      }).replace(
        "data-restaurant-settings-field",
        "data-restaurant-special-date-field"
      ).replace(
        `businessSchedule.specialDates.${index}.message`,
        "message"
      )}
    </div>
  `;
};

const getRestaurantSettingsAppearancePreviewDraft = () => {
  const draft = getRestaurantSettingsDraft();

  return {
    layout: String(draft.siteLayout || RESTAURANT_SETTINGS_DEFAULT_DRAFT.siteLayout || "MODERN").toUpperCase(),
    theme: String(draft.siteTheme || RESTAURANT_SETTINGS_DEFAULT_DRAFT.siteTheme || "DARK").toUpperCase(),
    restaurantName: draft.restaurantName || RESTAURANT_SETTINGS_DEFAULT_DRAFT.restaurantName,
    slogan: draft.slogan || RESTAURANT_SETTINGS_DEFAULT_DRAFT.slogan,
    description:
      draft.description ||
      draft.presentationText ||
      RESTAURANT_SETTINGS_DEFAULT_DRAFT.description,
    logoUrl: resolveAdminAssetUrl(draft.logoUrl || RESTAURANT_SETTINGS_DEFAULT_DRAFT.logoUrl),
    bannerUrl: resolveAdminAssetUrl(draft.bannerUrl || RESTAURANT_SETTINGS_DEFAULT_DRAFT.bannerUrl),
    primaryColor: draft.primaryColor || RESTAURANT_SETTINGS_DEFAULT_DRAFT.primaryColor,
    secondaryColor: draft.secondaryColor || RESTAURANT_SETTINGS_DEFAULT_DRAFT.secondaryColor,
    accentColor: draft.accentColor || RESTAURANT_SETTINGS_DEFAULT_DRAFT.accentColor,
    gradientStart: draft.gradientStart || RESTAURANT_SETTINGS_DEFAULT_DRAFT.gradientStart,
    gradientEnd: draft.gradientEnd || RESTAURANT_SETTINGS_DEFAULT_DRAFT.gradientEnd,
    useGradient: draft.useGradient !== false,
    footer:
      draft.platformFooter ||
      RESTAURANT_SETTINGS_DEFAULT_DRAFT.platformFooter,
  };
};

const refreshRestaurantSettingsAppearancePreview = () => {
  const preview = document.querySelector("[data-site-appearance-preview]");

  if (!preview) {
    return;
  }

  const draft = getRestaurantSettingsAppearancePreviewDraft();
  preview.dataset.previewLayout = draft.layout.toLowerCase();
  preview.dataset.previewTheme = draft.theme.toLowerCase();
  preview.style.setProperty("--preview-primary", draft.primaryColor);
  preview.style.setProperty("--preview-secondary", draft.secondaryColor);
  preview.style.setProperty("--preview-accent", draft.accentColor);
  preview.style.setProperty("--preview-gradient-start", draft.gradientStart);
  preview.style.setProperty("--preview-gradient-end", draft.gradientEnd);
  preview.classList.toggle("uses-gradient", draft.useGradient);

  const logo = preview.querySelector("[data-preview-logo]");
  const banner = preview.querySelector("[data-preview-banner]");

  if (logo) {
    logo.src = draft.logoUrl;
    logo.alt = `Logo ${draft.restaurantName}`;
  }

  if (banner) {
    banner.src = draft.bannerUrl;
    banner.alt = `Banner ${draft.restaurantName}`;
  }

  const setText = (selector, value) => {
    const node = preview.querySelector(selector);

    if (node) {
      node.textContent = value;
    }
  };

  setText("[data-preview-layout]", draft.layout);
  setText("[data-preview-theme]", draft.theme);
  setText("[data-preview-name]", draft.restaurantName);
  setText("[data-preview-slogan]", draft.slogan);
  setText("[data-preview-description]", draft.description);
  setText("[data-preview-footer-headline]", draft.footer.headline || "Desenvolvido por INOVAS Food");
  setText(
    "[data-preview-footer-description]",
    draft.footer.description || "Plataforma profissional para restaurantes"
  );
};

const renderRestaurantAppearancePreview = () => {
  const draft = getRestaurantSettingsAppearancePreviewDraft();

  return `
    <div
      class="admin-site-appearance-preview uses-gradient"
      data-site-appearance-preview
      data-preview-layout="${escapeHtml(draft.layout.toLowerCase())}"
      data-preview-theme="${escapeHtml(draft.theme.toLowerCase())}"
      style="--preview-primary:${escapeHtml(draft.primaryColor)};--preview-secondary:${escapeHtml(draft.secondaryColor)};--preview-accent:${escapeHtml(draft.accentColor)};--preview-gradient-start:${escapeHtml(draft.gradientStart)};--preview-gradient-end:${escapeHtml(draft.gradientEnd)};"
    >
      <div class="admin-site-preview-hero">
        <img src="${escapeHtml(draft.bannerUrl)}" alt="Previa do banner público" data-preview-banner loading="lazy" />
        <div>
          <span data-preview-layout>${escapeHtml(draft.layout)}</span>
          <strong data-preview-name>${escapeHtml(draft.restaurantName)}</strong>
          <small data-preview-slogan>${escapeHtml(draft.slogan)}</small>
        </div>
      </div>
      <div class="admin-site-preview-body">
        <img src="${escapeHtml(draft.logoUrl)}" alt="Previa do logo público" data-preview-logo loading="lazy" />
        <p data-preview-description>${escapeHtml(draft.description)}</p>
        <div class="admin-site-preview-swatches" aria-label="Paleta configurada">
          <span style="background:${escapeHtml(draft.primaryColor)}"></span>
          <span style="background:${escapeHtml(draft.secondaryColor)}"></span>
          <span style="background:${escapeHtml(draft.accentColor)}"></span>
        </div>
        <div class="admin-site-preview-theme">
          <span>Tema</span>
          <strong data-preview-theme>${escapeHtml(draft.theme)}</strong>
        </div>
      </div>
      <footer class="admin-site-preview-footer">
        <strong data-preview-footer-headline>${escapeHtml(draft.footer.headline || "Desenvolvido por INOVAS Food")}</strong>
        <span data-preview-footer-description>${escapeHtml(draft.footer.description || "Plataforma profissional para restaurantes")}</span>
      </footer>
    </div>
  `;
};

// ===================== Configurações do site (esboço "Configurações do site") =====================
const SITE_SETTINGS_TABS = Object.freeze([
  { key: "identity", label: "Identidade", title: "Identidade", text: "Nome, descrição, logo e banner do seu restaurante." },
  { key: "appearance", label: "Aparência", title: "Aparência", text: "Estilo, cores e tema do site público." },
  { key: "address", label: "Endereço do site", title: "Endereço do site", text: "Onde seus clientes acessam o cardápio." },
  { key: "hours", label: "Funcionamento", title: "Funcionamento", text: "Horários e regras para receber pedidos." },
  { key: "delivery", label: "Entrega e retirada", title: "Entrega e retirada", text: "Área atendida, taxas e retirada no balcão." },
  { key: "contact", label: "Contato e redes", title: "Contato e redes", text: "Como o cliente fala com você." },
  { key: "seo", label: "Google e compartilhamento", title: "Google e compartilhamento", text: "Como o site aparece em buscas e links." },
  { key: "payments", label: "Pagamentos e repasses", title: "Pagamentos e repasses", text: "Pagamento online no site (Pix, cartão e vale), taxas e a conta bancária que recebe os repasses." },
  { key: "channels", label: "Integrações", title: "iFood, 99Food e Uber Eats", text: "Receba os pedidos das plataformas no mesmo Gestor. Sem taxa da INOVAS." },
  { key: "fiscal", label: "Nota fiscal", title: "Nota fiscal (NFC-e)", text: "Dados para emitir a nota do consumidor sozinha quando o pedido é entregue ou retirado." },
  { key: "addons", label: "Plano e adicionais", title: "Plano e adicionais", text: "Recursos extras que você liga e desliga quando quiser. O valor entra na sua mensalidade." },
]);
const SITE_SETTINGS_PALETTES = Object.freeze([
  { key: "tokyo", label: "Tokyo (padrão)", colors: ["#F97316", "#0F141F", "#FBBF24"] },
  { key: "rubi", label: "Rubi", colors: ["#E11D48", "#1A0F12", "#F59E0B"] },
  { key: "jade", label: "Jade", colors: ["#10B981", "#0B1512", "#FDE68A"] },
  { key: "dourado", label: "Dourado", colors: ["#C8A15A", "#14110C", "#F3E3C3"] },
  { key: "oceano", label: "Oceano", colors: ["#3B82F6", "#0B1220", "#93C5FD"] },
]);
const SITE_SETTINGS_LAYOUT_INFO = Object.freeze({
  PREMIUM: { label: "Premium", text: "Visual escuro e sofisticado, fotos grandes e acabamento de destaque." },
  MODERN: { label: "Moderno", text: "Banner grande, categorias na horizontal e cards modernos." },
  CATALOGO: { label: "Catálogo", text: "Menu lateral, produtos em lista e navegação rápida." },
});

const gxSetField = ({ label, field, value = "", type = "text", step = "", placeholder = "", prefix = "", suffix = "", counter = 0, disabled = false, wide = false, inputmode = "" }) => `
  <label class="gx-set-field${wide ? " is-wide" : ""}">
    <span class="gx-set-field-label">${escapeHtml(label)}${counter ? `<small data-gx-set-count="${escapeHtml(field)}" data-max="${counter}">${String(value || "").length}/${counter}</small>` : ""}</span>
    <span class="gx-set-input${prefix ? " has-prefix" : ""}${suffix ? " has-suffix" : ""}">
      ${prefix ? `<i>${escapeHtml(prefix)}</i>` : ""}
      <input type="${escapeHtml(type)}" ${step ? `step="${escapeHtml(step)}"` : ""} ${inputmode ? `inputmode="${escapeHtml(inputmode)}"` : ""} data-restaurant-settings-field="${escapeHtml(field)}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" ${disabled ? "disabled" : ""} />
      ${suffix ? `<b>${escapeHtml(suffix)}</b>` : ""}
    </span>
  </label>`;

const gxSetTextarea = ({ label, field, value = "", placeholder = "", counter = 0, help = "", disabled = false }) => `
  <label class="gx-set-field is-wide">
    <span class="gx-set-field-label">${escapeHtml(label)}${counter ? `<small data-gx-set-count="${escapeHtml(field)}" data-max="${counter}">${String(value || "").length}/${counter}</small>` : ""}</span>
    <textarea class="gx-set-textarea" rows="3" data-restaurant-settings-field="${escapeHtml(field)}" placeholder="${escapeHtml(placeholder)}" ${disabled ? "disabled" : ""}>${escapeHtml(value)}</textarea>
    ${help ? `<small class="gx-set-help">${escapeHtml(help)}</small>` : ""}
  </label>`;

const gxSetSwitch = ({ field, checked, disabled = false, label = "" }) => `
  <label class="gx-set-switch" ${label ? `aria-label="${escapeHtml(label)}"` : ""}>
    <input type="checkbox" data-restaurant-settings-field="${escapeHtml(field)}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""} />
    <span aria-hidden="true"></span>
  </label>`;

const gxSetToggleRow = ({ title, text, field, checked, disabled }) => `
  <div class="gx-set-toggle-row">
    <div><strong>${escapeHtml(title)}</strong><span>${escapeHtml(text)}</span></div>
    ${gxSetSwitch({ field, checked, disabled, label: title })}
  </div>`;

const gxSetCard = (title, text, body, extra = "") => `
  <article class="gx-set-card">
    <header class="gx-set-card-head">
      <div><h3>${escapeHtml(title)}</h3>${text ? `<p>${escapeHtml(text)}</p>` : ""}</div>
      ${extra}
    </header>
    ${body}
  </article>`;

const gxSetFileName = (url) => {
  const value = String(url || "").trim();
  if (!value) return "Nenhuma imagem";
  if (value.startsWith("data:")) return "Imagem enviada";
  return value.split("?")[0].split("/").filter(Boolean).pop() || value;
};

const gxSetImageRow = ({ label, field, value, hint, isBanner, disabled }) => `
  <div class="gx-set-image-row">
    <span class="gx-set-thumb${isBanner ? " is-banner" : ""}">
      ${value ? `<img src="${escapeHtml(resolveAdminAssetUrl(value))}" alt="" data-gx-set-thumb="${escapeHtml(field)}" />` : `<em>${isBanner ? "16:6" : "Logo"}</em>`}
    </span>
    <div class="gx-set-image-copy">
      <strong>${escapeHtml(label)}</strong>
      <small data-gx-set-filename="${escapeHtml(field)}" data-hint="${escapeHtml(hint)}">${escapeHtml(gxSetFileName(value))} · ${escapeHtml(hint)}</small>
    </div>
    <button type="button" class="gx-set-btn" data-gx-set-swap="${escapeHtml(field)}" ${disabled ? "disabled" : ""}>Trocar</button>
    <div class="gx-set-image-url" data-gx-set-url="${escapeHtml(field)}" hidden>
      ${gxSetField({ label: "Endereço da imagem", field, value, placeholder: "https://... ou ./site-images/arquivo.png", disabled })}
    </div>
  </div>`;

// Fundo do site escuro na prévia: usa a secundária só se ela for escura.
const getSitePreviewDarkBg = (hex) => {
  const match = String(hex || "").trim().match(/^#?([0-9a-f]{6})$/i);
  if (!match) return "#0f141f";
  const value = parseInt(match[1], 16);
  const channel = (shift) => {
    const c = ((value >> shift) & 255) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
  return luminance < 0.06 ? `#${match[1]}` : "#0f141f";
};

// Texto sobre a cor primária: branco ou escuro, o que tiver mais contraste.
const getSitePreviewInk = (hex) => {
  const match = String(hex || "").trim().match(/^#?([0-9a-f]{6})$/i);
  if (!match) return "#ffffff";
  const value = parseInt(match[1], 16);
  const channel = (shift) => {
    const c = ((value >> shift) & 255) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.0589 ? "#ffffff" : "#111827";
};

const renderSiteSettingsPreview = (draft, accessAddress) => {
  const theme = String(draft.siteTheme || "DARK").toUpperCase();
  return `
    <aside class="gx-set-preview" aria-label="Pré-visualização do site">
      <div class="gx-set-preview-head">
        <span>Pré-visualização</span>
        ${accessAddress.finalUrl ? `<a href="${escapeHtml(accessAddress.finalUrl)}" target="_blank" rel="noopener noreferrer">Abrir site</a>` : ""}
      </div>
      <div class="gx-set-phone" data-gx-set-phone data-theme="${theme === "LIGHT" ? "light" : "dark"}"
        style="--pink:${escapeHtml(getSitePreviewInk(draft.primaryColor))};--bgd:${escapeHtml(getSitePreviewDarkBg(draft.secondaryColor))};--p:${escapeHtml(draft.primaryColor || "#F97316")};--s:${escapeHtml(draft.secondaryColor || "#0F141F")};--a:${escapeHtml(draft.accentColor || "#FBBF24")}">
        <div class="gx-set-phone-top">
          <span class="gx-set-phone-logo">${draft.logoUrl ? `<img src="${escapeHtml(resolveAdminAssetUrl(draft.logoUrl))}" alt="" data-gx-prev="logo" />` : ""}</span>
          <strong data-gx-prev="name">${escapeHtml(draft.restaurantName || "Seu restaurante")}</strong>
          <i aria-hidden="true"></i>
        </div>
        <div class="gx-set-phone-banner" data-gx-prev="banner" style="${draft.bannerUrl ? `background-image:url('${escapeHtml(resolveAdminAssetUrl(draft.bannerUrl))}')` : ""}">
          <small data-gx-prev="slogan">${escapeHtml(draft.slogan || "")}</small>
          <strong data-gx-prev="name2">${escapeHtml(draft.restaurantName || "Seu restaurante")}</strong>
        </div>
        <p data-gx-prev="description">${escapeHtml(draft.description || "")}</p>
        <span class="gx-set-phone-cta">Ver cardápio</span>
        <div class="gx-set-phone-items"><span><i></i><b></b><em>R$ —</em></span><span><i></i><b></b><em>R$ —</em></span></div>
      </div>
      <small class="gx-set-preview-note">Atualiza enquanto você edita. Só vai para o site depois de salvar.</small>
    </aside>`;
};

const refreshSiteSettingsExtras = () => {
  const root = document.querySelector(".gx-set[data-restaurant-settings-root]");
  if (!root) return;
  const draft = getRestaurantSettingsDraft();
  const phone = root.querySelector("[data-gx-set-phone]");
  if (phone) {
    phone.style.setProperty("--p", draft.primaryColor || "#F97316");
    phone.style.setProperty("--s", draft.secondaryColor || "#0F141F");
    phone.style.setProperty("--bgd", getSitePreviewDarkBg(draft.secondaryColor));
    phone.style.setProperty("--pink", getSitePreviewInk(draft.primaryColor));
    phone.style.setProperty("--a", draft.accentColor || "#FBBF24");
    phone.dataset.theme = String(draft.siteTheme || "").toUpperCase() === "LIGHT" ? "light" : "dark";
    const setText = (key, value) => {
      const el = phone.querySelector(`[data-gx-prev="${key}"]`);
      if (el) el.textContent = value;
    };
    setText("name", draft.restaurantName || "Seu restaurante");
    setText("name2", draft.restaurantName || "Seu restaurante");
    setText("slogan", draft.slogan || "");
    setText("description", draft.description || "");
    const logo = phone.querySelector('[data-gx-prev="logo"]');
    if (logo && draft.logoUrl) logo.src = resolveAdminAssetUrl(draft.logoUrl);
    const banner = phone.querySelector('[data-gx-prev="banner"]');
    if (banner) banner.style.backgroundImage = draft.bannerUrl ? `url("${resolveAdminAssetUrl(draft.bannerUrl)}")` : "";
  }
  root.querySelectorAll("[data-gx-set-hex]").forEach((el) => {
    el.textContent = String(draft[el.dataset.gxSetHex] || "").toUpperCase();
  });
  root.querySelectorAll("[data-gx-set-count]").forEach((el) => {
    const input = root.querySelector(`[data-restaurant-settings-field="${el.dataset.gxSetCount}"]`);
    const length = String(input?.value || "").length;
    const max = Number(el.dataset.max || 0);
    el.textContent = `${length}/${max}`;
    el.classList.toggle("is-over", max > 0 && length > max);
  });
  const paletteKey = SITE_SETTINGS_PALETTES.find(
    (palette) =>
      palette.colors[0].toLowerCase() === String(draft.primaryColor || "").toLowerCase() &&
      palette.colors[1].toLowerCase() === String(draft.secondaryColor || "").toLowerCase() &&
      palette.colors[2].toLowerCase() === String(draft.accentColor || "").toLowerCase()
  )?.key;
  root.querySelectorAll("[data-gx-palette]").forEach((el) => el.classList.toggle("is-active", el.dataset.gxPalette === paletteKey));
  root.querySelectorAll("[data-gx-theme]").forEach((el) => {
    const active = el.dataset.gxTheme === String(draft.siteTheme || "").toUpperCase();
    el.classList.toggle("is-active", active);
    el.setAttribute("aria-pressed", String(active));
  });
  const google = root.querySelector("[data-gx-google]");
  if (google) {
    google.querySelector("[data-gx-google-title]").textContent =
      draft.seoTitle || [draft.restaurantName, draft.slogan].filter(Boolean).join(" | ") || "Seu restaurante";
    google.querySelector("[data-gx-google-desc]").textContent = draft.seoDescription || draft.description || "";
  }
  ["logoUrl", "bannerUrl", "seoShareImage"].forEach((field) => {
    const name = root.querySelector(`[data-gx-set-filename="${field}"]`);
    if (name) name.textContent = `${gxSetFileName(draft[field])}${name.dataset.hint ? ` · ${name.dataset.hint}` : ""}`;
    const thumb = root.querySelector(`[data-gx-set-thumb="${field}"]`);
    if (thumb && draft[field]) thumb.src = resolveAdminAssetUrl(draft[field]);
  });
  const baseline = adminState.siteSettingsBaseline || "";
  const dirty = Boolean(baseline) && JSON.stringify(readRestaurantSettingsDraftFromDom()) !== baseline;
  const status = root.querySelector("[data-gx-set-status]");
  if (status) {
    status.classList.toggle("is-dirty", dirty);
    status.textContent = dirty ? "Alterações não salvas" : "Tudo salvo";
  }
};

// ---------- Configurações > Pagamentos e repasses ----------
const PAYMENT_BANKS = Object.freeze([
  ["001", "Banco do Brasil"], ["033", "Santander"], ["104", "Caixa Econômica"], ["237", "Bradesco"],
  ["341", "Itaú"], ["260", "Nubank"], ["077", "Inter"], ["336", "C6 Bank"], ["290", "PagBank"],
  ["323", "Mercado Pago"], ["380", "PicPay"], ["197", "Stone"], ["748", "Sicredi"], ["756", "Sicoob"],
  ["212", "Banco Original"], ["422", "Safra"], ["461", "Asaas"],
]);
const PAYMENT_STATUS_INFO = {
  NOT_SUBMITTED: ["Conta não cadastrada", "is-bad"],
  PENDING: ["Em análise", "is-warn"],
  ACTIVE: ["Ativa para receber", "is-ok"],
  REFUSED: ["Recusada — revise os dados", "is-bad"],
};
const paymentSettingsState = { data: null, loading: false, saving: false, message: "", tone: "success", editingBank: false, simulateCents: 10000, bankDraft: {} };

const formatFeeLabel = (fee) => {
  if (!fee) return "A confirmar";
  const percent = (fee.percentBps / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return fee.fixedCents ? `${percent}% + ${formatMoney(fee.fixedCents / 100)}` : `${percent}%`;
};
const feeCentsFor = (fee, amountCents) =>
  fee ? Math.round((amountCents * fee.percentBps) / 10000) + fee.fixedCents : null;

const platformBps = (data, methodId) => Number(data?.platformFeesBps?.[methodId] ?? 0);
const formatBpsLabel = (bps) =>
  bps ? `${(bps / 100).toLocaleString("pt-BR", { minimumFractionDigits: bps % 100 ? 1 : 0, maximumFractionDigits: 2 })}%` : "sem taxa";
const formatPlatformFee = (data, methodId) => {
  if (methodId) return formatBpsLabel(platformBps(data, methodId));
  const fees = data?.platformFeesBps || {};
  return fees.pix ? formatBpsLabel(fees.credit_card) : `${formatBpsLabel(fees.credit_card)} em cartão e vale (Pix sem taxa)`;
};
const renderFeeRow = (method, amountCents, data) => {
  const fee = feeCentsFor(method.fee, amountCents);
  const platform = Math.round((amountCents * platformBps(data, method.id)) / 10000);
  return `<tr>
    <td>${escapeHtml(method.shortLabel)}</td>
    <td>${fee === null ? "A confirmar" : `${escapeHtml(formatFeeLabel(method.fee))} · − ${escapeHtml(formatMoney(fee / 100))}`}</td>
    <td>${platform ? `${escapeHtml(formatPlatformFee(data, method.id))} · − ${escapeHtml(formatMoney(platform / 100))}` : "Sem taxa"}</td>
    <td><strong>${fee === null ? `até ${escapeHtml(formatMoney((amountCents - platform) / 100))}` : escapeHtml(formatMoney((amountCents - fee - platform) / 100))}</strong></td>
  </tr>`;
};

// ---------- Configurações > Nota fiscal (NFC-e) ----------
const fiscalState = { loading: false, saving: false, data: null, message: "", tone: "" };
const FISCAL_INVOICE_STATUS = {
  AUTHORIZED: ["Autorizada", "is-ok"],
  PROCESSING: ["Processando", "is-warn"],
  REJECTED: ["Rejeitada", "is-bad"],
  ERROR: ["Erro", "is-bad"],
  CANCELED: ["Cancelada", "is-warn"],
};

// ---------- Aba NFC-e (Resultados > NFC-e) ----------
const fiscalListState = { loading: false, data: null, error: "", period: "today", filter: "all", query: "", selected: new Set(), openId: "", busy: false, notice: "" };
const FISCAL_ROW_STATE = {
  none: ["Sem nota", "is-none"],
  AUTHORIZED: ["Autorizada", "is-ok"],
  PROCESSING: ["Enviando…", "is-proc"],
  REJECTED: ["Rejeitada", "is-bad"],
  ERROR: ["Erro", "is-bad"],
  CANCELED: ["Cancelada", "is-warn"],
  SKIPPED: ["Não emitir", "is-skip"],
};
const fiscalRowState = (row) => {
  const status = row.invoice?.status;
  if (!status || status === "VOID") return "none";
  return status === "ERROR" ? "REJECTED" : status;
};
const fiscalFilterKey = (row) => {
  const state = fiscalRowState(row);
  return state === "AUTHORIZED" ? "ok" : state === "REJECTED" ? "bad" : state === "SKIPPED" ? "skip" : state === "CANCELED" ? "canceled" : state === "PROCESSING" ? "ok" : "none";
};
const fiscalOrigin = (row) => {
  const channel = String(row.channel || "").toLowerCase();
  if (channel.includes("ifood")) return ["iFood", "is-ifood"];
  if (channel.includes("99")) return ["99Food", "is-ifood"];
  if (channel.includes("uber")) return ["Uber Eats", "is-ifood"];
  if (channel.includes("keeta")) return ["Keeta", "is-ifood"];
  const mode = String(row.orderType || row.fulfillmentMode || "").toLowerCase();
  if (mode.includes("dining") || mode.includes("salao") || mode.includes("counter") || mode.includes("balcao")) return ["Salão/balcão", "is-salon"];
  return ["Site", "is-site"];
};
const fiscalCanSelect = (row) => ["none", "SKIPPED", "REJECTED"].includes(fiscalRowState(row)) && !/^cancelad/i.test(row.status);

const loadFiscalList = async () => {
  fiscalListState.loading = true;
  if (adminState.activeSection === "fiscal") renderModuleContent();
  try {
    fiscalListState.data = await fetchJson(`/api/admin/orders/fiscal-list?period=${encodeURIComponent(fiscalListState.period)}`);
    fiscalListState.error = "";
    const ids = new Set((fiscalListState.data.orders || []).filter(fiscalCanSelect).map((row) => row.id));
    fiscalListState.selected = new Set([...fiscalListState.selected].filter((id) => ids.has(id)));
  } catch (error) {
    if (error.status === 401) {
      redirectToLogin();
      return;
    }
    fiscalListState.error = error.message || "Não foi possível carregar as notas.";
  } finally {
    fiscalListState.loading = false;
    if (adminState.activeSection === "fiscal") renderModuleContent();
  }
};

const renderFiscalModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  if (!moduleRoot) return;
  const data = fiscalListState.data;
  if (!data) {
    if (!fiscalListState.loading && !fiscalListState.error) void loadFiscalList();
    moduleRoot.innerHTML = `<div class="gx-nf"><p class="gx-nf-muted">${escapeHtml(fiscalListState.error || "Carregando notas…")}</p></div>`;
    return;
  }
  const readiness = data.readiness || {};
  const rows = data.orders || [];
  const counts = { all: rows.length, none: 0, ok: 0, bad: 0, skip: 0, canceled: 0 };
  rows.forEach((row) => {
    counts[fiscalFilterKey(row)] += 1;
  });
  const authorized = rows.filter((row) => fiscalRowState(row) === "AUTHORIZED");
  const authorizedTotal = authorized.reduce((sum, row) => sum + Number(row.totalAmount || 0), 0);
  const q = fiscalListState.query.trim().toLowerCase();
  const visible = rows.filter(
    (row) =>
      (fiscalListState.filter === "all" || fiscalFilterKey(row) === fiscalListState.filter) &&
      (!q || `${row.publicId} ${row.customerName}`.toLowerCase().includes(q))
  );
  const busy = fiscalListState.busy || !readiness.ready ? "disabled" : "";
  const busySkip = fiscalListState.busy ? "disabled" : "";
  const actions = (row) => {
    const state = fiscalRowState(row);
    const id = escapeHtml(row.id);
    const out = [];
    if (/^cancelad/i.test(row.status) && state !== "AUTHORIZED" && state !== "CANCELED") return `<span class="gx-nf-muted">Pedido cancelado</span>`;
    if (state === "none" || state === "SKIPPED") out.push(`<button type="button" class="gx-nf-btn is-primary" data-nf-emit="${id}" ${busy}>Emitir</button>`);
    if (state === "none") out.push(`<button type="button" class="gx-nf-btn" data-nf-skip="${id}" ${busySkip}>Não emitir</button>`);
    if (state === "SKIPPED") out.push(`<button type="button" class="gx-nf-btn" data-nf-unskip="${id}" ${busySkip}>Desfazer</button>`);
    if (state === "REJECTED") out.push(`<button type="button" class="gx-nf-btn is-primary" data-nf-emit="${id}" ${busy}>Tentar de novo</button>`);
    if (state === "AUTHORIZED") {
      if (row.invoice?.danfeUrl) out.push(`<a class="gx-nf-btn" href="${escapeHtml(row.invoice.danfeUrl)}" target="_blank" rel="noopener noreferrer">Ver nota</a>`);
      out.push(`<button type="button" class="gx-nf-btn is-danger" data-nf-cancel="${id}" ${busySkip}>Cancelar</button>`);
    }
    return out.join("");
  };
  const status = (row) => {
    const state = fiscalRowState(row);
    const [label, tone] = FISCAL_ROW_STATE[state] || [state, "is-none"];
    const number = row.invoice?.number && ["AUTHORIZED", "CANCELED"].includes(state) ? ` · nº ${escapeHtml(row.invoice.number)}` : "";
    const note = state === "REJECTED" && row.invoice?.message ? `<small class="gx-nf-note">${escapeHtml(row.invoice.message)}</small>` : "";
    return `<span class="gx-nf-status ${tone}">${escapeHtml(label)}${number}</span>${note}`;
  };
  const time = (iso) => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  };
  const selectedRows = rows.filter((row) => fiscalListState.selected.has(row.id));
  const selectedTotal = selectedRows.reduce((sum, row) => sum + Number(row.totalAmount || 0), 0);
  const selectable = visible.filter(fiscalCanSelect);
  const allChecked = selectable.length > 0 && selectable.every((row) => fiscalListState.selected.has(row.id));

  moduleRoot.innerHTML = `
    <div class="gx-nf" data-nf-root>
      <header class="gx-nf-head">
        <div>
          <span class="gx-nf-crumb">Resultados / NFC-e</span>
          <h2>NFC-e</h2>
          <p>Notas fiscais dos seus pedidos. Escolha o que emitir ou deixe automático.</p>
        </div>
        <div class="gx-nf-mode">
          <div><b>Como emitir</b><small>${readiness.autoEmit ? "A nota sai sozinha quando o pedido é entregue ou retirado." : "Nenhuma nota sai sozinha: você escolhe aqui quais emitir."}</small></div>
          <div class="gx-nf-seg" role="group" aria-label="Modo de emissão">
            <button type="button" class="${readiness.autoEmit ? "is-on" : ""}" data-nf-mode="auto" aria-pressed="${readiness.autoEmit ? "true" : "false"}" ${busySkip}>Automático</button>
            <button type="button" class="${readiness.autoEmit ? "" : "is-on"}" data-nf-mode="manual" aria-pressed="${readiness.autoEmit ? "false" : "true"}" ${busySkip}>Eu escolho</button>
          </div>
        </div>
      </header>
      ${
        readiness.ready
          ? readiness.environment === "homologacao"
            ? `<p class="gx-nf-banner is-info">Ambiente de <b>homologação</b>: as notas são de teste, sem valor fiscal.</p>`
            : ""
          : `<div class="gx-nf-banner is-warn" data-nf-blockers><b>A emissão ainda não está liberada.</b> ${escapeHtml((readiness.blockers || []).join(" "))} <a href="/admin/?section=settings&tab=fiscal">Abrir Configurações › Nota fiscal</a></div>`
      }
      ${fiscalListState.notice ? `<div class="gx-nf-banner is-ok" role="status" data-nf-notice>${escapeHtml(fiscalListState.notice)}</div>` : ""}
      <section class="gx-nf-kpis">
        <article class="is-ok"><span>Notas emitidas</span><strong data-nf-kpi="ok">${authorized.length}</strong><small>${escapeHtml(formatMoney(authorizedTotal))}</small></article>
        <article class="is-warn"><span>Pedidos sem nota</span><strong data-nf-kpi="none">${counts.none}</strong><small>aguardando você</small></article>
        <article class="is-bad"><span>Rejeitadas</span><strong data-nf-kpi="bad">${counts.bad}</strong><small>precisam de atenção</small></article>
        <article><span>Não emitir</span><strong data-nf-kpi="skip">${counts.skip}</strong><small>marcados por você</small></article>
      </section>
      <section class="gx-nf-card">
        <div class="gx-nf-tools">
          <select class="gx-nf-period" data-nf-period aria-label="Período">
            ${[["today", "Hoje"], ["yesterday", "Ontem"], ["7d", "Últimos 7 dias"], ["month", "Este mês"]].map(([key, label]) => `<option value="${key}" ${fiscalListState.period === key ? "selected" : ""}>${label}</option>`).join("")}
          </select>
          <div class="gx-nf-chips" role="group" aria-label="Filtrar">
            ${[["all", "Todos"], ["none", "Sem nota"], ["ok", "Autorizadas"], ["bad", "Rejeitadas"], ["skip", "Não emitir"], ["canceled", "Canceladas"]]
              .map(([key, label]) => `<button type="button" class="${fiscalListState.filter === key ? "is-on" : ""}" data-nf-filter="${key}" aria-pressed="${fiscalListState.filter === key}">${label}<i>${counts[key] || 0}</i></button>`)
              .join("")}
          </div>
          <label class="gx-nf-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Buscar pedido ou cliente" value="${escapeHtml(fiscalListState.query)}" data-nf-search aria-label="Buscar pedido ou cliente" /></label>
        </div>
        ${
          fiscalListState.loading && !rows.length
            ? `<p class="gx-nf-empty">Carregando…</p>`
            : visible.length
              ? `<div class="gx-nf-table" role="table" aria-label="Pedidos e notas">
                  <div class="gx-nf-tr is-head" role="row">
                    <span role="columnheader"><input type="checkbox" data-nf-all ${allChecked ? "checked" : ""} ${selectable.length ? "" : "disabled"} aria-label="Selecionar todos" /></span>
                    <span role="columnheader">Pedido</span><span role="columnheader">Origem</span><span role="columnheader">Pagamento</span><span role="columnheader">Valor</span><span role="columnheader">Nota fiscal</span><span role="columnheader" class="is-right">Ações</span>
                  </div>
                  ${visible
                    .map((row) => {
                      const [origin, originTone] = fiscalOrigin(row);
                      const checked = fiscalListState.selected.has(row.id);
                      return `<div class="gx-nf-tr${checked ? " is-selected" : ""}" role="row" data-nf-row="${escapeHtml(row.id)}">
                        <span role="cell"><input type="checkbox" data-nf-check="${escapeHtml(row.id)}" ${checked ? "checked" : ""} ${fiscalCanSelect(row) ? "" : "disabled"} aria-label="Selecionar pedido ${escapeHtml(row.publicId)}" /></span>
                        <span role="cell" class="gx-nf-order"><b>#${escapeHtml(row.publicId)} · ${escapeHtml(row.customerName || "Cliente")}</b><small>${escapeHtml(time(row.createdAt))}${/^cancelad/i.test(row.status) ? " · pedido cancelado" : ""}</small></span>
                        <span role="cell"><span class="gx-nf-origin ${originTone}">${escapeHtml(origin)}</span></span>
                        <span role="cell" class="gx-nf-pay">${escapeHtml(getOrderPaymentLabel(row))}</span>
                        <span role="cell" class="gx-nf-money">${escapeHtml(formatMoney(row.totalAmount || 0))}</span>
                        <span role="cell">${status(row)}</span>
                        <span role="cell" class="gx-nf-actions">${actions(row)}</span>
                      </div>`;
                    })
                    .join("")}
                </div>`
              : `<p class="gx-nf-empty">Nenhum pedido neste filtro e período.</p>`
        }
      </section>
      <p class="gx-nf-muted">Pedido cancelado tem a nota cancelada sozinha. “Não emitir” fica registrado e pode ser desfeito.</p>
      <div class="gx-nf-bulk${selectedRows.length ? " is-on" : ""}" data-nf-bulk aria-hidden="${selectedRows.length ? "false" : "true"}">
        <span>${selectedRows.length} ${selectedRows.length === 1 ? "pedido selecionado" : "pedidos selecionados"} · ${escapeHtml(formatMoney(selectedTotal))}</span>
        <button type="button" class="gx-nf-btn is-primary" data-nf-bulk-emit ${busy}>Emitir notas</button>
        <button type="button" class="gx-nf-btn" data-nf-bulk-skip ${busySkip}>Não emitir</button>
        <button type="button" class="gx-nf-btn" data-nf-bulk-clear>Limpar</button>
      </div>
    </div>`;
};

const runFiscalAction = async (request, success) => {
  fiscalListState.busy = true;
  fiscalListState.notice = "";
  renderModuleContent();
  try {
    const payload = await request();
    fiscalListState.notice = typeof success === "function" ? success(payload) : success;
    fiscalListState.selected.clear();
  } catch (error) {
    fiscalListState.notice = error.message || "Não foi possível concluir.";
  } finally {
    fiscalListState.busy = false;
    await loadFiscalList();
  }
};
const postFiscal = (action, body) => fetchJson(`/api/admin/orders/${action}`, { method: "POST", body: JSON.stringify(body) });
const summarizeBulk = (payload, verb) => {
  const results = payload?.results || [];
  const ok = results.filter((entry) => entry.ok && (verb !== "emit" || entry.invoice?.status === "AUTHORIZED")).length;
  const failed = results.length - ok;
  return `${ok} ${ok === 1 ? "nota" : "notas"} ${verb === "emit" ? (ok === 1 ? "autorizada" : "autorizadas") : "marcadas para não emitir"}${failed ? ` · ${failed} com problema` : ""}.`;
};

document.addEventListener("click", (event) => {
  if (adminState.activeSection !== "fiscal") return;
  const target = event.target;
  const mode = target.closest?.("[data-nf-mode]");
  if (mode) {
    const autoEmit = mode.dataset.nfMode === "auto";
    void runFiscalAction(
      () => fetchJson("/api/admin/settings/fiscal-save", { method: "POST", body: JSON.stringify({ autoEmit }) }),
      autoEmit ? "Emissão automática ligada." : "Agora você escolhe quais notas emitir."
    );
    return;
  }
  const filter = target.closest?.("[data-nf-filter]");
  if (filter) {
    fiscalListState.filter = filter.dataset.nfFilter;
    renderModuleContent();
    return;
  }
  if (target.matches?.("[data-nf-all]")) {
    const rows = (fiscalListState.data?.orders || []).filter(fiscalCanSelect);
    rows.forEach((row) => (target.checked ? fiscalListState.selected.add(row.id) : fiscalListState.selected.delete(row.id)));
    renderModuleContent();
    return;
  }
  const check = target.closest?.("[data-nf-check]");
  if (check) {
    if (check.checked) fiscalListState.selected.add(check.dataset.nfCheck);
    else fiscalListState.selected.delete(check.dataset.nfCheck);
    renderModuleContent();
    return;
  }
  const emit = target.closest?.("[data-nf-emit]");
  if (emit) {
    void runFiscalAction(() => postFiscal("invoice-emit", { orderId: emit.dataset.nfEmit }), (payload) =>
      payload?.invoice?.status === "AUTHORIZED" ? "Nota autorizada." : payload?.invoice?.message || "A Sefaz não autorizou a nota."
    );
    return;
  }
  const skip = target.closest?.("[data-nf-skip]");
  if (skip) {
    void runFiscalAction(() => postFiscal("invoice-skip", { orderId: skip.dataset.nfSkip }), "Marcado para não emitir.");
    return;
  }
  const unskip = target.closest?.("[data-nf-unskip]");
  if (unskip) {
    void runFiscalAction(() => postFiscal("invoice-unskip", { orderId: unskip.dataset.nfUnskip }), "Marcação desfeita.");
    return;
  }
  const cancel = target.closest?.("[data-nf-cancel]");
  if (cancel) {
    const reason = window.prompt("Motivo do cancelamento da nota (mínimo 15 letras):", "Cancelamento a pedido do cliente") || "";
    if (reason.trim().length < 15) return;
    void runFiscalAction(() => postFiscal("invoice-cancel", { orderId: cancel.dataset.nfCancel, reason }), (payload) =>
      payload?.canceled ? "Nota cancelada." : payload?.message || "Não foi possível cancelar a nota."
    );
    return;
  }
  if (target.closest?.("[data-nf-bulk-emit]")) {
    const orderIds = [...fiscalListState.selected];
    void runFiscalAction(() => postFiscal("invoice-emit", { orderIds }), (payload) => summarizeBulk(payload, "emit"));
    return;
  }
  if (target.closest?.("[data-nf-bulk-skip]")) {
    const orderIds = [...fiscalListState.selected];
    void runFiscalAction(() => postFiscal("invoice-skip", { orderIds }), (payload) => summarizeBulk(payload, "skip"));
    return;
  }
  if (target.closest?.("[data-nf-bulk-clear]")) {
    fiscalListState.selected.clear();
    renderModuleContent();
  }
});

document.addEventListener("change", (event) => {
  if (adminState.activeSection !== "fiscal") return;
  const period = event.target.closest?.("[data-nf-period]");
  if (period) {
    fiscalListState.period = period.value;
    fiscalListState.selected.clear();
    void loadFiscalList();
  }
});

document.addEventListener("input", (event) => {
  if (adminState.activeSection !== "fiscal") return;
  const search = event.target.closest?.("[data-nf-search]");
  if (!search) return;
  fiscalListState.query = search.value;
  const caret = search.selectionStart;
  renderModuleContent();
  const next = document.querySelector("[data-nf-search]");
  if (next) {
    next.focus();
    next.setSelectionRange(caret, caret);
  }
});

// ===================== Configurações > Plano e adicionais =====================
// O dono liga e desliga os adicionais do plano. Regras (lib/plan-addons.cjs):
// ligou no meio do mês = paga o mês inteiro; desligou = funciona até o fim do
// mês pago e não cobra o seguinte; religou no mesmo mês = sem custo extra.
const addonsState = { loading: false, busy: false, data: null, message: "", tone: "", pending: null, highlight: "" };
const ADDON_ICON_PATHS = Object.freeze({
  chef: "M6 13.9A4 4 0 017.5 6a5 5 0 019 0A4 4 0 0118 13.9V20H6z M6 17h12",
  scale: "M12 3v18 M5 21h14 M6 7h12 M6 7l-3 7a3 3 0 006 0z M18 7l-3 7a3 3 0 006 0z",
  qr: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M20 14v.01 M14 20h.01 M17 20h4v-3",
  chat: "M21 12a8 8 0 01-11.7 7.1L4 20l1-4.6A8 8 0 1121 12z M8.5 10.5h7 M8.5 13.5h4",
  gift: "M3 8h18v4H3z M5 12v8h14v-8 M12 8v12 M12 8S10.5 3 8 4.5 9.5 8 12 8z M12 8s1.5-5 4-3.5S14.5 8 12 8z",
  sheet: "M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8z M14 3v5h5 M9 13h6 M9 17h6 M9 9h2",
  truck: "M3 6h11v10H3z M14 10h4l3 3v3h-7 M7 20a2 2 0 100-4 2 2 0 000 4z M17 20a2 2 0 100-4 2 2 0 000 4z",
  star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z",
  chart: "M3 20h18 M6 16l4-5 3 3 5-7",
  receipt: "M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z M9 8h6 M9 12h6 M9 16h3",
  people: "M9 12a4 4 0 100-8 4 4 0 000 8z M2 21a7 7 0 0114 0 M16 4a4 4 0 010 8 M22 21a7 7 0 00-5-6.7",
  clock: "M12 22a10 10 0 100-20 10 10 0 000 20z M12 7v5l3 2",
  check: "M20 6L9 17l-5-5",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18z M3 12h18 M12 3a14 14 0 010 18 M12 3a14 14 0 000 18",
});
const addonIcon = (name, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ADDON_ICON_PATHS[name] || ADDON_ICON_PATHS.chef}"/></svg>`;
const addonBrl = (cents) => (Number(cents || 0) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const addonDay = (value) => (/^\d{4}-\d{2}-\d{2}/.test(String(value || "")) ? String(value).slice(0, 10).split("-").reverse().join("/") : "");
const addonMonthEnd = (today) => {
  const [year, month] = String(today || "").split("-").map(Number);
  if (!year) return "";
  return addonDay(`${year}-${String(month).padStart(2, "0")}-${String(new Date(Date.UTC(year, month, 0)).getUTCDate()).padStart(2, "0")}`);
};
const addonMonthName = (today) =>
  ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][Number(String(today || "").slice(5, 7)) - 1] || "este mês";
const addonNextFirst = (today) => {
  const [year, month] = String(today || "").split("-").map(Number);
  if (!year) return "dia 01";
  return month === 12 ? `01/01/${year + 1}` : `01/${String(month + 1).padStart(2, "0")}`;
};

const loadAddonsSettings = async () => {
  addonsState.loading = true;
  try {
    const payload = await fetchJson("/api/admin/settings/addons");
    addonsState.data = payload.data || payload;
  } catch (error) {
    addonsState.message = error.message || "Não foi possível carregar os adicionais.";
    addonsState.tone = "error";
  } finally {
    addonsState.loading = false;
    renderAddonsInto();
  }
};

// Mensalidade do próximo dia 01: plano + domínio + adicionais ligados − desconto.
const addonsNextTotal = (data) => data.monthlyValueCents;

const renderAddonCard = (addon, data) => {
  const today = data.today;
  const pill = {
    on: '<span class="gx-addon-pill is-on">Ligado</span>',
    ending: `<span class="gx-addon-pill is-ending">Desliga em ${escapeHtml(addonNextFirst(today))}</span>`,
    gift: '<span class="gx-addon-pill is-gift">Cortesia INOVAS</span>',
    included: '<span class="gx-addon-pill is-on">Incluso no plano</span>',
    off: '<span class="gx-addon-pill">Desligado</span>',
  }[addon.state] || "";
  let note = "";
  if (addon.state === "ending") {
    note = `<div class="gx-addon-note is-warn">${addonIcon("clock", 16)}<span>Funciona até ${escapeHtml(addonMonthEnd(today))} e não é cobrado no mês seguinte.</span><button type="button" data-addon-keep="${escapeHtml(addon.key)}">Manter ligado</button></div>`;
  } else if (addon.state === "gift") {
    note = `<div class="gx-addon-note is-gift">${addonIcon("gift", 16)}<span>Grátis ${addon.giftUntil ? `até ${escapeHtml(addonDay(addon.giftUntil))}` : "por tempo indeterminado"}, presente da INOVAS. ${addon.giftUntil ? `Depois disso, você escolhe se continua por ${escapeHtml(addonBrl(addon.priceCents))}/mês.` : ""}</span></div>`;
  } else if (addon.state === "on" && addon.since && addon.since.slice(0, 7) === String(today).slice(0, 7)) {
    note = `<div class="gx-addon-note is-ok">${addonIcon("check", 16)}<span>Ligado em ${escapeHtml(addonDay(addon.since))}. ${addon.since === today ? `O mês de ${escapeHtml(addonMonthName(today))} inteiro (${escapeHtml(addonBrl(addon.priceCents))}) já entrou no seu extrato.` : ""}</span></div>`;
  }
  const price =
    addon.state === "gift" ? `<s>${escapeHtml(addonBrl(addon.priceCents))}</s> R$ 0,00`
      : addon.state === "included" ? "Incluso"
      : `+ ${escapeHtml(addonBrl(addon.priceCents))}`;
  const busy = addonsState.busy ? "disabled" : "";
  const control =
    addon.state === "gift" || addon.state === "included"
      ? `<span class="gx-addon-switch is-${addon.state} is-on" aria-hidden="true"></span>`
      : addon.who !== "owner" && addon.state === "off"
        ? '<span class="gx-addon-only">Peça à INOVAS</span>'
        : `<button type="button" role="switch" aria-checked="${addon.state === "on"}" aria-label="${escapeHtml(addon.name)}" class="gx-addon-switch ${addon.state === "on" ? "is-on" : addon.state === "ending" ? "is-on is-ending" : ""}" data-addon-switch="${escapeHtml(addon.key)}" ${busy}></button>`;
  return `<article class="gx-addon is-${escapeHtml(addon.state)}${addonsState.highlight === addon.key ? " is-highlight" : ""}" data-addon-card="${escapeHtml(addon.key)}">
    <span class="gx-addon-ic">${addonIcon(addon.icon)}</span>
    <div class="gx-addon-body"><div class="gx-addon-title"><strong>${escapeHtml(addon.name)}</strong>${pill}</div><p>${escapeHtml(addon.description)}</p>${addon.state === "on" && addon.since ? `<small>Ligado desde ${escapeHtml(addonDay(addon.since))}</small>` : ""}</div>
    <div class="gx-addon-side"><span class="gx-addon-price">${price}${addon.state === "included" ? "" : "<small> /mês</small>"}</span>${control}</div>
    ${note}
  </article>`;
};

const renderAddonsBody = () => {
  const data = addonsState.data;
  if (!data) {
    if (!addonsState.loading) void loadAddonsSettings();
    return `<p class="gx-pay-muted">${escapeHtml(addonsState.message || "Carregando adicionais…")}</p>`;
  }
  const feedback = addonsState.message
    ? `<div class="admin-feedback is-${escapeHtml(addonsState.tone || "success")}" role="status" data-addons-message>${escapeHtml(addonsState.message)}</div>`
    : "";
  const addons = data.addons || [];
  const groups = [...new Set(addons.map((addon) => addon.group))];
  return `${feedback}
    <p class="gx-addon-intro">Seu plano é o <strong>${escapeHtml(data.planName || "—")}</strong>. Ligue só o que o restaurante usa — dá para ligar e desligar quando quiser.</p>
    ${addons.length
      ? groups.map((group) => `<h4 class="gx-addon-group">${escapeHtml(group)}</h4><div class="gx-addon-list">${addons.filter((addon) => addon.group === group).map((addon) => renderAddonCard(addon, data)).join("")}</div>`).join("")
      : `<div class="gx-addon-empty">${addonIcon("star", 28)}<strong>Nenhum adicional disponível ainda</strong><span>Quando a INOVAS lançar novos recursos para o seu plano, eles aparecem aqui.</span></div>`}
    <h4 class="gx-addon-group">Feito pela equipe INOVAS</h4>
    <article class="gx-addon is-domain">
      <span class="gx-addon-ic">${addonIcon("globe")}</span>
      <div class="gx-addon-body"><div class="gx-addon-title"><strong>Domínio próprio</strong>${(data.otherAddons || []).some((entry) => /dom[ií]nio/i.test(entry.label)) ? '<span class="gx-addon-pill is-on">Ligado</span>' : ""}</div><p>Seu site num endereço só seu, como <b>seurestaurante.com.br</b>. O domínio fica no CNPJ do restaurante e a INOVAS faz toda a ligação. Peça pelo suporte.</p></div>
      <div class="gx-addon-side"><span class="gx-addon-price">+ R$ 49,00<small> /mês</small></span></div>
    </article>`;
};

const renderAddonsSummary = () => {
  const data = addonsState.data;
  if (!data) return "";
  const today = data.today;
  const lines = [`<div><span>Plano ${escapeHtml(data.planName || "")}</span><span>${escapeHtml(addonBrl(data.planMonthlyValueCents))}</span></div>`];
  (data.otherAddons || []).filter((entry) => entry.monthlyValueCents > 0).forEach((entry) => lines.push(`<div><span>+ ${escapeHtml(entry.label)}</span><span>${escapeHtml(addonBrl(entry.monthlyValueCents))}</span></div>`));
  (data.addons || []).filter((addon) => addon.state === "on").forEach((addon) => lines.push(`<div><span>+ ${escapeHtml(addon.name)}</span><span>${escapeHtml(addonBrl(addon.priceCents))}</span></div>`));
  (data.addons || []).filter((addon) => addon.state === "gift").forEach((addon) => lines.push(`<div class="is-gift"><span>${escapeHtml(addon.name)} · cortesia</span><span>R$ 0,00</span></div>`));
  (data.addons || []).filter((addon) => addon.state === "ending").forEach((addon) => lines.push(`<div class="is-dim"><span><s>${escapeHtml(addon.name)}</s> · desliga ${escapeHtml(addonNextFirst(today))}</span><span>R$ 0,00</span></div>`));
  if (data.discount) lines.push(`<div class="is-gift"><span>Desconto INOVAS (${data.discount.percent}%)</span><span>− ${escapeHtml(addonBrl(data.discount.valueCents))}</span></div>`);
  lines.push(`<div class="is-total"><span>Total em ${escapeHtml(addonNextFirst(today))}</span><span>${escapeHtml(addonBrl(addonsNextTotal(data)))}</span></div>`);
  return `<div class="gx-addon-sum">
    <div class="gx-addon-sum-top"><small>Mensalidade do próximo mês</small><strong data-addons-total>${escapeHtml(addonBrl(addonsNextTotal(data)))}</strong><span>Vence em ${escapeHtml(addonNextFirst(today))} · Plano ${escapeHtml(data.planName || "")}</span></div>
    <div class="gx-addon-sum-lines">${lines.join("")}</div>
    <div class="gx-addon-sum-rule"><strong>Como funciona a cobrança</strong><ul>
      <li><b>Ligou</b> no meio do mês? Paga o <b>mês inteiro</b>, sem valor quebrado.</li>
      <li><b>Desligou?</b> Continua funcionando até o fim do mês pago e <b>não é cobrado</b> no seguinte.</li>
      <li>Religou antes do fim do mês? <b>Sem custo extra.</b></li>
    </ul></div>
  </div>`;
};

const renderAddonsInto = () => {
  const slot = document.querySelector("[data-addons-slot]");
  if (slot) slot.innerHTML = renderAddonsBody();
  const aside = document.querySelector("[data-addons-summary]");
  if (aside) aside.innerHTML = renderAddonsSummary();
};

// Janela de confirmação (ligar mostra o valor bem grande; desligar explica até quando vale).
const closeAddonModal = () => document.querySelector("[data-addon-modal]")?.remove();
const openAddonModal = (addon, turnOn) => {
  closeAddonModal();
  const data = addonsState.data;
  const today = data.today;
  const now = addonsNextTotal(data);
  const after = turnOn ? now + addon.priceCents * 2 : now - addon.priceCents;
  const body = turnOn
    ? `<div class="gx-addon-modal-price"><b>+ ${escapeHtml(addonBrl(addon.priceCents))}</b><span>por mês, somado à sua mensalidade</span></div>
       <ol class="gx-addon-steps">
         <li><i>1</i><span>Liga <b>agora</b> e já pode usar hoje.</span></li>
         <li><i>2</i><span>O mês de ${escapeHtml(addonMonthName(today))} é cobrado <b>inteiro (${escapeHtml(addonBrl(addon.priceCents))})</b>, mesmo ligando hoje. Entra no seu extrato agora.</span></li>
         <li><i>3</i><span>A partir de ${escapeHtml(addonNextFirst(today))}, ${escapeHtml(addonBrl(addon.priceCents))} todo mês junto com a mensalidade.</span></li>
       </ol>
       <div class="gx-addon-cmp"><div><small>Mensalidade de ${escapeHtml(addonNextFirst(today))} hoje</small><b>${escapeHtml(addonBrl(now))}</b></div><div class="is-to"><small>Com ${escapeHtml(addon.name)}</small><b>${escapeHtml(addonBrl(now + addon.priceCents))}</b></div></div>
       <label class="gx-addon-confirm"><input type="checkbox" data-addon-agree /><span>Entendi o valor e quero ligar <b>${escapeHtml(addon.name)}</b>.</span></label>`
    : `<ol class="gx-addon-steps">
         <li><i>1</i><span>Continua funcionando <b>até ${escapeHtml(addonMonthEnd(today))}</b> — este mês já está pago.</span></li>
         <li><i>2</i><span>Em <b>${escapeHtml(addonNextFirst(today))}</b> desliga sozinho e <b>não é cobrado</b>.</span></li>
         <li><i>3</i><span>Mudou de ideia até lá? É só religar, <b>sem custo</b>.</span></li>
       </ol>
       <div class="gx-addon-cmp"><div><small>Mensalidade de ${escapeHtml(addonNextFirst(today))} hoje</small><b>${escapeHtml(addonBrl(now))}</b></div><div class="is-to"><small>Depois de desligar</small><b>${escapeHtml(addonBrl(after))}</b></div></div>`;
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="gx-addon-modal" data-addon-modal role="dialog" aria-modal="true" aria-labelledby="gx-addon-modal-title">
      <div class="gx-addon-modal-card">
        <div class="gx-addon-modal-head"><span class="gx-addon-ic ${turnOn ? "" : "is-warn"}">${addonIcon(turnOn ? addon.icon : "clock", 26)}</span><div><h3 id="gx-addon-modal-title">${turnOn ? "Ligar" : "Desligar"} ${escapeHtml(addon.name)}?</h3><p>${turnOn ? escapeHtml(addon.description) : "Antes de desligar, veja o que acontece:"}</p></div></div>
        ${body}
        <div class="gx-addon-modal-actions">
          <button type="button" class="gx-set-btn" data-addon-modal-cancel>${turnOn ? "Agora não" : "Manter ligado"}</button>
          <button type="button" class="gx-set-btn ${turnOn ? "is-primary" : "is-danger"}" data-addon-modal-go="${escapeHtml(addon.key)}" data-on="${turnOn}" ${turnOn ? "disabled" : ""}>${turnOn ? `Ligar por ${escapeHtml(addonBrl(addon.priceCents))}/mês` : `Desligar em ${escapeHtml(addonNextFirst(today))}`}</button>
        </div>
      </div>
    </div>`
  );
  document.querySelector("[data-addon-modal] [data-addon-modal-cancel]")?.focus();
};

const toggleAddon = async (addonKey, on) => {
  addonsState.busy = true;
  renderAddonsInto();
  try {
    const payload = await fetchJson("/api/admin/settings/addons-toggle", { method: "POST", body: JSON.stringify({ addonKey, on }) });
    addonsState.data = payload.data;
    const addon = (payload.data.addons || []).find((entry) => entry.key === addonKey);
    addonsState.message = on
      ? `${addon?.name || "Adicional"} ligado! Já pode usar.${payload.chargedCents ? ` ${addonBrl(payload.chargedCents)} lançado no extrato.` : ""}`
      : `${addon?.name || "Adicional"} funciona até ${addonMonthEnd(payload.data.today)} e não é cobrado no mês seguinte.`;
    addonsState.tone = "success";
  } catch (error) {
    addonsState.message = error.message || "Não foi possível concluir.";
    addonsState.tone = "error";
  } finally {
    addonsState.busy = false;
    renderAddonsInto();
  }
};

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const modal = target.closest("[data-addon-modal]");
  if (modal) {
    if (target.closest("[data-addon-modal-cancel]") || target === modal) return closeAddonModal();
    const go = target.closest("[data-addon-modal-go]");
    if (go && !go.disabled) {
      closeAddonModal();
      void toggleAddon(go.dataset.addonModalGo, go.dataset.on === "true");
    }
    return;
  }
  const keep = target.closest("[data-addon-keep]");
  if (keep) return void toggleAddon(keep.dataset.addonKeep, true);
  const sw = target.closest("[data-addon-switch]");
  if (!sw || sw.disabled) return;
  const addon = (addonsState.data?.addons || []).find((entry) => entry.key === sw.dataset.addonSwitch);
  if (!addon) return;
  if (addon.state === "ending") return void toggleAddon(addon.key, true);
  openAddonModal(addon, addon.state !== "on");
});
document.addEventListener("change", (event) => {
  const agree = event.target?.closest?.("[data-addon-agree]");
  if (!agree) return;
  const go = document.querySelector("[data-addon-modal] [data-addon-modal-go]");
  if (go) go.disabled = !agree.checked;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.querySelector("[data-addon-modal]")) closeAddonModal();
});

// Link de um adicional (ex.: /admin/?section=cozinha) com o recurso desligado:
// leva para Configurações › Plano e adicionais, com o cartão em destaque.
const redirectLockedAddonSection = async (section) => {
  try {
    const payload = await fetchJson("/api/admin/settings/addons");
    const data = payload.data || payload;
    const addon = (data.addons || []).find((entry) => {
      try {
        return new URL(entry.link || "", window.location.origin).searchParams.get("section") === section;
      } catch {
        return false;
      }
    });
    if (addon && !["on", "ending", "gift", "included"].includes(addon.state)) {
      window.location.replace(`/admin/?section=settings&tab=addons&addon=${encodeURIComponent(addon.key)}`);
    }
  } catch {
    // sem acesso às configurações: segue no painel
  }
};

const loadFiscalSettings = async () => {
  fiscalState.loading = true;
  try {
    fiscalState.data = await fetchJson("/api/admin/settings/fiscal");
  } catch (error) {
    fiscalState.message = error.message || "Não foi possível carregar a nota fiscal.";
    fiscalState.tone = "error";
  } finally {
    fiscalState.loading = false;
    renderFiscalInto();
  }
};

const renderFiscalBody = () => {
  const data = fiscalState.data;
  if (!data) {
    if (!fiscalState.loading) void loadFiscalSettings();
    return `<p class="gx-pay-muted">${escapeHtml(fiscalState.message || "Carregando nota fiscal…")}</p>`;
  }
  const readiness = data.readiness || {};
  const fiscal = readiness.fiscal || {};
  const busy = fiscalState.saving;
  const disabled = busy ? "disabled" : "";
  const feedback = fiscalState.message
    ? `<div class="admin-feedback is-${escapeHtml(fiscalState.tone)}" role="status" data-fiscal-message>${escapeHtml(fiscalState.message)}</div>`
    : "";
  const wrap = (label, control) =>
    `<label class="gx-set-field"><span class="gx-set-field-label">${escapeHtml(label)}</span><span class="gx-set-input">${control}</span></label>`;
  const field = (name, label, value, attrs = "") =>
    wrap(label, `<input data-fiscal-field="${name}" value="${escapeHtml(value ?? "")}" ${attrs} ${disabled} />`);
  const statusCard = gxSetCard(
    "Situação",
    readiness.ready
      ? `Tudo pronto. ${fiscal.autoEmit ? "A nota sai sozinha quando o pedido é entregue ou retirado." : "Emita pelo botão Nota fiscal de cada pedido."}`
      : "Ainda falta algo para emitir:",
    readiness.ready
      ? `<p class="gx-pay-muted">Ambiente: <strong>${readiness.environment === "producao" ? "Produção (vale de verdade)" : "Homologação (teste, sem valor fiscal)"}</strong>${fiscal.certificateExpiresAt ? ` · Certificado válido até ${escapeHtml(fiscal.certificateExpiresAt)}` : ""}</p>`
      : `<ul class="gx-fiscal-blockers" data-fiscal-blockers>${(readiness.blockers || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`,
    `<span class="gx-payout-status ${readiness.ready ? "is-ok" : "is-warn"}" data-fiscal-status>${readiness.ready ? "Pronta para emitir" : "Pendente"}</span>`
  );
  const companyCard = gxSetCard(
    "Dados da empresa",
    "Como estão no cartão CNPJ e na Sefaz. Em dúvida, confirme com o contador.",
    `<div class="gx-set-grid">
      ${field("legalName", "Razão social", fiscal.legalName, 'maxlength="160"')}
      ${field("cnpj", "CNPJ", fiscal.cnpj, 'inputmode="numeric" maxlength="18"')}
      ${field("stateRegistration", "Inscrição estadual", fiscal.stateRegistration, 'maxlength="20"')}
      ${wrap("Regime de impostos", `<select class="gx-fiscal-select" data-fiscal-field="crt" ${disabled}>
          ${[[1, "Simples Nacional"], [2, "Simples Nacional (excesso de sublimite)"], [3, "Regime normal (Presumido/Real)"]]
            .map(([value, label]) => `<option value="${value}" ${Number(fiscal.crt) === value ? "selected" : ""}>${label}</option>`)
            .join("")}
        </select>`)}
      ${field("series", "Série da NFC-e", fiscal.series || "1", 'inputmode="numeric" maxlength="3"')}
    </div>
    <label class="gx-fiscal-switch"><input type="checkbox" data-fiscal-field="autoEmit" ${fiscal.autoEmit !== false ? "checked" : ""} ${disabled} /> Emitir sozinho quando o pedido for entregue ou retirado</label>`
  );
  const sefazCard = gxSetCard(
    "Certificado digital e CSC",
    "O certificado A1 (.pfx) e o CSC vão direto para o serviço emissor e não ficam guardados na INOVAS.",
    `<div class="gx-set-grid">
      ${field("cscId", "ID do CSC (na Sefaz)", fiscal.cscId, 'inputmode="numeric" maxlength="6"')}
      ${wrap("CSC (código de segurança)", `<input type="password" autocomplete="off" data-fiscal-secret="cscToken" placeholder="${fiscal.companyRegistered ? "Já enviado · preencha só para trocar" : "Cole o CSC da Sefaz"}" ${disabled} />`)}
      ${wrap("Certificado A1 (.pfx)", `<input type="file" accept=".pfx,.p12,application/x-pkcs12" data-fiscal-certificate ${disabled} />`)}
      ${wrap("Senha do certificado", `<input type="password" autocomplete="off" data-fiscal-secret="certificatePassword" ${disabled} />`)}
    </div>
    ${readiness.providerActive ? "" : '<p class="gx-pay-warn">O envio do certificado e do CSC libera quando a INOVAS ativar o serviço emissor. Os outros dados já podem ser salvos.</p>'}`,
    `<span class="gx-payout-status ${fiscal.companyRegistered ? "is-ok" : "is-warn"}">${fiscal.companyRegistered ? "Enviado" : "Não enviado"}</span>`
  );
  const codesCard = gxSetCard(
    "Códigos dos produtos (NCM e CFOP)",
    "Padrão usado em todos os itens. Bebidas são reconhecidas pelo nome/categoria. O contador confere.",
    `<div class="gx-set-grid">
      ${field("ncmFood", "NCM de comidas", fiscal.ncmFood, 'inputmode="numeric" maxlength="8"')}
      ${field("ncmDrink", "NCM de bebidas", fiscal.ncmDrink, 'inputmode="numeric" maxlength="8"')}
      ${field("cfop", "CFOP", fiscal.cfop, 'inputmode="numeric" maxlength="4"')}
      ${field("icmsCst", "CSOSN/CST do ICMS", fiscal.icmsCst, 'inputmode="numeric" maxlength="3"')}
      ${field("pisCofinsCst", "CST de PIS/COFINS", fiscal.pisCofinsCst, 'inputmode="numeric" maxlength="2"')}
    </div>
    <div class="gx-set-actions"><button type="button" class="gx-set-btn is-primary" data-fiscal-action="save" ${disabled}>${busy ? "Salvando…" : "Salvar nota fiscal"}</button></div>`
  );
  const invoices = Array.isArray(data.invoices) ? data.invoices : [];
  const listCard = gxSetCard(
    "Últimas notas",
    invoices.length ? "" : "Nenhuma nota emitida ainda.",
    invoices.length
      ? `<div class="gx-fiscal-list" data-fiscal-invoices>${invoices
          .map((invoice) => {
            const [label, tone] = FISCAL_INVOICE_STATUS[invoice.status] || [invoice.status, "is-warn"];
            return `<div class="gx-fiscal-row"><span>Pedido ${escapeHtml(invoice.orderPublicId || invoice.orderId)}${invoice.number ? ` · NFC-e nº ${escapeHtml(invoice.number)}` : ""}</span><span>${escapeHtml(formatMoney((invoice.amountCents || 0) / 100))}</span><span class="gx-payout-status ${tone}">${escapeHtml(label)}</span>${invoice.danfeUrl ? `<a href="${escapeHtml(invoice.danfeUrl)}" target="_blank" rel="noopener noreferrer">Ver nota</a>` : `<small>${escapeHtml(invoice.message || "")}</small>`}</div>`;
          })
          .join("")}</div>`
      : ""
  );
  return `${feedback}${statusCard}${companyCard}${sefazCard}${codesCard}${listCard}`;
};

const renderFiscalInto = () => {
  const slot = document.querySelector("[data-fiscal-slot]");
  if (slot) slot.innerHTML = renderFiscalBody();
};

const readFileAsBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || "").replace(/^data:[^,]*,/, ""));
    reader.onerror = () => reject(new Error("Não foi possível ler o arquivo do certificado."));
    reader.readAsDataURL(file);
  });

document.addEventListener("click", async (event) => {
  const button = event.target.closest?.('[data-fiscal-action="save"]');
  if (!button) return;
  const slot = document.querySelector("[data-fiscal-slot]");
  if (!slot) return;
  const read = (name) => slot.querySelector(`[data-fiscal-field="${name}"]`);
  const body = {};
  ["legalName", "cnpj", "stateRegistration", "crt", "series", "cscId", "ncmFood", "ncmDrink", "cfop", "icmsCst", "pisCofinsCst"].forEach((name) => {
    const input = read(name);
    if (input) body[name] = String(input.value || "").trim();
  });
  body.autoEmit = Boolean(read("autoEmit")?.checked);
  const csc = slot.querySelector('[data-fiscal-secret="cscToken"]')?.value.trim();
  const password = slot.querySelector('[data-fiscal-secret="certificatePassword"]')?.value || "";
  const file = slot.querySelector("[data-fiscal-certificate]")?.files?.[0];
  fiscalState.saving = true;
  fiscalState.message = "";
  try {
    if (csc) body.cscToken = csc;
    if (file) {
      if (file.size > 80000) throw new Error("Arquivo do certificado grande demais. Use o certificado A1 (.pfx).");
      body.certificateBase64 = await readFileAsBase64(file);
      body.certificatePassword = password;
    }
    renderFiscalInto();
    const payload = await fetchJson("/api/admin/settings/fiscal-save", { method: "POST", body: JSON.stringify(body) });
    fiscalState.data = { ...(fiscalState.data || {}), readiness: payload.readiness };
    fiscalState.message = payload.notice || "Dados da nota fiscal salvos.";
    fiscalState.tone = "success";
  } catch (error) {
    fiscalState.message = error.message || "Não foi possível salvar.";
    fiscalState.tone = "error";
  } finally {
    fiscalState.saving = false;
    renderFiscalInto();
  }
});

const loadPaymentSettings = async () => {
  paymentSettingsState.loading = true;
  try {
    const payload = await fetchJson("/api/admin/payment-settings/get");
    paymentSettingsState.data = payload.settings || null;
  } catch (error) {
    paymentSettingsState.message = error.message || "Não foi possível carregar os pagamentos.";
    paymentSettingsState.tone = "error";
  } finally {
    paymentSettingsState.loading = false;
    renderPaymentSettingsInto();
    syncPaymentRequiredBanner();
  }
};

const renderPaymentSettingsBody = () => {
  const data = paymentSettingsState.data;
  if (!data) {
    if (!paymentSettingsState.loading) void loadPaymentSettings();
    return `<p class="gx-pay-muted">${escapeHtml(paymentSettingsState.message || "Carregando pagamentos…")}</p>`;
  }
  const [statusLabel, statusTone] = PAYMENT_STATUS_INFO[data.status] || PAYMENT_STATUS_INFO.NOT_SUBMITTED;
  const busy = paymentSettingsState.saving;
  const bank = data.bankAccount;
  const showBankForm = data.canEditBank && (!bank || paymentSettingsState.editingBank);
  const simulate = Math.max(0, Number(paymentSettingsState.simulateCents) || 0);
  const feedback = paymentSettingsState.message
    ? `<div class="admin-feedback is-${escapeHtml(paymentSettingsState.tone)}" role="status">${escapeHtml(paymentSettingsState.message)}</div>`
    : "";

  const methodsCard = gxSetCard(
    "Formas de pagamento online",
    "Escolha o que o cliente pode pagar direto no site. O pedido só chega no Gestor depois de pago.",
    `<div class="gx-pay-methods">
      ${data.methods
        .map((method) => {
          const checked = data.enabledMethods.includes(method.id);
          const disabled = busy || !method.availableOnPlatform || data.bankAccountRequired;
          return `<label class="gx-pay-method${checked ? " is-on" : ""}${!method.availableOnPlatform ? " is-unavailable" : ""}">
            <input type="checkbox" data-pay-method="${escapeHtml(method.id)}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""} />
            <span class="gx-pay-method-text">
              <strong>${escapeHtml(method.label)}</strong>
              <small>${method.availableOnPlatform ? `Taxa da operadora: ${escapeHtml(formatFeeLabel(method.fee))} · Taxa INOVAS: ${escapeHtml(formatPlatformFee(data, method.id))}` : "Em breve"}</small>
            </span>
            <span class="gx-pay-switch" aria-hidden="true"></span>
          </label>`;
        })
        .join("")}
    </div>
    ${data.bankAccountRequired ? '<p class="gx-pay-warn">Cadastre a conta bancária abaixo para poder ativar o pagamento online.</p>' : ""}
    <div class="gx-pay-actions">
      <button type="button" class="gx-set-btn is-primary" data-pay-action="save-methods" ${busy || data.bankAccountRequired ? "disabled" : ""}>${busy ? "Salvando…" : "Salvar formas de pagamento"}</button>
    </div>`
  );

  const feesCard = gxSetCard(
    "Taxas e quanto você recebe",
    `Em cada venda online saem a taxa da operadora do pagamento (Stone) e a taxa INOVAS de ${formatPlatformFee(data)}. Tudo aparece separado no extrato semanal.`,
    `<label class="gx-set-field">
      <span class="gx-set-field-label">Simular um pedido de</span>
      <span class="gx-set-input has-prefix"><i>R$</i><input type="text" inputmode="decimal" data-pay-simulate value="${escapeHtml((simulate / 100).toFixed(2).replace(".", ","))}" /></span>
    </label>
    <table class="gx-pay-fees">
      <thead><tr><th>Forma</th><th>Taxa operadora</th><th>Taxa INOVAS</th><th>Você recebe</th></tr></thead>
      <tbody>
        ${data.methods
          .filter((method) => method.availableOnPlatform)
          .map((method) => {
            return renderFeeRow(method, simulate, data);
          })
          .join("")}
      </tbody>
    </table>
    <p class="gx-pay-muted">${escapeHtml(data.payoutSchedule?.description || "")} O extrato detalhado fica em Financeiro.</p>`
  );

  // O que já foi digitado sobrevive se a tela redesenhar (ex.: fim do carregamento).
  const draft = paymentSettingsState.bankDraft;
  const bankField = (label, field, value = "", attrs = "") =>
    `<label class="gx-set-field"><span class="gx-set-field-label">${escapeHtml(label)}</span><span class="gx-set-input"><input data-pay-field="${field}" value="${escapeHtml(draft[field] ?? value)}" ${attrs} ${busy ? "disabled" : ""} /></span></label>`;
  const bankCard = gxSetCard(
    "Conta bancária para os repasses",
    "Obrigatória. É para essa conta que vai o valor das vendas online, toda semana. Deve estar no nome do restaurante (CNPJ) ou do dono (CPF).",
    `${
      showBankForm
        ? `<div class="gx-set-grid" data-pay-bank-form>
            ${bankField("Nome do titular (razão social ou nome completo)", "holderName", "", 'autocomplete="off"')}
            ${bankField("CPF ou CNPJ do titular", "holderDocument", "", 'inputmode="numeric" autocomplete="off"')}
            ${bankField("E-mail do titular", "holderEmail", "", 'type="email" autocomplete="off"')}
            ${bankField("Telefone com DDD", "holderPhone", "", 'inputmode="tel" autocomplete="off"')}
            <label class="gx-set-field"><span class="gx-set-field-label">Banco</span><span class="gx-set-input">
              <select data-pay-field="bankCode" ${busy ? "disabled" : ""}>
                <option value="">Selecione o banco</option>
                ${PAYMENT_BANKS.map(([code, name]) => `<option value="${code}" ${draft.bankCode === code ? "selected" : ""}>${code} · ${escapeHtml(name)}</option>`).join("")}
                <option value="other" ${draft.bankCode === "other" ? "selected" : ""}>Outro banco (digitar código)</option>
              </select></span></label>
            ${bankField("Código do banco (se outro)", "bankCodeOther", "", 'inputmode="numeric" maxlength="3" placeholder="ex.: 403"')}
            ${bankField("Agência (sem dígito)", "branchNumber", "", 'inputmode="numeric" maxlength="4"')}
            ${bankField("Dígito da agência (se houver)", "branchCheckDigit", "", 'inputmode="numeric" maxlength="1"')}
            ${bankField("Conta", "accountNumber", "", 'inputmode="numeric" maxlength="13"')}
            ${bankField("Dígito da conta", "accountCheckDigit", "", 'maxlength="2"')}
            <label class="gx-set-field"><span class="gx-set-field-label">Tipo de conta</span><span class="gx-set-input">
              <select data-pay-field="accountType" ${busy ? "disabled" : ""}><option value="checking">Conta corrente</option><option value="savings" ${draft.accountType === "savings" ? "selected" : ""}>Poupança</option></select>
            </span></label>
          </div>
          <div class="gx-pay-actions">
            ${bank ? `<button type="button" class="gx-set-btn" data-pay-action="cancel-bank" ${busy ? "disabled" : ""}>Cancelar</button>` : ""}
            <button type="button" class="gx-set-btn is-primary" data-pay-action="save-bank" ${busy ? "disabled" : ""}>${busy ? "Salvando…" : "Salvar conta bancária"}</button>
          </div>
          <p class="gx-pay-muted">Seus dados são enviados com segurança à operadora do pagamento para criar a sua conta de recebimento. Depois de salvos, aparecem mascarados.</p>`
        : bank
          ? `<dl class="gx-pay-bank">
              <div><dt>Titular</dt><dd>${escapeHtml(bank.holderName)}</dd></div>
              <div><dt>${bank.holderType === "company" ? "CNPJ" : "CPF"}</dt><dd>${escapeHtml(bank.holderDocument)}</dd></div>
              <div><dt>Banco</dt><dd>${escapeHtml(bank.bankCode)} · ${escapeHtml((PAYMENT_BANKS.find(([code]) => code === bank.bankCode) || [, "Banco"])[1])}</dd></div>
              <div><dt>Agência</dt><dd>${escapeHtml(bank.branch)}</dd></div>
              <div><dt>Conta</dt><dd>${escapeHtml(bank.account)} (${bank.accountType === "savings" ? "poupança" : "corrente"})</dd></div>
            </dl>
            ${data.canEditBank ? `<div class="gx-pay-actions"><button type="button" class="gx-set-btn" data-pay-action="edit-bank">Trocar conta bancária</button></div>` : '<p class="gx-pay-muted">Somente o dono do restaurante pode trocar a conta bancária.</p>'}`
          : '<p class="gx-pay-warn">Conta bancária ainda não cadastrada. Peça ao dono do restaurante para cadastrar (somente ele pode).</p>'
    }`,
    `<span class="gx-payout-status ${statusTone}" data-pay-status>${escapeHtml(statusLabel)}</span>`
  );

  return `${feedback}${data.statusMessage ? `<p class="gx-pay-muted">${escapeHtml(data.statusMessage)}</p>` : ""}${bankCard}${methodsCard}${feesCard}`;
};

const renderPaymentSettingsInto = () => {
  const slot = document.querySelector("[data-payment-settings-slot]");
  if (slot) slot.innerHTML = renderPaymentSettingsBody();
};

const savePaymentSettingsRequest = async (body, successMessage) => {
  paymentSettingsState.saving = true;
  paymentSettingsState.message = "";
  renderPaymentSettingsInto();
  try {
    const payload = await fetchJson("/api/admin/payment-settings/save", { method: "POST", body: JSON.stringify(body) });
    paymentSettingsState.data = payload.settings || paymentSettingsState.data;
    paymentSettingsState.message = successMessage;
    paymentSettingsState.tone = "success";
    paymentSettingsState.editingBank = false;
    if (body.bankAccount) paymentSettingsState.bankDraft = {};
  } catch (error) {
    paymentSettingsState.message = error.message || "Não foi possível salvar.";
    paymentSettingsState.tone = "error";
  } finally {
    paymentSettingsState.saving = false;
    renderPaymentSettingsInto();
    syncPaymentRequiredBanner();
  }
};

document.addEventListener("click", (event) => {
  const button = event.target.closest?.("[data-pay-action]");
  if (!button) return;
  const action = button.dataset.payAction;
  const slot = document.querySelector("[data-payment-settings-slot]");
  if (action === "edit-bank") {
    paymentSettingsState.editingBank = true;
    paymentSettingsState.message = "";
    renderPaymentSettingsInto();
  } else if (action === "cancel-bank") {
    paymentSettingsState.editingBank = false;
    renderPaymentSettingsInto();
  } else if (action === "save-methods" && slot) {
    const enabledMethods = [...slot.querySelectorAll("[data-pay-method]:checked")].map((input) => input.dataset.payMethod);
    void savePaymentSettingsRequest({ enabledMethods }, enabledMethods.length ? "Formas de pagamento online atualizadas." : "Pagamento online desativado no site.");
  } else if (action === "save-bank" && slot) {
    const read = (field) => String(slot.querySelector(`[data-pay-field="${field}"]`)?.value || "").trim();
    const bankCode = read("bankCode") === "other" ? read("bankCodeOther") : read("bankCode");
    void savePaymentSettingsRequest(
      {
        bankAccount: {
          holderName: read("holderName"),
          holderDocument: read("holderDocument"),
          holderEmail: read("holderEmail"),
          holderPhone: read("holderPhone"),
          bankCode,
          branchNumber: read("branchNumber"),
          branchCheckDigit: read("branchCheckDigit"),
          accountNumber: read("accountNumber"),
          accountCheckDigit: read("accountCheckDigit"),
          accountType: read("accountType"),
        },
      },
      "Conta bancária salva."
    );
  }
});

const rememberBankDraft = (event) => {
  const field = event.target.closest?.("[data-pay-field]");
  if (field) paymentSettingsState.bankDraft[field.dataset.payField] = field.value;
};
document.addEventListener("input", rememberBankDraft);
document.addEventListener("change", rememberBankDraft);

document.addEventListener("input", (event) => {
  const input = event.target.closest?.("[data-pay-simulate]");
  if (!input) return;
  const cents = Math.round(Number(String(input.value).replace(/\./g, "").replace(",", ".")) * 100);
  if (!Number.isFinite(cents)) return;
  paymentSettingsState.simulateCents = cents;
  const table = document.querySelector(".gx-pay-fees tbody");
  const data = paymentSettingsState.data;
  if (!table || !data) return;
  table.innerHTML = data.methods
    .filter((method) => method.availableOnPlatform)
    .map((method) => {
      return renderFeeRow(method, cents, data);
    })
    .join("");
});

// Obrigatório: enquanto o restaurante não cadastrar a conta bancária, o
// Gestor mostra o aviso no topo (quando o pagamento online está disponível).
const syncPaymentRequiredBanner = () => {
  const data = paymentSettingsState.data;
  const content = document.querySelector("[data-admin-module-content]");
  let banner = document.querySelector("[data-payment-required-banner]");
  const today = new Date().toISOString().slice(0, 10);
  let dismissedToday = false;
  try {
    dismissedToday = localStorage.getItem("gx_payment_banner_dismissed") === today;
  } catch {
    dismissedToday = false;
  }
  const show = Boolean(data?.onlinePaymentAvailable && data?.bankAccountRequired) && !dismissedToday;
  if (!show) {
    banner?.remove();
    return;
  }
  if (!content?.parentElement) return;
  if (!banner) {
    banner = document.createElement("div");
    banner.setAttribute("data-payment-required-banner", "");
    banner.className = "gx-pay-required";
    banner.setAttribute("role", "alert");
    content.parentElement.insertBefore(banner, content);
  }
  banner.innerHTML = `<strong>Obrigatório:</strong> cadastre a conta bancária do restaurante para receber os pagamentos online e os repasses semanais.
    <a href="/admin/?section=settings&amp;tab=payments" data-payment-required-link>Cadastrar agora</a>
    <button type="button" class="gx-pay-required-close" data-payment-required-close aria-label="Fechar aviso por hoje" title="Fechar por hoje (volta amanhã)">×</button>`;
};

// Fecha o aviso só por hoje: no dia seguinte ele volta.
document.addEventListener("click", (event) => {
  if (!event.target.closest?.("[data-payment-required-close]")) return;
  try {
    localStorage.setItem("gx_payment_banner_dismissed", new Date().toISOString().slice(0, 10));
  } catch {
    // sem armazenamento: some só nesta tela
  }
  document.querySelector("[data-payment-required-banner]")?.remove();
});

document.addEventListener("click", (event) => {
  const link = event.target.closest?.("[data-payment-required-link]");
  if (!link) return;
  adminState.siteSettingsTab = "payments";
});

// ---------- Configurações > Integrações (iFood, 99Food, Uber Eats) ----------
const channelsState = { data: null, loading: false, saving: false, message: "", tone: "success", drafts: {} };

const loadChannels = async () => {
  channelsState.loading = true;
  try {
    channelsState.data = await fetchJson("/api/admin/channels/get");
  } catch (error) {
    channelsState.message = error.errorCode === "channels_not_configured"
      ? "Integrações ainda não ativadas pela INOVAS."
      : error.message || "Não foi possível carregar as integrações.";
    channelsState.tone = "error";
  } finally {
    channelsState.loading = false;
    const slot = document.querySelector("[data-channels-slot]");
    if (slot) slot.innerHTML = renderChannelsBody();
  }
};

const renderChannelsBody = () => {
  const data = channelsState.data;
  if (!data) {
    if (!channelsState.loading && !channelsState.message) void loadChannels();
    return `<p class="gx-pay-muted">${escapeHtml(channelsState.message || "Carregando integrações…")}</p>`;
  }
  const feedback = channelsState.message
    ? `<div class="admin-feedback is-${escapeHtml(channelsState.tone)}" role="status">${escapeHtml(channelsState.message)}</div>`
    : "";
  return feedback + data.channels
    .map((channel) => {
      const linked = Boolean(channel.externalStoreId);
      const status = !channel.available
        ? [channel.note ? "Pelo iFood" : "Em breve", "is-warn"]
        : !channel.platformReady
          ? ["Aguardando ativação INOVAS", "is-warn"]
          : linked
            ? ["Conectado", "is-ok"]
            : ["Não conectado", "is-bad"];
      const draft = channelsState.drafts[channel.id] ?? channel.externalStoreId;
      const busy = channelsState.saving;
      const isOpenDelivery = channel.standard === "opendelivery";
      // Open Delivery (99Food, Keeta): a INOVAS gera o código e o restaurante
      // cola no portal da plataforma.
      const openDeliveryBody = `<div class="gx-set-grid">
          <label class="gx-set-field is-wide"><span class="gx-set-field-label">Código da sua loja para o ${escapeHtml(channel.label)}</span>
            <span class="gx-set-input"><input data-channel-code="${escapeHtml(channel.id)}" value="${escapeHtml(channel.externalStoreId || "Clique em Gerar código")}" readonly /></span></label>
        </div>
        <p class="gx-pay-muted">No portal de parceiros do ${escapeHtml(channel.label)}, escolha a INOVAS como sistema (padrão Open Delivery) e cole este código. Sem custo: a INOVAS não cobra nada pelos pedidos das plataformas.</p>
        <div class="gx-pay-actions">
          ${linked ? `<button type="button" class="gx-set-btn" data-channel-action="unlink" data-channel="${escapeHtml(channel.id)}" ${busy ? "disabled" : ""}>Desconectar</button>` : ""}
          ${linked ? "" : `<button type="button" class="gx-set-btn is-primary" data-channel-action="generate" data-channel="${escapeHtml(channel.id)}" ${busy ? "disabled" : ""}>${busy ? "Gerando…" : "Gerar código e conectar"}</button>`}
        </div>`;
      return gxSetCard(
        channel.label,
        channel.available
          ? `Os pedidos do ${channel.label} entram na mesma fila do Gestor. Ao aceitar, marcar pronto, saiu para entrega ou cancelar aqui, o ${channel.label} é avisado.`
          : channel.note || `A integração com o ${channel.label} está em preparação.`,
        channel.available && isOpenDelivery
          ? openDeliveryBody
          : channel.available
          ? `<div class="gx-set-grid">
              <label class="gx-set-field is-wide"><span class="gx-set-field-label">ID da loja no ${escapeHtml(channel.label)} (Portal do Parceiro → Perfil da loja)</span>
                <span class="gx-set-input"><input data-channel-store="${escapeHtml(channel.id)}" value="${escapeHtml(draft)}" placeholder="ex.: 0f2c7e6a-...-b81d" autocomplete="off" ${busy ? "disabled" : ""} /></span></label>
            </div>
            <p class="gx-pay-muted">No Portal do Parceiro do ${escapeHtml(channel.label)}, autorize o aplicativo INOVAS para a sua loja. Sem custo: a INOVAS não cobra nada pelos pedidos das plataformas.</p>
            <div class="gx-pay-actions">
              ${linked ? `<button type="button" class="gx-set-btn" data-channel-action="unlink" data-channel="${escapeHtml(channel.id)}" ${busy ? "disabled" : ""}>Desconectar</button>` : ""}
              <button type="button" class="gx-set-btn is-primary" data-channel-action="link" data-channel="${escapeHtml(channel.id)}" ${busy ? "disabled" : ""}>${busy ? "Salvando…" : linked ? "Salvar" : "Conectar"}</button>
            </div>`
          : "",
        `<span class="gx-payout-status ${status[1]}" data-channel-status="${escapeHtml(channel.id)}">${escapeHtml(status[0])}</span>`
      );
    })
    .join("");
};

document.addEventListener("input", (event) => {
  const input = event.target.closest?.("[data-channel-store]");
  if (input) channelsState.drafts[input.dataset.channelStore] = input.value;
});

document.addEventListener("click", async (event) => {
  const button = event.target.closest?.("[data-channel-action]");
  if (!button) return;
  const channel = button.dataset.channel;
  const unlink = button.dataset.channelAction === "unlink";
  const generate = button.dataset.channelAction === "generate";
  const input = document.querySelector(`[data-channel-store="${channel}"]`);
  channelsState.saving = true;
  channelsState.message = "";
  const slot = document.querySelector("[data-channels-slot]");
  try {
    const payload = await fetchJson("/api/admin/channels/save", {
      method: "POST",
      body: JSON.stringify({ channel, externalStoreId: unlink ? "" : generate ? "generate" : String(input?.value || "").trim() }),
    });
    channelsState.data = payload;
    channelsState.drafts = {};
    channelsState.message = unlink ? "Integração desconectada." : "Integração salva.";
    channelsState.tone = "success";
  } catch (error) {
    channelsState.message = error.message || "Não foi possível salvar.";
    channelsState.tone = "error";
  } finally {
    channelsState.saving = false;
    if (slot) slot.innerHTML = renderChannelsBody();
  }
});

const renderRestaurantSettingsModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");

  if (!moduleRoot) {
    return;
  }

  const snapshot = getRestaurantSettingsSnapshot();
  const accessAddress = snapshot.accessAddress || {};
  const draft = getRestaurantSettingsDraft();
  const isBusy = adminState.isLoadingRestaurantSettings || adminState.restaurantSettingsSaving;
  const updatedLabel = draft.updatedAt ? formatDateTime(draft.updatedAt) : "ainda não salvo";
  const addressFields = draft.addressFields || RESTAURANT_SETTINGS_DEFAULT_DRAFT.addressFields;
  const deliveryBase = draft.deliveryBase || RESTAURANT_SETTINGS_DEFAULT_DRAFT.deliveryBase;
  const businessSchedule = draft.businessSchedule || RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule;
  const days = businessSchedule.days || RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule.days;
  const specialDates = Array.isArray(businessSchedule.specialDates) ? businessSchedule.specialDates : [];
  const activeTab = SITE_SETTINGS_TABS.some((tab) => tab.key === adminState.siteSettingsTab) ? adminState.siteSettingsTab : "identity";
  const layoutKey = String(draft.siteLayout || "PREMIUM").toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const layoutInfo = SITE_SETTINGS_LAYOUT_INFO[layoutKey] || { label: draft.siteLayout || "Padrão", text: "Estilo definido pela INOVAS." };
  const theme = String(draft.siteTheme || "DARK").toUpperCase();
  const siteUrl = accessAddress.displayUrl || "";
  const friendlyAddress = [
    [addressFields.street, addressFields.number].filter(Boolean).join(", "),
    addressFields.neighborhood,
    [addressFields.city, addressFields.state].filter(Boolean).join(" - "),
  ]
    .filter(Boolean)
    .join(", ");
  const panel = (key, body) => {
    const tab = SITE_SETTINGS_TABS.find((entry) => entry.key === key);
    return `
      <section class="gx-set-panel" data-gx-set-panel="${key}" ${key === activeTab ? "" : "hidden"}>
        <header class="gx-set-panel-head"><h3>${escapeHtml(tab.title)}</h3><p>${escapeHtml(tab.text)}</p></header>
        ${body}
      </section>`;
  };

  moduleRoot.innerHTML = `
    <div class="gx-set" data-restaurant-settings-root>
      <header class="gx-set-head">
        <div>
          <span class="gx-set-crumb">Ajustes / Site do restaurante</span>
          <h2>Configurações do site</h2>
          <p>Tudo o que seu cliente vê${
            siteUrl
              ? ` em ${accessAddress.finalUrl ? `<a href="${escapeHtml(accessAddress.finalUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(siteUrl)}</a>` : escapeHtml(siteUrl)}`
              : " no site do restaurante"
          }. O painel do Gestor não muda.</p>
        </div>
        <div class="gx-set-savebar">
          <span class="gx-set-status" data-gx-set-status>Tudo salvo</span>
          <button type="button" class="gx-set-btn" data-restaurant-settings-action="reset" ${isBusy ? "disabled" : ""}>Descartar</button>
          <button type="button" class="gx-set-btn is-primary" data-restaurant-settings-action="save" ${isBusy ? "disabled" : ""}>${adminState.restaurantSettingsSaving ? "Salvando..." : "Salvar alterações"}</button>
        </div>
      </header>
      ${
        adminState.actionMessage
          ? `<div class="admin-feedback is-${escapeHtml(adminState.actionTone || "success")}">${escapeHtml(adminState.actionMessage)}</div>`
          : ""
      }
      ${adminState.isLoadingRestaurantSettings && !adminState.restaurantSettingsSnapshot ? `<div class="admin-empty-state admin-empty-state-loading"><strong>Carregando configurações</strong><span>Buscando os dados do site.</span></div>` : ""}

      <div class="gx-set-layout" data-active-tab="${escapeHtml(activeTab)}" ${adminState.isLoadingRestaurantSettings && !adminState.restaurantSettingsSnapshot ? "hidden" : ""}>
        <nav class="gx-set-nav" aria-label="Seções das configurações">
          ${SITE_SETTINGS_TABS.map(
            (tab) =>
              `<button type="button" class="${tab.key === activeTab ? "is-active" : ""}" aria-current="${tab.key === activeTab ? "true" : "false"}" data-gx-set-tab="${tab.key}">${escapeHtml(tab.label)}</button>`
          ).join("")}
        </nav>

        <div class="gx-set-main">
          ${panel(
            "identity",
            gxSetCard(
              "Informações básicas",
              "Aparecem no topo do site e nos resultados de busca.",
              `<div class="gx-set-grid">
                ${gxSetField({ label: "Nome do restaurante", field: "restaurantName", value: draft.restaurantName || "", disabled: isBusy })}
                ${gxSetField({ label: "Slogan", field: "slogan", value: draft.slogan || "", disabled: isBusy })}
                ${gxSetTextarea({ label: "Descrição", field: "description", value: draft.description || "", counter: 160, help: "Uma ou duas frases sobre a casa. Aparece logo abaixo do banner.", disabled: isBusy })}
              </div>
              <details class="gx-set-more">
                <summary>Texto de apresentação (rodapé e página inicial)</summary>
                <div class="gx-set-grid">${gxSetTextarea({ label: "Texto de apresentação", field: "presentationText", value: draft.presentationText || "", disabled: isBusy })}</div>
              </details>`
            ) +
              gxSetCard(
                "Imagens",
                "PNG, JPG ou WEBP. Cole o endereço da imagem.",
                `${gxSetImageRow({ label: "Logo", field: "logoUrl", value: draft.logoUrl || "", hint: "fundo transparente, 512×512", disabled: isBusy })}
                ${gxSetImageRow({ label: "Banner principal", field: "bannerUrl", value: draft.bannerUrl || "", hint: "recomendado 1600×600", isBanner: true, disabled: isBusy })}`
              )
          )}

          ${panel(
            "appearance",
            gxSetCard(
              "Estilo do site",
              "Define layout, tipografia e acabamento.",
              `<div class="gx-set-style">
                <span class="gx-set-style-art" aria-hidden="true"><i></i><i></i><i></i></span>
                <div><strong>${escapeHtml(layoutInfo.label)}</strong><span>${escapeHtml(layoutInfo.text)}</span></div>
              </div>
              <input type="hidden" data-restaurant-settings-field="siteLayout" value="${escapeHtml(draft.siteLayout || "")}" />
              <p class="gx-set-help">Quer outro estilo? Fale com o suporte INOVAS.</p>`,
              `<span class="gx-set-lock"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.8"/></svg>Gerenciado pela INOVAS</span>`
            ) +
              gxSetCard(
                "Paleta de cores",
                "Escolha uma paleta pronta ou ajuste as três cores base.",
                `<div class="gx-set-palettes">
                  ${SITE_SETTINGS_PALETTES.map(
                    (palette) => `
                      <button type="button" class="gx-set-palette" data-gx-palette="${palette.key}" ${isBusy ? "disabled" : ""}>
                        <span>${palette.colors.map((color) => `<i style="background:${color}"></i>`).join("")}</span>
                        ${escapeHtml(palette.label)}
                      </button>`
                  ).join("")}
                </div>
                <div class="gx-set-colors">
                  ${[
                    ["primaryColor", "Primária"],
                    ["secondaryColor", "Secundária"],
                    ["accentColor", "Destaque"],
                  ]
                    .map(
                      ([field, label]) => `
                        <label class="gx-set-field">
                          <span class="gx-set-field-label">${label}</span>
                          <span class="gx-set-color">
                            <input type="color" data-restaurant-settings-field="${field}" value="${escapeHtml(draft[field] || "#000000")}" ${isBusy ? "disabled" : ""} />
                            <code data-gx-set-hex="${field}">${escapeHtml(String(draft[field] || "").toUpperCase())}</code>
                          </span>
                        </label>`
                    )
                    .join("")}
                </div>
                <p class="gx-set-help">Primária: botões e destaques. Secundária: fundo do site. Destaque: preços e selos.</p>
                <details class="gx-set-more">
                  <summary>Gradiente do destaque</summary>
                  <div class="gx-set-grid">
                    ${gxSetField({ label: "Gradiente início", field: "gradientStart", value: draft.gradientStart || "", type: "color", disabled: isBusy })}
                    ${gxSetField({ label: "Gradiente fim", field: "gradientEnd", value: draft.gradientEnd || "", type: "color", disabled: isBusy })}
                  </div>
                  ${gxSetToggleRow({ title: "Usar gradiente", text: "Aplica o gradiente nos destaques do site.", field: "useGradient", checked: draft.useGradient !== false, disabled: isBusy })}
                </details>`
              ) +
              gxSetCard(
                "Tema",
                "Fundo escuro ou claro no site público.",
                `<input type="hidden" data-restaurant-settings-field="siteTheme" value="${escapeHtml(theme)}" />`,
                `<div class="gx-set-segment" role="group" aria-label="Tema do site">
                  <button type="button" data-gx-theme="DARK" class="${theme === "DARK" ? "is-active" : ""}" aria-pressed="${theme === "DARK"}">Escuro</button>
                  <button type="button" data-gx-theme="LIGHT" class="${theme === "LIGHT" ? "is-active" : ""}" aria-pressed="${theme === "LIGHT"}">Claro</button>
                  ${theme === "AUTO" ? `<button type="button" data-gx-theme="AUTO" class="is-active" aria-pressed="true">Automático</button>` : ""}
                </div>`
              )
          )}

          ${panel(
            "address",
            gxSetCard(
              "Endereço INOVAS",
              "Incluso no seu plano, gerenciado pela INOVAS Food.",
              siteUrl
                ? `<div class="gx-set-url">
                    <span class="gx-set-badge">${escapeHtml(accessAddress.statusLabel || "Ativo")}</span>
                    <code>${escapeHtml(siteUrl)}</code>
                    <button type="button" class="gx-set-btn" data-gx-set-copy="${escapeHtml(accessAddress.finalUrl || siteUrl)}">Copiar</button>
                    ${accessAddress.finalUrl ? `<a class="gx-set-btn" href="${escapeHtml(accessAddress.finalUrl)}" target="_blank" rel="noopener noreferrer">Abrir site</a>` : ""}
                  </div>`
                : `<p class="gx-set-help">O endereço ainda não foi configurado. Fale com a equipe INOVAS.</p>`
            ) +
              gxSetCard(
                "Domínio próprio",
                "Use um endereço como www.seurestaurante.com.br. Disponível nos planos pagos; a equipe INOVAS faz a configuração e o vínculo com seu site.",
                `<p class="gx-set-help">Para ativar, fale com a equipe INOVAS.</p>`
              )
          )}

          ${panel(
            "hours",
            gxSetCard(
              "Horário de funcionamento",
              "Fora destes horários o site mostra a loja como fechada.",
              `<div class="gx-set-days">
                ${BUSINESS_SCHEDULE_DAY_KEYS.map((dayKey) => {
                  const day = days[dayKey] || {};
                  const label = { monday: "Segunda", tuesday: "Terça", wednesday: "Quarta", thursday: "Quinta", friday: "Sexta", saturday: "Sábado", sunday: "Domingo" }[dayKey] || dayKey;
                  return `
                    <div class="gx-set-day">
                      <strong>${escapeHtml(label)}</strong>
                      ${gxSetSwitch({ field: `businessSchedule.days.${dayKey}.isOpen`, checked: day.isOpen !== false, disabled: isBusy, label: `${label} aberto` })}
                      <span class="gx-set-times">
                        <input type="time" aria-label="${escapeHtml(label)} abre" data-restaurant-settings-field="businessSchedule.days.${dayKey}.openTime" value="${escapeHtml(day.openTime || "18:00")}" ${isBusy ? "disabled" : ""} />
                        <em>às</em>
                        <input type="time" aria-label="${escapeHtml(label)} fecha" data-restaurant-settings-field="businessSchedule.days.${dayKey}.closeTime" value="${escapeHtml(day.closeTime || "23:00")}" ${isBusy ? "disabled" : ""} />
                      </span>
                    </div>`;
                }).join("")}
              </div>
              <details class="gx-set-more">
                <summary>Intervalo no meio do dia (opcional)</summary>
                <div class="gx-set-days is-compact">
                  ${BUSINESS_SCHEDULE_DAY_KEYS.map((dayKey) => {
                    const day = days[dayKey] || {};
                    const label = { monday: "Segunda", tuesday: "Terça", wednesday: "Quarta", thursday: "Quinta", friday: "Sexta", saturday: "Sábado", sunday: "Domingo" }[dayKey] || dayKey;
                    return `
                      <div class="gx-set-day">
                        <strong>${escapeHtml(label)}</strong>
                        <span class="gx-set-times">
                          <input type="time" aria-label="${escapeHtml(label)} pausa início" data-restaurant-settings-field="businessSchedule.days.${dayKey}.pauseStart" value="${escapeHtml(day.pauseStart || "")}" ${isBusy ? "disabled" : ""} />
                          <em>às</em>
                          <input type="time" aria-label="${escapeHtml(label)} pausa fim" data-restaurant-settings-field="businessSchedule.days.${dayKey}.pauseEnd" value="${escapeHtml(day.pauseEnd || "")}" ${isBusy ? "disabled" : ""} />
                        </span>
                      </div>`;
                  }).join("")}
                </div>
              </details>`
            ) +
              `<article class="gx-set-card">
                ${gxSetToggleRow({ title: "Pedidos fora do horário", text: "Clientes podem agendar para o próximo horário de abertura.", field: "businessSchedule.acceptOrdersOutsideHours", checked: businessSchedule.acceptOrdersOutsideHours === true, disabled: isBusy })}
                <details class="gx-set-more">
                  <summary>Mais opções</summary>
                  <div class="gx-set-grid">
                    ${gxSetTextarea({ label: "Mensagem quando estiver fechado", field: "businessSchedule.closedMessage", value: businessSchedule.closedMessage || "", placeholder: "Estamos fechados agora. Você pode agendar seu pedido para o próximo horário.", disabled: isBusy })}
                    ${gxSetField({ label: "Tempo extra de preparo no pico", field: "businessSchedule.peakPreparationExtraMinutes", value: formatAdminNumberValue(businessSchedule.peakPreparationExtraMinutes), type: "number", step: "1", suffix: "min", disabled: isBusy })}
                    ${gxSetField({ label: "Horário em texto (reserva)", field: "businessHours", value: draft.businessHours || "", placeholder: "18:00 às 23:00", disabled: isBusy })}
                  </div>
                </details>
              </article>` +
              gxSetCard(
                "Datas especiais",
                "Feriados, folgas ou horários diferentes. Valem mais que a grade da semana.",
                `<div class="admin-settings-special-date-list">
                  ${
                    specialDates.length
                      ? specialDates.map((entry, index) => renderRestaurantSpecialDateRow(entry, index, isBusy)).join("")
                      : `<p class="gx-set-help">Nenhuma data especial cadastrada.</p>`
                  }
                </div>`,
                `<button type="button" class="gx-set-btn" data-restaurant-settings-action="add-special-date" ${isBusy ? "disabled" : ""}>Adicionar data</button>`
              )
          )}

          ${panel(
            "delivery",
            gxSetCard(
              "Área de entrega",
              "Distância calculada a partir do endereço do restaurante.",
              `<div class="gx-set-grid">
                ${gxSetField({ label: "Raio máximo", field: "deliveryBase.maxDeliveryRadiusKm", value: formatAdminNumberValue(deliveryBase.maxDeliveryRadiusKm), type: "number", step: "0.1", suffix: "km", disabled: isBusy })}
                ${gxSetField({ label: "Tempo médio de preparo", field: "averagePreparationTimeMinutes", value: formatAdminNumberValue(draft.averagePreparationTimeMinutes), type: "number", step: "1", suffix: "min", disabled: isBusy })}
                ${gxSetField({ label: "Taxa de entrega", field: "deliveryBase.fixedDeliveryFee", value: formatAdminNumberValue(deliveryBase.fixedDeliveryFee), type: "number", step: "0.01", prefix: "R$", disabled: isBusy })}
                ${gxSetField({ label: "Pedido mínimo", field: "deliveryBase.minimumDeliveryOrder", value: formatAdminNumberValue(deliveryBase.minimumDeliveryOrder), type: "number", step: "0.01", prefix: "R$", disabled: isBusy })}
              </div>
              <p class="gx-set-help">Taxas por bairro ou por faixa de distância ficam em <button type="button" class="gx-set-link" data-fin-goto="deliveries">Entregas</button>.</p>
              <details class="gx-set-more">
                <summary>Localização e valor por km</summary>
                <div class="gx-set-grid">
                  ${gxSetField({ label: "Latitude", field: "deliveryBase.latitude", value: formatAdminNumberValue(deliveryBase.latitude), type: "number", step: "0.000001", placeholder: "-20.536416", disabled: isBusy })}
                  ${gxSetField({ label: "Longitude", field: "deliveryBase.longitude", value: formatAdminNumberValue(deliveryBase.longitude), type: "number", step: "0.000001", placeholder: "-47.393922", disabled: isBusy })}
                  ${gxSetField({ label: "Valor por km", field: "deliveryBase.pricePerKm", value: formatAdminNumberValue(deliveryBase.pricePerKm), type: "number", step: "0.01", prefix: "R$", disabled: isBusy })}
                </div>
              </details>`
            ) +
              `<article class="gx-set-card">
                ${gxSetToggleRow({ title: "Entrega", text: "O cliente recebe o pedido em casa.", field: "deliveryBase.deliveryEnabled", checked: deliveryBase.deliveryEnabled !== false, disabled: isBusy })}
                ${gxSetToggleRow({ title: "Retirada no local", text: "O cliente escolhe retirar o pedido no balcão, sem taxa.", field: "deliveryBase.pickupEnabled", checked: deliveryBase.pickupEnabled !== false, disabled: isBusy })}
              </article>`
          )}

          ${panel(
            "contact",
            gxSetCard(
              "Contato",
              "Exibido no rodapé e no botão de ajuda do site.",
              `<div class="gx-set-grid">
                ${gxSetField({ label: "WhatsApp", field: "whatsapp", value: draft.whatsapp || "", placeholder: "5516999999999", inputmode: "tel", disabled: isBusy })}
              </div>`
            ) +
              gxSetCard(
                "Endereço do restaurante",
                friendlyAddress ? `Aparece no site como: ${friendlyAddress}` : "Complete os campos para mostrar o endereço no site.",
                `<div class="gx-set-grid is-address">
                  ${gxSetField({ label: "CEP", field: "addressFields.postalCode", value: addressFields.postalCode || "", inputmode: "numeric", disabled: isBusy })}
                  ${gxSetField({ label: "Rua", field: "addressFields.street", value: addressFields.street || "", disabled: isBusy })}
                  ${gxSetField({ label: "Número", field: "addressFields.number", value: addressFields.number || "", disabled: isBusy })}
                  ${gxSetField({ label: "Complemento", field: "addressFields.complement", value: addressFields.complement || "", placeholder: "Loja, sala, referência", disabled: isBusy })}
                  ${gxSetField({ label: "Bairro", field: "addressFields.neighborhood", value: addressFields.neighborhood || "", disabled: isBusy })}
                  ${gxSetField({ label: "Cidade", field: "addressFields.city", value: addressFields.city || "", disabled: isBusy })}
                  ${gxSetField({ label: "Estado", field: "addressFields.state", value: addressFields.state || "", placeholder: "SP", disabled: isBusy })}
                </div>`
              ) +
              gxSetCard(
                "Redes sociais",
                "Deixe em branco o que não usa.",
                `<div class="gx-set-grid">
                  ${gxSetField({ label: "Instagram", field: "instagram", value: draft.instagram || "", placeholder: "https://instagram.com/seurestaurante", disabled: isBusy })}
                  ${gxSetField({ label: "TikTok", field: "tiktok", value: draft.tiktok || "", placeholder: "https://tiktok.com/@seurestaurante", disabled: isBusy })}
                  ${gxSetField({ label: "Facebook", field: "facebook", value: draft.facebook || "", placeholder: "https://facebook.com/seurestaurante", disabled: isBusy })}
                  ${gxSetField({ label: "Outro site", field: "site", value: draft.site || "", placeholder: "https://", disabled: isBusy })}
                </div>`
              )
          )}

          ${panel(
            "seo",
            gxSetCard(
              "Como aparece no Google",
              "Prévia aproximada do resultado de busca.",
              `<div class="gx-set-google" data-gx-google>
                <small>${escapeHtml(siteUrl ? siteUrl.replace(/^https?:\/\//, "").replace("/", " › ") : "seu-site")}</small>
                <strong data-gx-google-title>${escapeHtml(draft.seoTitle || [draft.restaurantName, draft.slogan].filter(Boolean).join(" | "))}</strong>
                <p data-gx-google-desc>${escapeHtml(draft.seoDescription || draft.description || "")}</p>
              </div>
              <div class="gx-set-grid">
                ${gxSetField({ label: "Título da página", field: "seoTitle", value: draft.seoTitle || "", counter: 60, placeholder: [draft.restaurantName, draft.slogan].filter(Boolean).join(" | "), wide: true, disabled: isBusy })}
                ${gxSetTextarea({ label: "Descrição", field: "seoDescription", value: draft.seoDescription || "", counter: 160, placeholder: "Se ficar vazio, usamos a descrição da aba Identidade.", disabled: isBusy })}
              </div>`
            ) +
              gxSetCard(
                "Imagem de compartilhamento",
                "Aparece quando o link é enviado no WhatsApp e redes. Por padrão, usamos o banner.",
                `${gxSetImageRow({ label: "Imagem", field: "seoShareImage", value: draft.seoShareImage || "", hint: "1200×630", isBanner: true, disabled: isBusy })}
                <details class="gx-set-more">
                  <summary>Opções avançadas</summary>
                  <div class="gx-set-grid">
                    ${gxSetField({ label: "Palavras-chave", field: "seoKeywords", value: (draft.seoKeywords || []).join(", "), placeholder: "sushi, delivery, restaurante", wide: true, disabled: isBusy })}
                    ${gxSetField({ label: "Título ao compartilhar", field: "seoOpenGraph.title", value: draft.seoOpenGraph?.title || "", disabled: isBusy })}
                    ${gxSetField({ label: "Imagem ao compartilhar", field: "seoOpenGraph.image", value: draft.seoOpenGraph?.image || "", disabled: isBusy })}
                    ${gxSetTextarea({ label: "Descrição ao compartilhar", field: "seoOpenGraph.description", value: draft.seoOpenGraph?.description || "", disabled: isBusy })}
                    ${gxSetField({ label: "Tipo", field: "seoOpenGraph.type", value: draft.seoOpenGraph?.type || "website", disabled: isBusy })}
                  </div>
                </details>`
              )
          )}

          ${panel("payments", `<div data-payment-settings-slot>${renderPaymentSettingsBody()}</div>`)}
          ${panel("channels", `<div data-channels-slot>${renderChannelsBody()}</div>`)}
          ${panel("fiscal", `<div data-fiscal-slot>${renderFiscalBody()}</div>`)}
          ${panel("addons", `<div data-addons-slot>${activeTab === "addons" || addonsState.data ? renderAddonsBody() : ""}</div>`)}

          <p class="gx-set-updated">Última atualização: ${escapeHtml(adminState.isLoadingRestaurantSettings ? "carregando..." : updatedLabel)}</p>
        </div>

        ${renderSiteSettingsPreview(draft, accessAddress)}
        <aside class="gx-addon-aside" data-addons-summary aria-label="Sua mensalidade">${renderAddonsSummary()}</aside>
      </div>
    </div>
  `;

  // Ponto de comparação para "Tudo salvo": só quando o rascunho é igual ao que está salvo.
  const savedJson = JSON.stringify(cloneRestaurantSettingsDraft(snapshot.settings || RESTAURANT_SETTINGS_DEFAULT_DRAFT));
  if (!adminState.isLoadingRestaurantSettings && JSON.stringify(draft) === savedJson) {
    adminState.siteSettingsBaseline = JSON.stringify(readRestaurantSettingsDraftFromDom());
  }
  refreshSiteSettingsExtras();
};

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const root = target?.closest(".gx-set[data-restaurant-settings-root]");
  if (!root) return;
  const tabButton = target.closest("[data-gx-set-tab]");
  if (tabButton) {
    adminState.siteSettingsTab = tabButton.dataset.gxSetTab;
    root.querySelectorAll("[data-gx-set-tab]").forEach((button) => {
      const active = button === tabButton;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-current", String(active));
    });
    root.querySelectorAll("[data-gx-set-panel]").forEach((section) => {
      section.hidden = section.dataset.gxSetPanel !== adminState.siteSettingsTab;
    });
    root.querySelector(".gx-set-layout")?.setAttribute("data-active-tab", adminState.siteSettingsTab);
    if (adminState.siteSettingsTab === "addons") renderAddonsInto();
    return;
  }
  const paletteButton = target.closest("[data-gx-palette]");
  if (paletteButton) {
    const palette = SITE_SETTINGS_PALETTES.find((entry) => entry.key === paletteButton.dataset.gxPalette);
    if (!palette) return;
    ["primaryColor", "secondaryColor", "accentColor"].forEach((field, index) => {
      const input = root.querySelector(`[data-restaurant-settings-field="${field}"]`);
      if (input) input.value = palette.colors[index].toLowerCase();
    });
    syncRestaurantSettingsDraftFromDom();
    refreshSiteSettingsExtras();
    return;
  }
  const themeButton = target.closest("[data-gx-theme]");
  if (themeButton) {
    const input = root.querySelector('[data-restaurant-settings-field="siteTheme"]');
    if (input) input.value = themeButton.dataset.gxTheme;
    syncRestaurantSettingsDraftFromDom();
    refreshSiteSettingsExtras();
    return;
  }
  const swapButton = target.closest("[data-gx-set-swap]");
  if (swapButton) {
    const box = root.querySelector(`[data-gx-set-url="${swapButton.dataset.gxSetSwap}"]`);
    if (box) {
      box.hidden = !box.hidden;
      if (!box.hidden) box.querySelector("input")?.focus();
    }
    return;
  }
  const copyButton = target.closest("[data-gx-set-copy]");
  if (copyButton) {
    const value = copyButton.dataset.gxSetCopy || "";
    Promise.resolve(navigator.clipboard?.writeText(value))
      .then(() => {
        copyButton.textContent = "Copiado";
        window.setTimeout(() => {
          copyButton.textContent = "Copiar";
        }, 1600);
      })
      .catch(() => {});
  }
});

["input", "change"].forEach((type) => {
  document.addEventListener(type, (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(".gx-set[data-restaurant-settings-root]") && target.matches("[data-restaurant-settings-field]")) {
      refreshSiteSettingsExtras();
    }
  });
});

const getUsersSnapshot = () =>
  adminState.usersSnapshot || {
    users: [],
    permissionModules: adminState.adminPermissionModules || USER_PERMISSION_MODULES_FALLBACK,
    permissionActions: USER_PERMISSION_ACTIONS_FALLBACK,
    profiles: [],
    futureRestaurantAssociation: {
      currentKey: "default",
      restaurantIdImplemented: false,
    },
  };

const getUserPermissionModules = () => {
  const snapshot = getUsersSnapshot();
  const modules = Array.isArray(snapshot.permissionModules) && snapshot.permissionModules.length
    ? snapshot.permissionModules
    : USER_PERMISSION_MODULES_FALLBACK;

  return modules.map((module) => {
    const permissions = Array.isArray(module.permissions) && module.permissions.length
      ? module.permissions
      : USER_PERMISSION_ACTIONS_FALLBACK.map((action) => ({
          ...action,
          permission: `${module.key}_${action.key}`,
        }));

    return {
      ...module,
      permissions,
    };
  });
};

const getUserProfilePermissions = (userType) => {
  const profile = getUsersSnapshot().profiles?.find((entry) => entry.type === userType);
  return profile?.permissions && typeof profile.permissions === "object" ? profile.permissions : {};
};

const getAdminUserActorType = () => String(adminState.adminUserType || "").trim().toUpperCase();

const isSystemUserType = (userType) => SYSTEM_USER_TYPE_SET.has(String(userType || "").trim().toUpperCase());

const normalizeAdminUserScope = (value, userType = "") => {
  const normalizedValue = String(value || "").trim().toUpperCase();

  if (["SYSTEM", "SISTEMA", "PLATFORM", "PLATAFORMA"].includes(normalizedValue)) {
    return "SYSTEM";
  }

  if (["RESTAURANT", "RESTAURANTE", "OPERACIONAL"].includes(normalizedValue)) {
    return "RESTAURANT";
  }

  return isSystemUserType(userType) ? "SYSTEM" : "RESTAURANT";
};

const getAdminUserScope = (user = {}) =>
  normalizeAdminUserScope(
    user.userScope || user.user_scope || (user.platformScope === true ? "SYSTEM" : ""),
    user.userType || user.tipo_usuario
  );

const isSystemAdminActor = () =>
  adminState.adminPlatformScope === true || isSystemUserType(getAdminUserActorType());

const getManageableSystemUserTypesForActor = () =>
  SYSTEM_USER_MANAGEABLE_TYPES[getAdminUserActorType()] || [];

const canManageSystemUsers = () => getManageableSystemUserTypesForActor().length > 0;

const canManageRestaurantUsers = () => ["MASTER", "SOCIO", "SUPORTE", "OWNER"].includes(getAdminUserActorType());

const canManageAdminUsers = () => canManageSystemUsers() || canManageRestaurantUsers();

const canManagePlatformUsers = () => canManageSystemUsers();

const canManageUserScopes = () => isSystemAdminActor() && (canManageSystemUsers() || canManageRestaurantUsers());

const canCreateAdminUsers = () => canManageAdminUsers() && hasAdminPermission("users_create");

const canEditAdminUsers = () => canManageAdminUsers() && hasAdminPermission("users_edit");

const canDeleteAdminUsers = () => canManageAdminUsers() && hasAdminPermission("users_delete");

const getAdminUserTypeOptions = (selectedType = "GERENTE", userScope = "") => {
  const normalizedSelectedType = String(selectedType || "GERENTE").trim().toUpperCase();
  const normalizedScope = normalizeAdminUserScope(userScope, normalizedSelectedType);
  const actorType = getAdminUserActorType();
  const baseOptions =
    normalizedScope === "SYSTEM"
      ? SYSTEM_USER_TYPE_OPTIONS.filter((option) =>
          getManageableSystemUserTypesForActor().includes(option.key)
        )
      : actorType === "OWNER"
        ? OWNER_USER_TYPE_OPTIONS
        : canManageRestaurantUsers()
          ? RESTAURANT_USER_TYPE_OPTIONS
          : [];
  const options = [...baseOptions];

  if (normalizedSelectedType && !options.some((option) => option.key === normalizedSelectedType)) {
    options.unshift({
      key: normalizedSelectedType,
      label: normalizedSelectedType,
    });
  }

  return options;
};

const canSubmitSelectedAdminUser = (user) => {
  const userType = String(user?.userType || user?.tipo_usuario || "GERENTE").trim().toUpperCase();
  const userScope = getAdminUserScope(user);
  const actorType = getAdminUserActorType();

  if (!getAdminUserTypeOptions(userType, userScope).some((option) => option.key === userType)) {
    return false;
  }

  if (userScope === "SYSTEM") {
    return getManageableSystemUserTypesForActor().includes(userType);
  }

  if (actorType === "OWNER") {
    const targetRestaurant = String(user?.restaurantKey || getCurrentUsersRestaurantKey()).trim();
    return (
      RESTAURANT_USER_TYPE_SET.has(userType) &&
      userType !== "OWNER" &&
      targetRestaurant === getCurrentUsersRestaurantKey()
    );
  }

  return canManageRestaurantUsers() && RESTAURANT_USER_TYPE_SET.has(userType);
};

const getCurrentUsersRestaurantKey = () => {
  if (isSystemAdminActor()) {
    return "";
  }

  const users = Array.isArray(getUsersSnapshot().users) ? getUsersSnapshot().users : [];
  const firstRestaurantKey = users.find((user) => user.restaurantKey)?.restaurantKey || "";

  return (
    adminState.adminRestaurantKey ||
    getUsersSnapshot().restaurantKey ||
    adminState.commercialAccess?.restaurantKey ||
    adminState.commercialAccess?.key ||
    firstRestaurantKey ||
    "default"
  );
};

const getAdminUserId = (user = {}) => user.id || user.directoryId || user.login || "";

const getAdminUserRestaurantName = (user = {}) => {
  const type = String(user.userType || user.tipo_usuario || "").toUpperCase();
  const scope = getAdminUserScope(user);

  if (scope === "SYSTEM" || (type === "MASTER" && user.platformScope === true)) {
    return "Plataforma INOVAS Food";
  }

  return user.restaurantName || user.restaurant || user.tradeName || user.restaurantKey || getCurrentUsersRestaurantKey();
};

const getAdminUserPlan = (user = {}) => {
  const type = String(user.userType || user.tipo_usuario || "").toUpperCase();
  const scope = getAdminUserScope(user);

  if (scope === "SYSTEM" || (type === "MASTER" && user.platformScope === true)) {
    return "PLATAFORMA";
  }

  return (
    user.planName ||
    user.plan ||
    adminState.commercialAccess?.planName ||
    adminState.commercialAccess?.planKey ||
    adminState.commercialAccess?.plan ||
    "--"
  );
};

const getAdminUserCnpj = (user = {}) => user.cnpjMei || user.taxId || user.document || "";

const getAdminUserProfileLabel = (user = {}) => {
  const userType = String(user.userType || user.tipo_usuario || "").trim().toUpperCase();
  return user.userTypeLabel || USER_TYPE_LABELS[userType] || userType || "--";
};

const getAdminUserInitials = (user = {}) => {
  const name = String(user.name || user.nome || user.email || user.login || "").trim();
  const parts = name.split(/\s+/).filter(Boolean);
  const initials = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2);
  return initials.toUpperCase() || "US";
};

const getAdminUserSearchText = (user = {}) =>
  normalizeInventorySearchValue(
    [
      user.searchIndex,
      getAdminUserId(user),
      user.name,
      user.nome,
      getAdminUserRestaurantName(user),
      user.restaurantKey,
      user.email,
      user.login,
      user.phone,
      user.telefone,
      getAdminUserCnpj(user),
      getAdminUserPlan(user),
      user.userType,
      user.tipo_usuario,
      user.status,
      user.statusLabel,
    ].join(" ")
  );

const getFilteredAdminUsers = () => {
  const query = normalizeInventorySearchValue(adminState.searchQuery);
  const restaurantFilter = String(adminState.userFilters.restaurant || "").trim();
  const profileFilter = String(adminState.userFilters.profile || "").trim().toUpperCase();
  const statusFilter = String(adminState.userFilters.status || "").trim().toUpperCase();
  const users = Array.isArray(getUsersSnapshot().users) ? getUsersSnapshot().users : [];

  return users.filter((user) => {
    const userType = String(user.userType || user.tipo_usuario || "").trim().toUpperCase();
    const userStatus = String(user.status || "").trim().toUpperCase();
    const userRestaurant = String(user.restaurantKey || "").trim();
    const matchesSearch = !query || getAdminUserSearchText(user).includes(query);
    const matchesRestaurant = !restaurantFilter || userRestaurant === restaurantFilter;
    const matchesProfile = !profileFilter || userType === profileFilter;
    const matchesStatus = !statusFilter || userStatus === statusFilter;

    return matchesSearch && matchesRestaurant && matchesProfile && matchesStatus;
  });
};

const getAdminUserSortValue = (user = {}, key = "id") => {
  if (key === "name") {
    return user.name || user.nome || user.email || user.login || "";
  }

  if (key === "restaurant") {
    return getAdminUserRestaurantName(user);
  }

  if (key === "plan") {
    return getAdminUserPlan(user);
  }

  if (key === "profile") {
    return getAdminUserProfileLabel(user);
  }

  if (key === "status") {
    return user.statusLabel || user.status || "";
  }

  return getAdminUserId(user);
};

const getSortedAdminUsers = () => {
  const sortKey = USER_TABLE_COLUMNS.some((column) => column.key === adminState.userSort.key)
    ? adminState.userSort.key
    : "id";
  const direction = adminState.userSort.direction === "desc" ? -1 : 1;

  return [...getFilteredAdminUsers()].sort((left, right) =>
    String(getAdminUserSortValue(left, sortKey)).localeCompare(
      String(getAdminUserSortValue(right, sortKey)),
      "pt-BR",
      { numeric: true, sensitivity: "base" }
    ) * direction
  );
};

const getUsersPageCount = () => {
  const total = getSortedAdminUsers().length;
  return Math.max(1, Math.ceil(total / adminState.userPageSize));
};

const normalizeUsersPage = () => {
  const pageCount = getUsersPageCount();
  adminState.userPage = Math.min(Math.max(1, Number(adminState.userPage || 1)), pageCount);
};

const getPaginatedAdminUsers = () => {
  normalizeUsersPage();
  const sortedUsers = getSortedAdminUsers();
  const start = (adminState.userPage - 1) * adminState.userPageSize;
  return sortedUsers.slice(start, start + adminState.userPageSize);
};

const getBlankAdminUser = () => ({
  id: "",
  name: "",
  login: "",
  email: "",
  phone: "",
  telefone: "",
  restaurantKey: isSystemAdminActor() && canManageSystemUsers() ? "" : getCurrentUsersRestaurantKey(),
  status: "ACTIVE",
  userScope: isSystemAdminActor() && canManageSystemUsers() ? "SYSTEM" : "RESTAURANT",
  userType: isSystemAdminActor() && canManageSystemUsers()
    ? getManageableSystemUserTypesForActor()[0] || "VENDEDOR"
    : "GERENTE",
  tipo_usuario: isSystemAdminActor() && canManageSystemUsers()
    ? getManageableSystemUserTypesForActor()[0] || "VENDEDOR"
    : "GERENTE",
  permissions: {},
  effectivePermissions: {},
  createdAt: "",
  lastAccessAt: "",
});

const getSelectedAdminUser = () => {
  if (adminState.selectedUserLogin === NEW_ADMIN_USER_LOGIN) {
    return {
      ...getBlankAdminUser(),
      ...(adminState.userDraft || {}),
    };
  }

  const users = Array.isArray(getUsersSnapshot().users) ? getUsersSnapshot().users : [];
  const selectedUser =
    users.find((user) => user.login === adminState.selectedUserLogin) ||
    getPaginatedAdminUsers()[0] ||
    getSortedAdminUsers()[0] ||
    users[0] ||
    null;

  if (selectedUser) {
    adminState.selectedUserLogin = selectedUser.login;
    return selectedUser;
  }

  return getBlankAdminUser();
};

const renderAdminUserStatus = (user) => {
  const isBlocked = user.status === "BLOCKED";
  const isActive = user.status === "ACTIVE";
  const statusClass = isBlocked ? "is-blocked" : isActive ? "is-active" : "is-inactive";

  return `
    <span class="admin-user-status ${statusClass}">
      <span class="admin-user-status-dot" aria-hidden="true"></span>
      ${escapeHtml(user.statusLabel || (isBlocked ? "Bloqueado" : isActive ? "Ativo" : "Inativo"))}
    </span>
  `;
};

const renderAdminUserSortButton = (column) => {
  if (!column.sortable) {
    return escapeHtml(column.label);
  }

  const isActive = adminState.userSort.key === column.key;
  const direction = adminState.userSort.direction === "desc" ? "desc" : "asc";
  const indicator = isActive ? (direction === "desc" ? "v" : "^") : "";

  return `
    <button class="admin-users-sort-button" type="button" data-user-sort="${escapeHtml(column.key)}">
      <span>${escapeHtml(column.label)}</span>
      <span aria-hidden="true">${escapeHtml(indicator)}</span>
    </button>
  `;
};

const renderAdminUserIcon = (icon) => {
  const icons = {
    view: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.8 12s3.3-6 9.2-6 9.2 6 9.2 6-3.3 6-9.2 6-9.2-6-9.2-6Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.7" stroke="currentColor" stroke-width="1.8"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 20 4.7-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Zm11.2-13.2 3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    delete: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  return icons[icon] || "";
};

const renderAdminUserActions = (user) => {
  const login = user.login || "";
  const canEditUser = canEditAdminUsers() && canSubmitSelectedAdminUser(user);
  const canDeleteUser = canDeleteAdminUsers() && canSubmitSelectedAdminUser(user);
  const isBusy = adminState.userBusyLogin === login || adminState.userSaving;

  return `
    <div class="admin-user-row-actions">
      <button class="admin-user-icon-button" type="button" data-user-view="${escapeHtml(login)}" aria-label="Visualizar usuário" title="Visualizar usuário">
        ${renderAdminUserIcon("view")}
      </button>
      <button class="admin-user-icon-button" type="button" data-user-select="${escapeHtml(login)}" aria-label="Editar usuário" title="Editar usuário" ${!canEditUser ? "disabled" : ""}>
        ${renderAdminUserIcon("edit")}
      </button>
      <button
        class="admin-user-icon-button is-danger"
        type="button"
        data-user-delete="${escapeHtml(login)}"
        aria-label="Excluir usuário"
        title="Excluir usuário"
        ${isBusy || !canDeleteUser ? "disabled" : ""}
      >
        ${renderAdminUserIcon("delete")}
      </button>
    </div>
  `;
};

const renderAdminUserRow = (user) => {
  const isSelected = adminState.selectedUserLogin === user.login;
  const profileKey = String(user.userType || user.tipo_usuario || "").trim().toLowerCase();
  const plan = getAdminUserPlan(user) || "--";

  return `
    <tr class="${isSelected ? "is-selected" : ""}" data-user-row="${escapeHtml(user.login || "")}">
      <td>
        <strong>${escapeHtml(getAdminUserId(user) || "--")}</strong>
      </td>
      <td>
        <div class="admin-user-identity">
          <span class="admin-user-avatar" aria-hidden="true">${escapeHtml(getAdminUserInitials(user))}</span>
          <span>
            <strong>${escapeHtml(user.name || user.nome || user.email || "--")}</strong>
            <small>${escapeHtml(user.email || "Sem e-mail")}</small>
          </span>
        </div>
      </td>
      <td>
        <strong>${escapeHtml(getAdminUserRestaurantName(user) || "--")}</strong>
        <small>${escapeHtml(user.phone || user.telefone || getAdminUserCnpj(user) || "--")}</small>
      </td>
      <td>
        <span class="admin-user-badge is-plan">${escapeHtml(plan)}</span>
      </td>
      <td>
        <span class="admin-user-badge is-profile is-${escapeHtml(profileKey)}">${escapeHtml(getAdminUserProfileLabel(user))}</span>
      </td>
      <td>${renderAdminUserStatus(user)}</td>
      <td>${renderAdminUserActions(user)}</td>
    </tr>
  `;
};

const renderPermissionCheckbox = ({ permission, label, checked, disabled }) => `
  <label class="admin-permission-check">
    <input
      type="checkbox"
      data-user-permission="${escapeHtml(permission)}"
      ${checked ? "checked" : ""}
      ${disabled ? "disabled" : ""}
    />
    <span>${escapeHtml(label)}</span>
  </label>
`;

const renderAdminUserPermissions = (user, isBusy = false) => {
  const userType = user.userType || user.tipo_usuario || "CUSTOM";
  const isCustom = userType === "CUSTOM";
  const sourcePermissions = isCustom
    ? user.permissions || {}
    : getUserProfilePermissions(userType);
  const fallbackEffectivePermissions = user.effectivePermissions || {};
  const permissions = {
    ...fallbackEffectivePermissions,
    ...sourcePermissions,
  };

  return `
    <div class="admin-permission-grid">
      ${getUserPermissionModules()
        .map((module) => `
          <article class="admin-permission-module">
            <header>
              <strong>${escapeHtml(module.label || module.key)}</strong>
            </header>
            <div>
              ${module.permissions
                .map((entry) =>
                  renderPermissionCheckbox({
                    permission: entry.permission,
                    label: entry.label,
                    checked: permissions[entry.permission] === true,
                    disabled: isBusy || !isCustom,
                  })
                )
                .join("")}
            </div>
          </article>
        `)
        .join("")}
    </div>
  `;
};

const renderAdminUsersTable = () => {
  const paginatedUsers = getPaginatedAdminUsers();

  return `
    <div class="admin-users-table-wrap">
      <table class="admin-users-table">
        <thead>
          <tr>
            ${USER_TABLE_COLUMNS.map((column) => `<th scope="col">${renderAdminUserSortButton(column)}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${
            paginatedUsers.length
              ? paginatedUsers.map(renderAdminUserRow).join("")
              : `
                <tr>
                  <td colspan="${escapeHtml(String(USER_TABLE_COLUMNS.length))}">
                    <div class="admin-empty-state admin-empty-state-soft">
                      <strong>Nenhum usuário encontrado</strong>
                      <span>Ajuste a busca ou os filtros ativos.</span>
                    </div>
                  </td>
                </tr>
              `
          }
        </tbody>
      </table>
    </div>
  `;
};

const renderAdminUsersPagination = () => {
  const filteredCount = getFilteredAdminUsers().length;
  const pageCount = getUsersPageCount();
  const start = filteredCount ? (adminState.userPage - 1) * adminState.userPageSize + 1 : 0;
  const end = Math.min(filteredCount, adminState.userPage * adminState.userPageSize);

  return `
    <footer class="admin-users-pagination">
      <div>
        <strong>${escapeHtml(String(start))}-${escapeHtml(String(end))}</strong>
        <span>de ${escapeHtml(String(filteredCount))}</span>
      </div>
      <label>
        <span>Por página</span>
        <select class="admin-input" data-user-page-size>
          ${USER_PAGE_SIZE_OPTIONS.map((size) => `
            <option value="${escapeHtml(String(size))}" ${size === adminState.userPageSize ? "selected" : ""}>
              ${escapeHtml(String(size))}
            </option>
          `).join("")}
        </select>
      </label>
      <div class="admin-users-page-actions">
        <button class="admin-action-button is-compact" type="button" data-user-page="prev" ${adminState.userPage <= 1 ? "disabled" : ""}>
          Anterior
        </button>
        <span>${escapeHtml(String(adminState.userPage))}/${escapeHtml(String(pageCount))}</span>
        <button class="admin-action-button is-compact" type="button" data-user-page="next" ${adminState.userPage >= pageCount ? "disabled" : ""}>
          Próxima
        </button>
      </div>
    </footer>
  `;
};

const getAdminUsersRestaurantFilterOptions = () => {
  const users = Array.isArray(getUsersSnapshot().users) ? getUsersSnapshot().users : [];
  const options = new Map();

  users.forEach((user) => {
    const restaurantKey = String(user.restaurantKey || "").trim();

    if (restaurantKey) {
      options.set(restaurantKey, getAdminUserRestaurantName(user));
    }
  });

  return [...options.entries()]
    .map(([key, label]) => ({ key, label }))
    .sort((left, right) => left.label.localeCompare(right.label, "pt-BR", { sensitivity: "base" }));
};

const renderAdminUsersFilters = () => `
  <div class="admin-users-toolbar" aria-label="Filtros de usuários">
    <label class="admin-delivery-field">
      <span>Busca</span>
      <input
        class="admin-input"
        type="search"
        value="${escapeHtml(adminState.searchQuery)}"
        placeholder="ID, nome, restaurante, e-mail, telefone ou CNPJ"
        data-user-inline-search
      />
    </label>
    <label class="admin-delivery-field">
      <span>Restaurante</span>
      <select class="admin-input" data-user-filter="restaurant">
        <option value="">Todos</option>
        ${getAdminUsersRestaurantFilterOptions().map((option) => `
          <option value="${escapeHtml(option.key)}" ${adminState.userFilters.restaurant === option.key ? "selected" : ""}>
            ${escapeHtml(option.label)}
          </option>
        `).join("")}
      </select>
    </label>
    <label class="admin-delivery-field">
      <span>Perfil</span>
      <select class="admin-input" data-user-filter="profile">
        <option value="">Todos</option>
        ${USER_TYPE_OPTIONS.map((option) => `
          <option value="${escapeHtml(option.key)}" ${adminState.userFilters.profile === option.key ? "selected" : ""}>
            ${escapeHtml(option.label)}
          </option>
        `).join("")}
      </select>
    </label>
    <label class="admin-delivery-field">
      <span>Status</span>
      <select class="admin-input" data-user-filter="status">
        <option value="">Todos</option>
        ${USER_STATUS_OPTIONS.map((option) => `
          <option value="${escapeHtml(option.key)}" ${adminState.userFilters.status === option.key ? "selected" : ""}>
            ${escapeHtml(option.label)}
          </option>
        `).join("")}
      </select>
    </label>
    <button class="admin-button admin-button-secondary admin-users-clear-filters" type="button" data-user-clear-filters>
      Limpar filtros
    </button>
  </div>
`;

const renderAdminUserScopeField = ({ userScope, disabled }) => {
  if (!canManagePlatformUsers()) {
    return `
      <input type="hidden" name="userScope" value="RESTAURANT" />
      <div class="admin-user-scope-readonly">
        <span>Tipo de usuário</span>
        <strong>Usuário de Restaurante</strong>
      </div>
    `;
  }

  return `
    <fieldset class="admin-user-scope-group">
      <legend>Tipo de usuário</legend>
      ${USER_SCOPE_OPTIONS.map((option) => `
        <label class="admin-user-scope-option">
          <input
            type="radio"
            name="userScope"
            value="${escapeHtml(option.key)}"
            data-user-scope
            ${option.key === userScope ? "checked" : ""}
            ${disabled ? "disabled" : ""}
          />
          <span>${escapeHtml(option.label)}</span>
        </label>
      `).join("")}
    </fieldset>
  `;
};

const renderAdminUserDialog = () => {
  if (!adminState.userDialogMode) {
    return "";
  }

  const selectedUser = getSelectedAdminUser();
  const isCreating = adminState.selectedUserLogin === NEW_ADMIN_USER_LOGIN || !selectedUser.login;
  const isViewing = adminState.userDialogMode === "view";
  const isBusy = adminState.isLoadingUsers || adminState.userSaving;
  const userScope = getAdminUserScope(selectedUser);
  const selectedUserType = selectedUser.userType || selectedUser.tipo_usuario || (userScope === "SYSTEM" ? "MASTER" : "GERENTE");
  const selectedUserCanSubmit =
    (isCreating ? canCreateAdminUsers() : canEditAdminUsers()) && canSubmitSelectedAdminUser(selectedUser);
  const formDisabled = isViewing || isBusy || !selectedUserCanSubmit;
  const selectedRestaurantKey = userScope === "SYSTEM" ? "" : selectedUser.restaurantKey || getCurrentUsersRestaurantKey();
  const dialogTitle = isViewing
    ? selectedUser.name || selectedUser.login || "Visualizar usuário"
    : isCreating
      ? "Novo usuário"
      : selectedUser.name || selectedUser.login || "Editar usuário";

  return `
    <div class="admin-users-modal" role="presentation">
      <button class="admin-users-modal-backdrop" type="button" data-user-dialog-close aria-label="Fechar formulario"></button>
      <aside class="admin-users-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-user-dialog-title">
        <header class="admin-users-dialog-head">
          <div>
            <span class="admin-chip">${escapeHtml(isViewing ? "Visualizacao" : isCreating ? "Cadastro" : "Edição")}</span>
            <h3 id="admin-user-dialog-title">${escapeHtml(dialogTitle)}</h3>
            <p>${escapeHtml(userScope === "SYSTEM" ? "Usuário da plataforma INOVAS Food." : "Usuário vinculado a um restaurante.")}</p>
          </div>
          <button class="admin-user-icon-button" type="button" data-user-dialog-close aria-label="Fechar" title="Fechar">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
          </button>
        </header>

        <form class="admin-users-form-card" data-user-form>
          <input type="hidden" name="id" value="${escapeHtml(selectedUser.id || "")}" />
          <input type="hidden" name="login" value="${escapeHtml(selectedUser.login || "")}" />

          ${renderAdminUserScopeField({ userScope, disabled: isViewing || isBusy || !canManageUserScopes() })}

          <div class="admin-users-form-grid">
            <label class="admin-delivery-field">
              <span>Nome</span>
              <input class="admin-input" name="name" value="${escapeHtml(selectedUser.name || selectedUser.nome || "")}" ${formDisabled ? "disabled" : ""} required />
            </label>
            <label class="admin-delivery-field">
              <span>E-mail</span>
              <input class="admin-input" name="email" type="email" value="${escapeHtml(selectedUser.email || "")}" ${formDisabled ? "disabled" : ""} required />
            </label>
            <label class="admin-delivery-field">
              <span>Telefone</span>
              <input class="admin-input" name="phone" inputmode="tel" value="${escapeHtml(selectedUser.phone || selectedUser.telefone || "")}" ${formDisabled ? "disabled" : ""} required />
            </label>
            ${
              userScope === "RESTAURANT"
                ? `
                  <label class="admin-delivery-field">
                    <span>Restaurante</span>
                    <input
                      class="admin-input"
                      name="restaurantKey"
                      value="${escapeHtml(selectedRestaurantKey)}"
                      ${formDisabled ? "disabled" : ""}
                      ${isSystemAdminActor() && canManageRestaurantUsers() ? "" : "readonly"}
                      required
                    />
                  </label>
                `
                : `<input type="hidden" name="restaurantKey" value="" />`
            }
            <label class="admin-delivery-field">
              <span>Perfil</span>
              <select class="admin-input" name="userType" ${formDisabled ? "disabled" : ""} required>
                ${getAdminUserTypeOptions(selectedUserType, userScope).map((option) => `
                  <option value="${escapeHtml(option.key)}" ${option.key === selectedUserType ? "selected" : ""}>${escapeHtml(option.label)}</option>
                `).join("")}
              </select>
            </label>
            <label class="admin-delivery-field">
              <span>Status</span>
              <select class="admin-input" name="status" ${formDisabled ? "disabled" : ""}>
                ${USER_STATUS_OPTIONS.map((option) => `
                  <option value="${escapeHtml(option.key)}" ${option.key === (selectedUser.status || "ACTIVE") ? "selected" : ""}>${escapeHtml(option.label)}</option>
                `).join("")}
              </select>
            </label>
            <label class="admin-delivery-field">
              <span>${isCreating ? "Senha inicial" : "Nova senha"}</span>
              <input class="admin-input" name="password" type="password" minlength="6" autocomplete="new-password" placeholder="${isCreating ? "Obrigatória" : "Preencha para redefinir"}" ${formDisabled ? "disabled" : ""} ${isCreating ? "required" : ""} />
            </label>
          </div>

          <section class="admin-users-permissions" hidden aria-hidden="true">
            <header class="admin-users-card-head">
              <div>
                <span class="admin-chip">Permissões</span>
                <h3>Modulos e ações</h3>
              </div>
              <small>${selectedUserType === "CUSTOM" ? "Permissões individuais" : "Perfil padrão aplicado automaticamente"}</small>
            </header>
            ${
              selectedUserCanSubmit
                ? ""
                : `
                  <div class="admin-feedback is-error">
                    Este perfil e protegido ou esta fora do seu escopo de administração.
                  </div>
                `
            }
            <details class="admin-users-permission-details">
              <summary>Personalizar permissões</summary>
              ${renderAdminUserPermissions(selectedUser, isBusy)}
            </details>
          </section>

          <div class="admin-delivery-savebar">
            <div>
              <strong>${escapeHtml(getAdminUserProfileLabel({ ...selectedUser, userType: selectedUserType }))}</strong>
              <span>${escapeHtml(userScope === "SYSTEM" ? "Administração da plataforma" : `Restaurante ${selectedRestaurantKey || "não informado"}`)}</span>
            </div>
            <div class="admin-delivery-savebar-actions">
              <button class="admin-button admin-button-secondary" type="button" data-user-dialog-close>
                ${isViewing ? "Fechar" : "Cancelar"}
              </button>
              ${
                isViewing && canEditAdminUsers() && canSubmitSelectedAdminUser(selectedUser)
                  ? `<button class="admin-button admin-button-primary" type="button" data-user-select="${escapeHtml(selectedUser.login || "")}">Editar</button>`
                  : ""
              }
              ${
                !isViewing && !isCreating
                  ? `<button class="admin-button admin-button-secondary" type="button" data-user-reset-password ${formDisabled ? "disabled" : ""}>Redefinir senha</button>`
                  : ""
              }
              ${
                !isCreating &&
                selectedUser.status === "PENDING" &&
                selectedUser.credentialMode === "INVITE" &&
                canEditAdminUsers()
                  ? `<button class="admin-button admin-button-secondary" type="button" data-user-resend-invite ${isBusy ? "disabled" : ""}>Reenviar convite</button>`
                  : ""
              }
              ${
                !isViewing
                  ? `<button class="admin-button admin-button-primary" type="submit" ${formDisabled ? "disabled" : ""}>
                      ${adminState.userSaving ? "Salvando..." : "Salvar usuário"}
                    </button>`
                  : ""
              }
            </div>
          </div>
        </form>
      </aside>
    </div>
  `;
};

const renderUsersModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");

  if (!moduleRoot) {
    return;
  }

  const snapshot = getUsersSnapshot();
  const users = Array.isArray(snapshot.users) ? snapshot.users : [];
  const isBusy = adminState.isLoadingUsers || adminState.userSaving;
  const activeCount = users.filter((user) => user.status === "ACTIVE").length;
  const inactiveCount = users.filter((user) => user.status !== "ACTIVE" && user.status !== "BLOCKED").length;
  const blockedCount = users.filter((user) => user.status === "BLOCKED").length;

  moduleRoot.innerHTML = `
    <header class="admin-users-page-head">
      <div>
        <h2>Usuários</h2>
        <p>Gerencie os usuários e permissões do sistema por escopo.</p>
      </div>
      ${
        canCreateAdminUsers()
          ? `
            <a class="admin-button admin-button-primary admin-users-new-button" href="/admin/usuarios/novo" data-user-new ${isBusy ? 'aria-disabled="true"' : ""}>
              <span aria-hidden="true">+</span>
              Novo usuário
            </a>
          `
          : ""
      }
    </header>

    <section class="admin-users-summary-grid" aria-label="Resumo de usuários">
      <article class="admin-users-summary-card is-total">
        <span class="admin-users-summary-icon" aria-hidden="true">${renderAdminUserIcon("view")}</span>
        <div>
          <span>Total de usuários</span>
          <strong>${escapeHtml(String(users.length))}</strong>
          <small>Todos os usuários</small>
        </div>
      </article>
      <article class="admin-users-summary-card is-active">
        <span class="admin-users-summary-icon" aria-hidden="true">${renderAdminUserIcon("view")}</span>
        <div>
          <span>Ativos</span>
          <strong>${escapeHtml(String(activeCount))}</strong>
          <small>Usuários ativos</small>
        </div>
      </article>
      <article class="admin-users-summary-card is-inactive">
        <span class="admin-users-summary-icon" aria-hidden="true">${renderAdminUserIcon("view")}</span>
        <div>
          <span>Inativos</span>
          <strong>${escapeHtml(String(inactiveCount))}</strong>
          <small>Usuários inativos</small>
        </div>
      </article>
      <article class="admin-users-summary-card is-blocked">
        <span class="admin-users-summary-icon" aria-hidden="true">${renderAdminUserIcon("delete")}</span>
        <div>
          <span>Bloqueados</span>
          <strong>${escapeHtml(String(blockedCount))}</strong>
          <small>Usuários bloqueados</small>
        </div>
      </article>
    </section>

    <section class="admin-users-layout" data-users-root>
      ${
        adminState.actionMessage
          ? `<div class="admin-feedback is-${escapeHtml(adminState.actionTone || "success")}">${escapeHtml(adminState.actionMessage)}</div>`
          : ""
      }

      <article class="admin-users-list-card">
        ${renderAdminUsersFilters()}

        ${
          adminState.isLoadingUsers
            ? `
              <div class="admin-empty-state admin-empty-state-loading">
                <strong>Carregando usuários</strong>
                <span>Sincronizando acessos do gestor.</span>
              </div>
            `
            : `
              ${renderAdminUsersTable()}
              ${renderAdminUsersPagination()}
            `
        }
      </article>
    </section>

    ${renderAdminUserDialog()}
  `;
};

const renderPlaceholderModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const section = getNavigationSectionByKey(adminState.activeSection);
  const roadmapLabel = ["scheduled", "menu", "promotions", "reviews", "settings"].includes(
    adminState.activeSection
  )
    ? "Fase 2 do gestor"
    : "Próxima fase";

  if (!moduleRoot) {
    return;
  }

  moduleRoot.innerHTML = `
    <div class="admin-empty-state">
      <strong>${escapeHtml(section?.label || "Modulo")} em preparação</strong>
      <span>${escapeHtml(
        `${roadmapLabel}: este modulo entra depois da consolidacao do fluxo principal de pedidos. A base de navegacao já esta pronta para evoluir sem refazer o gestor.`
      )}</span>
    </div>
  `;
};

const renderPlanBlockedModule = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const section = getNavigationSectionByKey(adminState.activeSection);
  const featureKey = SECTION_FEATURE_MAP[adminState.activeSection] || "";
  const minPlan = FEATURE_MIN_PLAN[featureKey] || null;
  const currentPlan = adminState.commercialAccess?.planName || adminState.commercialAccess?.planKey || "";
  const featureLabel = adminState.commercialAccess?.features?.[featureKey]?.label || section?.label || "Este módulo";

  if (!moduleRoot) {
    return;
  }

  moduleRoot.innerHTML = `
    <div class="admin-empty-state admin-plan-locked" data-admin-plan-blocked>
      <span class="admin-plan-locked-icon" aria-hidden="true">🔒</span>
      <strong>${escapeHtml(section?.label || "Módulo")} faz parte do plano ${escapeHtml(minPlan?.name || "superior")}</strong>
      <span>${escapeHtml(
        minPlan
          ? `${featureLabel} está incluso no plano ${minPlan.name} (${minPlan.price}/mês)${currentPlan ? `. Seu plano hoje: ${currentPlan}` : ""}.`
          : `${featureLabel} não está liberado no contrato atual.`
      )}</span>
      <span>Para liberar, fale com a equipe INOVAS: a mudança de plano é feita na hora, sem perder nenhum dado.</span>
      <a class="admin-button admin-button-primary" href="https://inovasfood.com.br/#planos" target="_blank" rel="noopener">Ver planos</a>
    </div>
  `;
};

const renderModuleContentBody = () => {
  if (!hasPlanFeatureForSection(adminState.activeSection)) {
    renderPlanBlockedModule();
    adminState.expandedBoardColumnKey = "";
    renderBoardColumnModal();
    return;
  }

  if (adminState.activeSection === "dashboard") {
    renderDashboardModule();
    adminState.expandedBoardColumnKey = "";
    renderBoardColumnModal();
    return;
  }

  if (adminState.activeSection === "orders") {
    renderOrdersModuleShell();
    renderBoard();
    renderClosedOrders();
    renderBoardColumnModal();
    return;
  }

  adminState.expandedBoardColumnKey = "";
  renderBoardColumnModal();

  if (adminState.activeSection === "cash-register") {
    const moduleRoot = document.querySelector("[data-admin-module-content]");
    window.InovasCashRegister?.mount(moduleRoot, {
      adminName: adminState.adminDisplayName,
      restaurantName: adminState.adminRestaurantName,
      permissions: adminState.adminPermissions,
    });
    return;
  }

  if (adminState.activeSection === "scheduled") {
    renderScheduledModule();
    return;
  }

  if (adminState.activeSection === "menu") {
    renderMenuModule();
    return;
  }

  if (adminState.activeSection === "promotions") {
    renderPromotionsModule();
    return;
  }

  if (adminState.activeSection === "reviews") {
    renderReviewsModule();
    return;
  }

  if (adminState.activeSection === "deliveries") {
    renderDeliveriesModule();
    return;
  }

  if (adminState.activeSection === "customers") {
    renderCustomerModule();
    return;
  }

  if (adminState.activeSection === "finance") {
    renderFinanceModule();
    return;
  }

  if (adminState.activeSection === "metrics") {
    renderResultsModule();
    return;
  }

  if (adminState.activeSection === "reports") {
    renderReportsV2();
    return;
  }

  if (adminState.activeSection === "forecast") {
    renderForecastModule();
    return;
  }

  if (adminState.activeSection === "fiscal") {
    renderFiscalModule();
    return;
  }

  if (adminState.activeSection === "inventory") {
    renderInventoryModule();
    return;
  }

  if (adminState.activeSection === "settings") {
    renderRestaurantSettingsModule();
    return;
  }

  if (adminState.activeSection === "users") {
    renderUsersModule();
    return;
  }

  if (adminState.activeSection === "audit") {
    renderAuditModule();
    return;
  }

  renderPlaceholderModule();
};

const getSystemFilterValuesForSection = (sectionKey = adminState.activeSection) =>
  adminState.systemFilters?.[sectionKey] || {};

const renderSystemGlobalFilters = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const filters = SYSTEM_GLOBAL_FILTERS[adminState.activeSection];

  if (!moduleRoot || !isSystemAdminActor() || !filters) {
    return;
  }

  const values = getSystemFilterValuesForSection();
  const sectionLabel = getNavigationSectionByKey(adminState.activeSection)?.label || "Modulo";
  const isConsolidatedSection = ["finance", "reports", "metrics"].includes(adminState.activeSection);

  moduleRoot.querySelector("[data-system-global-filters]")?.remove();
  moduleRoot.insertAdjacentHTML("afterbegin", `
    <section class="admin-system-filter-bar" data-system-global-filters data-system-section="${escapeHtml(adminState.activeSection)}">
      <div class="admin-system-filter-title">
        <span>${escapeHtml(sectionLabel)}</span>
        <strong>${escapeHtml(isConsolidatedSection && !values.restaurant ? "Consolidado da plataforma" : "Filtros da plataforma")}</strong>
      </div>
      <div class="admin-system-filter-grid">
        ${filters.map((filter) => `
          <label class="admin-system-filter-field">
            <span>${escapeHtml(filter.label)}</span>
            <input
              class="admin-input"
              type="${escapeHtml(filter.type || "search")}"
              data-system-filter="${escapeHtml(filter.key)}"
              value="${escapeHtml(values[filter.key] || "")}"
              placeholder="${escapeHtml(filter.placeholder || "")}"
            />
          </label>
        `).join("")}
      </div>
    </section>
  `);
};

// Pedidos e Caixa só no app INOVAS PDV: no navegador essas telas mostram
// o aviso com o botão de baixar o app (quando a regra estiver ligada).
const GESTOR_PDV_DOWNLOAD_URL =
  "https://github.com/Paulo-Novais/tokyo-sushi-delivery-site/releases/download/gestor-pdv/INOVAS-PDV-Setup.exe";
// App INOVAS PDV: a partir da 0.3.1 o app oferece window.InovasPDV
// (versão e atualizar). App 0.2.0 roda no Electron sem se identificar.
const getPdvAppBridge = () =>
  typeof window !== "undefined" && window.InovasPDV && typeof window.InovasPDV.updateNow === "function" ? window.InovasPDV : null;
const isInsideOutdatedPdvApp = () => {
  const userAgent = String(navigator.userAgent || "");
  return /\bElectron\//.test(userAgent) && !/\bInovasPDV\/\d/.test(userAgent);
};
// Faixa "Nova versão do app" (app 0.3.1+): pergunta ao app se há atualização
// baixada e mostra o botão "Atualizar agora" no topo do Gestor.
const syncPdvAppUpdateBanner = async () => {
  const bridge = getPdvAppBridge();
  if (!bridge || typeof bridge.getUpdate !== "function" || !document.body) return;
  let info = null;
  try {
    info = await bridge.getUpdate();
  } catch {
    return;
  }
  let banner = document.querySelector("[data-pdv-update-banner]");
  if (!info?.available) {
    banner?.remove();
    return;
  }
  if (!banner) {
    banner = document.createElement("div");
    banner.className = "gx-pdv-update-banner";
    banner.setAttribute("data-pdv-update-banner", "");
    banner.setAttribute("role", "status");
    document.body.appendChild(banner);
  }
  banner.innerHTML = `
    <span><strong>Nova versão do app INOVAS PDV (${escapeHtml(info.available)}).</strong> <small data-pdv-update-status>Instala em menos de 1 minuto; o login continua salvo.</small></span>
    <button type="button" data-pdv-update-now>Atualizar agora</button>`;
};
if (typeof window !== "undefined") {
  window.addEventListener("load", () => {
    void syncPdvAppUpdateBanner();
    window.setInterval(() => void syncPdvAppUpdateBanner(), 5 * 60 * 1000);
  });
}

// Nova versão do sistema publicada (site): aviso obrigatório no topo e a tela
// atualiza sozinha. Compara o "?v=<hash>" dos arquivos que esta tela carregou
// com o da página publicada agora; mudou qualquer um (JS ou CSS) = versão nova.
// Se a pessoa estiver digitando ou com uma janela aberta, espera ela terminar
// (no máximo alguns minutos) para não perder o que está sendo feito.
const SITE_UPDATE_CHECK_MS = 60 * 1000;
const SITE_UPDATE_COUNTDOWN_S = 30;
const SITE_UPDATE_MAX_WAIT_MS = 3 * 60 * 1000;
const readAssetVersions = (root) => {
  const versions = {};
  root.querySelectorAll('script[src*="?v="], link[rel="stylesheet"][href*="?v="]').forEach((element) => {
    const url = element.getAttribute("src") || element.getAttribute("href") || "";
    const [assetPath, query = ""] = url.split("?");
    const version = new URLSearchParams(query).get("v");
    if (assetPath && version) versions[assetPath] = version;
  });
  return versions;
};
const hasNewerAssetVersion = (loaded, published) =>
  Object.keys(loaded).some((assetPath) => published[assetPath] && published[assetPath] !== loaded[assetPath]);
const isOperatorBusy = () => {
  if (document.querySelector("dialog[open]")) return true;
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return false;
  if (active.isContentEditable) return true;
  if (active instanceof HTMLTextAreaElement) return active.value.trim() !== "";
  if (active instanceof HTMLInputElement) {
    return !["button", "submit", "checkbox", "radio", "range", "color", "file"].includes(active.type) && active.value.trim() !== "";
  }
  return false;
};
const startSiteUpdateWatch = () => {
  if (typeof window === "undefined" || !document.body || document.body.dataset.adminPage === "login") return;
  const loaded = readAssetVersions(document);
  // Sem "?v=" (servidor local de testes) não há como comparar versões.
  if (!Object.keys(loaded).length) return;
  let updating = false;
  const showAndReload = () => {
    if (updating) return;
    updating = true;
    document.querySelector("[data-pdv-update-banner]")?.remove();
    const banner = document.createElement("div");
    banner.className = "gx-pdv-update-banner gx-site-update-banner";
    banner.setAttribute("data-site-update-banner", "");
    banner.setAttribute("role", "alert");
    banner.innerHTML = `
      <span><strong>Nova versão do sistema.</strong> <small data-site-update-status></small></span>
      <button type="button" data-site-update-now>Atualizar agora</button>`;
    document.body.appendChild(banner);
    const status = banner.querySelector("[data-site-update-status]");
    const reload = () => window.location.reload();
    banner.querySelector("[data-site-update-now]").addEventListener("click", reload);
    const startedAt = Date.now();
    let secondsLeft = SITE_UPDATE_COUNTDOWN_S;
    const tick = () => {
      if (secondsLeft > 0) {
        status.textContent = `A tela atualiza sozinha em ${secondsLeft} s. O que já foi salvo continua salvo.`;
        secondsLeft -= 1;
        return;
      }
      if (isOperatorBusy() && Date.now() - startedAt < SITE_UPDATE_MAX_WAIT_MS) {
        status.textContent = "Atualiza assim que você terminar o que está fazendo.";
        return;
      }
      window.clearInterval(timer);
      status.textContent = "Atualizando…";
      reload();
    };
    const timer = window.setInterval(tick, 1000);
    tick();
  };
  const check = async () => {
    if (updating) return;
    try {
      const response = await fetch(window.location.pathname, { cache: "no-store", credentials: "same-origin" });
      if (!response.ok) return;
      const html = await response.text();
      const published = readAssetVersions(new DOMParser().parseFromString(html, "text/html"));
      if (hasNewerAssetVersion(loaded, published)) showAndReload();
    } catch {
      // Sem internet agora: confere de novo na próxima volta.
    }
  };
  window.setInterval(() => void check(), SITE_UPDATE_CHECK_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void check();
  });
};
if (typeof window !== "undefined") {
  window.addEventListener("load", startSiteUpdateWatch);
}

const sendBrowserRestaurantToDashboard = () => {
  adminState.activeSection = "dashboard";
  ensureActiveSectionAllowed();
  if (["orders", "cash-register"].includes(adminState.activeSection)) {
    adminState.activeSection =
      getVisibleNavSections().find((section) => IMPLEMENTED_SECTIONS.has(section.key) && !["orders", "cash-register"].includes(section.key))?.key ||
      "dashboard";
  }
  try {
    window.history.replaceState(null, "", "/admin/?section=dashboard");
  } catch (error) {
    // Sem histórico: segue só trocando a tela.
  }
};

const isPdvAppBlockedSection = () =>
  adminState.pdvAppBlocked === true && ["orders", "cash-register"].includes(adminState.activeSection);

const renderPdvAppRequired = () => {
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const statsRoot = document.querySelector("[data-admin-stats]");
  const detailRoot = document.querySelector("[data-admin-order-detail]");
  if (statsRoot) statsRoot.innerHTML = "";
  if (detailRoot) detailRoot.innerHTML = "";
  if (!moduleRoot) return;
  const area = adminState.activeSection === "cash-register" ? "Caixa e Comandas" : "Pedidos";
  // Aberto dentro de um app INOVAS PDV antigo (0.2.0, que ainda não se
  // identifica): em vez de "baixar o app", pede para atualizar.
  if (isInsideOutdatedPdvApp()) {
    const bridge = getPdvAppBridge();
    moduleRoot.innerHTML = `
      <section class="gx-pdv-required is-update" data-pdv-app-update>
        <span class="gx-pdv-required-chip">Atualização obrigatória</span>
        <h2>Atualize o app INOVAS PDV</h2>
        <p>Seu app está numa versão antiga e por isso ainda não abre ${escapeHtml(area)}. A versão nova já está disponível e instala em menos de 1 minuto.</p>
        ${
          bridge
            ? `<button type="button" class="gx-pdv-required-download" data-pdv-update-now>Atualizar agora</button>
               <small data-pdv-update-status>O app fecha, instala e abre sozinho. O login continua salvo.</small>`
            : `<ol class="gx-pdv-update-steps">
                 <li>No <strong>topo do app</strong>, clique em <strong>Atualizar para…</strong> (se não aparecer, clique em <strong>Verificar atualização</strong>, no canto de baixo à esquerda).</li>
                 <li>O app baixa, fecha, instala e abre sozinho. O login continua salvo.</li>
               </ol>
               <small>Não apareceu a atualização? Feche o app e abra de novo: ele confere sozinho ao abrir.</small>`
        }
      </section>`;
    return;
  }
  moduleRoot.innerHTML = `
    <section class="gx-pdv-required" data-pdv-app-required>
      <span class="gx-pdv-required-chip">Somente no app</span>
      <h2>${escapeHtml(area)} funciona no app INOVAS PDV</h2>
      <p>Para receber pedidos, abrir o caixa e lançar comandas, use o app INOVAS PDV no computador do restaurante.
      O Painel, os relatórios e o financeiro continuam aqui no navegador.</p>
      <a class="gx-pdv-required-download" href="${GESTOR_PDV_DOWNLOAD_URL}" data-pdv-download>Baixar o app INOVAS PDV</a>
      <small>Já tem o app instalado? Abra o INOVAS PDV e entre com o mesmo e-mail e senha.</small>
    </section>`;
};

const renderModuleContent = () => {
  // Marca a página para o CSS esconder o painel de detalhes vazio.
  const blocked = isPdvAppBlockedSection();
  if (document.body) document.body.toggleAttribute("data-pdv-blocked", blocked);
  // Estilo inline com prioridade: a tela de Pedidos tem regras fortes para o painel.
  const detailPanel = document.querySelector("[data-admin-detail-panel]");
  if (detailPanel) {
    if (blocked) detailPanel.style.setProperty("display", "none", "important");
    else detailPanel.style.removeProperty("display");
  }
  if (isPdvAppBlockedSection()) {
    renderPdvAppRequired();
    return;
  }
  renderModuleContentBody();
  renderSystemGlobalFilters();
};

// ---------- Pedidos (esboço "INOVAS · Tela de Pedidos") ----------
// Uma grade única de pedidos em andamento, do mais antigo para o mais novo.
// A cor do cartão segue o tempo do pedido: até 10 min, 10–20, 20–30 e +30.
const ORDER_AGE_TIERS = Object.freeze([
  { key: "fresh", max: 10, label: "até 10 min" },
  { key: "mid", max: 20, label: "10–20" },
  { key: "warn", max: 30, label: "20–30" },
  { key: "late", max: Infinity, label: "+30 min" },
]);
const ORDERS_STAGE_KEYS = Object.freeze(["all", ...BOARD_COLUMNS.map((column) => column.key), "done", "cancelled"]);
const ORDERS_MODE_KEYS = Object.freeze(["all", "delivery", "pickup"]);
const ORDERS_ORIGIN_KEYS = Object.freeze(["all", ...ORDER_ORIGINS.map(([key]) => key)]);
// iFood cancela sozinho o pedido que não é aceito a tempo (cerca de 8 min).
const IFOOD_ACCEPT_WINDOW_MIN = 8;
const ORDER_STATUS_BADGES = Object.freeze({
  Recebido: "Recebido",
  Aceito: "Aceito",
  "Em preparo": "Em preparo",
  Pronto: "Pronto",
  "Saiu para entrega": "Saiu p/ entrega",
  Entregue: "Entregue",
  "Retirada concluida": "Retirado",
  Cancelado: "Cancelado",
});

const getOrderReferenceTime = (order) => {
  if (order?.timingMode === "scheduled" && order.scheduledFor) {
    return new Date(order.scheduledFor).getTime();
  }
  return new Date(order?.createdAt || Date.now()).getTime();
};

const isFinalOrder = (order) => FINAL_ORDER_STATUSES.has(order?.status);

const getOrderSla = (order) => {
  if (isFinalOrder(order)) {
    const closedAt = order.updatedAt || order.createdAt;
    return { tone: "closed", minutes: 0, label: formatTime(closedAt) };
  }
  const minutes = Math.floor((Date.now() - getOrderReferenceTime(order)) / 60000);
  if (order?.timingMode === "scheduled" && minutes < 0) {
    return { tone: "scheduled", minutes, label: `às ${formatTime(order.scheduledFor)}` };
  }
  const safe = Math.max(0, minutes);
  const tier = ORDER_AGE_TIERS.find((entry) => safe < entry.max) || ORDER_AGE_TIERS[ORDER_AGE_TIERS.length - 1];
  const label = safe >= 60 ? `${Math.floor(safe / 60)}h${String(safe % 60).padStart(2, "0")}` : `${safe} min`;
  return { tone: tier.key, minutes: safe, label };
};

const isOrderLate = (order) => getOrderSla(order).tone === "late";

const getOrderShortId = (order) => {
  const text = String(order?.publicId || order?.id || "");
  const parts = text.split("-");
  return parts[parts.length - 1] || text;
};

const getOrderProductLines = (order) =>
  Array.isArray(order?.items) ? order.items.filter((item) => item.type !== "addon" && item.name) : [];

const getOrdersStage = () => (ORDERS_STAGE_KEYS.includes(adminState.ordersStage) ? adminState.ordersStage : "all");
const getOrdersMode = () => (ORDERS_MODE_KEYS.includes(adminState.ordersMode) ? adminState.ordersMode : "all");
const getOrdersView = () => (adminState.ordersView === "salon" ? "salon" : "delivery");
const getOrdersOrigin = () => (ORDERS_ORIGIN_KEYS.includes(adminState.ordersOrigin) ? adminState.ordersOrigin : "all");
// Pedidos (Gestor) = só delivery e retirada. Mesa fica na aba Salão.
const matchesOrdersOrigin = (order, origin = getOrdersOrigin()) => origin === "all" || getOrderOrigin(order) === origin;
const matchesOrdersMode = (order, mode = getOrdersMode(), origin = getOrdersOrigin()) =>
  !isDiningOrder(order) && (mode === "all" || getOrderKind(order) === mode) && matchesOrdersOrigin(order, origin);
const getOpenDiningOrders = () => adminState.orders.filter((order) => isDiningOrder(order) && !isFinalOrder(order));

// Avisos das plataformas: pedido cancelado lá (cliente ou plataforma) e pedido
// de cancelamento do cliente. "Entendi" esconde só neste aparelho.
const PLATFORM_ALERT_STORAGE_KEY = "inovas.gestor.platformAlertsSeen";
const readSeenPlatformAlerts = () => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PLATFORM_ALERT_STORAGE_KEY) || "[]");
    return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
  } catch {
    return new Set();
  }
};
const markPlatformAlertSeen = (key) => {
  const seen = readSeenPlatformAlerts();
  seen.add(String(key));
  try {
    window.localStorage.setItem(PLATFORM_ALERT_STORAGE_KEY, JSON.stringify([...seen].slice(-200)));
  } catch {
    // Sem armazenamento: o aviso some só até a próxima atualização.
  }
  adminState.platformAlertsSeen = seen;
};
const isPlatformCancelled = (order) =>
  Boolean(getOrderChannelOrder(order)) && order?.status === "Cancelado" && /^Cancelado no /i.test(String(order?.latestStatusNote || ""));
const isPlatformCancelRequest = (order) =>
  Boolean(getOrderChannelOrder(order)) && !isFinalOrder(order) && /^Cliente pediu cancelamento/i.test(String(order?.latestStatusNote || ""));
const getPlatformAlerts = () => {
  const seen = adminState.platformAlertsSeen instanceof Set ? adminState.platformAlertsSeen : (adminState.platformAlertsSeen = readSeenPlatformAlerts());
  return adminState.orders
    .filter((order) => isPlatformCancelled(order) || isPlatformCancelRequest(order))
    .map((order) => ({ order, key: `${order.id}:${order.status}`, cancelled: order.status === "Cancelado" }))
    .filter((entry) => !seen.has(entry.key));
};
const getIfoodAcceptMinutesLeft = (order) => {
  const origin = getOrderOrigin(order);
  if (order?.status !== "Recebido" || (origin !== "ifood" && origin !== "uber")) return null;
  const elapsed = Math.floor((Date.now() - new Date(order.createdAt || Date.now()).getTime()) / 60000);
  return Math.max(0, IFOOD_ACCEPT_WINDOW_MIN - elapsed);
};

const getActiveOrdersForGrid = () => {
  const visibleOrders = getVisibleOperationalOrders();
  return BOARD_COLUMNS.flatMap((column) =>
    getOrderedBoardColumnOrders(column.key, visibleOrders).map((order) => ({ order, stage: column.key }))
  );
};

const getOrdersForCurrentView = () => {
  const stage = getOrdersStage();
  const mode = getOrdersMode();
  if (stage === "done" || stage === "cancelled") {
    const list = stage === "done" ? getCompletedOrders() : getCancelledOrders();
    return list
      .filter((order) => matchesOrdersMode(order, mode))
      .sort((left, right) => new Date(right.updatedAt || right.createdAt) - new Date(left.updatedAt || left.createdAt));
  }
  return getActiveOrdersForGrid()
    .filter((entry) => (stage === "all" || entry.stage === stage) && matchesOrdersMode(entry.order, mode))
    .map((entry) => entry.order)
    .sort((left, right) => getOrderReferenceTime(left) - getOrderReferenceTime(right));
};

const ORDER_CLOCK_ICON =
  '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

const renderBoard = () => {
  const boardRoot = document.querySelector("[data-admin-board]");

  if (!boardRoot) {
    return;
  }

  if (adminState.isLoadingOrders && adminState.orders.length === 0) {
    boardRoot.innerHTML = `
      <div class="admin-board-loading">
        <div class="admin-empty-state admin-empty-state-loading">
          <strong>Carregando pedidos</strong>
          <span>Estamos sincronizando a operação do gestor com a base de pedidos.</span>
        </div>
      </div>
    `;
    return;
  }

  if (getOrdersView() === "salon") {
    renderSalonBoard(boardRoot);
    return;
  }

  const stage = getOrdersStage();
  const orders = getOrdersForCurrentView();
  const column = BOARD_COLUMNS.find((entry) => entry.key === stage);
  const heading =
    stage === "done" ? "Finalizados hoje" : stage === "cancelled" ? "Cancelados hoje" : column ? column.label : "Em andamento";
  const closedView = stage === "done" || stage === "cancelled";

  boardRoot.innerHTML = `
    ${renderPlatformAlerts()}
    <div class="gx-grid-head">
      <h2>${escapeHtml(heading)} <span>· ${escapeHtml(formatOrderCountLabel(orders.length))}</span></h2>
      ${
        closedView
          ? ""
          : `<div class="gx-age-legend" aria-label="Cores pelo tempo do pedido">
              <span class="gx-age-legend-title">Tempo do pedido:</span>
              ${ORDER_AGE_TIERS.map((tier) => `<span class="gx-age-key is-${tier.key}"><i aria-hidden="true"></i>${escapeHtml(tier.label)}</span>`).join("")}
            </div>`
      }
    </div>
    ${
      orders.length === 0
        ? `<div class="gx-grid-empty">
            <strong>${escapeHtml(closedView ? "Nada por aqui ainda" : "Nenhum pedido em andamento")}</strong>
            <span>${escapeHtml(closedView ? "Os pedidos encerrados de hoje aparecem aqui." : "Novos pedidos aparecem aqui automaticamente.")}</span>
          </div>`
        : `<div class="gx-grid">${orders.map(renderOrderCard).join("")}</div>`
    }
  `;
};

const renderPlatformAlerts = () => {
  const alerts = getPlatformAlerts();
  if (!alerts.length) return "";
  return `<div class="gx-platform-alerts" data-platform-alerts>${alerts
    .map(({ order, key, cancelled }) => {
      const label = ORDER_ORIGIN_LABELS[getOrderOrigin(order)] || "Plataforma";
      const title = cancelled
        ? `Pedido de ${order.customerName || "cliente"} (${label}) foi cancelado no ${label}`
        : `Cliente pediu para cancelar o pedido (${label}) de ${order.customerName || "cliente"}`;
      return `
        <div class="gx-platform-alert ${cancelled ? "is-cancelled" : "is-request"}" role="alert">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <div class="gx-platform-alert-copy">
            <strong>${escapeHtml(title)}</strong>
            <span>${escapeHtml(order.latestStatusNote || "")}</span>
          </div>
          ${cancelled ? "" : `<button type="button" class="gx-platform-alert-open" data-order-select="${escapeHtml(order.id)}">Ver pedido</button>`}
          <button type="button" class="gx-platform-alert-ok" data-platform-alert-dismiss="${escapeHtml(key)}">Entendi</button>
        </div>`;
    })
    .join("")}</div>`;
};

// Aba Salão: só acompanhamento. O pedido da mesa vai direto para a cozinha
// (sem aceitar) e a conta fecha no Caixa.
const renderSalonBoard = (boardRoot) => {
  const tables = new Map();
  getOpenDiningOrders().forEach((order) => {
    const label = getDiningTableLabel(order);
    const entry = tables.get(label) || { label, orders: [], total: 0, openedAt: order.createdAt, tab: getDiningTabCode(order) };
    entry.orders.push(order);
    entry.total += Number(order.totalAmount || 0);
    if (new Date(order.createdAt) < new Date(entry.openedAt)) entry.openedAt = order.createdAt;
    if (!entry.tab) entry.tab = getDiningTabCode(order);
    tables.set(label, entry);
  });
  const list = [...tables.values()].sort((left, right) =>
    left.label.localeCompare(right.label, "pt-BR", { numeric: true })
  );
  const tableStatus = (entry) => {
    if (entry.orders.some((order) => ["Recebido", "Aceito", "Em preparo"].includes(order.status))) return ["kitchen", "Na cozinha"];
    if (entry.orders.some((order) => order.status === "Pronto")) return ["ready", "Pronto para servir"];
    return ["served", "Servido"];
  };
  boardRoot.innerHTML = `
    <div class="gx-salon-note">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M12 8h.01M11 12h1v5h1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      <span>Pedido de mesa <strong>não precisa aceitar</strong>: o garçom lança e vai direto para a cozinha. Aqui é só para acompanhar. A conta fecha no <strong>Caixa</strong>.</span>
    </div>
    ${
      list.length === 0
        ? `<div class="gx-grid-empty"><strong>Nenhuma mesa com pedido aberto</strong><span>Os pedidos lançados pelo garçom ou pelo Caixa aparecem aqui.</span></div>`
        : `<div class="gx-salon-grid" data-salon-grid>${list
            .map((entry) => {
              const [statusKey, statusLabel] = tableStatus(entry);
              const items = entry.orders
                .flatMap((order) => getOrderProductLines(order).map((item) => `${item.quantity || 1}x ${item.name}`))
                .slice(0, 6);
              return `
                <article class="gx-salon-card" data-salon-table="${escapeHtml(entry.label)}">
                  <div class="gx-salon-head">
                    <strong>${escapeHtml(entry.label)}</strong>
                    <span class="gx-salon-status is-${statusKey}">${escapeHtml(statusLabel)}</span>
                  </div>
                  <span class="gx-salon-meta">${escapeHtml([entry.tab ? `Comanda ${entry.tab}` : "", `aberta às ${formatTime(entry.openedAt)}`].filter(Boolean).join(" · "))}</span>
                  <p class="gx-salon-items">${escapeHtml(items.join(" · ") || `${entry.orders.length} pedido(s)`)}</p>
                  <div class="gx-salon-foot"><span>Consumo</span><strong>${escapeHtml(formatMoney(entry.total))}</strong></div>
                  <button type="button" class="gx-salon-open" data-salon-open-cash>Ver no Caixa</button>
                </article>`;
            })
            .join("")}</div>`
    }`;
};

const renderOrderCard = (order) => {
  const isSelected = adminState.selectedOrderId === order.id;
  const isScheduled = order.timingMode === "scheduled";
  const sla = getOrderSla(order);
  const statusKey = normalizeStatusKey(order.status);
  const statusLabel = getOrderStatusLabel(order);
  const kind = getOrderKind(order);
  const origin = getOrderOrigin(order);
  const acceptLeft = getIfoodAcceptMinutesLeft(order);

  // Esboço: nome + tempo · tipo + hora + valor · etapa.
  return `
    <article
      class="admin-order-card gx-ticket is-age-${escapeHtml(sla.tone)}${isSelected ? " is-selected" : ""}${order.status === "Recebido" ? " is-new" : ""}"
      data-order-status-key="${escapeHtml(statusKey)}"
    >
      <button
        class="gx-order-hit"
        type="button"
        data-order-select="${escapeHtml(order.id)}"
        aria-pressed="${isSelected}"
        aria-label="${escapeHtml(`Pedido de ${order.customerName}, ${statusLabel}, ${sla.label}`)}"
      ></button>
      <div class="gx-ticket-body">
        <div class="gx-ticket-top">
          <strong class="gx-ticket-name" title="${escapeHtml(order.customerName || "Cliente")}">${escapeHtml(order.customerName || "Cliente")}</strong>
          <span class="gx-ticket-timer is-${escapeHtml(sla.tone)}">${ORDER_CLOCK_ICON}${escapeHtml(sla.label)}</span>
        </div>
        <div class="gx-ticket-meta">
          <span class="gx-origin is-${escapeHtml(origin)}" data-order-origin="${escapeHtml(origin)}">${escapeHtml(ORDER_ORIGIN_LABELS[origin] || "INOVAS")}</span>
          <span class="gx-tag is-${kind}">${escapeHtml(getOrderKindLabel(order))}</span>
          ${isScheduled ? `<span class="gx-tag is-scheduled">Agendado</span>` : ""}
          <span class="gx-ticket-time" title="Feito às ${escapeHtml(formatTime(order.createdAt))}">${escapeHtml(formatTime(order.createdAt))}</span>
          <strong class="gx-ticket-total">${escapeHtml(formatMoney(order.totalAmount || 0))}</strong>
        </div>
        <span class="gx-ticket-status is-${escapeHtml(statusKey.replace(/\s+/g, "-"))}">${escapeHtml(statusLabel)}</span>
        ${
          acceptLeft === null
            ? ""
            : `<span class="gx-accept-timer${acceptLeft <= 2 ? " is-urgent" : ""}" data-accept-timer title="O iFood cancela o pedido que não é aceito a tempo">${escapeHtml(
                acceptLeft > 0 ? `Aceite em ${acceptLeft} min` : "Aceite agora"
              )}</span>`
        }
        ${isPlatformCancelRequest(order) ? `<span class="gx-cancel-request">Cliente pediu cancelamento</span>` : ""}
      </div>
    </article>
  `;
};

// Topo de Pedidos: Todos/Entrega/Retirada, etapas e encerrados (substitui os cartões grandes).
const renderOrdersStageBar = (statsRoot) => {
  const stage = getOrdersStage();
  const mode = getOrdersMode();
  const active = getActiveOrdersForGrid();
  const modeCount = (key) => active.filter((entry) => matchesOrdersMode(entry.order, key)).length;
  const stageCount = (key) => active.filter((entry) => entry.stage === key && matchesOrdersMode(entry.order, mode)).length;
  const doneCount = getCompletedOrders().filter((order) => matchesOrdersMode(order, mode)).length;
  const cancelledCount = getCancelledOrders().filter((order) => matchesOrdersMode(order, mode)).length;
  const restaurantName =
    String(document.querySelector("[data-admin-main-chip]")?.textContent || "").trim() || adminState.session?.restaurantName || "";
  const stageLabel = (column) => (column.key === "delivery" ? "Saiu p/ entrega" : column.label);
  const view = getOrdersView();
  const origin = getOrdersOrigin();
  const deliveryCount = active.filter((entry) => !isDiningOrder(entry.order)).length;
  const salonTables = new Set(getOpenDiningOrders().map((order) => getDiningTableLabel(order))).size;
  const originCount = (key) => active.filter((entry) => matchesOrdersMode(entry.order, mode, key)).length;
  // Finalizados/Cancelados são abas como "Delivery e retirada": só uma fica
  // selecionada (texto forte + sublinhado laranja). Nunca fundo da cor da letra.
  const closedStage = view === "delivery" && (stage === "done" || stage === "cancelled") ? stage : "";
  const deliveryActive = view === "delivery" && !closedStage;
  const viewTabs = `
    <div class="gx-view-tabs" role="tablist" aria-label="Pedidos ou salão">
      <button type="button" role="tab" aria-selected="${deliveryActive}" class="${deliveryActive ? "is-active" : ""}" data-orders-view="delivery">
        Delivery e retirada <span class="gx-view-count is-brand">${escapeHtml(String(deliveryCount))}</span>
      </button>
      <button type="button" role="tab" aria-selected="${view === "salon"}" class="${view === "salon" ? "is-active" : ""}" data-orders-view="salon">
        Salão (mesas) <span class="gx-view-count">${escapeHtml(`${salonTables} ${salonTables === 1 ? "mesa" : "mesas"}`)}</span>
      </button>
      ${
        // Encerrados ficam na linha das abas: sobra altura para os pedidos.
        view === "delivery"
          ? `<span class="gx-view-tabs-end" aria-hidden="true"></span>
        <button type="button" role="tab" aria-selected="${closedStage === "done"}" class="gx-view-tab-closed is-done${closedStage === "done" ? " is-active" : ""}" data-orders-stage="done">
          Finalizados <span class="gx-view-count is-ok${closedStage === "done" ? " is-filled" : ""}">${escapeHtml(String(doneCount))}</span>
        </button>
        <button type="button" role="tab" aria-selected="${closedStage === "cancelled"}" class="gx-view-tab-closed is-cancelled${closedStage === "cancelled" ? " is-active" : ""}" data-orders-stage="cancelled">
          Cancelados <span class="gx-view-count is-bad${closedStage === "cancelled" ? " is-filled" : ""}">${escapeHtml(String(cancelledCount))}</span>
        </button>`
          : ""
      }
    </div>`;

  if (view === "salon") {
    statsRoot.innerHTML = `
      <div class="gx-orders-top">
        <div class="gx-orders-titles">
          <h1 class="gx-orders-title">Pedidos</h1>
          <div class="gx-presence-row">
            <p class="gx-orders-sub">${escapeHtml([restaurantName, "hoje"].filter(Boolean).join(" · "))}</p>
            <div class="gx-presence" data-admin-presence hidden></div>
          </div>
        </div>
        <div class="gx-orders-tools">${renderOrderAlertControl()}</div>
      </div>
      ${viewTabs}`;
    renderPresenceControl();
    return;
  }

  statsRoot.innerHTML = `
    <div class="gx-orders-top">
      <div class="gx-orders-titles">
        <h1 class="gx-orders-title">Pedidos</h1>
        <div class="gx-presence-row">
          <p class="gx-orders-sub">${escapeHtml([restaurantName, "hoje"].filter(Boolean).join(" · "))}</p>
          <div class="gx-presence" data-admin-presence hidden></div>
        </div>
      </div>
      <div class="gx-orders-tools">
      ${renderOrderAlertControl()}
      <div class="gx-mode-switch" role="tablist" aria-label="Tipo de pedido">
        ${[
          ["all", "Todos"],
          ["delivery", "Entrega"],
          ["pickup", "Retirada"],
        ]
          .map(
            ([key, label]) =>
              `<button type="button" role="tab" aria-selected="${mode === key}" class="${mode === key ? "is-active" : ""}" data-orders-mode="${key}">${escapeHtml(label)} · ${escapeHtml(String(modeCount(key)))}</button>`
          )
          .join("")}
      </div>
      </div>
    </div>
    ${viewTabs}
    <div class="gx-filter-row">
    <div class="gx-origin-bar" role="group" aria-label="Filtrar pela origem do pedido">
      <span class="gx-origin-bar-label">Origem:</span>
      ${[["all", "Todos"], ...ORDER_ORIGINS]
        .map(
          ([key, label]) =>
            `<button type="button" class="gx-origin-chip${origin === key ? " is-active" : ""}" aria-pressed="${origin === key}" data-orders-origin="${escapeHtml(key)}">${escapeHtml(label)} <span>${escapeHtml(String(originCount(key)))}</span></button>`
        )
        .join("")}
    </div>
    ${closedStage ? "" : `<div class="gx-stage-bar" role="tablist" aria-label="Filtrar pedidos por etapa">
      ${BOARD_COLUMNS.map(
        (column) => `
          <button type="button" role="tab" class="gx-stage is-${escapeHtml(column.key)}${stage === column.key ? " is-active" : ""}" aria-selected="${stage === column.key}" data-orders-stage="${escapeHtml(column.key)}">
            <span class="gx-stage-dot" aria-hidden="true"></span>
            <span>${escapeHtml(stageLabel(column))}</span>
            <strong>${escapeHtml(String(stageCount(column.key)))}</strong>
          </button>`
      ).join("")}
    </div>`}
    </div>`;
  renderPresenceControl();
};

// Detalhes do pedido no lado direito (no celular, painel deslizante).
const ORDER_AVATAR_TONES = ["is-a", "is-b", "is-c", "is-d", "is-e"];
const ORDER_BIKE_ICON =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><circle cx="6" cy="17" r="3" stroke="currentColor" stroke-width="1.8"/><circle cx="18" cy="17" r="3" stroke="currentColor" stroke-width="1.8"/><path d="M6 17l4-7h5l3 7M14 6h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ORDER_BAG_ICON =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8a3 3 0 0 1 6 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ORDER_TABLE_ICON =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><path d="M4 9h16M6 9v10M18 9v10M8 5h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ORDER_CARD_ICON =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18" stroke="currentColor" stroke-width="1.8"/></svg>';

const getItemInitials = (name = "") =>
  String(name)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "•";

const getOrderItemPhotoUrl = (item) => {
  const direct = resolveAdminAssetUrl(item?.image || item?.metadata?.image || item?.metadata?.thumbnail || "");
  if (direct) return direct;
  const sections = Array.isArray(adminState.menuSnapshot?.sections) ? adminState.menuSnapshot.sections : [];
  if (!sections.length) return "";
  if (!(adminState.ordersMenuPhotoIndex instanceof Map) || adminState.ordersMenuPhotoSource !== adminState.menuSnapshot) {
    const index = new Map();
    sections.forEach((section) =>
      (Array.isArray(section?.items) ? section.items : []).forEach((menuItem) => {
        if (!menuItem?.image) return;
        buildCatalogLookupKeys(menuItem).forEach((key) => {
          if (key && !index.has(key)) index.set(key, menuItem.image);
        });
      })
    );
    adminState.ordersMenuPhotoIndex = index;
    adminState.ordersMenuPhotoSource = adminState.menuSnapshot;
  }
  for (const key of buildCatalogLookupKeys(item)) {
    const image = adminState.ordersMenuPhotoIndex.get(key);
    if (image) return resolveAdminAssetUrl(image);
  }
  return "";
};

const ensureOrdersMenuPhotos = () => {
  if (adminState.menuSnapshot || adminState.ordersMenuRequested) return;
  // Só busca fotos se o usuário pode ver o cardápio (evita erro para atendente).
  if (!hasAdminPermission("catalog_view") || !hasPlanFeatureForSection("menu")) return;
  adminState.ordersMenuRequested = true;
  void loadMenuCatalog({ silent: true }).then(() => {
    if (adminState.activeSection === "orders") renderOrderDetails();
  });
};

const renderOrdersDetailPanel = (detailRoot) => {
  const selectedId = adminState.selectedOrderId;
  const order =
    (adminState.selectedOrder && adminState.selectedOrder.id === selectedId ? adminState.selectedOrder : null) ||
    adminState.orders.find((entry) => entry.id === selectedId) ||
    null;

  if (!order) {
    detailRoot.innerHTML = `
      <div class="gx-od-empty">
        <strong>Selecione um pedido</strong>
        <span>Clique num cartão para ver itens, valor e avançar a etapa.</span>
      </div>`;
    return;
  }

  const isPickup = order.fulfillmentMode === "pickup";
  const sla = getOrderSla(order);
  const items = Array.isArray(order.items) ? order.items.filter((item) => item.name) : [];
  const primaryAction = isFinalOrder(order) ? null : getPrimaryAction(order);
  if (items.length) ensureOrdersMenuPhotos();
  const phoneDigits = String(order.customerPhone || "").replace(/\D/g, "");
  const address = [order.addressFull, order.addressComplement, order.addressReference].filter(Boolean).join(" · ");
  const changeInfo =
    order.paymentMethod === "cash" && Number(order.changeAmount || order.cashAmount || 0) > 0
      ? `Troco para ${formatMoney(order.cashAmount || 0)}`
      : "";
  const deliveryFee = Number(order.deliveryFee || 0);
  const discount = Number(order.discountAmount || 0);
  const itemsSum = items.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0);
  const subtotal = Number(order.subtotal || order.productRevenue || 0) || itemsSum;
  const isDining = isDiningOrder(order);
  const steps = ["Recebido", "Aceito", "Em preparo", "Pronto", isDining ? "Entregue" : isPickup ? "Retirada concluida" : "Saiu para entrega"];
  const canonical = resolveCanonicalOrderStatus(order.status, order.fulfillmentMode) || order.status;
  const stepIndex = canonical === "Entregue" ? steps.length - 1 : steps.indexOf(canonical);
  const stepLabel = getOrderStatusLabel(order);

  detailRoot.innerHTML = `
    <div class="gx-od">
      <div class="gx-od-fixed-top">
      <div class="gx-od-top">
        <span class="gx-od-eyebrow">Detalhes do pedido</span>
        ${isFinalOrder(order) ? "" : `<span class="gx-ticket-timer is-${escapeHtml(sla.tone)}">${ORDER_CLOCK_ICON}${escapeHtml(sla.label)}</span>`}
      </div>
      <div class="gx-od-who">
        <span class="gx-od-initials" aria-hidden="true">${escapeHtml(getItemInitials(order.customerName || "Cliente"))}</span>
        <div class="gx-od-head">
          <h2>${escapeHtml(order.customerName || "Cliente")}</h2>
          <details class="gx-od-data">
            <summary>Ver dados</summary>
            <dl>
              <div><dt>Pedido</dt><dd>#${escapeHtml(getOrderShortId(order))}</dd></div>
              ${order.customerPhone ? `<div><dt>Telefone</dt><dd>${phoneDigits ? `<a href="https://wa.me/55${escapeHtml(phoneDigits.replace(/^55/, ""))}" target="_blank" rel="noopener">${escapeHtml(order.customerPhone)}</a>` : escapeHtml(order.customerPhone)}</dd></div>` : ""}
              ${isDining ? `<div><dt>Mesa</dt><dd>${escapeHtml(getDiningTableLabel(order))}${getDiningTabCode(order) ? ` · comanda ${escapeHtml(getDiningTabCode(order))}` : ""}</dd></div>` : ""}
              ${!isPickup && !isDining && address ? `<div><dt>Endereço</dt><dd>${escapeHtml(address)}</dd></div>` : ""}
              ${order.timingMode === "scheduled" && order.scheduledFor ? `<div><dt>Agendado</dt><dd>${escapeHtml(formatDateTime(order.scheduledFor))}</dd></div>` : ""}
            </dl>
          </details>
        </div>
      </div>
      <div class="gx-od-pills">
        <span class="gx-od-pill is-${getOrderKind(order)}">${isDining ? ORDER_TABLE_ICON : isPickup ? ORDER_BAG_ICON : ORDER_BIKE_ICON}${escapeHtml(getOrderKindLabel(order))}</span>
        <span class="gx-od-pill">${ORDER_CLOCK_ICON}Feito às ${escapeHtml(formatTime(order.createdAt))}</span>
      </div>
      ${order.customerNotes ? `<p class="gx-od-note"><b>Observação:</b> ${escapeHtml(order.customerNotes)}</p>` : ""}
      ${
        order.status === "Cancelado"
          ? `<p class="gx-od-closed is-cancelled">Pedido cancelado.</p>`
          : `<div class="gx-od-progress" aria-label="${escapeHtml(`Etapa ${stepIndex + 1} de ${steps.length}: ${stepLabel}`)}">
              <div class="gx-od-steps">${steps
                .map((_, index) => `<span class="${index < stepIndex ? "is-done" : index === stepIndex ? "is-current" : ""}"></span>`)
                .join("")}</div>
              <div class="gx-od-steplabel"><span>Etapa: <b>${escapeHtml(stepLabel)}</b></span><span>${escapeHtml(String(Math.max(stepIndex + 1, 1)))} de ${steps.length}</span></div>
            </div>`
      }
      <h3 class="gx-od-title">Itens · ${escapeHtml(String(items.length))}</h3>
      </div>
      <div class="gx-od-scroll" data-od-scroll>
      <ul class="gx-od-items">
        ${items
          .map(
            (item, index) => `
              <li class="${item.type === "addon" ? "is-addon" : ""}">
                ${(() => {
                  const photo = getOrderItemPhotoUrl(item);
                  return photo
                    ? `<img class="gx-od-photo" src="${escapeHtml(photo)}" alt="" loading="lazy" decoding="async" />`
                    : `<span class="gx-od-avatar ${ORDER_AVATAR_TONES[index % ORDER_AVATAR_TONES.length]}" aria-hidden="true">${escapeHtml(getItemInitials(item.name))}</span>`;
                })()}
                <span class="gx-od-item"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(`${formatMoney(item.unitPrice || 0)} cada`)}</small>${
                  item.notes || item.observation ? `<em>${escapeHtml(item.notes || item.observation)}</em>` : ""
                }</span>
                <span class="gx-od-qty">${escapeHtml(String(Number(item.quantity || 1)))}x</span>
                <span class="gx-od-price">${escapeHtml(formatMoney(item.totalPrice || 0))}</span>
              </li>`
          )
          .join("")}
      </ul>
      ${renderOrderInvoiceBlock(order)}
      <button type="button" class="gx-od-more" data-od-more hidden></button>
      </div>
      <div class="gx-od-fixed-foot">
      <dl class="gx-od-sums">
        <div><dt>Subtotal</dt><dd>${escapeHtml(formatMoney(subtotal))}</dd></div>
        ${(!isPickup && !isDining) || deliveryFee > 0 ? `<div><dt>Taxa de entrega</dt><dd>${escapeHtml(formatMoney(deliveryFee))}</dd></div>` : ""}
        ${discount > 0 ? `<div><dt>Desconto</dt><dd>- ${escapeHtml(formatMoney(discount))}</dd></div>` : ""}
      </dl>
      <div class="gx-od-totalbox">
        <div class="gx-od-total"><span>Total</span><strong>${escapeHtml(formatMoney(order.totalAmount || 0))}</strong></div>
        <span class="gx-od-paychip">${ORDER_CARD_ICON}<span>${escapeHtml(getOrderPaymentLabel(order))}${changeInfo ? `<small>${escapeHtml(changeInfo)}</small>` : ""}</span></span>
      </div>
      ${
        primaryAction
          ? `<button class="gx-od-primary" type="button" data-order-action="${escapeHtml(order.id)}" data-next-status="${escapeHtml(primaryAction.status)}" data-action-note="${escapeHtml(primaryAction.note)}" ${adminState.isUpdatingStatus ? "disabled" : ""}>${escapeHtml(primaryAction.label)}</button>`
          : order.status === "Cancelado" ? "" : `<p class="gx-od-closed">Pedido concluído.</p>`
      }
      ${
        isFinalOrder(order)
          ? ""
          : `<button class="gx-od-cancel" type="button" data-order-action="${escapeHtml(order.id)}" data-next-status="Cancelado" data-action-note="${escapeHtml(ACTION_NOTES.Cancelado)}" ${adminState.isUpdatingStatus ? "disabled" : ""}>Cancelar pedido</button>`
      }
      </div>
    </div>`;
  syncOrderItemsMore(detailRoot);
};

// Detalhes do pedido: cliente e total ficam fixos, só a lista de itens rola.
// O aviso "↓ mais X itens" mostra que tem mais embaixo (clique desce a lista).
const syncOrderItemsMore = (root) => {
  const scroller = root?.querySelector?.("[data-od-scroll]");
  const more = root?.querySelector?.("[data-od-more]");
  if (!scroller || !more) return;
  const update = () => {
    const bottom = scroller.scrollTop + scroller.clientHeight;
    const hidden = [...scroller.querySelectorAll(".gx-od-items > li")].filter(
      (row) => row.offsetTop + row.offsetHeight / 2 > bottom
    ).length;
    more.hidden = hidden === 0;
    more.textContent = `↓ mais ${hidden} ${hidden === 1 ? "item" : "itens"}`;
  };
  scroller.addEventListener("scroll", update, { passive: true });
  more.onclick = () => scroller.scrollBy({ top: scroller.clientHeight * 0.8, behavior: "smooth" });
  requestAnimationFrame(update);
};

// ---------- Nota fiscal do pedido ----------
const orderInvoiceState = new Map();

const loadOrderInvoice = async (orderId, { force = false } = {}) => {
  const current = orderInvoiceState.get(orderId);
  if (current?.loading || (current?.data && !force)) return;
  orderInvoiceState.set(orderId, { ...(current || {}), loading: true });
  try {
    const data = await fetchJson(`/api/admin/orders/invoice?orderId=${encodeURIComponent(orderId)}`);
    orderInvoiceState.set(orderId, { loading: false, data });
  } catch (error) {
    orderInvoiceState.set(orderId, { loading: false, data: null, error: error.message || "Não foi possível ver a nota." });
  }
  if (adminState.selectedOrderId === orderId) renderOrderDetails();
};

const renderOrderInvoiceBlock = (order) => {
  if (!order?.id) return "";
  const entry = orderInvoiceState.get(order.id);
  if (!entry || (!entry.data && !entry.error && !entry.loading)) {
    void loadOrderInvoice(order.id);
    return "";
  }
  if (entry.loading && !entry.data) return "";
  if (entry.error && !entry.data) return "";
  const { readiness = {}, invoices = [] } = entry.data || {};
  const latest = invoices[0] || null;
  const active = invoices.find((invoice) => invoice.status === "AUTHORIZED" || invoice.status === "PROCESSING");
  const [label, tone] = latest ? FISCAL_INVOICE_STATUS[latest.status] || [latest.status, "is-warn"] : ["Sem nota", "is-warn"];
  const canEmit = readiness.ready && !active && order.status !== "Cancelado" && isFinalOrder(order);
  const busy = entry.busy ? "disabled" : "";
  const feedback = entry.message ? `<small class="gx-od-invoice-msg">${escapeHtml(entry.message)}</small>` : "";
  if (!latest && !readiness.ready) {
    // Emissão ainda não ativada pela INOVAS ou plano sem nota: não mostra nada.
    if (!readiness.providerActive || !readiness.planAllowed) return "";
    // Restaurante sem nota fiscal configurada: só um aviso discreto.
    return `<div class="gx-od-invoice is-muted" data-order-invoice><span>Nota fiscal</span><small>${escapeHtml((readiness.blockers || [])[0] || "Não configurada.")}</small></div>`;
  }
  return `
    <div class="gx-od-invoice" data-order-invoice>
      <span>Nota fiscal${latest?.number ? ` nº ${escapeHtml(latest.number)}` : ""}</span>
      <span class="gx-payout-status ${tone}" data-order-invoice-status>${escapeHtml(label)}</span>
      ${latest?.status === "REJECTED" || latest?.status === "ERROR" ? `<small>${escapeHtml(latest.message || "")}</small>` : ""}
      <div class="gx-od-invoice-actions">
        ${active?.danfeUrl ? `<a href="${escapeHtml(active.danfeUrl)}" target="_blank" rel="noopener noreferrer">Ver nota</a>` : ""}
        ${canEmit ? `<button type="button" data-invoice-action="emit" data-order-id="${escapeHtml(order.id)}" ${busy}>Emitir nota fiscal</button>` : ""}
        ${active?.status === "AUTHORIZED" ? `<button type="button" class="is-danger" data-invoice-action="cancel" data-order-id="${escapeHtml(order.id)}" ${busy}>Cancelar nota</button>` : ""}
      </div>
      ${feedback}
    </div>`;
};

document.addEventListener("click", async (event) => {
  const button = event.target.closest?.("[data-invoice-action]");
  if (!button) return;
  const orderId = button.dataset.orderId;
  const action = button.dataset.invoiceAction;
  let reason = "";
  if (action === "cancel") {
    reason = window.prompt("Motivo do cancelamento da nota (mínimo 15 letras):", "Pedido cancelado a pedido do cliente") || "";
    if (reason.trim().length < 15) return;
  }
  const entry = orderInvoiceState.get(orderId) || {};
  orderInvoiceState.set(orderId, { ...entry, busy: true, message: "" });
  renderOrderDetails();
  let message = "";
  try {
    const payload = await fetchJson(`/api/admin/orders/${action === "emit" ? "invoice-emit" : "invoice-cancel"}`, {
      method: "POST",
      body: JSON.stringify({ orderId, reason }),
    });
    const status = payload.invoice?.status;
    message =
      action === "emit"
        ? status === "AUTHORIZED"
          ? "Nota autorizada."
          : payload.invoice?.message || "A Sefaz não autorizou a nota."
        : payload.canceled
          ? "Nota cancelada."
          : payload.message || "Não foi possível cancelar a nota.";
  } catch (error) {
    message = error.message || "Não foi possível concluir.";
  }
  orderInvoiceState.delete(orderId);
  await loadOrderInvoice(orderId, { force: true });
  const fresh = orderInvoiceState.get(orderId);
  if (fresh) orderInvoiceState.set(orderId, { ...fresh, message });
  renderOrderDetails();
});

// ---------- Alertas sonoros de pedidos ----------
// Novo pedido (repete até aceitar), pedido passando de 20 min e atrasado (+30 min).
// Som gerado no navegador (Web Audio): sem arquivos, sem servidor novo.
const ORDER_ALERTS_KEY = "inovas_order_alerts_v1";
const ORDER_ALERT_DEFAULTS = Object.freeze({
  enabled: true,
  newOrder: true,
  repeatUntilAccepted: true,
  warn: true,
  late: true,
});
const ORDER_ALERT_REPEAT_MS = 20000;
// Pedido atrasado em aberto: o alarme volta a tocar a cada 2 min.
const ORDER_ALERT_LATE_REPEAT_MS = 120000;
const ORDER_ALERT_HIDDEN_CHECK_MS = 15000;
const orderAlertState = {
  prefs: null,
  known: null,
  tones: new Map(),
  audio: null,
  lastRepeatAt: 0,
  lastLateAt: 0,
  lastCheckAt: 0,
  panelOpen: false,
  baseTitle: "",
  polling: false,
};

const getOrderAlertPrefs = () => {
  if (!orderAlertState.prefs) {
    let saved = {};
    try {
      saved = JSON.parse(window.localStorage.getItem(ORDER_ALERTS_KEY) || "{}") || {};
    } catch {
      saved = {};
    }
    orderAlertState.prefs = { ...ORDER_ALERT_DEFAULTS, ...saved };
  }
  return orderAlertState.prefs;
};

const setOrderAlertPref = (key, value) => {
  const prefs = getOrderAlertPrefs();
  if (!(key in ORDER_ALERT_DEFAULTS)) return;
  prefs[key] = Boolean(value);
  try {
    window.localStorage.setItem(ORDER_ALERTS_KEY, JSON.stringify(prefs));
  } catch {
    // Sem armazenamento: vale só nesta aba.
  }
  syncOrderAlertBanner();
};

const isOrderAlertAudioReady = () => orderAlertState.audio?.state === "running";

// O navegador só libera som depois de um clique/tecla na página.
const unlockOrderAlertAudio = () => {
  orderAlertState.gestured = true;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  if (!orderAlertState.audio) {
    try {
      orderAlertState.audio = new AudioCtor();
    } catch {
      return;
    }
  }
  if (orderAlertState.audio.state === "suspended") {
    void orderAlertState.audio.resume().then(syncOrderAlertBanner, syncOrderAlertBanner);
  }
  syncOrderAlertBanner();
};

// Sons mais chamativos (pedido novo e atrasado). Cada nota pode ter
// "partials" (harmônicos) para soar como campainha de balcão. Tudo passa por
// um compressor: fica mais alto sem distorcer.
const bellNote = (freq, at, dur, gain = 0.55) => ({
  freq,
  at,
  dur,
  type: "sine",
  gain,
  partials: [
    { ratio: 2, gain: 0.32, type: "sine" },
    { ratio: 3, gain: 0.12, type: "triangle" },
  ],
});

const ORDER_ALERT_SOUNDS = Object.freeze({
  // Pedido novo: "ding-dong" de balcão, 3 vezes seguidas (~3,3 s).
  newOrder: [0, 1.1, 2.2].flatMap((offset) => [
    bellNote(1319, offset, 0.42),
    bellNote(1047, offset + 0.38, 0.62),
  ]),
  // Atenção (20 min): dois toques claros.
  warn: [
    { freq: 784, at: 0, dur: 0.26, type: "triangle", gain: 0.42 },
    { freq: 988, at: 0.3, dur: 0.34, type: "triangle", gain: 0.42 },
  ],
  // Atrasado (+30 min): alarme alternado agudo/grave, 8 toques rápidos.
  late: Array.from({ length: 8 }, (_, index) => ({
    freq: index % 2 === 0 ? 988 : 740,
    at: index * 0.2,
    dur: 0.18,
    type: "sawtooth",
    gain: 0.3,
  })),
});

const getOrderAlertOutput = (ctx) => {
  if (orderAlertState.output?.context === ctx) return orderAlertState.output;
  const master = ctx.createGain();
  master.gain.value = 1;
  let output = master;
  if (typeof ctx.createDynamicsCompressor === "function") {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 12;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.2;
    master.connect(compressor).connect(ctx.destination);
  } else {
    master.connect(ctx.destination);
  }
  orderAlertState.output = { context: ctx, node: output };
  return orderAlertState.output;
};

const playOrderAlertSound = (kind) => {
  const notes = ORDER_ALERT_SOUNDS[kind];
  const ctx = orderAlertState.audio;
  if (!notes || !ctx || ctx.state !== "running") {
    syncOrderAlertBanner(true);
    return false;
  }
  const output = getOrderAlertOutput(ctx).node;
  const start = ctx.currentTime + 0.02;
  const playVoice = (freq, type, peak, at, dur) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start + at);
    gain.gain.exponentialRampToValueAtTime(peak, start + at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + at + dur);
    osc.connect(gain).connect(output);
    osc.start(start + at);
    osc.stop(start + at + dur + 0.05);
  };
  notes.forEach((note) => {
    playVoice(note.freq, note.type, note.gain, note.at, note.dur);
    (note.partials || []).forEach((partial) =>
      playVoice(note.freq * partial.ratio, partial.type, note.gain * partial.gain, note.at, note.dur * 0.8)
    );
  });
  orderAlertState.lastPlayed = kind;
  return true;
};

// ---------- "Fechar Gestor" (pausar pedidos do site) ----------
// Ao lado do nome do restaurante: mostra se o site está recebendo pedidos e
// permite fechar por 15/30/60/240 min ou reabrir. Vale para todos os
// restaurantes. O site mostra "indisponível" enquanto estiver fechado.
const presenceState = { status: null, menuOpen: false, busy: false, timer: null };

const formatPresenceUntil = (iso) => {
  const date = iso ? new Date(iso) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    : "";
};

// Desenha em todo lugar marcado com data-admin-presence (topo comum e
// cabeçalho de Pedidos, que tem o nome do restaurante em outro ponto).
const renderPresenceControl = () => {
  document.querySelectorAll("[data-admin-presence]").forEach((root) => renderPresenceInto(root));
};

const renderPresenceInto = (root) => {
  const status = presenceState.status;
  if (!status || isSystemAdminActor() || !hasAdminPermission("orders_view")) {
    root.hidden = true;
    root.innerHTML = "";
    return;
  }
  const canChange = hasAdminPermission("orders_edit");
  const paused = status.paused === true;
  const label = paused ? `Fechado até ${formatPresenceUntil(status.pausedUntil)}` : "Recebendo pedidos";
  const options = (status.options || [15, 30, 60, 240])
    .map((minutes) => `<button type="button" class="gx-presence-option" data-presence-pause="${minutes}">${minutes} min</button>`)
    .join("");
  root.hidden = false;
  root.innerHTML = `
    <button type="button" class="gx-presence-toggle ${paused ? "is-paused" : "is-open"}"
      data-presence-toggle aria-haspopup="true" aria-expanded="${presenceState.menuOpen}"
      ${canChange ? "" : "disabled"} title="${canChange ? "Fechar ou reabrir o Gestor" : "Somente quem altera pedidos pode fechar o Gestor"}">
      <span class="gx-presence-dot" aria-hidden="true"></span>${escapeHtml(label)}${canChange ? '<span aria-hidden="true"> ▾</span>' : ""}
    </button>
    ${
      presenceState.menuOpen && canChange
        ? `<div class="gx-presence-menu" role="menu">
            <strong>Fechar Gestor por</strong>
            <small>O site fica "indisponível" e não recebe pedidos nesse tempo.</small>
            <div class="gx-presence-options">${options}</div>
            ${paused ? '<button type="button" class="gx-presence-resume" data-presence-resume>Reabrir agora</button>' : ""}
          </div>`
        : ""
    }`;
};

const loadPresenceStatus = async () => {
  if (isSystemAdminActor() || !hasAdminPermission("orders_view")) return renderPresenceControl();
  try {
    const payload = await fetchJson("/api/admin/presence/status");
    presenceState.status = payload.presence || null;
  } catch {
    // Mantém o último status conhecido.
  }
  renderPresenceControl();
};

const changePresence = async (path, body) => {
  if (presenceState.busy) return;
  presenceState.busy = true;
  try {
    const payload = await fetchJson(path, { method: "POST", body: JSON.stringify(body || {}) });
    presenceState.status = payload.presence || presenceState.status;
    presenceState.menuOpen = false;
  } catch (error) {
    window.alert(error?.message || "Não foi possível atualizar o Gestor.");
  } finally {
    presenceState.busy = false;
    renderPresenceControl();
  }
};

const initPresenceControl = () => {
  void loadPresenceStatus();
  // Com o Gestor escondido não consulta (o sinal de vida segue pelo aviso de pedidos).
  if (!presenceState.timer) {
    presenceState.timer = window.setInterval(() => {
      if (!document.hidden) void loadPresenceStatus();
    }, 60000);
  }
};

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  if (target.closest("[data-presence-toggle]")) {
    presenceState.menuOpen = !presenceState.menuOpen;
    renderPresenceControl();
    return;
  }
  const pause = target.closest("[data-presence-pause]");
  if (pause) {
    void changePresence("/api/admin/presence/pause", { minutes: Number(pause.getAttribute("data-presence-pause")) });
    return;
  }
  if (target.closest("[data-presence-resume]")) {
    void changePresence("/api/admin/presence/resume", {});
    return;
  }
  if (presenceState.menuOpen && !target.closest("[data-admin-presence]")) {
    presenceState.menuOpen = false;
    renderPresenceControl();
  }
});

const getOrderAlertToastRoot = () => {
  let root = document.querySelector("[data-order-alert-toasts]");
  if (!root && document.body) {
    root = document.createElement("div");
    root.className = "gx-alert-toasts";
    root.setAttribute("data-order-alert-toasts", "");
    root.setAttribute("role", "status");
    root.setAttribute("aria-live", "assertive");
    document.body.appendChild(root);
  }
  return root;
};

const showOrderAlertToast = (kind, order, text) => {
  const root = getOrderAlertToastRoot();
  if (!root) return;
  const toast = document.createElement("div");
  toast.className = `gx-alert-toast is-${kind}`;
  toast.innerHTML = `
    <span class="gx-alert-toast-icon" aria-hidden="true">${kind === "newOrder" ? "🔔" : kind === "late" ? "⏰" : "⏳"}</span>
    <span class="gx-alert-toast-text">${escapeHtml(text)}</span>
    ${order ? `<button type="button" class="gx-alert-toast-open" data-order-alert-open="${escapeHtml(order.id)}">Ver pedido</button>` : ""}
    <button type="button" class="gx-alert-toast-close" data-order-alert-dismiss aria-label="Fechar aviso">×</button>`;
  root.prepend(toast);
  [...root.children].slice(4).forEach((node) => node.remove());
  window.setTimeout(() => toast.remove(), kind === "newOrder" ? 20000 : 12000);
};

// Aviso discreto quando o som ainda não foi liberado pelo navegador.
const syncOrderAlertBanner = (force = false) => {
  const prefs = getOrderAlertPrefs();
  let banner = document.querySelector("[data-order-alert-unlock]");
  const needs =
    prefs.enabled &&
    adminState.pdvAppBlocked !== true &&
    !isOrderAlertAudioReady() &&
    document.body?.dataset.adminPage === "dashboard" &&
    (force || !orderAlertState.gestured);
  if (!needs) {
    banner?.remove();
    return;
  }
  if (!banner && (force || document.body)) {
    banner = document.createElement("button");
    banner.type = "button";
    banner.className = "gx-alert-unlock";
    banner.setAttribute("data-order-alert-unlock", "");
    banner.innerHTML = "🔇 Clique aqui para ativar o som dos pedidos";
    document.body.appendChild(banner);
  }
};

// Mesa não espera aceite: só delivery e retirada tocam e contam como "novo".
const countWaitingOrders = (orders) => orders.filter((order) => order.status === "Recebido" && !isDiningOrder(order)).length;

const syncOrderAlertTitle = (orders) => {
  if (!orderAlertState.baseTitle) orderAlertState.baseTitle = document.title.replace(/^\(\d+\)\s*/, "");
  const waiting = countWaitingOrders(orders);
  document.title = waiting > 0 ? `(${waiting}) ${waiting === 1 ? "Novo pedido" : "Novos pedidos"} · ${orderAlertState.baseTitle}` : orderAlertState.baseTitle;
};

const checkOrderAlerts = (orders = []) => {
  // Pedidos só no app: no navegador não toca som nem mostra aviso de pedido.
  if (adminState.pdvAppBlocked === true) return;
  const list = Array.isArray(orders) ? orders : [];
  const prefs = getOrderAlertPrefs();
  // Mesa fica fora dos alarmes: não espera aceite e fecha no Caixa.
  const active = list.filter((order) => !isFinalOrder(order) && !isDiningOrder(order));
  orderAlertState.lastCheckAt = Date.now();
  syncOrderAlertTitle(list);

  // Cancelamento ou pedido de cancelamento vindo do iFood/99Food: avisa na hora.
  const platformKeys = list
    .filter((order) => isPlatformCancelled(order) || isPlatformCancelRequest(order))
    .map((order) => `${order.id}:${order.status}:${order.latestStatusNote || ""}`);
  if (!orderAlertState.platformKnown) {
    orderAlertState.platformKnown = new Set(platformKeys);
  } else {
    const freshPlatform = platformKeys.filter((key) => !orderAlertState.platformKnown.has(key));
    freshPlatform.forEach((key) => orderAlertState.platformKnown.add(key));
    if (freshPlatform.length && getOrderAlertPrefs().enabled) {
      playOrderAlertSound("late");
      if (adminState.activeSection === "orders") renderBoard();
    }
  }

  // Primeira leitura: só memoriza (não toca pelos pedidos que já estavam na tela).
  if (!orderAlertState.known) {
    orderAlertState.known = new Set(list.map((order) => order.id));
    active.forEach((order) => orderAlertState.tones.set(order.id, getOrderSla(order).tone));
    orderAlertState.lastRepeatAt = Date.now();
    orderAlertState.lastLateAt = Date.now();
    return;
  }

  const fresh = list.filter((order) => !orderAlertState.known.has(order.id) && order.status === "Recebido" && !isDiningOrder(order));
  list.forEach((order) => orderAlertState.known.add(order.id));

  const escalations = { warn: [], late: [] };
  active.forEach((order) => {
    const tone = getOrderSla(order).tone;
    const previous = orderAlertState.tones.get(order.id);
    orderAlertState.tones.set(order.id, tone);
    if (previous && previous !== tone && (tone === "warn" || tone === "late")) escalations[tone].push(order);
  });

  if (!prefs.enabled) return;

  fresh.forEach((order) =>
    showOrderAlertToast("newOrder", order, `Novo pedido de ${order.customerName || "cliente"} · ${formatMoney(order.totalAmount || 0)}`)
  );
  if (prefs.late) {
    escalations.late.forEach((order) => showOrderAlertToast("late", order, `Pedido de ${order.customerName || "cliente"} passou de 30 min`));
  }

  let played = "";
  if (fresh.length && prefs.newOrder) played = playOrderAlertSound("newOrder") ? "newOrder" : "blocked";
  else if (escalations.late.length && prefs.late) played = playOrderAlertSound("late") ? "late" : "blocked";
  else if (escalations.warn.length && prefs.warn) played = playOrderAlertSound("warn") ? "warn" : "blocked";

  if (played === "newOrder") orderAlertState.lastRepeatAt = Date.now();
  if (played === "late") orderAlertState.lastLateAt = Date.now();

  // Repete a campainha enquanto houver pedido esperando aceite.
  if (
    !played &&
    prefs.newOrder &&
    prefs.repeatUntilAccepted &&
    countWaitingOrders(active) > 0 &&
    Date.now() - orderAlertState.lastRepeatAt >= ORDER_ALERT_REPEAT_MS
  ) {
    if (playOrderAlertSound("newOrder")) orderAlertState.lastRepeatAt = Date.now();
    return;
  }

  // Alarme de atrasado volta a tocar enquanto houver pedido atrasado em aberto.
  if (
    !played &&
    prefs.late &&
    active.some((order) => getOrderSla(order).tone === "late") &&
    Date.now() - orderAlertState.lastLateAt >= ORDER_ALERT_LATE_REPEAT_MS
  ) {
    if (playOrderAlertSound("late")) orderAlertState.lastLateAt = Date.now();
  }
};

// Fora de Pedidos/Painel a lista não é recarregada: busca leve só para os alertas.
const pollOrderAlerts = async () => {
  if (orderAlertState.polling || document.body?.dataset.adminPage !== "dashboard") return;
  // Pedidos só no app: no navegador não toca som de pedido.
  if (adminState.pdvAppBlocked === true) return;
  if (!hasAdminPermission("orders_view") || !hasPlanFeatureForSection("orders")) return;
  // Com o Gestor escondido a recarga da tela pausa; o aviso busca sozinho em
  // intervalo menor para o pedido novo tocar no mesmo tempo de antes.
  const minimumGap = document.hidden ? ORDER_ALERT_HIDDEN_CHECK_MS : ADMIN_DASHBOARD_REFRESH_MS + 5000;
  if (Date.now() - orderAlertState.lastCheckAt < minimumGap) return;
  orderAlertState.polling = true;
  try {
    const payload = await fetchJson("/api/admin/orders/list?limit=80");
    if (Array.isArray(payload.orders)) checkOrderAlerts(payload.orders.map(normalizeOrderRecord));
  } catch {
    // Silencioso: o próximo ciclo tenta de novo.
  } finally {
    orderAlertState.polling = false;
  }
};

const renderOrderAlertControl = () => {
  const prefs = getOrderAlertPrefs();
  const option = (key, label) =>
    `<label class="gx-sound-opt"><input type="checkbox" data-order-alert-pref="${key}" ${prefs[key] ? "checked" : ""} ${!prefs.enabled && key !== "enabled" ? "disabled" : ""} /><span>${escapeHtml(label)}</span></label>`;
  return `
    <div class="gx-sound">
      <button type="button" class="gx-sound-toggle${prefs.enabled ? " is-on" : ""}" data-order-alert-panel aria-expanded="${orderAlertState.panelOpen}">
        <span aria-hidden="true">${prefs.enabled ? "🔔" : "🔕"}</span> Sons
      </button>
      ${
        orderAlertState.panelOpen
          ? `<div class="gx-sound-panel" role="dialog" aria-label="Alertas sonoros">
              ${option("enabled", "Alertas sonoros ligados")}
              ${option("newOrder", "Novo pedido")}
              ${option("repeatUntilAccepted", "Repetir a cada 30 s até aceitar")}
              ${option("warn", "Pedido passou de 20 min")}
              ${option("late", "Pedido atrasado (+30 min)")}
              <div class="gx-sound-tests">
                <button type="button" data-order-alert-test="newOrder">Testar novo pedido</button>
                <button type="button" data-order-alert-test="late">Testar atrasado</button>
              </div>
            </div>`
          : ""
      }
    </div>`;
};

document.addEventListener("pointerdown", unlockOrderAlertAudio, { capture: true });
document.addEventListener("keydown", unlockOrderAlertAudio, { capture: true });

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  if (target.closest("[data-order-alert-unlock]")) {
    unlockOrderAlertAudio();
    return;
  }
  const panelButton = target.closest("[data-order-alert-panel]");
  if (panelButton) {
    orderAlertState.panelOpen = !orderAlertState.panelOpen;
    renderDashboardStats();
    return;
  }
  const test = target.closest("[data-order-alert-test]");
  if (test) {
    unlockOrderAlertAudio();
    window.setTimeout(() => playOrderAlertSound(test.getAttribute("data-order-alert-test")), 60);
    return;
  }
  if (target.closest("[data-order-alert-dismiss]")) {
    target.closest(".gx-alert-toast")?.remove();
    return;
  }
  const open = target.closest("[data-order-alert-open]");
  if (open) {
    const orderId = open.getAttribute("data-order-alert-open") || "";
    open.closest(".gx-alert-toast")?.remove();
    adminState.selectedOrderId = orderId;
    adminState.ordersStage = "all";
    const navButton = document.querySelector('.admin-nav [data-admin-section="orders"]');
    if (adminState.activeSection !== "orders" && navButton instanceof HTMLElement) {
      navButton.click();
    } else {
      adminState.ordersDrawerOpen = true;
      renderModuleContent();
      renderOrderDetails();
    }
    return;
  }
  if (orderAlertState.panelOpen && !target.closest(".gx-sound")) {
    orderAlertState.panelOpen = false;
    renderDashboardStats();
  }
});

document.addEventListener("change", (event) => {
  const input = event.target instanceof HTMLInputElement ? event.target : null;
  const key = input?.getAttribute("data-order-alert-pref");
  if (!key) return;
  setOrderAlertPref(key, input.checked);
  renderDashboardStats();
});

// Detalhes em painel deslizante nas telas menores.
const syncOrdersDrawer = () => {
  // Saiu de Pedidos: o painel fecha (e não reabre sozinho ao voltar).
  if (adminState.activeSection !== "orders") adminState.ordersDrawerOpen = false;
  const open = adminState.activeSection === "orders" && adminState.ordersDrawerOpen === true;
  document.body.classList.toggle("gx-orders-drawer-open", open);
};

const closeOrdersDrawer = () => {
  adminState.ordersDrawerOpen = false;
  syncOrdersDrawer();
};

document.addEventListener("click", (event) => {
  const stageButton = event.target.closest?.("[data-orders-stage]");
  if (stageButton) {
    const value = stageButton.dataset.ordersStage;
    // Clicar de novo na etapa ativa volta para "todas".
    adminState.ordersStage = getOrdersStage() === value ? "all" : value;
    renderDashboardStats();
    renderBoard();
    return;
  }
  const updateButton = event.target.closest?.("[data-pdv-update-now]");
  if (updateButton) {
    const bridge = getPdvAppBridge();
    const status = document.querySelector("[data-pdv-update-status]");
    updateButton.disabled = true;
    updateButton.textContent = "Baixando a atualização…";
    Promise.resolve(bridge?.updateNow())
      .then((result) => {
        if (result && result.ok === false && status) {
          status.textContent = result.message || "Ainda não há versão nova para instalar. Tente de novo em alguns minutos.";
          updateButton.disabled = false;
          updateButton.textContent = "Atualizar agora";
        }
      })
      .catch(() => {
        if (status) status.textContent = "Não foi possível atualizar agora. Feche e abra o app.";
        updateButton.disabled = false;
        updateButton.textContent = "Atualizar agora";
      });
    return;
  }
  const viewButton = event.target.closest?.("[data-orders-view]");
  if (viewButton) {
    adminState.ordersView = viewButton.dataset.ordersView === "salon" ? "salon" : "delivery";
    // "Delivery e retirada" sai de Finalizados/Cancelados e volta aos pedidos em andamento.
    if (["done", "cancelled"].includes(getOrdersStage())) adminState.ordersStage = "all";
    renderDashboardStats();
    renderBoard();
    return;
  }
  const originButton = event.target.closest?.("[data-orders-origin]");
  if (originButton) {
    adminState.ordersOrigin = originButton.dataset.ordersOrigin;
    renderDashboardStats();
    renderBoard();
    return;
  }
  const alertDismiss = event.target.closest?.("[data-platform-alert-dismiss]");
  if (alertDismiss) {
    markPlatformAlertSeen(alertDismiss.dataset.platformAlertDismiss);
    renderBoard();
    return;
  }
  if (event.target.closest?.("[data-salon-open-cash]")) {
    document.querySelector('.admin-nav [data-admin-section="cash-register"]')?.click();
    return;
  }
  const modeButton = event.target.closest?.("[data-orders-mode]");
  if (modeButton) {
    adminState.ordersMode = modeButton.dataset.ordersMode;
    renderDashboardStats();
    renderBoard();
    return;
  }
  if (event.target.closest?.("[data-admin-detail-close]") || event.target.matches?.("[data-orders-drawer-backdrop]")) {
    closeOrdersDrawer();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("gx-orders-drawer-open")) {
    closeOrdersDrawer();
  }
});

const renderDetailActionButtons = (order, actions) =>
  actions.length > 0
    ? actions
        .map(
          (action) => `
            <button
              class="admin-action-button admin-detail-action-button is-${escapeHtml(action.tone)}${
                action.tone === "danger" ? " is-secondary" : " is-highlighted"
              }"
              type="button"
              data-order-action="${escapeHtml(order.id)}"
              data-next-status="${escapeHtml(action.status)}"
              data-action-note="${escapeHtml(action.note)}"
              ${adminState.isUpdatingStatus ? "disabled" : ""}
            >
              ${escapeHtml(action.label)}
            </button>
          `
        )
        .join("")
    : `
      <div class="admin-inline-note">
        <strong>Pedido encerrado</strong>
        <span>Este pedido já saiu da operação ativa.</span>
      </div>
    `;

const renderOrderDetailHistoryMeta = (order) => `
  <span><strong>Status atual</strong>${escapeHtml(order.status)}</span>
  <span><strong>Criado em</strong>${escapeHtml(formatDateTime(order.createdAt))}</span>
  <span><strong>Atualizado em</strong>${escapeHtml(formatDateTime(order.updatedAt))}</span>
  <span><strong>Última observação</strong>${escapeHtml(order.latestStatusNote || "Sem observação operacional.")}</span>
`;

const renderOrderNotesBlock = (order) => `
  <section class="admin-detail-card admin-detail-card-notes">
    <div class="admin-detail-card-head">
      <h3>Observações</h3>
    </div>
    <div class="admin-detail-note-block">
      <p>${escapeHtml(order.customerNotes || order.latestStatusNote || "Sem observações registradas para este pedido.")}</p>
    </div>
  </section>
`;

const getOrderDisplayItems = (order) => {
  const items = Array.isArray(order?.items) ? order.items.filter((item) => item.name) : [];

  if (items.length > 0) {
    return items;
  }

  return String(order?.itemPreview || "")
    .split(",")
    .map((label, index) => ({
      id: `fallback-${index + 1}`,
      name: label.replace(/\+\d+\s*item\(ns\)/i, "").trim(),
      quantity: 1,
      totalPrice: 0,
      type: "product",
    }))
    .filter((item) => item.name);
};

const ensurePublicCatalogItems = async () => {
  if (adminState.publicCatalogItems instanceof Map || adminState.isLoadingPublicCatalog) {
    return;
  }

  adminState.isLoadingPublicCatalog = true;

  try {
    const payload = await fetchJson("/api/catalog");
    const catalogItems = [
      ...(Array.isArray(payload.items) ? payload.items : []),
      ...(Array.isArray(payload.sections)
        ? payload.sections.flatMap((section) => (Array.isArray(section?.items) ? section.items : []))
        : []),
    ];
    const catalogMap = new Map();

    catalogItems.forEach((item) => {
      if (!item || typeof item !== "object") {
        return;
      }

      buildCatalogLookupKeys(item).forEach((key) => {
        if (key && !catalogMap.has(key)) {
          catalogMap.set(key, item);
        }
      });
    });

    adminState.publicCatalogItems = catalogMap;
  } catch (error) {
    adminState.publicCatalogItems = new Map();
  } finally {
    adminState.isLoadingPublicCatalog = false;

    if (adminState.activeSection === "orders" && adminState.selectedOrder) {
      renderOrderDetails();
    }
  }
};

const renderOrderDetailItemsList = (order) => {
  const items = getOrderDisplayItems(order);

  if (items.length === 0) {
    return `
      <div class="admin-empty-inline">
        <span>Nenhum item encontrado neste pedido.</span>
      </div>
    `;
  }

  return items
    .map(
      (item) => `
        <article class="admin-detail-order-item">
          <span class="admin-detail-order-item-thumb" aria-hidden="true">
            ${
              getOrderItemThumbnailUrl(item)
                ? `<img src="${escapeHtml(getOrderItemThumbnailUrl(item))}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async" />`
                : `<span class="admin-detail-order-item-badge">${escapeHtml(
                    String(item.name || "?").trim().charAt(0).toUpperCase() || "?"
                  )}</span>`
            }
          </span>
          <div class="admin-detail-order-item-copy">
            <strong>${escapeHtml(item.name)}</strong>
          </div>
          <span class="admin-detail-order-item-qty">${escapeHtml(`x${Number(item.quantity || 0) || 1}`)}</span>
          <strong class="admin-detail-order-item-price">${escapeHtml(
            Number(item.totalPrice || 0) > 0 ? formatMoney(item.totalPrice || 0) : "Incluso"
          )}</strong>
        </article>
      `
    )
    .join("");
};

const getOrderActionIconSvg = (status) => {
  switch (status) {
    case "Aceito":
      return '<svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5 9.2 17 19 7.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    case "Em preparo":
      return '<svg viewBox="0 0 24 24" fill="none"><path d="m13 3-7 10h5l-1 8 8-12h-5l0-6Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    case "Pronto":
      return '<svg viewBox="0 0 24 24" fill="none"><path d="M7 8h10M9 4h6M6 8v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8M10 12h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    case "Saiu para entrega":
    case "Retirada concluida":
      return '<svg viewBox="0 0 24 24" fill="none"><path d="M3 7h11v8H3zM14 10h3l3 3v2h-6M7 18a1.5 1.5 0 1 1 0 .01zm11 0a1.5 1.5 0 1 1 0 .01z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    case "Cancelado":
      return '<svg viewBox="0 0 24 24" fill="none"><path d="M9 9 15 15M15 9l-6 6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M5 7h14M10 7V5a2 2 0 0 1 4 0v2m-7 0 1 11a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-11" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    default:
      return '<svg viewBox="0 0 24 24" fill="none"><path d="M12 6v6l4 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/></svg>';
  }
};

const renderOrderActionGrid = (order) => {
  const enabledActions = getOrderActions(order);
  const enabledByStatus = new Map(enabledActions.map((action) => [action.status, action]));
  const actionStages = [
    {
      label: "Aceitar pedido",
      status: "Aceito",
      tone: "success",
    },
    {
      label: "Em preparo",
      status: "Em preparo",
      tone: "primary",
    },
    {
      label: "Pronto",
      status: "Pronto",
      tone: "warning",
    },
    {
      label: order.fulfillmentMode === "pickup" ? "Concluir retirada" : "Saiu para entrega",
      status: order.fulfillmentMode === "pickup" ? "Retirada concluida" : "Saiu para entrega",
      tone: "info",
    },
  ];
  const cancelAction = enabledActions.find((action) => action.status === "Cancelado") || null;

  return `
    <div class="admin-detail-actions admin-detail-actions-grid">
      ${actionStages
        .map((stage) => {
          const enabledAction = enabledByStatus.get(stage.status) || null;

          if (!enabledAction) {
            return `
              <button
                class="admin-action-button admin-detail-action-button is-${escapeHtml(stage.tone)} is-disabled"
                type="button"
                disabled
              >
                <span class="admin-detail-action-content">
                  <span class="admin-detail-action-icon" aria-hidden="true">${getOrderActionIconSvg(stage.status)}</span>
                  <span>${escapeHtml(stage.label)}</span>
                </span>
              </button>
            `;
          }

          return `
            <button
              class="admin-action-button admin-detail-action-button is-${escapeHtml(stage.tone)}${
                stage.status === (getPrimaryAction(order)?.status || "") ? " is-highlighted" : ""
              }"
              type="button"
              data-order-action="${escapeHtml(order.id)}"
              data-next-status="${escapeHtml(enabledAction.status)}"
              data-action-note="${escapeHtml(enabledAction.note)}"
              ${adminState.isUpdatingStatus ? "disabled" : ""}
            >
              <span class="admin-detail-action-content">
                <span class="admin-detail-action-icon" aria-hidden="true">${getOrderActionIconSvg(stage.status)}</span>
                <span>${escapeHtml(stage.label)}</span>
              </span>
            </button>
          `;
        })
        .join("")}
    </div>
    ${
      cancelAction
        ? `
          <button
            class="admin-action-button admin-detail-action-button admin-detail-action-cancel is-secondary"
            type="button"
            data-order-action="${escapeHtml(order.id)}"
            data-next-status="${escapeHtml(cancelAction.status)}"
            data-action-note="${escapeHtml(cancelAction.note)}"
            ${adminState.isUpdatingStatus ? "disabled" : ""}
          >
            <span class="admin-detail-action-content">
              <span class="admin-detail-action-icon" aria-hidden="true">${getOrderActionIconSvg("Cancelado")}</span>
              <span>${escapeHtml("Cancelar pedido")}</span>
            </span>
          </button>
        `
        : ""
    }
  `;
};

const renderBoardModalOrderRow = (order) => `
  <button
    class="admin-board-modal-row"
    type="button"
    data-board-modal-order-select="${escapeHtml(order.id)}"
  >
    <div class="admin-board-modal-row-top">
      <div>
        <strong>${escapeHtml(`Cliente: ${order.customerName}`)}</strong>
        <small>${escapeHtml(order.publicId)}</small>
      </div>
      <span class="${getStatusClassName(order.status)}">${escapeHtml(order.status)}</span>
    </div>

    <div class="admin-board-modal-row-meta">
      <span>
        <small>Horário</small>
        <strong>${escapeHtml(
          order.timingMode === "scheduled" ? order.scheduledLabel || "--" : formatTime(order.createdAt)
        )}</strong>
      </span>
      <span>
        <small>Valor</small>
        <strong>${escapeHtml(formatMoney(order.totalAmount || 0))}</strong>
      </span>
      <span>
        <small>Fluxo</small>
        <strong>${escapeHtml(getOrderKindLabel(order))}</strong>
      </span>
    </div>
  </button>
`;

const renderBoardColumnModal = () => {
  const modalRoot = document.querySelector("[data-admin-board-modal]");

  if (!modalRoot) {
    return;
  }

  const canShowBoardModal =
    adminState.activeSection === "dashboard" || adminState.activeSection === "orders";
  const columnKey = canShowBoardModal ? adminState.expandedBoardColumnKey : "";
  const column = getBoardColumnDefinition(columnKey);
  const columnOrders = column ? getOrderedBoardColumnOrders(column.key) : [];
  const modalTitle = modalRoot.querySelector("[data-admin-board-modal-title]");
  const modalChip = modalRoot.querySelector("[data-admin-board-modal-chip]");
  const modalSubtitle = modalRoot.querySelector("[data-admin-board-modal-subtitle]");
  const modalSummary = modalRoot.querySelector("[data-admin-board-modal-summary]");
  const modalList = modalRoot.querySelector("[data-admin-board-modal-list]");
  const dialog = modalRoot.querySelector(".admin-board-modal-dialog");

  if (!column || columnOrders.length <= BOARD_VISIBLE_CARD_LIMIT) {
    modalRoot.hidden = true;
    modalRoot.setAttribute("aria-hidden", "true");
    document.body.classList.remove("admin-modal-open");

    if (dialog) {
      dialog.className = "admin-board-modal-dialog";
    }

    if (modalSummary) {
      modalSummary.innerHTML = "";
    }

    if (modalList) {
      modalList.innerHTML = "";
    }

    return;
  }

  if (dialog) {
    dialog.className = `admin-board-modal-dialog ${column.accentClass}`;
  }

  if (modalChip) {
    modalChip.textContent = `${column.label} em foco`;
  }

  if (modalTitle) {
    modalTitle.textContent = `Todos os pedidos de ${column.label.toLowerCase()}`;
  }

  if (modalSubtitle) {
    modalSubtitle.textContent = `Mostrando ${formatOrderCountLabel(
      columnOrders.length
    )} ordenados do mais antigo para o mais recente nesta etapa.`;
  }

  if (modalSummary) {
    modalSummary.innerHTML = `
      <span>
        <strong>${escapeHtml(String(columnOrders.length))}</strong>
        <small>${escapeHtml(formatOrderCountLabel(columnOrders.length))}</small>
      </span>
      <span>
        <strong>${escapeHtml(formatMoney(
          columnOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)
        ))}</strong>
        <small>Total visível desta etapa</small>
      </span>
      <span>
        <strong>${escapeHtml(
          columnOrders[0]
            ? columnOrders[0].timingMode === "scheduled"
              ? columnOrders[0].scheduledLabel || "--"
              : formatTime(columnOrders[0].createdAt)
            : "--"
        )}</strong>
        <small>Pedido mais antigo</small>
      </span>
    `;
  }

  if (modalList) {
    modalList.innerHTML = columnOrders.map(renderBoardModalOrderRow).join("");
  }

  modalRoot.hidden = false;
  modalRoot.setAttribute("aria-hidden", "false");
  document.body.classList.add("admin-modal-open");
};

const closeBoardColumnModal = () => {
  if (!adminState.expandedBoardColumnKey) {
    return;
  }

  adminState.expandedBoardColumnKey = "";
  renderBoardColumnModal();
};

const renderOrderItems = (items, itemType) => {
  const filteredItems = Array.isArray(items) ? items.filter((item) => item.type === itemType) : [];

  if (filteredItems.length === 0) {
    return `
      <div class="admin-empty-inline">
        <span>Nenhum item nesta secao.</span>
      </div>
    `;
  }

  return filteredItems
    .map((item) => {
      const metadata = item.metadata || {};
      const promotionLabel =
        item.type === "product" && metadata?.promotion?.name
          ? [
              `Promoção: ${metadata.promotion.name}`,
              typeof metadata.promotion.promotionalUnitPrice === "number"
                ? `Unitario ${formatMoney(metadata.promotion.promotionalUnitPrice)}`
                : "",
            ]
              .filter(Boolean)
              .join(" | ")
          : "";
      const extraInfo =
        item.type === "addon"
          ? `Cobrados: ${Number(metadata.chargedQuantity || 0)} | Gratis: ${Number(
              metadata.freeUnits || 0
            )}`
          : [item.category || "Item principal", promotionLabel].filter(Boolean).join(" | ");

      return `
        <article class="admin-detail-item">
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <small>${escapeHtml(extraInfo)}</small>
          </div>
          <div class="admin-detail-item-meta">
            <span>${escapeHtml(`${item.quantity}x`)}</span>
            <strong>${escapeHtml(formatMoney(item.totalPrice || 0))}</strong>
          </div>
        </article>
      `;
    })
    .join("");
};

const renderStatusHistory = (history) => {
  if (!Array.isArray(history) || history.length === 0) {
    return `
      <div class="admin-empty-inline">
        <span>Sem atualizacoes registradas até o momento.</span>
      </div>
    `;
  }

  return history
    .map(
      (entry) => `
        <article class="admin-status-event">
          <div class="admin-status-event-top">
            <div class="admin-status-event-title">
              <strong>${escapeHtml(
                entry.actionLabel || getAuditActionLabel(entry.action, entry.status)
              )}</strong>
              <small class="admin-status-event-date-inline">${escapeHtml(`${formatDate(entry.createdAt)} ${formatTime(entry.createdAt)}`)}</small>
            </div>
          </div>
          <p>${escapeHtml(
            [getAuditActorLabel(entry), entry.note || "Atualização operacional registrada."]
              .filter(Boolean)
              .join(" | ")
          )}</p>
        </article>
      `
    )
    .join("");
};

const renderAuditList = (events) => {
  if (!Array.isArray(events) || events.length === 0) {
    return `
      <div class="admin-empty-state admin-empty-state-soft">
        <strong>Nenhum evento encontrado</strong>
        <span>Ajuste os filtros para ampliar a consulta da auditoria operacional.</span>
      </div>
    `;
  }

  return events
    .map(
      (entry) => `
        <button class="admin-audit-event" type="button" data-order-select="${escapeHtml(entry.orderId)}">
          <div class="admin-audit-event-top">
            <div>
              <span class="admin-chip">${escapeHtml(entry.publicId || entry.orderId)}</span>
              <strong>${escapeHtml(entry.actionLabel || getAuditActionLabel(entry.action, entry.status))}</strong>
            </div>
            <small>${escapeHtml(formatDateTime(entry.createdAt))}</small>
          </div>
          <div class="admin-audit-event-meta">
            <span>${escapeHtml(getAuditActorLabel(entry))}</span>
            <span>${escapeHtml(entry.customerName || "Pedido operacional")}</span>
            <span>${escapeHtml(entry.status || "Sem status")}</span>
          </div>
          <p>${escapeHtml(entry.note || "Atualização operacional registrada.")}</p>
        </button>
      `
    )
    .join("");
};

const renderCustomerDetails = () => {
  const detailRoot = document.querySelector("[data-admin-order-detail]");
  const detailTitle = document.querySelector("[data-admin-detail-title]");
  const detailSubtitle = document.querySelector("[data-admin-detail-subtitle]");
  const customer = getSelectedCustomerCrmRecord();

  if (!detailRoot) {
    return;
  }

  if (adminState.isLoadingCustomers && !adminState.customersSnapshot) {
    if (detailTitle) {
      detailTitle.textContent = "Carregando CRM";
    }

    if (detailSubtitle) {
      detailSubtitle.textContent = "Buscando clientes nos pedidos.";
    }

    detailRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-loading">
        <strong>Carregando perfil</strong>
        <span>A carteira de clientes esta sendo consolidada.</span>
      </div>
    `;
    return;
  }

  if (!customer) {
    if (detailTitle) {
      detailTitle.textContent = "Selecione um cliente";
    }

    if (detailSubtitle) {
      detailSubtitle.textContent = "Os detalhes do cliente aparecem aqui conforme a carteira for carregada.";
    }

    detailRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-soft">
        <strong>Nenhum cliente selecionado</strong>
        <span>Escolha um cliente no modulo para ver recorrência, receita e pedidos recentes.</span>
      </div>
    `;
    return;
  }

  if (detailTitle) {
    detailTitle.textContent = customer.customerName;
  }

  if (detailSubtitle) {
    detailSubtitle.textContent = `${customer.ordersCount} pedido(s) | ${getCustomerDaysSinceLabel(customer)}`;
  }

  detailRoot.innerHTML = `
    <section class="admin-detail-hero">
      <div class="admin-detail-hero-main">
        <div>
          <span class="admin-chip">Cliente selecionado</span>
          <h3>${escapeHtml(customer.customerName)}</h3>
          <p>${escapeHtml(customer.customerPhone || customer.customerEmail || "Contato não informado")}</p>
        </div>
        <span class="admin-order-status ${customer.isLapsed ? "is-cancelled" : "is-confirmed"}">${escapeHtml(
          customer.isLapsed ? "Sumiu" : customer.isRecurring ? "Recorrente" : "Cliente"
        )}</span>
      </div>

      <div class="admin-detail-hero-meta">
        <span><strong>Pedidos</strong>${escapeHtml(String(customer.ordersCount))}</span>
        <span><strong>Total gasto</strong>${escapeHtml(formatMoney(customer.totalSpent || 0))}</span>
        <span><strong>Ticket médio</strong>${escapeHtml(formatMoney(customer.averageTicket || 0))}</span>
      </div>
    </section>

    ${
      adminState.actionMessage
        ? `<div class="admin-feedback is-${escapeHtml(adminState.actionTone || "success")}">${escapeHtml(adminState.actionMessage)}</div>`
        : ""
    }

    <section class="admin-detail-card">
      <div class="admin-detail-card-head">
        <h3>Perfil do cliente</h3>
        <span>${escapeHtml(customer.suggestedAction || "Mandar mensagem no WhatsApp")}</span>
      </div>
      <div class="admin-detail-fields">
        <span><strong>Telefone</strong>${escapeHtml(customer.customerPhone || "Não informado")}</span>
        <span><strong>E-mail</strong>${escapeHtml(customer.customerEmail || "Não informado")}</span>
        <span><strong>Última compra</strong>${escapeHtml(formatDateTime(customer.lastPurchaseAt || ""))}</span>
        <span><strong>Último status</strong>${escapeHtml(customer.lastStatus || "Não informado")}</span>
        <span><strong>Endereço mais usado</strong>${escapeHtml(customer.mostUsedAddress || "Não informado")}</span>
        <span><strong>Pedido recente</strong>${escapeHtml(customer.lastOrderPublicId || "Não informado")}</span>
      </div>
      <div class="admin-customer-profile-actions">
        ${
          customer.whatsappUrl
            ? `<a class="admin-action-button is-primary" href="${escapeHtml(customer.whatsappUrl)}" target="_blank" rel="noopener" data-customer-whatsapp>WhatsApp</a>`
            : '<button class="admin-action-button is-primary" type="button" disabled>WhatsApp</button>'
        }
      </div>
    </section>

    <section class="admin-detail-card">
      <div class="admin-detail-card-head">
        <h3>Tags e observações</h3>
        <span>${customer.updatedAt ? `Salvo em ${escapeHtml(formatDateTime(customer.updatedAt))}` : "Sem anotacao salva"}</span>
      </div>
      <div class="admin-customer-tag-toggle-list">
        ${CUSTOMER_CRM_TAG_OPTIONS.filter((option) => option.key)
          .map(
            (option) => `
              <button
                class="admin-customer-tag-toggle${customer.tags.includes(option.key) ? " is-active" : ""}"
                type="button"
                data-customer-tag-toggle="${escapeHtml(option.key)}"
                data-customer-key="${escapeHtml(customer.customerKey)}"
                ${adminState.isSavingCustomerProfile ? "disabled" : ""}
              >
                ${escapeHtml(option.label)}
              </button>
            `
          )
          .join("")}
      </div>
      <form class="admin-customer-notes-form" data-customer-notes-form>
        <input type="hidden" name="customerKey" value="${escapeHtml(customer.customerKey)}" />
        <textarea class="admin-input admin-textarea" name="notes" rows="5" placeholder="Observações internas para a equipe." ${adminState.isSavingCustomerProfile ? "disabled" : ""}>${escapeHtml(customer.notes || "")}</textarea>
        <button class="admin-button admin-button-primary" type="submit" ${adminState.isSavingCustomerProfile ? "disabled" : ""}>
          ${adminState.isSavingCustomerProfile ? "Salvando..." : "Salvar observação"}
        </button>
      </form>
    </section>

    <section class="admin-detail-card">
      <div class="admin-detail-card-head">
        <h3>Itens mais pedidos</h3>
        <span>${escapeHtml(String(customer.topItems.length))} item(ns)</span>
      </div>
      <div class="admin-customer-top-items">
        ${
          customer.topItems.length > 0
            ? customer.topItems
                .map(
                  (item) => `
                    <div class="admin-customer-top-item">
                      <div>
                        <strong>${escapeHtml(item.name || "Item")}</strong>
                        <small>${escapeHtml(item.category || "Sem categoria")}</small>
                      </div>
                      <span>${escapeHtml(String(item.quantity || item.ordersCount || 0))}x</span>
                    </div>
                  `
                )
                .join("")
            : '<div class="admin-empty-state admin-empty-state-soft"><strong>Sem itens agregados</strong><span>Os itens aparecem quando os pedidos trouxerem detalhes do carrinho.</span></div>'
        }
      </div>
    </section>

    <section class="admin-detail-card">
      <div class="admin-detail-card-head">
        <h3>Histórico de pedidos</h3>
        <span>${escapeHtml(String(customer.orders.length))} registro(s)</span>
      </div>
      <div class="admin-status-history">
        ${customer.orders
          .slice(0, 12)
          .map(
            (order) => `
              <button class="admin-history-order" type="button" data-order-select="${escapeHtml(order.id)}">
                <div>
                  <strong>${escapeHtml(order.publicId)}</strong>
                  <small>${escapeHtml(formatDateTime(order.createdAt))}</small>
                </div>
                <div class="admin-history-order-meta">
                  <span class="${getStatusClassName(order.status)}">${escapeHtml(order.status)}</span>
                  <strong>${escapeHtml(formatMoney(order.totalAmount || 0))}</strong>
                </div>
                <small class="admin-customer-order-items">${escapeHtml(
                  (Array.isArray(order.items) && order.items.length > 0
                    ? order.items
                        .slice(0, 3)
                        .map((item) => `${item.quantity || 1}x ${item.name}`)
                        .join(" | ")
                    : order.itemPreview || "Sem itens detalhados")
                )}</small>
              </button>
            `
          )
          .join("")}
      </div>
    </section>
  `;
};

// "Detalhes" da avaliação: pedido do cliente e telefone (com WhatsApp).
const renderReviewOrderCard = (review) => {
  const phone = review.linkedPhone || review.customerPhone || "";
  const order = review.linkedOrder;
  const others = (review.linkedOrders || []).filter((entry) => entry.publicId !== order?.publicId);
  const orderRow = (entry) => `
    <li>
      <strong>${escapeHtml(formatReviewOrderNumber(entry))}</strong>
      <span>${escapeHtml(formatDateTime(entry.createdAt))}</span>
      <span>${escapeHtml(formatMoney(entry.totalAmount))}</span>
      <span class="gx-rv-order-status">${escapeHtml(getOrderStatusLabel(entry))}</span>
    </li>`;
  return `
    <section class="admin-detail-card gx-rv-order-card" data-review-order-card>
      <div class="admin-detail-card-head">
        <h3>Pedido e contato</h3>
        <span>${escapeHtml(
          review.linkedOrdersCount ? `${review.linkedOrdersCount} pedido(s) deste cliente` : "Sem pedido encontrado"
        )}</span>
      </div>
      <div class="gx-rv-order-main">
        <div>
          <small>Pedido da avaliação</small>
          <strong data-review-detail-order>${escapeHtml(order ? formatReviewOrderNumber(order) : "Não encontrado")}</strong>
          ${
            order
              ? `<span>${escapeHtml(formatDateTime(order.createdAt))} · ${escapeHtml(formatMoney(order.totalAmount))} · ${escapeHtml(
                  getOrderStatusLabel(order)
                )}</span>`
              : `<span>Nenhum pedido com este telefone ou e-mail antes da avaliação.</span>`
          }
        </div>
        <div>
          <small>Telefone</small>
          <strong data-review-detail-phone>${escapeHtml(phone ? formatReviewPhone(phone) : "Não informado")}</strong>
          ${
            review.linkedWhatsappUrl
              ? `<a class="admin-button admin-button-secondary gx-rv-wa" href="${escapeHtml(
                  review.linkedWhatsappUrl
                )}" target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>`
              : ""
          }
        </div>
      </div>
      ${
        others.length
          ? `<div class="gx-rv-order-list"><small>Outros pedidos</small><ul>${others.map(orderRow).join("")}</ul></div>`
          : ""
      }
    </section>`;
};

const renderReviewDetails = () => {
  const detailRoot = document.querySelector("[data-admin-order-detail]");
  const detailTitle = document.querySelector("[data-admin-detail-title]");
  const detailSubtitle = document.querySelector("[data-admin-detail-subtitle]");
  const review = getSelectedReview();
  const summary = getReviewsSnapshot().summary || {};

  if (!detailRoot) {
    return;
  }

  if (!review) {
    if (detailTitle) {
      detailTitle.textContent = "Selecione uma avaliação";
    }

    if (detailSubtitle) {
      detailSubtitle.textContent = "Abra um registro para ver comentário, contato e janela de publicação.";
    }

    detailRoot.innerHTML = `
      <section class="admin-detail-hero">
        <div class="admin-detail-hero-main">
          <div>
            <span class="admin-chip">Reputação do site</span>
            <h3>${escapeHtml(String(summary.totalReviews || 0))} avaliações no gestor</h3>
            <p>Use os filtros para separar feedback publicado, oculto, encerrado e o recorte recente de 60 dias.</p>
          </div>
          <span class="admin-order-status is-confirmed">Avaliações</span>
        </div>
        <div class="admin-detail-hero-meta">
          <span><strong>Publicadas</strong>${escapeHtml(String(summary.publishedReviews || 0))}</span>
          <span><strong>Ocultas</strong>${escapeHtml(String(summary.hiddenReviews || 0))}</span>
          <span><strong>Média</strong>${escapeHtml(String(Number(summary.displayAverage || 0).toFixed(1)))}</span>
        </div>
      </section>
    `;
    return;
  }

  if (detailTitle) {
    detailTitle.textContent = review.customerName || "Avaliação selecionada";
  }

  if (detailSubtitle) {
    detailSubtitle.innerHTML = `
      <span class="${getReviewStatusClassName(review.status)}">${escapeHtml(
        review.statusLabel || "Avaliação"
      )}</span>
      <span class="admin-detail-head-meta-item">
        <strong>Nota</strong>
        <span>${escapeHtml(`${review.rating || 0}/5`)}</span>
      </span>
      <span class="admin-detail-head-meta-item">
        <strong>Janela</strong>
        <span>${escapeHtml(review.publicationLabel || "Automática")}</span>
      </span>
      <span class="admin-detail-head-meta-item">
        <strong>Recebida</strong>
        <span>${escapeHtml(formatDateTime(review.createdAt))}</span>
      </span>
    `;
  }

  detailRoot.innerHTML = `
    <section class="admin-detail-hero">
      <div class="admin-detail-hero-main">
        <div>
          <span class="admin-chip">Avaliação selecionada</span>
          <h3>${renderReviewStarsHtml(review.rating, "lg")}</h3>
          <p>${escapeHtml(review.remainingLabel || "Sem janela ativa")}</p>
        </div>
        <span class="${getReviewStatusClassName(review.status)}">${escapeHtml(
          review.statusLabel || "Avaliação"
        )}</span>
      </div>

      <div class="admin-detail-hero-meta">
        <span><strong>Nota</strong>${escapeHtml(`${review.rating || 0}/5`)}</span>
        <span><strong>Publicação</strong>${escapeHtml(review.publicationLabel || "Automática")}</span>
        <span><strong>Site</strong>${escapeHtml(review.isVisibleNow ? "Visível" : "Fora do site")}</span>
      </div>
    </section>

    <section class="admin-detail-card">
      <div class="admin-detail-card-head">
        <h3>Comentário</h3>
        <span>${escapeHtml(formatDateTime(review.createdAt))}</span>
      </div>
      <div class="admin-detail-section">
        <div class="admin-empty-inline admin-empty-inline-review">
          <span>${escapeHtml(review.message || "Sem comentário informado.")}</span>
        </div>
      </div>
    </section>

    ${renderReviewOrderCard(review)}

    <section class="admin-detail-card">
      <div class="admin-detail-card-head">
        <h3>Cliente e origem</h3>
        <span>${escapeHtml(review.source || "site")}</span>
      </div>
      <div class="admin-detail-fields">
        <span><strong>Nome</strong>${escapeHtml(review.customerName || "Não informado")}</span>
        <span><strong>Contato</strong>${escapeHtml(
          review.customerContact || review.customerPhone || review.customerEmail || "Não informado"
        )}</span>
        <span><strong>Telefone</strong>${escapeHtml(review.customerPhone || "Não informado")}</span>
        <span><strong>E-mail</strong>${escapeHtml(review.customerEmail || "Não informado")}</span>
        <span><strong>Cliente vinculado</strong>${escapeHtml(review.customerKey || "Não informado")}</span>
        <span><strong>Perfil</strong>${escapeHtml(review.profileId || "Não informado")}</span>
      </div>
    </section>

    <section class="admin-detail-card">
      <div class="admin-detail-card-head">
        <h3>Publicação automática</h3>
        <span>${escapeHtml(review.statusLabel || "Avaliação")}</span>
      </div>
      <div class="admin-detail-fields">
        <span><strong>Status</strong>${escapeHtml(review.statusLabel || "Não informado")}</span>
        <span><strong>Recebida em</strong>${escapeHtml(formatDateTime(review.createdAt))}</span>
        <span><strong>Atualizada em</strong>${escapeHtml(formatDateTime(review.updatedAt))}</span>
        <span><strong>Vai até</strong>${escapeHtml(formatDateTime(review.publishUntil))}</span>
        <span><strong>Regra por nota</strong>${escapeHtml(review.publicationLabel || "Não informado")}</span>
        <span><strong>Recente 60d</strong>${escapeHtml(review.isRecent ? "Sim" : "Não")}</span>
      </div>
    </section>

    <section class="admin-detail-card admin-detail-card-actions">
      <div class="admin-detail-card-head">
        <h3>Ações da avaliação</h3>
        <span>Controle operacional</span>
      </div>
      <section class="admin-detail-actions admin-detail-actions-final">
        <button
          class="admin-action-button is-info"
          type="button"
          data-review-visibility="${escapeHtml(review.id)}"
          data-review-next-visibility="${review.visibilityState === "hidden" ? "automatic" : "hidden"}"
          ${adminState.reviewBusyId === review.id ? "disabled" : ""}
        >
          ${escapeHtml(
            review.visibilityState === "hidden" ? "Restaurar publicação" : "Ocultar do site"
          )}
        </button>
        <button
          class="admin-action-button is-danger"
          type="button"
          data-review-delete="${escapeHtml(review.id)}"
          ${adminState.reviewBusyId === review.id ? "disabled" : ""}
        >
          Remover avaliação
        </button>
      </section>
    </section>
  `;
};

const renderInventoryDetails = () => {
  syncInventoryDrawer();
  const moveItem =
    adminState.inventoryDrawer === "move" && adminState.inventoryMove
      ? (getInventorySnapshot().items || []).find((entry) => entry.id === adminState.inventoryMove.itemId)
      : null;
  if (moveItem) {
    const moveRoot = document.querySelector("[data-admin-order-detail]");
    if (moveRoot) renderInventoryMovePanel(moveRoot, moveItem);
    return;
  }
  const detailRoot = document.querySelector("[data-admin-order-detail]");
  const detailTitle = document.querySelector("[data-admin-detail-title]");
  const detailSubtitle = document.querySelector("[data-admin-detail-subtitle]");
  const snapshot = getInventorySnapshot();
  const summary = snapshot.summary || {};
  const selectedItem = getSelectedInventoryItem();
  const isNewItem = adminState.selectedInventoryItemId === INVENTORY_NEW_ITEM_ID || !selectedItem;
  const draftItem = selectedItem || {
    id: "",
    name: "",
    category: adminState.inventoryFilters.category || snapshot.categories[0] || "",
    quantity: 0,
    unit: "unidade",
    minimumQuantity: 0,
    expirationDate: "",
    status: INVENTORY_STATUS_META.ok,
    expiration: { label: "Sem validade" },
  };
  const isBusy = Boolean(adminState.inventoryBusyKey);

  if (!detailRoot) {
    return;
  }

  if (detailTitle) {
    detailTitle.textContent = isNewItem ? "Novo item de estoque" : draftItem.name;
  }

  if (detailSubtitle) {
    detailSubtitle.textContent = isNewItem
      ? "Cadastre um item manual sem duplicar os produtos importados do checklist."
      : `${draftItem.category} | ${formatInventoryQuantity(draftItem.quantity)} ${draftItem.unit}`;
  }

  detailRoot.innerHTML = `
    <header class="gx-inv-move-head gx-inv-edit-head">
      <div>
        <small>${escapeHtml(isNewItem ? "Novo item" : "Editar item")}</small>
        <h2>${escapeHtml(isNewItem ? "Cadastrar insumo" : draftItem.name)}</h2>
      </div>
      <button type="button" class="gx-inv-close" data-inventory-drawer-close aria-label="Fechar">×</button>
    </header>
    <section class="admin-detail-hero admin-inventory-detail-hero">
      <div class="admin-detail-hero-main">
        <div>
          <span class="admin-chip">Estoque ativo</span>
          <h3>${escapeHtml(String(summary.totalItems || 0))} itens</h3>
          <p>${escapeHtml(
            `${summary.criticalItems || 0} critico(s), ${summary.lowItems || 0} baixo(s), ${summary.expiringSoonItems || 0} perto de vencer.`
          )}</p>
        </div>
        <span class="admin-order-status is-confirmed">Estoque</span>
      </div>
      <div class="admin-detail-hero-meta">
        <span><strong>Categorias</strong>${escapeHtml(String(summary.totalCategories || 0))}</span>
        <span><strong>Importados</strong>${escapeHtml(String(summary.importedItems || 0))}</span>
        <span><strong>Vencidos</strong>${escapeHtml(String(summary.expiredItems || 0))}</span>
      </div>
    </section>

    <section class="admin-detail-card">
      <div class="admin-detail-card-head">
        <h3>${escapeHtml(isNewItem ? "Criar item" : "Editar item")}</h3>
        <span>${escapeHtml(isNewItem ? "Cadastro manual" : draftItem.status?.label || "OK")}</span>
      </div>
      <form class="admin-inventory-form" data-inventory-item-form>
        <input type="hidden" name="itemId" value="${escapeHtml(draftItem.id)}" />
        <label class="admin-field admin-field-wide">
          <span>Nome</span>
          <input class="admin-input" name="name" value="${escapeHtml(draftItem.name)}" required />
        </label>
        <label class="admin-field">
          <span>Categoria</span>
          <input
            class="admin-input"
            name="category"
            list="inventory-category-options"
            value="${escapeHtml(draftItem.category)}"
            required
          />
        </label>
        <label class="admin-field">
          <span>Unidade</span>
          <input class="admin-input" name="unit" value="${escapeHtml(draftItem.unit)}" placeholder="kg, g, unidade..." />
        </label>
        <label class="admin-field">
          <span>Quantidade atual</span>
          <input class="admin-input" name="quantity" type="number" min="0" step="0.001" value="${escapeHtml(String(draftItem.quantity || 0))}" />
        </label>
        <label class="admin-field">
          <span>Quantidade mínima</span>
          <input class="admin-input" name="minimumQuantity" type="number" min="0" step="0.001" value="${escapeHtml(String(draftItem.minimumQuantity || 0))}" />
        </label>
        <label class="admin-field">
          <span>Validade</span>
          <input class="admin-input" name="expirationDate" type="date" value="${escapeHtml(draftItem.expirationDate || "")}" />
        </label>
        <label class="admin-field">
          <span>Custo por unidade (R$)</span>
          <input class="admin-input" name="unitCost" inputmode="decimal" value="${escapeHtml(draftItem.unitCost ? String(draftItem.unitCost).replace(".", ",") : "")}" placeholder="ex.: 79,90 por kg" data-inventory-unit-cost />
        </label>
        <datalist id="inventory-category-options">
          ${snapshot.categories.map((category) => `<option value="${escapeHtml(category)}"></option>`).join("")}
        </datalist>
        <button class="admin-button admin-button-primary" type="submit" ${isBusy ? "disabled" : ""}>
          Salvar item
        </button>
      </form>
    </section>

    ${
      selectedItem
        ? `
          <section class="admin-detail-card">
            <div class="admin-detail-card-head">
              <h3>Movimentar estoque</h3>
              <span>${escapeHtml(`${formatInventoryQuantity(selectedItem.quantity)} ${selectedItem.unit}`)}</span>
            </div>
            <div class="admin-inventory-adjust-grid">
              <form class="admin-inventory-adjust-card is-add" data-inventory-adjust-form data-inventory-adjust-mode="add">
                <input type="hidden" name="itemId" value="${escapeHtml(selectedItem.id)}" />
                <label class="admin-field">
                  <span>Entrada</span>
                  <input class="admin-input" name="amount" type="number" min="0.001" step="0.001" placeholder="Ex: 2" required />
                </label>
                <button class="admin-action-button is-primary" type="submit" ${isBusy ? "disabled" : ""}>
                  Adicionar estoque
                </button>
              </form>
              <form class="admin-inventory-adjust-card is-remove" data-inventory-adjust-form data-inventory-adjust-mode="remove">
                <input type="hidden" name="itemId" value="${escapeHtml(selectedItem.id)}" />
                <label class="admin-field">
                  <span>Saída</span>
                  <input class="admin-input" name="amount" type="number" min="0.001" step="0.001" placeholder="Ex: 0.5" required />
                </label>
                <button class="admin-action-button is-danger" type="submit" ${isBusy ? "disabled" : ""}>
                  Dar baixa
                </button>
              </form>
            </div>
          </section>
        `
        : ""
    }

    ${adminState.actionMessage ? `<div class="admin-feedback is-${escapeHtml(adminState.actionTone || "success")}">${escapeHtml(adminState.actionMessage)}</div>` : ""}
  `;
};

const renderOrderDetails = () => {
  syncOrdersDrawer();
  const detailRoot = document.querySelector("[data-admin-order-detail]");
  if (detailRoot && adminState.activeSection === "orders") {
    renderOrdersDetailPanel(detailRoot);
    return;
  }
  const detailTitle = document.querySelector("[data-admin-detail-title]");
  const detailSubtitle = document.querySelector("[data-admin-detail-subtitle]");
  const sectionMeta = getSectionMeta();

  if (!detailRoot) {
    return;
  }

  if (adminState.activeSection === "customers") {
    renderCustomerDetails();
    return;
  }

  if (adminState.activeSection === "reviews") {
    renderReviewDetails();
    return;
  }

  if (adminState.activeSection === "inventory") {
    renderInventoryDetails();
    return;
  }

  if (adminState.isLoadingOrderDetails && !adminState.selectedOrder) {
    if (detailTitle) {
      detailTitle.textContent = "Carregando pedido";
    }

    if (detailSubtitle) {
      detailSubtitle.textContent = "Buscando os dados completos da operação.";
    }

    detailRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-soft admin-empty-state-loading">
        <strong>Carregando detalhes</strong>
        <span>Assim que a API responder, os detalhes completos aparecem aqui.</span>
      </div>
    `;
    return;
  }

  const order = adminState.selectedOrder;

  if (!order) {
    if (detailTitle) {
      detailTitle.textContent =
        adminState.activeSection === "finance" ||
        adminState.activeSection === "reports" ||
        adminState.activeSection === "metrics" ||
        adminState.activeSection === "scheduled" ||
        adminState.activeSection === "menu" ||
        adminState.activeSection === "promotions"
          ? sectionMeta.title
          : "Selecione um pedido";
    }

    if (detailSubtitle) {
      detailSubtitle.textContent =
        adminState.activeSection === "finance" ||
        adminState.activeSection === "reports" ||
        adminState.activeSection === "metrics" ||
        adminState.activeSection === "scheduled" ||
        adminState.activeSection === "menu" ||
        adminState.activeSection === "promotions"
          ? sectionMeta.description
          : "Abra um card do kanban para acompanhar a operação.";
    }

    if (adminState.activeSection === "finance") {
      const snapshot = getFinanceSnapshot();
      const overview = snapshot.overview || {};
      const closing = snapshot.closing || {};
      detailRoot.innerHTML = `
        <section class="admin-detail-hero">
          <div class="admin-detail-hero-main">
            <div>
              <span class="admin-chip">Fechamento</span>
              <h3>${escapeHtml(formatMoney(closing.totalExpected || overview.receivedRevenue || 0))}</h3>
              <p>${escapeHtml(snapshot.filters?.rangeLabel || "Período financeiro atual")}</p>
            </div>
            <span class="admin-order-status is-finished">Financeiro</span>
          </div>
          <div class="admin-detail-hero-meta">
            <span><strong>Líquido</strong>${escapeHtml(formatMoney(overview.netRevenue || 0))}</span>
            <span><strong>Repasse</strong>${escapeHtml(formatMoney(overview.deliveryPayout || 0))}</span>
            <span><strong>Diferença</strong>${escapeHtml(formatMoney(closing.difference || 0))}</span>
          </div>
        </section>
      `;
      return;
    }

    if (adminState.activeSection === "reports") {
      const reports = getReportOverview();
      detailRoot.innerHTML = `
        <section class="admin-detail-hero">
          <div class="admin-detail-hero-main">
            <div>
              <span class="admin-chip">Leitura do turno</span>
              <h3>${escapeHtml(String(reports.visibleOrders.length))} pedidos</h3>
              <p>Resumo de operação baseado no conjunto visível do gestor.</p>
            </div>
            <span class="admin-order-status is-confirmed">Relatórios</span>
          </div>
          <div class="admin-detail-hero-meta">
            <span><strong>Entrega</strong>${escapeHtml(
              String(reports.fulfillmentBreakdown.find((entry) => entry.label === "Entrega")?.value || 0)
            )}</span>
            <span><strong>Retirada</strong>${escapeHtml(
              String(reports.fulfillmentBreakdown.find((entry) => entry.label === "Retirada")?.value || 0)
            )}</span>
            <span><strong>Agendados</strong>${escapeHtml(
              String(reports.fulfillmentBreakdown.find((entry) => entry.label === "Agendados")?.value || 0)
            )}</span>
          </div>
        </section>
      `;
      return;
    }

    if (adminState.activeSection === "metrics") {
      const metricsSnapshot = getMetricsSnapshot();
      const metricsOverview = metricsSnapshot?.overview || {};
      const firstResponseMetric = getMetricStage("firstResponse");
      detailRoot.innerHTML = `
        <section class="admin-detail-hero">
          <div class="admin-detail-hero-main">
            <div>
              <span class="admin-chip">Leitura gerencial</span>
              <h3>${escapeHtml(String(metricsOverview.totalOrders || 0))} pedidos no recorte</h3>
              <p>Use os filtros do modulo para alternar período, admin, status e fluxo sem sair do gestor.</p>
            </div>
            <span class="admin-order-status is-confirmed">Métricas</span>
          </div>
          <div class="admin-detail-hero-meta">
            <span><strong>Conclusao</strong>${escapeHtml(formatPercent(metricsOverview.completionRate || 0))}</span>
            <span><strong>Cancelamento</strong>${escapeHtml(formatPercent(metricsOverview.cancellationRate || 0))}</span>
            <span><strong>Resposta</strong>${escapeHtml(formatDuration(firstResponseMetric?.averageMs || 0))}</span>
          </div>
        </section>
      `;
      return;
    }

    if (adminState.activeSection === "audit") {
      const auditOverview = getAuditOverview();
      detailRoot.innerHTML = `
        <section class="admin-detail-hero">
          <div class="admin-detail-hero-main">
            <div>
              <span class="admin-chip">Auditoria ativa</span>
              <h3>${escapeHtml(String(auditOverview.totalEvents))} eventos</h3>
              <p>Selecione um evento para abrir o pedido correspondente e seguir a trilha operacional.</p>
            </div>
            <span class="admin-order-status is-confirmed">Auditoria</span>
          </div>
          <div class="admin-detail-hero-meta">
            <span><strong>Usuários</strong>${escapeHtml(String(auditOverview.uniqueAdmins))}</span>
            <span><strong>Pedidos</strong>${escapeHtml(String(auditOverview.uniqueOrders))}</span>
            <span><strong>Último</strong>${escapeHtml(
              auditOverview.lastEventAt ? formatDateTime(auditOverview.lastEventAt) : "Sem eventos"
            )}</span>
          </div>
        </section>
      `;
      return;
    }

    if (adminState.activeSection === "scheduled") {
      const scheduledSnapshot = getScheduledSnapshot();
      detailRoot.innerHTML = `
        <section class="admin-detail-hero">
          <div class="admin-detail-hero-main">
            <div>
              <span class="admin-chip">Agenda ativa</span>
              <h3>${escapeHtml(String(scheduledSnapshot.summary?.totalOrders || 0))} pedidos futuros</h3>
              <p>Os pedidos agendados ficam aqui até o horário programado e depois entram sozinhos no fluxo ativo.</p>
            </div>
            <span class="admin-order-status is-confirmed">Agendados</span>
          </div>
          <div class="admin-detail-hero-meta">
            <span><strong>Entrega</strong>${escapeHtml(String(scheduledSnapshot.summary?.deliveryOrders || 0))}</span>
            <span><strong>Retirada</strong>${escapeHtml(String(scheduledSnapshot.summary?.pickupOrders || 0))}</span>
            <span><strong>Próximos</strong>${escapeHtml(String(scheduledSnapshot.summary?.dueSoonOrders || 0))}</span>
          </div>
        </section>
      `;
      return;
    }

    if (adminState.activeSection === "menu") {
      const menuSummary = adminState.menuSnapshot?.summary || {};
      detailRoot.innerHTML = `
        <section class="admin-detail-hero">
          <div class="admin-detail-hero-main">
            <div>
              <span class="admin-chip">Cardápio vivo</span>
              <h3>${escapeHtml(String(menuSummary.totalItems || 0))} itens gerenciados</h3>
              <p>O painel controla categorias, fotos, destaque da home e disponibilidade do site sem editar o código do cardápio.</p>
            </div>
            <span class="admin-order-status is-confirmed">Cardápio</span>
          </div>
          <div class="admin-detail-hero-meta">
            <span><strong>Ativos</strong>${escapeHtml(String(menuSummary.activeItems || 0))}</span>
            <span><strong>Pausados</strong>${escapeHtml(String(menuSummary.pausedItems || 0))}</span>
            <span><strong>Destaques</strong>${escapeHtml(String(menuSummary.highlightedItems || 0))}</span>
          </div>
        </section>
      `;
      return;
    }

    if (adminState.activeSection === "promotions") {
      const promotionsSummary = getPromotionsSnapshot().summary || {};
      const selectedPromotion = getSelectedPromotion();

      if (selectedPromotion) {
        if (detailTitle) {
          detailTitle.textContent = selectedPromotion.internalName;
        }

        if (detailSubtitle) {
          detailSubtitle.textContent = `${selectedPromotion.statusLabel} | ${selectedPromotion.targetLabel}`;
        }

        detailRoot.innerHTML = `
          <section class="admin-detail-hero">
            <div class="admin-detail-hero-main">
              <div>
                <span class="admin-chip">Promoção selecionada</span>
                <h3>${escapeHtml(selectedPromotion.internalName)}</h3>
                <p>${escapeHtml(getPromotionDateRangeLabel(selectedPromotion))}</p>
              </div>
              <span class="${getPromotionStatusClassName(selectedPromotion.status)}">${escapeHtml(
                selectedPromotion.statusLabel
              )}</span>
            </div>
            <div class="admin-detail-hero-meta">
              <span><strong>Escopo</strong>${escapeHtml(selectedPromotion.scopeLabel)}</span>
              <span><strong>Vinculo</strong>${escapeHtml(selectedPromotion.targetLabel)}</span>
              <span><strong>Valor</strong>${escapeHtml(getPromotionPricingValueLabel(selectedPromotion))}</span>
            </div>
          </section>

          <section class="admin-detail-card">
            <div class="admin-detail-card-head">
              <h3>Operação da campanha</h3>
              <span>${escapeHtml(`${selectedPromotion.appliedItemsCount || 0} item(ns) aplicando agora`)}</span>
            </div>
            <div class="admin-detail-fields">
              <span><strong>Status</strong>${escapeHtml(selectedPromotion.statusLabel)}</span>
              <span><strong>Período</strong>${escapeHtml(getPromotionDateRangeLabel(selectedPromotion))}</span>
              <span><strong>Preço final</strong>${escapeHtml(getPromotionPricePreviewLabel(selectedPromotion))}</span>
              <span><strong>Itens afetados</strong>${escapeHtml(String(selectedPromotion.affectedItemsCount || 0))}</span>
              <span><strong>Habilitada</strong>${escapeHtml(selectedPromotion.isEnabled ? "Sim" : "Não")}</span>
              <span><strong>Última alteração</strong>${escapeHtml(
                selectedPromotion.updatedAt ? formatDateTime(selectedPromotion.updatedAt) : "Sem registro"
              )}</span>
            </div>
          </section>

          <section class="admin-detail-card">
            <div class="admin-detail-card-head">
              <h3>Itens vinculados</h3>
              <span>${escapeHtml(String(selectedPromotion.affectedItemsCount || 0))} item(ns)</span>
            </div>
            <div class="admin-detail-list">
              ${
                Array.isArray(selectedPromotion.affectedItems) && selectedPromotion.affectedItems.length > 0
                  ? selectedPromotion.affectedItems
                      .map(
                        (item) => `
                          <article class="admin-detail-item">
                            <div>
                              <strong>${escapeHtml(item.name)}</strong>
                              <small>${escapeHtml(item.category || "Categoria")}</small>
                            </div>
                            <div class="admin-detail-item-meta">
                              <span>${escapeHtml(item.availabilityState || "active")}</span>
                              <strong>${escapeHtml(
                                typeof item.regularPrice === "number" ? formatMoney(item.regularPrice) : "Sem preço"
                              )}</strong>
                            </div>
                          </article>
                        `
                      )
                      .join("")
                  : `
                    <div class="admin-empty-inline">
                      <span>Nenhum item vinculado a esta promoção.</span>
                    </div>
                  `
              }
            </div>
          </section>
        `;
        return;
      }

      detailRoot.innerHTML = `
        <section class="admin-detail-hero">
          <div class="admin-detail-hero-main">
            <div>
              <span class="admin-chip">Campanhas ativas</span>
              <h3>${escapeHtml(String(promotionsSummary.totalPromotions || 0))} promoções registradas</h3>
              <p>Crie campanhas com vigência automática e reflexo consistente no site e no fechamento do pedido.</p>
            </div>
            <span class="admin-order-status is-confirmed">Promoções</span>
          </div>
          <div class="admin-detail-hero-meta">
            <span><strong>Ativas</strong>${escapeHtml(String(promotionsSummary.activePromotions || 0))}</span>
            <span><strong>Agendadas</strong>${escapeHtml(String(promotionsSummary.scheduledPromotions || 0))}</span>
            <span><strong>Encerradas</strong>${escapeHtml(String(promotionsSummary.endedPromotions || 0))}</span>
          </div>
        </section>
      `;
      return;
    }

    detailRoot.innerHTML = `
      <div class="admin-empty-state admin-empty-state-soft">
        <strong>Nenhum pedido aberto</strong>
        <span>Escolha um card para ver endereço, itens, pagamento e histórico do pedido.</span>
      </div>
    `;
    return;
  }

  if (detailTitle) {
    detailTitle.textContent = "Detalhes do pedido";
  }

  if (!(adminState.publicCatalogItems instanceof Map) && !adminState.isLoadingPublicCatalog) {
    void ensurePublicCatalogItems();
  }

  const publicIdLabel = String(order.publicId || "").trim().startsWith("#")
    ? String(order.publicId || "").trim()
    : `#${String(order.publicId || "").trim()}`;
  const customerPhoneDigits = String(order.customerPhone || "").replace(/\D/g, "");
  const whatsappLink =
    customerPhoneDigits.length >= 10 ? `https://wa.me/55${escapeHtml(customerPhoneDigits)}` : "";

  if (detailSubtitle) {
    detailSubtitle.innerHTML = `
      <span class="admin-detail-head-code">${escapeHtml(`Pedido ${publicIdLabel}`)}</span>
    `;
  }

  const topScheduleLabel = order.timingMode === "scheduled" ? getDetailHeaderTimingValue(order) : formatTime(order.createdAt);
  const topRemainingLabel =
    order.timingMode === "scheduled" ? getScheduledTimeDistanceLabel(order) : getOrderWaitLabel(order);

  detailRoot.innerHTML = `
    <section class="admin-detail-identity">
      <div class="admin-detail-identity-copy">
        <h3 class="admin-detail-customer-title">${escapeHtml(order.customerName)}</h3>
        <div class="admin-detail-identity-meta">
          <span class="${getStatusClassName(order.status)}">${escapeHtml(order.status)}</span>
          <span class="admin-detail-head-type">${escapeHtml(
            order.timingMode === "scheduled" ? "Agendamento" : getOrderTypeLabel(order)
          )}</span>
          <span class="admin-detail-order-code">${escapeHtml(`Pedido ${publicIdLabel}`)}</span>
        </div>
      </div>
      <p class="admin-detail-customer-subtitle">${escapeHtml(
        [
          order.timingMode === "scheduled" ? "Agendamento" : getOrderTypeLabel(order),
          order.fulfillmentMode === "pickup" ? "Retirada" : "Delivery",
        ]
          .filter(Boolean)
          .join(" • ")
      )}</p>
    </section>

    <section class="admin-detail-card admin-detail-card-top-summary">
      <div class="admin-detail-summary-grid admin-detail-summary-grid-top">
        <article class="admin-detail-summary-tile">
          <strong>${escapeHtml(order.timingMode === "scheduled" ? "Agendado para" : "Horário do pedido")}</strong>
          ${escapeHtml(topScheduleLabel)}
        </article>
        <article class="admin-detail-summary-tile is-emphasis">
          <strong>${escapeHtml(order.timingMode === "scheduled" ? "Tempo restante" : "Tempo de espera")}</strong>
          ${escapeHtml(topRemainingLabel)}
        </article>
      </div>
    </section>

    <section class="admin-detail-card admin-detail-card-customer">
      <div class="admin-detail-card-head">
        <h3>Cliente</h3>
      </div>
      <div class="admin-detail-customer-stack">
        <div class="admin-detail-customer-row">
          <div class="admin-detail-customer-field">
            <span class="admin-detail-field-label">Cliente</span>
            <strong class="admin-detail-customer-name">${escapeHtml(order.customerName)}</strong>
          </div>
          <div class="admin-detail-customer-field admin-detail-customer-since">
            <span class="admin-detail-field-label">Cliente desde</span>
            <strong>${escapeHtml(formatDate(order.createdAt))}</strong>
          </div>
        </div>
        <div class="admin-detail-customer-row is-contact">
          <div class="admin-detail-customer-field admin-detail-customer-phone">
            <span class="admin-detail-field-label">Telefone</span>
            <div class="admin-detail-customer-inline">
              ${
                whatsappLink
                  ? `<a href="${whatsappLink}" target="_blank" rel="noreferrer">${escapeHtml(
                      order.customerPhone || "Não informado"
                    )}<span class="admin-detail-whatsapp-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M20 11.9A8 8 0 0 1 8.4 19L4 20l1.2-4A8 8 0 1 1 20 11.9Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                        <path d="M9.7 9.5c.2-.4.5-.4.7-.4h.5c.2 0 .4 0 .5.4l.6 1.5c.1.3 0 .4-.1.6l-.3.4c-.1.1-.2.2-.1.4.2.4.8 1.3 1.8 2 .4.3.7.5 1 .6.2.1.3 0 .4-.1l.5-.6c.1-.1.3-.2.5-.1l1.4.6c.2.1.4.2.4.5v.4c0 .3-.2.7-.5.9-.5.3-1.1.4-1.7.3-1-.2-2-.7-3.1-1.7-1.2-1.2-2-2.4-2.2-3.6-.1-.6.1-1.2.4-1.7Z" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </span></a>`
                  : escapeHtml(order.customerPhone || "Não informado")
              }
            </div>
            ${
              order.addressReference
                ? `<small class="admin-detail-customer-reference">${escapeHtml(order.addressReference)}</small>`
                : ""
            }
          </div>
        </div>
      </div>
    </section>

    <section class="admin-detail-card admin-detail-card-summary">
      <div class="admin-detail-card-head">
        <h3>Resumo do pedido</h3>
      </div>
      <div class="admin-detail-summary-list">
        <span class="admin-detail-summary-item"><strong>Tipo</strong><span>${escapeHtml(getOrderTypeLabel(order))}</span></span>
        <span class="admin-detail-summary-item"><strong>Total</strong><span>${escapeHtml(formatMoney(order.totalAmount || 0))}</span></span>
        <span class="admin-detail-summary-item"><strong>Entrega</strong><span>${escapeHtml(
          order.fulfillmentMode === "pickup" ? "Balcão" : "Delivery"
        )}</span></span>
        <span class="admin-detail-summary-item"><strong>Itens</strong><span>${escapeHtml(
          String(order.itemCount || 0)
        )}</span></span>
        <span class="admin-detail-summary-item"><strong>Pagamento</strong><span>${escapeHtml(
          getOrderPaymentLabel(order)
        )}</span></span>
        <span class="admin-detail-summary-item"><strong>Taxa entrega</strong><span>${escapeHtml(
          formatMoney(order.deliveryFee || 0)
        )}</span></span>
      </div>
    </section>

    ${renderOrderOperationalStatusCard(order)}

    <section class="admin-detail-card admin-detail-card-items">
      <div class="admin-detail-card-head">
        <h3>${escapeHtml(`Itens do pedido (${order.itemCount || 0})`)}</h3>
      </div>
      <div class="admin-detail-order-items-list">${renderOrderDetailItemsList(order)}</div>
      <div class="admin-detail-inline-link">Ver todos os itens</div>
    </section>

    ${renderOrderNotesBlock(order)}

    <section class="admin-detail-card admin-detail-card-history">
      <div class="admin-detail-card-head">
        <h3>Histórico do pedido</h3>
      </div>
      <div class="admin-status-history">${renderStatusHistory(order.auditTrail)}</div>
    </section>

    <section class="admin-detail-card admin-detail-card-actions">
      <div class="admin-detail-card-head">
        <h3>Ações</h3>
      </div>
      ${renderOrderActionGrid(order)}
      <div
        class="admin-feedback admin-detail-feedback"
        data-admin-detail-feedback
        ${adminState.actionMessage ? "" : "hidden"}
      >${escapeHtml(adminState.actionMessage || "")}</div>
    </section>
  `;

  const feedbackNode = detailRoot.querySelector("[data-admin-detail-feedback]");
  setFeedback(feedbackNode, adminState.actionMessage, adminState.actionTone);
};

const applySelectedOrderToList = (order) => {
  adminState.orders = adminState.orders.map((entry) =>
    entry.id === order.id ? normalizeOrderRecord({ ...entry, ...order }) : entry
  );
};

const pickDefaultOrderId = () => {
  if (adminState.activeSection === "scheduled") {
    return getVisibleScheduledOrders()[0]?.id || getScheduledSnapshot().orders[0]?.id || "";
  }

  if (adminState.activeSection === "menu") {
    return "";
  }

  if (adminState.activeSection === "promotions") {
    return "";
  }

  const firstOperationalOrder = getVisibleOperationalOrders()[0];

  if (firstOperationalOrder) {
    return firstOperationalOrder.id;
  }

  return adminState.orders[0]?.id || "";
};

const loadOrderDetails = async (orderId, { showLoading = true } = {}) => {
  adminState.selectedOrderId = orderId;
  // Não deixa o detalhe completo de outro pedido "grudado" enquanto este carrega.
  if (adminState.selectedOrder && adminState.selectedOrder.id !== orderId) adminState.selectedOrder = null;

  if (showLoading) {
    adminState.isLoadingOrderDetails = true;
    renderModuleContent();
    renderOrderDetails();
  }

  const requestId = ++detailRequestSequence;

  try {
    const payload = await fetchJson(`/api/admin/orders/details?orderId=${encodeURIComponent(orderId)}`);

    if (requestId !== detailRequestSequence) {
      return;
    }

    adminState.selectedOrder = normalizeOrderRecord(payload.order || null);
    adminState.isLoadingOrderDetails = false;
    adminState.storageMode = payload.storageMode || adminState.storageMode;

    if (adminState.selectedOrder) {
      applySelectedOrderToList(adminState.selectedOrder);
    }

    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.isLoadingOrderDetails = false;
    adminState.actionMessage = error.message || "Não foi possível carregar o pedido selecionado.";
    adminState.actionTone = "error";
    renderOrderDetails();
  }
};

const loadAuditLog = async ({ preserveSelection = true, silent = false } = {}) => {
  // Sem permissão de auditoria, não chama a API (evita 403 repetidos que contam como risco).
  if (!hasAdminPermission(SECTION_PERMISSION_MAP.audit) || !hasPlanFeatureForSection("audit")) {
    adminState.isLoadingAudit = false;
    return;
  }
  adminState.isLoadingAudit = !silent;

  if (!silent && adminState.activeSection === "audit") {
    renderModuleContent();
  }

  try {
    const query = new URLSearchParams();
    query.set("limit", String(adminState.auditFilters.limit || 60));

    if (adminState.auditFilters.adminLogin) {
      query.set("adminLogin", adminState.auditFilters.adminLogin);
    }

    if (adminState.auditFilters.action) {
      query.set("action", adminState.auditFilters.action);
    }

    if (adminState.auditFilters.orderQuery) {
      query.set("orderQuery", adminState.auditFilters.orderQuery);
    }

    const payload = await fetchJson(`/api/admin/audit?${query.toString()}`);

    adminState.auditEvents = Array.isArray(payload.events)
      ? payload.events.map(normalizeAuditLogEntry)
      : [];
    adminState.auditAdminOptions = Array.isArray(payload.adminOptions) ? payload.adminOptions : [];
    adminState.auditActionOptions = Array.isArray(payload.actionOptions) && payload.actionOptions.length > 0
      ? payload.actionOptions
      : Object.entries(AUDIT_ACTION_LABELS).map(([key, label]) => ({ key, label }));
    adminState.isLoadingAudit = false;

    const selectedOrderStillVisible =
      preserveSelection &&
      adminState.selectedOrderId &&
      adminState.auditEvents.some((entry) => entry.orderId === adminState.selectedOrderId);

    if (adminState.activeSection === "audit" && !selectedOrderStillVisible) {
      adminState.selectedOrderId = adminState.auditEvents[0]?.orderId || adminState.selectedOrderId;
      if (adminState.selectedOrder?.id !== adminState.selectedOrderId) {
        adminState.selectedOrder = null;
      }
    }

    renderSidebarNav();

    if (adminState.activeSection === "audit") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  } catch (error) {
    adminState.isLoadingAudit = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    if (silent) return;
    adminState.actionMessage = error.message || "Não foi possível carregar a auditoria operacional.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "audit") {
      renderModuleContent();
      renderOrderDetails();
    }
  }
};

const loadMetrics = async ({ silent = false } = {}) => {
  adminState.isLoadingMetrics = !silent;

  if (!silent && adminState.activeSection === "metrics") {
    renderModuleContent();
  }

  try {
    const query = new URLSearchParams();
    query.set("period", String(adminState.metricsFilters.period || "7d"));

    if (adminState.metricsFilters.startDate) {
      query.set("startDate", String(adminState.metricsFilters.startDate || "").trim());
    }

    if (adminState.metricsFilters.endDate) {
      query.set("endDate", String(adminState.metricsFilters.endDate || "").trim());
    }

    if (adminState.metricsFilters.adminLogin) {
      query.set("adminLogin", String(adminState.metricsFilters.adminLogin || "").trim());
    }

    if (adminState.metricsFilters.status) {
      query.set("status", String(adminState.metricsFilters.status || "").trim());
    }

    if (adminState.metricsFilters.flow) {
      query.set("flow", String(adminState.metricsFilters.flow || "").trim());
    }

    const payload = await fetchJson(`/api/admin/metrics?${query.toString()}`);
    adminState.metricsSnapshot = payload;
    adminState.metricsFilters = {
      period: payload.filters?.period || adminState.metricsFilters.period || "7d",
      startDate: payload.filters?.startDate || "",
      endDate: payload.filters?.endDate || "",
      adminLogin: payload.filters?.adminLogin || "",
      status: payload.filters?.status || "",
      flow: payload.filters?.flow || "",
    };
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingMetrics = false;

    if (adminState.activeSection === "metrics") {
      renderSidebarNav();
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  } catch (error) {
    adminState.isLoadingMetrics = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar as métricas operacionais.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "metrics") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  }
};

const loadScheduledOrders = async ({ preserveSelection = true, silent = false } = {}) => {
  adminState.isLoadingScheduled = !silent;

  if (!silent && adminState.activeSection === "scheduled") {
    renderModuleContent();
  }

  try {
    const query = new URLSearchParams();

    if (adminState.scheduledFilters.date) {
      query.set("date", String(adminState.scheduledFilters.date || "").trim());
    }

    if (adminState.scheduledFilters.fulfillmentMode) {
      query.set(
        "fulfillmentMode",
        String(adminState.scheduledFilters.fulfillmentMode || "").trim()
      );
    }

    const payload = await fetchJson(`/api/admin/scheduled?${query.toString()}`);

    adminState.scheduledSnapshot = {
      summary: payload.summary || {
        totalOrders: 0,
        deliveryOrders: 0,
        pickupOrders: 0,
        dueSoonOrders: 0,
        nextScheduledAt: "",
      },
      filters: payload.filters || { ...adminState.scheduledFilters },
      orders: Array.isArray(payload.orders) ? payload.orders.map(normalizeOrderRecord) : [],
    };
    adminState.scheduledFilters = {
      date: payload.filters?.date || "",
      fulfillmentMode: payload.filters?.fulfillmentMode || "",
    };
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingScheduled = false;

    const selectionStillVisible =
      preserveSelection &&
      adminState.selectedOrderId &&
      adminState.scheduledSnapshot.orders.some((order) => order.id === adminState.selectedOrderId);

    if (adminState.activeSection === "scheduled" && !selectionStillVisible) {
      adminState.selectedOrderId = getVisibleScheduledOrders()[0]?.id || adminState.scheduledSnapshot.orders[0]?.id || "";

      if (adminState.selectedOrder?.id !== adminState.selectedOrderId) {
        adminState.selectedOrder = null;
      }
    }

    renderSidebarNav();

    if (adminState.activeSection === "scheduled") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  } catch (error) {
    adminState.isLoadingScheduled = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar os pedidos agendados.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "scheduled") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  }
};

const loadMenuCatalog = async ({ silent = false } = {}) => {
  adminState.isLoadingMenu = !silent;

  if (!silent && adminState.activeSection === "menu") {
    renderModuleContent();
  }

  try {
    const payload = await fetchJson("/api/admin/catalog/list");

    adminState.menuSnapshot = {
      summary: payload.summary || {
        totalSections: 0,
        totalItems: 0,
        activeItems: 0,
        pausedItems: 0,
        unavailableItems: 0,
        promotedItems: 0,
        highlightedItems: 0,
        itemsWithoutPrice: 0,
      },
      sections: Array.isArray(payload.sections) ? payload.sections : [],
      sectionDisplayOrder: Array.isArray(payload.sectionDisplayOrder) ? payload.sectionDisplayOrder : [],
      featuredItemId: String(payload.featuredItemId || "").trim(),
      featuredItemIds: Array.isArray(payload.featuredItemIds)
        ? payload.featuredItemIds.map((itemId) => String(itemId || "").trim()).filter(Boolean)
        : [],
      catalogOptions: payload.catalogOptions || {
        sections: [],
        categories: [],
      },
    };
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingMenu = false;

    renderSidebarNav();

    if (adminState.activeSection === "menu") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  } catch (error) {
    adminState.isLoadingMenu = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar o catálogo administrativo.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "menu") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  }
};

const loadPromotions = async ({ preserveSelection = true, silent = false, preferredPromotionId = "" } = {}) => {
  adminState.isLoadingPromotions = !silent;

  if (!silent && adminState.activeSection === "promotions") {
    renderModuleContent();
  }

  try {
    const payload = await fetchJson("/api/admin/promotions/list");
    const promotions = Array.isArray(payload.promotions) ? payload.promotions : [];
    const nextSelectedPromotionId = String(preferredPromotionId || adminState.selectedPromotionId || "").trim();
    const selectedPromotionStillVisible =
      preserveSelection &&
      nextSelectedPromotionId &&
      promotions.some((promotion) => promotion.id === nextSelectedPromotionId);

    adminState.promotionsSnapshot = {
      summary: payload.summary || {
        totalPromotions: 0,
        activePromotions: 0,
        scheduledPromotions: 0,
        endedPromotions: 0,
        enabledPromotions: 0,
        affectedItems: 0,
      },
      promotions,
      catalogOptions: payload.catalogOptions || {
        items: [],
        categories: [],
      },
    };
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingPromotions = false;

    if (adminState.activeSection === "promotions") {
      adminState.selectedPromotionId = selectedPromotionStillVisible
        ? nextSelectedPromotionId
        : getVisiblePromotions()[0]?.id || promotions[0]?.id || "";
      renderSidebarNav();
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    renderSidebarNav();
    updateSidebarMeta();
  } catch (error) {
    adminState.isLoadingPromotions = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar as promoções administrativas.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "promotions") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    updateSidebarMeta();
  }
};

const loadReviews = async ({ preserveSelection = true, silent = false, preferredReviewId = "" } = {}) => {
  adminState.isLoadingReviews = !silent;

  if (!silent && adminState.activeSection === "reviews") {
    renderModuleContent();
  }

  try {
    const payload = await fetchJson("/api/admin/reviews/list");
    const reviews = Array.isArray(payload.reviews) ? payload.reviews : [];
    const nextSelectedReviewId = String(preferredReviewId || adminState.selectedReviewId || "").trim();
    const selectedReviewStillVisible =
      preserveSelection &&
      nextSelectedReviewId &&
      reviews.some((review) => review.id === nextSelectedReviewId);

    adminState.reviewsSnapshot = {
      summary: payload.summary || {
        totalReviews: 0,
        publishedReviews: 0,
        hiddenReviews: 0,
        expiredReviews: 0,
        recentReviews: 0,
        internalAverage: 0,
        displayAverage: 0,
      },
      reviews,
    };
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingReviews = false;

    if (adminState.activeSection === "reviews") {
      adminState.selectedReviewId = selectedReviewStillVisible
        ? nextSelectedReviewId
        : getVisibleReviews()[0]?.id || reviews[0]?.id || "";
      renderSidebarNav();
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    renderSidebarNav();
    updateSidebarMeta();
  } catch (error) {
    adminState.isLoadingReviews = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar as avaliações administrativas.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "reviews") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    updateSidebarMeta();
  }
};

const loadDeliverySettings = async ({ silent = false } = {}) => {
  adminState.isLoadingDeliverySettings = !silent;

  if (!silent && adminState.activeSection === "deliveries") {
    renderModuleContent();
  }

  try {
    const payload = await fetchJson("/api/admin/delivery-settings/list");
    const settings = cloneDeliverySettingsDraft(payload.settings || DELIVERY_SETTINGS_DEFAULT_DRAFT);

    adminState.deliverySettingsSnapshot = {
      summary: payload.summary || {},
      settings,
    };
    adminState.deliverySettingsDraft = cloneDeliverySettingsDraft(settings);
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingDeliverySettings = false;

    if (adminState.activeSection === "deliveries") {
      renderSidebarNav();
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    renderSidebarNav();
    updateSidebarMeta();
  } catch (error) {
    adminState.isLoadingDeliverySettings = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar as configurações de entrega.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "deliveries") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    updateSidebarMeta();
  }
};

const loadRestaurantSettings = async ({ silent = false } = {}) => {
  adminState.isLoadingRestaurantSettings = !silent;

  if (!silent && adminState.activeSection === "settings") {
    renderModuleContent();
  }

  try {
    const payload = await fetchJson("/api/admin/settings/list");
    const settings = cloneRestaurantSettingsDraft(
      payload.settings || RESTAURANT_SETTINGS_DEFAULT_DRAFT
    );

    adminState.restaurantSettingsSnapshot = {
      summary: payload.summary || {},
      accessAddress: payload.accessAddress || {},
      settings,
    };
    adminState.restaurantSettingsDraft = cloneRestaurantSettingsDraft(settings);
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingRestaurantSettings = false;

    if (adminState.activeSection === "settings") {
      renderSidebarNav();
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    renderSidebarNav();
    updateSidebarMeta();
  } catch (error) {
    adminState.isLoadingRestaurantSettings = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar as configurações.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "settings") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    updateSidebarMeta();
  }
};

const loadUsers = async ({ preserveSelection = true, silent = false } = {}) => {
  adminState.isLoadingUsers = !silent;

  if (!silent && adminState.activeSection === "users") {
    renderModuleContent();
  }

  try {
    const payload = await fetchJson("/api/admin/users/list");
    syncAdminAccessFromPayload(payload.admin);

    adminState.usersSnapshot = payload;
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingUsers = false;

    const users = Array.isArray(payload.users) ? payload.users : [];
    const selectedUserStillExists =
      preserveSelection &&
      adminState.selectedUserLogin &&
      users.some((user) => user.login === adminState.selectedUserLogin);

    if (!selectedUserStillExists && adminState.selectedUserLogin !== NEW_ADMIN_USER_LOGIN) {
      adminState.selectedUserLogin = users[0]?.login || "";
    }

    renderSidebarNav();

    if (adminState.activeSection === "users") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    updateSidebarMeta();
  } catch (error) {
    adminState.isLoadingUsers = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar os usuários.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "users") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    updateSidebarMeta();
  }
};

const loadFinance = async ({ silent = false } = {}) => {
  adminState.isLoadingFinance = !silent;

  if (!silent && adminState.activeSection === "finance") {
    renderModuleContent();
  }

  try {
    const query = new URLSearchParams();
    query.set("period", String(adminState.financeFilters.period || "today"));

    if (adminState.financeFilters.startDate) {
      query.set("startDate", String(adminState.financeFilters.startDate || "").trim());
    }

    if (adminState.financeFilters.endDate) {
      query.set("endDate", String(adminState.financeFilters.endDate || "").trim());
    }

    const payload = await fetchJson(`/api/admin/finance?${query.toString()}`);
    if (!payoutState.statement && !payoutState.loading && !payoutState.hidden) void loadPayoutStatement();

    adminState.financeSnapshot = payload;
    void loadFinanceCompare(payload);
    adminState.financeFilters = {
      period: payload.filters?.period || adminState.financeFilters.period || "today",
      startDate: payload.filters?.startDate || "",
      endDate: payload.filters?.endDate || "",
    };
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingFinance = false;

    if (adminState.activeSection === "finance") {
      renderSidebarNav();
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  } catch (error) {
    adminState.isLoadingFinance = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar o financeiro.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "finance") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  }
};

const loadInventory = async ({ preserveSelection = true, silent = false } = {}) => {
  adminState.isLoadingInventory = !silent;

  if (!silent && adminState.activeSection === "inventory") {
    renderModuleContent();
  }

  try {
    const payload = await fetchJson("/api/admin/inventory/list");

    adminState.inventorySnapshot = normalizeInventorySnapshot(payload);
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingInventory = false;

    const selectedItemStillAvailable =
      preserveSelection &&
      adminState.selectedInventoryItemId &&
      getInventorySnapshot().items.some((item) => item.id === adminState.selectedInventoryItemId);
    const isCreatingInventoryItem = adminState.selectedInventoryItemId === INVENTORY_NEW_ITEM_ID;

    if (adminState.activeSection === "inventory" && !selectedItemStillAvailable && !isCreatingInventoryItem) {
      adminState.selectedInventoryItemId = getVisibleInventoryItems()[0]?.id || INVENTORY_NEW_ITEM_ID;
    }

    renderSidebarNav();

    if (adminState.activeSection === "inventory") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  } catch (error) {
    adminState.isLoadingInventory = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar o estoque.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "inventory") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
    }
  }
};

const loadCustomers = async ({ preserveSelection = true, silent = false } = {}) => {
  adminState.isLoadingCustomers = !silent;

  if (!silent && adminState.activeSection === "customers") {
    renderModuleContent();
    renderOrderDetails();
  }

  try {
    const payload = await fetchJson("/api/admin/customers/list");
    const nextSnapshot = normalizeCustomerCrmSnapshot(payload);
    const nextSelectedKey = String(adminState.selectedCustomerKey || "").trim();

    adminState.customersSnapshot = nextSnapshot;
    adminState.generatedAt = payload.generatedAt || adminState.generatedAt;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isLoadingCustomers = false;

    const selectionStillAvailable =
      preserveSelection &&
      nextSelectedKey &&
      nextSnapshot.customers.some((customer) => customer.key === nextSelectedKey);

    if (adminState.activeSection === "customers") {
      adminState.selectedCustomerKey = selectionStillAvailable
        ? nextSelectedKey
        : getVisibleCustomerCrmRecords()[0]?.key || nextSnapshot.customers[0]?.key || "";
      renderSidebarNav();
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    renderSidebarNav();
    updateSidebarMeta();
  } catch (error) {
    adminState.isLoadingCustomers = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível carregar o CRM de clientes.";
    adminState.actionTone = "error";

    if (adminState.activeSection === "customers") {
      renderModuleContent();
      renderOrderDetails();
      updateSidebarMeta();
      return;
    }

    updateSidebarMeta();
  }
};

const getCustomerNotesDraftFromDom = () => {
  const notesField = document.querySelector("[data-customer-notes-form] textarea[name='notes']");
  return notesField ? String(notesField.value || "").trim() : "";
};

const saveCustomerProfile = async ({ customerKey, notes, tags } = {}) => {
  const selectedCustomer = getSelectedCustomerCrmRecord();
  const targetCustomerKey = String(customerKey || selectedCustomer?.customerKey || "").trim();

  if (!targetCustomerKey) {
    return;
  }

  adminState.isSavingCustomerProfile = true;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/customers/save", {
      method: "POST",
      body: JSON.stringify({
        customerKey: targetCustomerKey,
        notes: typeof notes === "string" ? notes : selectedCustomer?.notes || "",
        tags: Array.isArray(tags) ? tags : selectedCustomer?.tags || [],
      }),
    });

    adminState.customersSnapshot = normalizeCustomerCrmSnapshot(response);
    adminState.selectedCustomerKey = targetCustomerKey;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.isSavingCustomerProfile = false;
    adminState.actionMessage = response.message || "Perfil do cliente salvo com sucesso.";
    adminState.actionTone = "success";

    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.isSavingCustomerProfile = false;
    adminState.actionMessage = error.message || "Não foi possível salvar o perfil do cliente.";
    adminState.actionTone = "error";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const saveFinanceClosing = async (form) => {
  const formData = new FormData(form);

  adminState.isSavingFinanceClosing = true;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();

  try {
    const response = await fetchJson("/api/admin/finance", {
      method: "POST",
      body: JSON.stringify({
        filters: adminState.financeFilters,
        closing: {
          countedCash: normalizeDecimalInput(formData.get("countedCash")),
          notes: String(formData.get("notes") || "").trim(),
        },
      }),
    });

    adminState.financeSnapshot = response;
    adminState.financeFilters = {
      period: response.filters?.period || adminState.financeFilters.period || "today",
      startDate: response.filters?.startDate || "",
      endDate: response.filters?.endDate || "",
    };
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.isSavingFinanceClosing = false;
    adminState.actionMessage = response.message || "Fechamento financeiro salvo com sucesso.";
    adminState.actionTone = "success";

    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.isSavingFinanceClosing = false;
    adminState.actionMessage = error.message || "Não foi possível salvar o fechamento financeiro.";
    adminState.actionTone = "error";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const saveDeliverySettings = async () => {
  const draft = syncDeliverySettingsDraftFromDom();

  adminState.deliverySettingsSaving = true;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();

  try {
    const response = await fetchJson("/api/admin/delivery-settings/save", {
      method: "POST",
      body: JSON.stringify({ settings: draft }),
    });
    const settings = cloneDeliverySettingsDraft(response.settings || draft);

    adminState.deliverySettingsSnapshot = {
      summary: response.summary || {},
      settings,
    };
    adminState.deliverySettingsDraft = cloneDeliverySettingsDraft(settings);
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.deliverySettingsSaving = false;
    adminState.actionMessage = response.message || "Configurações de entrega salvas com sucesso.";
    adminState.actionTone = "success";

    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.deliverySettingsSaving = false;
    adminState.actionMessage = error.message || "Não foi possível salvar as configurações de entrega.";
    adminState.actionTone = "error";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const saveRestaurantSettings = async () => {
  const draft = syncRestaurantSettingsDraftFromDom();

  adminState.restaurantSettingsSaving = true;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();

  try {
    const response = await fetchJson("/api/admin/settings/save", {
      method: "POST",
      body: JSON.stringify({ settings: draft }),
    });
    const settings = cloneRestaurantSettingsDraft(response.settings || draft);

    adminState.restaurantSettingsSnapshot = {
      summary: response.summary || {},
      accessAddress:
        response.accessAddress ||
        adminState.restaurantSettingsSnapshot?.accessAddress ||
        {},
      settings,
    };
    adminState.restaurantSettingsDraft = cloneRestaurantSettingsDraft(settings);
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.restaurantSettingsSaving = false;
    adminState.actionMessage = response.message || "Configurações salvas com sucesso.";
    adminState.actionTone = "success";

    renderSidebarNav();
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.restaurantSettingsSaving = false;
    adminState.actionMessage = error.message || "Não foi possível salvar as configurações.";
    adminState.actionTone = "error";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const readAdminUserFormPayload = (form) => {
  const formData = new FormData(form);
  const selectedUser = getSelectedAdminUser();
  const email = String(formData.get("email") || "").trim();
  const userType = String(formData.get("userType") || selectedUser.userType || "GERENTE").trim();
  const userScope = normalizeAdminUserScope(formData.get("userScope") || selectedUser.userScope, userType);
  const permissions = {};

  form.querySelectorAll("[data-user-permission]").forEach((input) => {
    const permission = String(input.getAttribute("data-user-permission") || "").trim();

    if (permission) {
      permissions[permission] = input.checked === true;
    }
  });

  return {
    id: String(formData.get("id") || selectedUser.id || "").trim(),
    name: String(formData.get("name") || "").trim(),
    login: String(formData.get("login") || selectedUser.login || email).trim(),
    email,
    phone: String(formData.get("phone") || "").trim(),
    restaurantKey: userScope === "SYSTEM"
      ? ""
      : String(formData.get("restaurantKey") || selectedUser.restaurantKey || getCurrentUsersRestaurantKey()).trim(),
    status: String(formData.get("status") || selectedUser.status || "ACTIVE").trim(),
    userScope,
    platformScope: userScope === "SYSTEM",
    userType,
    password: String(formData.get("password") || ""),
    permissions: userType === "CUSTOM" ? permissions : {},
  };
};

const isValidAdminUserEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());

const isValidAdminUserPhone = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
};

const validateAdminUserFormPayload = (user, { isCreating = false } = {}) => {
  const users = Array.isArray(getUsersSnapshot().users) ? getUsersSnapshot().users : [];
  const userType = String(user.userType || "").trim().toUpperCase();
  const userScope = normalizeAdminUserScope(user.userScope, userType);
  const currentId = String(user.id || "").trim();
  const currentLogin = String(user.login || "").trim().toLowerCase();
  const currentEmail = String(user.email || "").trim().toLowerCase();

  if (!user.name) {
    return "Informe o nome do usuário.";
  }

  if (!currentEmail || !isValidAdminUserEmail(currentEmail)) {
    return "Informe um e-mail válido.";
  }

  if (!user.phone || !isValidAdminUserPhone(user.phone)) {
    return "Informe um telefone válido com DDD.";
  }

  if (userScope === "SYSTEM" && !SYSTEM_USER_TYPE_SET.has(userType)) {
    return "Usuário do sistema deve usar um perfil da plataforma INOVAS.";
  }

  if (userScope === "RESTAURANT" && !RESTAURANT_USER_TYPE_SET.has(userType)) {
    return "Usuário de restaurante deve usar um perfil operacional válido.";
  }

  if (userScope === "RESTAURANT" && !user.restaurantKey) {
    return "Informe o restaurante do usuário.";
  }

  if (!userType || !getAdminUserTypeOptions(userType, userScope).some((option) => option.key === userType)) {
    return "Selecione um perfil válido.";
  }

  if (isCreating && !user.password) {
    return "Informe a senha inicial do usuário.";
  }

  if (user.password && user.password.length < 6) {
    return "A senha precisa ter pelo menos 6 caracteres.";
  }

  const duplicateUser = users.find((entry) => {
    const sameRecord =
      (currentId && String(entry.id || "") === currentId) ||
      (currentLogin && String(entry.login || "").toLowerCase() === currentLogin);

    if (sameRecord) {
      return false;
    }

    return (
      String(entry.login || "").toLowerCase() === currentEmail ||
      String(entry.email || "").toLowerCase() === currentEmail
    );
  });

  return duplicateUser ? "Já existe um usuário com este e-mail." : "";
};

const saveAdminUserSettings = async (form) => {
  const user = readAdminUserFormPayload(form);
  const validationMessage = validateAdminUserFormPayload(user, {
    isCreating: adminState.selectedUserLogin === NEW_ADMIN_USER_LOGIN,
  });

  if (validationMessage) {
    adminState.actionMessage = validationMessage;
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
    return;
  }

  adminState.userSaving = true;
  adminState.actionMessage = "";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/users/save", {
      method: "POST",
      body: JSON.stringify({ user }),
    });

    syncAdminAccessFromPayload(response.admin);
    adminState.usersSnapshot = response;
    adminState.userSaving = false;
    adminState.selectedUserLogin = response.user?.login || user.login || "";
    adminState.userDraft = null;
    adminState.userDialogMode = "";
    adminState.actionMessage = response.message || "Usuário salvo com sucesso.";
    adminState.actionTone = "success";

    renderSidebarNav();
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.userSaving = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível salvar o usuário.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const updateAdminUserStatus = async ({ login, status }) => {
  const normalizedLogin = String(login || "").trim();
  const nextStatus = String(status || "").trim();

  if (!normalizedLogin || !nextStatus) {
    return;
  }

  adminState.userBusyLogin = normalizedLogin;
  adminState.actionMessage = "";
  renderModuleContent();

  try {
    const response = await fetchJson("/api/admin/users/status", {
      method: "POST",
      body: JSON.stringify({
        login: normalizedLogin,
        status: nextStatus,
      }),
    });

    syncAdminAccessFromPayload(response.admin);
    adminState.usersSnapshot = response;
    adminState.userBusyLogin = "";
    adminState.selectedUserLogin = response.user?.login || normalizedLogin;
    adminState.userDraft = null;
    adminState.actionMessage = response.message || "Status atualizado com sucesso.";
    adminState.actionTone = "success";

    renderSidebarNav();
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.userBusyLogin = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível alterar o status do usuário.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const resetAdminUserPassword = async (form) => {
  const user = readAdminUserFormPayload(form);

  if (!user.login || !user.password) {
    adminState.actionMessage = "Informe uma nova senha para redefinir.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
    return;
  }

  adminState.userSaving = true;
  adminState.actionMessage = "";
  renderModuleContent();

  try {
    const response = await fetchJson("/api/admin/users/reset-password", {
      method: "POST",
      body: JSON.stringify({
        id: user.id,
        login: user.login,
        password: user.password,
      }),
    });

    syncAdminAccessFromPayload(response.admin);
    adminState.usersSnapshot = response;
    adminState.userSaving = false;
    adminState.selectedUserLogin = response.user?.login || user.login;
    adminState.userDraft = null;
    adminState.actionMessage = response.message || "Senha redefinida com sucesso.";
    adminState.actionTone = "success";

    renderSidebarNav();
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.userSaving = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível redefinir a senha.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const resendAdminUserInvitation = async () => {
  const user = getSelectedAdminUser();

  if (!user?.login || user.status !== "PENDING" || user.credentialMode !== "INVITE") {
    adminState.actionMessage = "Este usuário não possui um convite pendente.";
    adminState.actionTone = "error";
    renderModuleContent();
    return;
  }

  adminState.userSaving = true;
  adminState.actionMessage = "";
  renderModuleContent();

  try {
    const response = await fetchJson("/api/admin/users/resend-invite", {
      method: "POST",
      body: JSON.stringify({
        id: user.id,
        login: user.login,
      }),
    });
    const invitationUrl = String(response.invitation?.invitationUrl || "");
    const users = Array.isArray(getUsersSnapshot().users)
      ? getUsersSnapshot().users.map((entry) =>
          entry.id === response.user?.id ? response.user : entry
        )
      : [];

    adminState.usersSnapshot = {
      ...getUsersSnapshot(),
      users,
    };
    adminState.userSaving = false;
    adminState.actionTone = "success";
    adminState.actionMessage = response.invitation?.emailSent
      ? "Convite reenviado com sucesso."
      : invitationUrl
        ? "Novo convite gerado. O link seguro foi copiado."
        : response.message || "Novo convite gerado; envio de e-mail nao configurado.";

    if (invitationUrl) {
      try {
        await navigator.clipboard.writeText(invitationUrl);
      } catch (error) {
        adminState.actionMessage =
          "Novo convite gerado. Não foi possível copiar o link automaticamente.";
      }
    }

    renderSidebarNav();
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.userSaving = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível gerar um novo convite.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const deleteAdminUserSettings = async ({ login }) => {
  const normalizedLogin = String(login || "").trim();
  const targetUser = (Array.isArray(getUsersSnapshot().users) ? getUsersSnapshot().users : []).find(
    (user) => user.login === normalizedLogin
  );

  if (!normalizedLogin || !targetUser) {
    adminState.actionMessage = "Usuário não encontrado para exclusão.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
    return;
  }

  const targetName = targetUser.name || targetUser.nome || targetUser.email || normalizedLogin;
  const confirmed = window.confirm(`Excluir o usuário ${targetName}? Esta ação não pode ser desfeita.`);

  if (!confirmed) {
    return;
  }

  adminState.userBusyLogin = normalizedLogin;
  adminState.actionMessage = "";
  renderModuleContent();

  try {
    const response = await fetchJson("/api/admin/users/delete", {
      method: "POST",
      body: JSON.stringify({
        id: targetUser.id,
        login: normalizedLogin,
      }),
    });

    syncAdminAccessFromPayload(response.admin);
    adminState.usersSnapshot = response;
    adminState.userBusyLogin = "";
    adminState.selectedUserLogin =
      response.users?.find((user) => user.login === adminState.selectedUserLogin)?.login ||
      response.users?.[0]?.login ||
      "";
    adminState.userDraft = null;
    adminState.userDialogMode = "";
    adminState.actionMessage = response.message || "Usuário excluido com sucesso.";
    adminState.actionTone = "success";
    normalizeUsersPage();

    renderSidebarNav();
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.userBusyLogin = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível excluir o usuário.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const getRequestedCashRegisterView = () => {
  const cashRegisterViewByPath = {
    "/admin/caixa/salao": "floor",
    "/admin/caixa/abertura": "opening",
    "/admin/caixa/fechamento": "closing",
  };
  return (
    cashRegisterViewByPath[window.location.pathname.replace(/\/+$/, "")] ||
    new URLSearchParams(window.location.search).get("cashView") ||
    ""
  );
};

// Suporte INOVAS com acesso total: faixa fixa avisando que tudo é gravado com o
// usuário do System, com o horário de término e o botão para encerrar.
const renderSupportAccessBanner = (support) => {
  document.querySelector("[data-support-access-banner]")?.remove();
  document.body.classList.toggle("has-support-banner", Boolean(support));
  if (!support) {
    return;
  }
  const endsAt = support.expiresAt ? new Date(support.expiresAt) : null;
  const endsLabel =
    endsAt && !Number.isNaN(endsAt.getTime())
      ? endsAt.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
      : "";
  const banner = document.createElement("div");
  banner.className = "support-access-banner";
  banner.dataset.supportAccessBanner = "true";
  banner.setAttribute("role", "status");
  const text = document.createElement("span");
  text.textContent = `Suporte INOVAS · acesso total a ${support.restaurantName || "este restaurante"}. Tudo o que você alterar fica gravado com o seu usuário e na auditoria.${endsLabel ? ` Termina às ${endsLabel}.` : ""}`;
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Encerrar suporte";
  button.addEventListener("click", async () => {
    button.disabled = true;
    await fetch("/api/support/revoke", {
      method: "POST",
      credentials: "same-origin",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: "{}",
    }).catch(() => {});
    window.location.assign("/system#support");
  });
  banner.append(text, button);
  document.body.prepend(banner);
};

const loadInitialAdminSession = async () => {
  const session = await fetchJson("/api/admin/session");

  if (!session.authenticated) {
    redirectToLogin();
    return false;
  }

  syncAdminAccessFromPayload(session.admin);
  adminState.pdvAppBlocked = session.pdvApp?.required === true && session.pdvApp?.isApp !== true;
  if (adminState.pdvAppBlocked) syncOrderAlertBanner();
  adminState.isRestaurantUser = session.admin?.userScope === "RESTAURANT";
  renderSupportAccessBanner(session.admin?.support || null);
  const isBrowserRestaurant =
    adminState.isRestaurantUser && session.pdvApp?.isApp !== true && !isInsideOutdatedPdvApp() && !getPdvAppBridge();
  const requestedSection = new URLSearchParams(window.location.search).get("section");
  if (
    getRequestedCashRegisterView() &&
    !adminState.pdvAppBlocked &&
    IMPLEMENTED_SECTIONS.has("cash-register") &&
    canAccessAdminSection("cash-register")
  ) {
    adminState.activeSection = "cash-register";
  } else {
    // Restaurante no navegador (site INOVAS): a tela inicial é o Painel.
    if (isBrowserRestaurant && !requestedSection) adminState.activeSection = "dashboard";
    ensureActiveSectionAllowed();
  }
  if (
    isBrowserRestaurant &&
    (isPdvAppBlockedSection() ||
      (adminState.pdvAppBlocked && (["orders", "cash-register"].includes(requestedSection) || getRequestedCashRegisterView())))
  ) {
    sendBrowserRestaurantToDashboard();
  }
  renderSectionChrome();
  renderSidebarNav();
  renderModuleContent();
  updateSidebarMeta();
  return true;
};

const loadActiveAdminSection = async ({ preserveSelection = true } = {}) => {
  ensureActiveSectionAllowed();

  // No navegador, Pedidos e Caixa não abrem (só no app INOVAS PDV): vai
  // para o Painel.
  if (isPdvAppBlockedSection() && !isInsideOutdatedPdvApp() && !getPdvAppBridge()) {
    sendBrowserRestaurantToDashboard();
  }

  // Fora do plano: mostra a tela "mude de plano" sem buscar dados.
  if (!hasPlanFeatureForSection(adminState.activeSection)) {
    renderSectionChrome();
    renderModuleContent();
    return;
  }

  if (adminState.activeSection === "cash-register") {
    await window.InovasCashRegister?.load({ force: true });
    return;
  }

  if (adminState.activeSection === "users") {
    await loadUsers({ preserveSelection });
    return;
  }

  if (adminState.activeSection === "settings") {
    await loadRestaurantSettings();
    return;
  }

  if (adminState.activeSection === "deliveries") {
    await loadDeliverySettings();
    return;
  }

  if (adminState.activeSection === "finance") {
    await loadFinance();
    return;
  }

  if (adminState.activeSection === "inventory") {
    await loadInventory({ preserveSelection });
    return;
  }

  if (adminState.activeSection === "customers") {
    await loadCustomers({ preserveSelection });
    return;
  }

  if (adminState.activeSection === "menu") {
    await loadMenuCatalog();
    return;
  }

  if (adminState.activeSection === "promotions") {
    await loadPromotions({ preserveSelection });
    return;
  }

  if (adminState.activeSection === "reviews") {
    await loadReviews({ preserveSelection });
    return;
  }

  if (adminState.activeSection === "metrics") {
    void loadResults();
    await loadMetrics();
    return;
  }

  if (adminState.activeSection === "scheduled") {
    await loadScheduledOrders({ preserveSelection });
    return;
  }

  if (adminState.activeSection === "audit") {
    await loadAuditLog({ preserveSelection });
    return;
  }

  if (adminState.activeSection === "fiscal") {
    renderSectionChrome();
    renderSidebarNav();
    renderDashboardStats();
    renderModuleContent();
    updateSidebarMeta();
    await loadFiscalList();
    return;
  }

  if (hasAdminPermission("orders_view") || adminState.activeSection === "dashboard") {
    await loadDashboard({ preserveSelection });
    return;
  }

  renderSectionChrome();
  renderSidebarNav();
  renderDashboardStats();
  renderModuleContent();
  renderOrderDetails();
  updateSidebarMeta();
};

const loadDashboard = async ({ preserveSelection = true } = {}) => {
  adminState.isLoadingOrders = true;
  renderSectionChrome();
  renderSidebarNav();
  renderDashboardStats();
  renderModuleContent();
  updateSidebarMeta();

  try {
    const dashboardEndpoint = hasAdminPermission("orders_view") && hasPlanFeatureForSection("orders")
      ? "/api/admin/orders/list?limit=80"
      : "/api/admin/dashboard";
    const payload = await fetchJson(dashboardEndpoint);
    syncAdminAccessFromPayload(payload.admin);

    adminState.orders = Array.isArray(payload.orders)
      ? payload.orders.map(normalizeOrderRecord)
      : Array.isArray(payload.recentOrders)
        ? payload.recentOrders.map(normalizeOrderRecord)
        : [];
    adminState.stats = normalizeStatsPayload(payload.stats || null);
    adminState.generatedAt = payload.generatedAt || "";
    adminState.storageMode = payload.storageMode || "";
    adminState.adminDisplayName =
      payload.admin?.displayName ||
      adminState.adminDisplayName ||
      ADMIN_BRANDING.displayNameFallback ||
      "Gestor INOVAS";
    adminState.isLoadingOrders = false;
    if (dashboardEndpoint.startsWith("/api/admin/orders/list")) checkOrderAlerts(adminState.orders);

    void ensurePublicCatalogItems();

    const orderStillExists =
      preserveSelection &&
      adminState.selectedOrderId &&
      adminState.orders.some((order) => order.id === adminState.selectedOrderId);
    const nextSelectedId = (orderStillExists && adminState.selectedOrderId) || pickDefaultOrderId();

    if (!adminState.selectedOrder || !orderStillExists) {
      adminState.selectedOrder = null;
    }

    adminState.selectedOrderId = nextSelectedId;
    adminState.selectedCustomerKey = getSelectedCustomerRecord()?.key || getCustomerRecords()[0]?.key || "";
    syncSelectionForActiveSection();

    renderSectionChrome();
    renderSidebarNav();
    renderDashboardStats();
    renderModuleContent();

    if (adminState.activeSection !== "dashboard") {
      renderOrderDetails();
    }

    updateSidebarMeta();

    if (hasAdminPermission("inventory_view") && hasPlanFeatureForSection("inventory")) {
      await loadInventory({ preserveSelection: true, silent: true });
    }

    if (
      adminState.activeSection === "customers" &&
      hasAdminPermission("customers_view") &&
      hasPlanFeatureForSection("customers")
    ) {
      await loadCustomers({ preserveSelection: true, silent: true });
    }

    if (
      adminState.activeSection === "metrics" &&
      hasAdminPermission("reports_view") &&
      hasPlanFeatureForSection("metrics")
    ) {
      await loadMetrics({ silent: true });
    }

    if (
      adminState.activeSection === "scheduled" &&
      hasAdminPermission("orders_view") &&
      hasPlanFeatureForSection("scheduled")
    ) {
      await loadScheduledOrders({ preserveSelection, silent: true });
    }

    if (
      adminState.activeSection === "menu" &&
      hasAdminPermission("catalog_view") &&
      hasPlanFeatureForSection("menu")
    ) {
      await loadMenuCatalog({ silent: true });
    }

    if (
      adminState.activeSection === "promotions" &&
      hasAdminPermission("promotions_view") &&
      hasPlanFeatureForSection("promotions")
    ) {
      await loadPromotions({ preserveSelection: true, silent: true });
    }

    if (
      adminState.activeSection === "reviews" &&
      hasAdminPermission("reviews_view") &&
      hasPlanFeatureForSection("reviews")
    ) {
      await loadReviews({ preserveSelection: true, silent: true });
    }

    if (
      adminState.activeSection === "deliveries" &&
      hasAdminPermission("delivery_view") &&
      hasPlanFeatureForSection("deliveries")
    ) {
      await loadDeliverySettings({ silent: true });
    }

    if (
      adminState.activeSection === "finance" &&
      hasAdminPermission("financial_view") &&
      hasPlanFeatureForSection("finance")
    ) {
      await loadFinance({ silent: true });
    }

    const selectedIdForLoad = adminState.selectedOrderId;

    if (
      selectedIdForLoad &&
      hasAdminPermission("orders_view") &&
      hasPlanFeatureForSection("orders") &&
      !["customers", "dashboard", "deliveries", "fiscal", "forecast", "inventory", "settings", "users"].includes(adminState.activeSection)
    ) {
      await loadOrderDetails(selectedIdForLoad, {
        showLoading: !orderStillExists || !adminState.selectedOrder || selectedIdForLoad !== nextSelectedId,
      });
    }
  } catch (error) {
    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.isLoadingOrders = false;
    adminState.actionMessage = error.message || "Não foi possível atualizar o painel do gestor.";
    adminState.actionTone = "error";
    renderSectionChrome();
    renderModuleContent();

    if (adminState.activeSection !== "dashboard") {
      renderOrderDetails();
    }

    updateSidebarMeta();
  }
};

const updateOrderStatus = async (orderId, nextStatus, note = "", options = {}) => {
  adminState.isUpdatingStatus = true;
  adminState.actionMessage = "";
  adminState.actionTone = "success";

  renderModuleContent();
  renderOrderDetails();

  try {
    const payload = await fetchJson("/api/admin/orders/status", {
      method: "POST",
      body: JSON.stringify({
        orderId,
        status: nextStatus,
        note,
        manual: Boolean(options.manual),
      }),
    });

    // Mantém o foco no pedido que recebeu a ação (nunca num detalhe antigo de outro pedido).
    const returnedOrder = payload.order ? normalizeOrderRecord(payload.order) : null;
    const matchesActed = (order) => order && (order.id === orderId || order.publicId === orderId);
    const actedOrder = matchesActed(returnedOrder)
      ? returnedOrder
      : matchesActed(adminState.selectedOrder)
        ? { ...adminState.selectedOrder, status: nextStatus }
        : null;
    adminState.selectedOrder = actedOrder;
    adminState.selectedOrderId = actedOrder?.id || orderId;
    adminState.storageMode = payload.storageMode || adminState.storageMode;
    adminState.isUpdatingStatus = false;
    adminState.actionMessage = payload.message || `Status atualizado para ${nextStatus}.`;
    adminState.actionTone = "success";

    if (adminState.selectedOrder) {
      adminState.selectedOrderId = adminState.selectedOrder.id;
      applySelectedOrderToList(adminState.selectedOrder);
    }

    renderModuleContent();
    renderOrderDetails();
    await loadAuditLog({ preserveSelection: true, silent: true });
    await loadDashboard({ preserveSelection: true });

    if (adminState.activeSection === "scheduled") {
      await loadScheduledOrders({ preserveSelection: true, silent: true });
    }
  } catch (error) {
    adminState.isUpdatingStatus = false;
    adminState.actionMessage = error.message || "Não foi possível atualizar o status deste pedido.";
    adminState.actionTone = "error";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    renderModuleContent();
    renderOrderDetails();
  }
};

const updateCatalogItemSettings = async (payload = {}) => {
  const itemId = String(payload.itemId || "").trim();

  if (!itemId) {
    return;
  }

  adminState.menuSavingItemId = itemId;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/catalog/update", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    adminState.menuSavingItemId = "";
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.actionMessage = response.message || "Item do catálogo atualizado com sucesso.";
    adminState.actionTone = "success";

    await loadMenuCatalog({ silent: true });
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.menuSavingItemId = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível atualizar este item do catálogo.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const runCatalogMutation = async ({
  action,
  payload = {},
  busyKey = "",
  successMessage = "Catálogo atualizado com sucesso.",
  errorMessage = "Não foi possível atualizar o catálogo.",
}) => {
  adminState.menuBusyKey = busyKey;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson(`/api/admin/catalog/${action}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    adminState.menuBusyKey = "";
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.actionMessage = response.message || successMessage;
    adminState.actionTone = "success";
    adminState.publicCatalogItems = null;

    await loadMenuCatalog({ silent: true });
    void ensurePublicCatalogItems();
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.menuBusyKey = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || errorMessage;
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const saveInventoryItem = async (form) => {
  const formData = new FormData(form);
  const itemId = String(formData.get("itemId") || "").trim();
  const busyKey = `inventory-save-${itemId || "new"}`;

  adminState.inventoryBusyKey = busyKey;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/inventory/save-item", {
      method: "POST",
      body: JSON.stringify({
        itemId,
        name: String(formData.get("name") || "").trim(),
        category: String(formData.get("category") || "").trim(),
        quantity: normalizeDecimalInput(formData.get("quantity")),
        unit: String(formData.get("unit") || "").trim(),
        minimumQuantity: normalizeDecimalInput(formData.get("minimumQuantity")),
        expirationDate: String(formData.get("expirationDate") || "").trim(),
        unitCost: normalizeDecimalInput(formData.get("unitCost")),
      }),
    });

    adminState.inventoryBusyKey = "";
    adminState.selectedInventoryItemId = String(response.itemId || itemId || "").trim();
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.actionMessage = response.message || "Item do estoque salvo com sucesso.";
    adminState.actionTone = "success";

    await loadInventory({ preserveSelection: true, silent: true });
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.inventoryBusyKey = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível salvar o item do estoque.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const adjustInventoryStock = async (form) => {
  const formData = new FormData(form);
  const itemId = String(formData.get("itemId") || "").trim();
  const mode = String(form.dataset.inventoryAdjustMode || "").trim();
  const busyKey = `inventory-adjust-${itemId}-${mode}`;

  if (!itemId || !mode) {
    return;
  }

  adminState.inventoryBusyKey = busyKey;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/inventory/adjust-stock", {
      method: "POST",
      body: JSON.stringify({
        itemId,
        mode,
        amount: normalizeDecimalInput(formData.get("amount")),
        expirationDate: mode === "add" ? String(formData.get("expirationDate") || "").trim() : "",
      }),
    });

    adminState.inventoryBusyKey = "";
    adminState.selectedInventoryItemId = String(response.itemId || itemId).trim();
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.actionMessage = response.message || "Estoque movimentado com sucesso.";
    adminState.actionTone = "success";
    closeInventoryDrawer();

    await loadInventory({ preserveSelection: true, silent: true });
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  } catch (error) {
    adminState.inventoryBusyKey = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível movimentar o estoque.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const readAdminFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    if (!(file instanceof File)) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(new Error("Não foi possível carregar a imagem selecionada."));
    reader.readAsDataURL(file);
  });

const savePromotionSettings = async (payload = {}) => {
  adminState.promotionSaving = true;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/promotions/save", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    adminState.promotionSaving = false;
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.actionMessage = response.message || "Promoção salva com sucesso.";
    adminState.actionTone = "success";
    adminState.selectedPromotionId = String(response.promotionId || payload.id || "").trim();

    await loadPromotions({
      preserveSelection: true,
      silent: true,
      preferredPromotionId: adminState.selectedPromotionId,
    });
  } catch (error) {
    adminState.promotionSaving = false;

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível salvar esta promoção.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const togglePromotionStatus = async (payload = {}) => {
  const promotionId = String(payload.id || "").trim();

  if (!promotionId) {
    return;
  }

  adminState.promotionBusyId = promotionId;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/promotions/toggle", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    adminState.promotionBusyId = "";
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.actionMessage = response.message || "Status da promoção atualizado com sucesso.";
    adminState.actionTone = "success";

    await loadPromotions({
      preserveSelection: true,
      silent: true,
      preferredPromotionId: promotionId,
    });
  } catch (error) {
    adminState.promotionBusyId = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível atualizar o status desta promoção.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const removePromotion = async (payload = {}) => {
  const promotionId = String(payload.id || "").trim();

  if (!promotionId) {
    return;
  }

  adminState.promotionBusyId = promotionId;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/promotions/delete", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    adminState.promotionBusyId = "";
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.actionMessage = response.message || "Promoção removida com sucesso.";
    adminState.actionTone = "success";

    if (adminState.selectedPromotionId === promotionId) {
      adminState.selectedPromotionId = "";
    }

    await loadPromotions({ preserveSelection: false, silent: true });
  } catch (error) {
    adminState.promotionBusyId = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível remover esta promoção.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const updateReviewVisibility = async (payload = {}) => {
  const reviewId = String(payload.id || "").trim();

  if (!reviewId) {
    return;
  }

  adminState.reviewBusyId = reviewId;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/reviews/visibility", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    adminState.reviewBusyId = "";
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.actionMessage = response.message || "Visibilidade da avaliação atualizada com sucesso.";
    adminState.actionTone = "success";

    await loadReviews({
      preserveSelection: true,
      silent: true,
      preferredReviewId: reviewId,
    });
  } catch (error) {
    adminState.reviewBusyId = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível atualizar esta avaliação.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const removeReview = async (payload = {}) => {
  const reviewId = String(payload.id || "").trim();

  if (!reviewId) {
    return;
  }

  adminState.reviewBusyId = reviewId;
  adminState.actionMessage = "";
  adminState.actionTone = "success";
  renderModuleContent();
  renderOrderDetails();

  try {
    const response = await fetchJson("/api/admin/reviews/delete", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    adminState.reviewBusyId = "";
    adminState.storageMode = response.storageMode || adminState.storageMode;
    adminState.generatedAt = response.generatedAt || adminState.generatedAt;
    adminState.actionMessage = response.message || "Avaliação removida com sucesso.";
    adminState.actionTone = "success";

    if (adminState.selectedReviewId === reviewId) {
      adminState.selectedReviewId = "";
    }

    await loadReviews({ preserveSelection: false, silent: true });
  } catch (error) {
    adminState.reviewBusyId = "";

    if (error.status === 401) {
      redirectToLogin();
      return;
    }

    adminState.actionMessage = error.message || "Não foi possível remover esta avaliação.";
    adminState.actionTone = "error";
    renderModuleContent();
    renderOrderDetails();
    updateSidebarMeta();
  }
};

const initDashboardPage = () => {
  const requestedSection = new URLSearchParams(window.location.search).get("section");
  const requestedSettingsTab = new URLSearchParams(window.location.search).get("tab");
  if (requestedSettingsTab && SITE_SETTINGS_TABS.some((tab) => tab.key === requestedSettingsTab)) {
    adminState.siteSettingsTab = requestedSettingsTab;
  }
  const requestedCashRegisterView = getRequestedCashRegisterView();

  if (requestedCashRegisterView) {
    adminState.activeSection = "cash-register";
  }

  if (requestedSection && IMPLEMENTED_SECTIONS.has(requestedSection)) {
    adminState.activeSection = requestedSection;
  } else if (requestedSection && /^[a-z0-9-]{2,40}$/.test(requestedSection)) {
    // Pode ser a tela de um adicional desligado: leva para "Plano e adicionais".
    void redirectLockedAddonSection(requestedSection);
  }
  addonsState.highlight = new URLSearchParams(window.location.search).get("addon") || "";

  const refreshButtons = Array.from(document.querySelectorAll("[data-admin-refresh]"));
  const logoutButton = document.querySelector("[data-admin-logout]");
  const navRoot = document.querySelector("[data-admin-nav]");
  const moduleRoot = document.querySelector("[data-admin-module-content]");
  const detailRoot = document.querySelector("[data-admin-order-detail]");
  const searchInput = document.querySelector("[data-admin-search-input]");
  const boardModalRoot = document.querySelector("[data-admin-board-modal]");
  const themeToggleButton = document.querySelector("[data-admin-theme-toggle]");

  renderSectionChrome();
  if (requestedCashRegisterView) {
    window.InovasCashRegister?.setView(requestedCashRegisterView, { updateUrl: false });
  }
  syncThemeToggle();

  refreshButtons.forEach((refreshButton) => {
    refreshButton.addEventListener("click", () => {
      void loadActiveAdminSection({ preserveSelection: true });
    });
  });

  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      try {
        await fetchJson("/api/admin/logout", {
          method: "POST",
        });
      } catch (error) {
        // Mesmo que o logout falhe, seguimos para a tela de login.
      }

      window.location.href = "/login";
    });
  }

  if (themeToggleButton) {
    themeToggleButton.addEventListener("click", () => {
      applyAdminTheme(adminState.theme === "dark" ? "light" : "dark");
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", async (event) => {
      adminState.searchQuery = String(event.target.value || "").trim();
      if (adminState.activeSection === "users") {
        adminState.userPage = 1;
      }
      adminState.selectedCustomerKey =
        adminState.activeSection === "customers"
          ? getSelectedCustomerCrmRecord()?.key || getVisibleCustomerCrmRecords()[0]?.key || ""
          : getSelectedCustomerRecord()?.key || getCustomerRecords()[0]?.key || "";
      syncSelectionForActiveSection();
      renderSectionChrome();
      renderSidebarNav();
      renderModuleContent();

      if (adminState.activeSection !== "dashboard") {
        renderOrderDetails();
      }

      updateSidebarMeta();

      if (
        !["customers", "dashboard", "fiscal", "forecast", "inventory"].includes(adminState.activeSection) &&
        adminState.selectedOrderId &&
        adminState.selectedOrder?.id !== adminState.selectedOrderId
      ) {
        await loadOrderDetails(adminState.selectedOrderId, { showLoading: false });
      }
    });
  }

  if (navRoot) {
    navRoot.addEventListener("click", async (event) => {
      const cashRegisterSubviewButton = event.target.closest("[data-cash-register-subview]");
      const navButton = event.target.closest("[data-admin-section]");

      if (!navButton && !cashRegisterSubviewButton) {
        return;
      }

      const nextSection = cashRegisterSubviewButton
        ? "cash-register"
        : String(navButton.dataset.adminSection || "").trim();

      if (!nextSection || !IMPLEMENTED_SECTIONS.has(nextSection) || !canSeeAdminSection(nextSection)) {
        return;
      }

      adminState.activeSection = nextSection;
      const nextCashRegisterView = cashRegisterSubviewButton
        ? String(cashRegisterSubviewButton.dataset.cashRegisterSubview || "floor")
        : nextSection === "cash-register"
          ? "floor"
          : "";

      if (nextSection === "dashboard" || nextSection === "menu") {
        adminState.searchQuery = "";

        if (searchInput) {
          searchInput.value = "";
        }
      }

      if (nextSection !== "dashboard") {
        adminState.dashboardRevenueMenuOpen = false;
      }

      if (nextSection !== "orders") {
        closeBoardColumnModal();
      }

      if (
        nextSection === "finance" ||
        nextSection === "cash-register" ||
        nextSection === "reports" ||
        nextSection === "forecast" ||
        nextSection === "fiscal" ||
        nextSection === "metrics" ||
        nextSection === "inventory" ||
        nextSection === "menu" ||
        nextSection === "promotions" ||
        nextSection === "reviews" ||
        nextSection === "deliveries" ||
        nextSection === "settings" ||
        nextSection === "customers" ||
        nextSection === "users"
      ) {
        adminState.selectedOrderId = "";
        adminState.selectedOrder = null;
      }

      adminState.selectedCustomerKey =
        nextSection === "customers"
          ? getSelectedCustomerCrmRecord()?.key || getVisibleCustomerCrmRecords()[0]?.key || ""
          : getSelectedCustomerRecord()?.key || getCustomerRecords()[0]?.key || "";
      syncSelectionForActiveSection();
      renderSectionChrome();
      renderSidebarNav();
      renderDashboardStats();
      renderModuleContent();
      if (nextCashRegisterView) {
        window.InovasCashRegister?.setView(nextCashRegisterView);
      }

      if (nextSection !== "dashboard") {
        renderOrderDetails();
      }

      updateSidebarMeta();

      if (nextSection === "cash-register") {
        await window.InovasCashRegister?.load({ force: true });
      }

      if (nextSection === "audit") {
        await loadAuditLog({ preserveSelection: true });
      }

      if (nextSection === "inventory") {
        await loadInventory({ preserveSelection: true });
      }

      if (nextSection === "metrics") {
        await loadMetrics();
      }

      if (nextSection === "forecast") {
        await loadForecast();
      }

      if (nextSection === "fiscal") {
        await loadFiscalList();
      }

      if (nextSection === "scheduled") {
        await loadScheduledOrders({ preserveSelection: true });
      }

      if (nextSection === "menu") {
        await loadMenuCatalog();
      }

      if (nextSection === "promotions") {
        await loadPromotions({ preserveSelection: true });
      }

      if (nextSection === "reviews") {
        await loadReviews({ preserveSelection: true });
      }

      if (nextSection === "deliveries") {
        await loadDeliverySettings();
      }

      if (nextSection === "settings") {
        await loadRestaurantSettings();
      }

      if (nextSection === "customers") {
        await loadCustomers({ preserveSelection: true });
      }

      if (nextSection === "finance") {
        await loadFinance();
      }

      if (nextSection === "users") {
        await loadUsers({ preserveSelection: true });
      }

      if (
        !["cash-register", "customers", "dashboard", "deliveries", "fiscal", "forecast", "inventory", "settings", "users"].includes(adminState.activeSection) &&
        adminState.selectedOrderId &&
        adminState.selectedOrder?.id !== adminState.selectedOrderId
      ) {
        await loadOrderDetails(adminState.selectedOrderId, { showLoading: false });
      }
    });
  }

  if (moduleRoot) {
    moduleRoot.addEventListener("input", (event) => {
      const userInlineSearch = event.target.closest("[data-user-inline-search]");
      const systemFilterField = event.target.closest("[data-system-filter]");

      if (userInlineSearch) {
        const cursorPosition = userInlineSearch.selectionStart;
        adminState.searchQuery = String(userInlineSearch.value || "").trim();
        adminState.userPage = 1;
        syncSelectionForActiveSection();
        renderSectionChrome();
        renderSidebarNav();
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        const nextSearch = document.querySelector("[data-user-inline-search]");

        if (nextSearch) {
          nextSearch.focus();
          if (typeof cursorPosition === "number") {
            nextSearch.setSelectionRange(cursorPosition, cursorPosition);
          }
        }
      }

      if (systemFilterField) {
        const sectionKey = adminState.activeSection;
        const filterKey = String(systemFilterField.dataset.systemFilter || "").trim();
        const cursorPosition = systemFilterField.selectionStart;

        if (SYSTEM_GLOBAL_FILTERS[sectionKey]?.some((filter) => filter.key === filterKey)) {
          adminState.systemFilters = {
            ...adminState.systemFilters,
            [sectionKey]: {
              ...(adminState.systemFilters?.[sectionKey] || {}),
              [filterKey]: String(systemFilterField.value || "").trim(),
            },
          };
          renderModuleContent();

          const nextField = document.querySelector(
            `[data-system-global-filters] [data-system-filter="${CSS.escape(filterKey)}"]`
          );

          if (nextField) {
            nextField.focus();
            if (typeof cursorPosition === "number" && nextField.type !== "date") {
              nextField.setSelectionRange(cursorPosition, cursorPosition);
            }
          }
        }
      }
    });

    moduleRoot.addEventListener("click", (event) => {
      const dashboardPeriodOptionButton = event.target.closest("[data-dashboard-period-option]");

      if (dashboardPeriodOptionButton) {
        const nextPeriod = String(dashboardPeriodOptionButton.dataset.dashboardPeriodOption || "").trim();
        const periodExists = DASHBOARD_REVENUE_PERIODS.some((period) => period.key === nextPeriod);

        if (!periodExists) {
          return;
        }

        adminState.dashboardRevenuePeriod = nextPeriod;
        adminState.dashboardRevenueMenuOpen = false;
        renderModuleContent();
        return;
      }

      const dashboardPeriodToggleButton = event.target.closest("[data-dashboard-period-toggle]");

      if (dashboardPeriodToggleButton) {
        adminState.dashboardRevenueMenuOpen = !adminState.dashboardRevenueMenuOpen;
        renderModuleContent();
        return;
      }

      const userNewButton = event.target.closest("[data-user-new]");

      if (userNewButton) {
        event.preventDefault();
        window.location.href = "/admin/usuarios/novo";
        return;
      }

      const userDialogCloseButton = event.target.closest("[data-user-dialog-close]");

      if (userDialogCloseButton) {
        adminState.userDialogMode = "";
        adminState.userDraft = null;
        adminState.actionMessage = "";
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const userViewButton = event.target.closest("[data-user-view]");

      if (userViewButton) {
        adminState.selectedUserLogin = String(userViewButton.dataset.userView || "").trim();
        adminState.userDraft = null;
        adminState.userDialogMode = "view";
        adminState.actionMessage = "";
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const userSelectButton = event.target.closest("[data-user-select]");

      if (userSelectButton) {
        adminState.selectedUserLogin = String(userSelectButton.dataset.userSelect || "").trim();
        adminState.userDraft = null;
        adminState.userDialogMode = "edit";
        adminState.actionMessage = "";
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const userClearFiltersButton = event.target.closest("[data-user-clear-filters]");

      if (userClearFiltersButton) {
        adminState.searchQuery = "";
        adminState.userFilters = {
          restaurant: "",
          profile: "",
          status: "",
        };
        adminState.userPage = 1;
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const userStatusToggleButton = event.target.closest("[data-user-status-toggle]");

      if (userStatusToggleButton) {
        void updateAdminUserStatus({
          login: String(userStatusToggleButton.dataset.userStatusToggle || "").trim(),
          status: String(userStatusToggleButton.dataset.userNextStatus || "").trim(),
        });
        return;
      }

      const userResetPasswordButton = event.target.closest("[data-user-reset-password]");

      if (userResetPasswordButton) {
        const userForm = userResetPasswordButton.closest("[data-user-form]");

        if (userForm) {
          void resetAdminUserPassword(userForm);
        }

        return;
      }

      const userResendInviteButton = event.target.closest("[data-user-resend-invite]");

      if (userResendInviteButton) {
        void resendAdminUserInvitation();
        return;
      }

      const userDeleteButton = event.target.closest("[data-user-delete]");

      if (userDeleteButton) {
        void deleteAdminUserSettings({
          login: String(userDeleteButton.dataset.userDelete || "").trim(),
        });
        return;
      }

      const userSortButton = event.target.closest("[data-user-sort]");

      if (userSortButton) {
        const sortKey = String(userSortButton.dataset.userSort || "").trim();

        if (!USER_TABLE_COLUMNS.some((column) => column.key === sortKey && column.sortable)) {
          return;
        }

        adminState.userSort = {
          key: sortKey,
          direction:
            adminState.userSort.key === sortKey && adminState.userSort.direction === "asc"
              ? "desc"
              : "asc",
        };
        adminState.userPage = 1;
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const userPageButton = event.target.closest("[data-user-page]");

      if (userPageButton) {
        const direction = String(userPageButton.dataset.userPage || "").trim();

        adminState.userPage += direction === "next" ? 1 : -1;
        normalizeUsersPage();
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const financePeriodButton = event.target.closest("[data-finance-period]");

      if (financePeriodButton) {
        const nextPeriod = String(financePeriodButton.dataset.financePeriod || "").trim();

        if (!FINANCE_PERIOD_FALLBACK_OPTIONS.some((option) => option.key === nextPeriod)) {
          return;
        }

        adminState.financeFilters = {
          ...adminState.financeFilters,
          period: nextPeriod,
        };
        void loadFinance();
        return;
      }

      const financeExportButton = event.target.closest("[data-finance-export]");

      if (financeExportButton) {
        const exportType = String(financeExportButton.dataset.financeExport || "").trim();

        if (exportType === "csv") {
          exportFinanceCsv();
          return;
        }

        if (exportType === "closing") {
          exportFinanceClosingSummary();
          return;
        }
      }

      const deliverySettingsActionButton = event.target.closest("[data-delivery-settings-action]");

      if (deliverySettingsActionButton) {
        const action = String(deliverySettingsActionButton.dataset.deliverySettingsAction || "").trim();
        const draft = syncDeliverySettingsDraftFromDom();

        if (action === "add-band") {
          const lastBand = draft.distanceBands[draft.distanceBands.length - 1] || {
            minKm: 0,
            maxKm: 0,
            customerFee: 0,
          };
          const minKm =
            lastBand.maxKm === null || typeof lastBand.maxKm === "undefined"
              ? Number(lastBand.minKm || 0)
              : Number(lastBand.maxKm || 0);

          draft.distanceBands.push({
            id: createDeliveryDraftId("band"),
            minKm,
            maxKm: Number((minKm + 2).toFixed(1)),
            customerFee: Number(lastBand.customerFee || 0),
            courierFee: Number(lastBand.courierFee || 0),
            minimumOrder: Number(lastBand.minimumOrder || 0),
            isActive: true,
          });
          adminState.deliverySettingsDraft = draft;
          renderModuleContent();
          return;
        }

        if (action === "remove-band") {
          const bandId = String(deliverySettingsActionButton.dataset.deliveryBandId || "").trim();
          adminState.deliverySettingsDraft = {
            ...draft,
            distanceBands: draft.distanceBands.filter((band) => band.id !== bandId),
            freeShipping: {
              ...draft.freeShipping,
              bandIds: (draft.freeShipping?.bandIds || []).filter((id) => id !== bandId),
            },
          };
          renderModuleContent();
          return;
        }

        if (action === "add-courier") {
          draft.couriers = Array.isArray(draft.couriers) ? draft.couriers : [];
          draft.couriers.push({
            id: createDeliveryDraftId("courier"),
            name: "",
            phone: "",
            defaultFee: 0,
            isActive: true,
          });
          adminState.deliverySettingsDraft = draft;
          renderModuleContent();
          return;
        }

        if (action === "remove-courier") {
          const courierId = String(deliverySettingsActionButton.dataset.deliveryCourierId || "").trim();
          adminState.deliverySettingsDraft = {
            ...draft,
            couriers: (draft.couriers || []).filter((courier) => courier.id !== courierId),
          };
          renderModuleContent();
          return;
        }

        if (action === "reset") {
          adminState.deliverySettingsDraft = cloneDeliverySettingsDraft(
            getDeliverySettingsSnapshot().settings || DELIVERY_SETTINGS_DEFAULT_DRAFT
          );
          adminState.actionMessage = "";
          renderModuleContent();
          return;
        }

        if (action === "save") {
          void saveDeliverySettings();
          return;
        }
      }

      const restaurantSettingsActionButton = event.target.closest("[data-restaurant-settings-action]");

      if (restaurantSettingsActionButton) {
        const action = String(
          restaurantSettingsActionButton.dataset.restaurantSettingsAction || ""
        ).trim();
        const draft = syncRestaurantSettingsDraftFromDom();

        if (action === "add-special-date") {
          draft.businessSchedule = {
            ...(draft.businessSchedule || RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule),
            specialDates: [
              ...(draft.businessSchedule?.specialDates || []),
              createRestaurantSpecialDateDraft(),
            ],
          };
          adminState.restaurantSettingsDraft = draft;
          adminState.actionMessage = "";
          renderModuleContent();
          return;
        }

        if (action === "remove-special-date") {
          const specialDateId = String(
            restaurantSettingsActionButton.dataset.restaurantSpecialDateId || ""
          ).trim();

          adminState.restaurantSettingsDraft = {
            ...draft,
            businessSchedule: {
              ...(draft.businessSchedule || RESTAURANT_SETTINGS_DEFAULT_DRAFT.businessSchedule),
              specialDates: (draft.businessSchedule?.specialDates || []).filter(
                (entry) => entry.id !== specialDateId
              ),
            },
          };
          adminState.actionMessage = "";
          renderModuleContent();
          return;
        }

        if (action === "reset") {
          adminState.restaurantSettingsDraft = cloneRestaurantSettingsDraft(
            getRestaurantSettingsSnapshot().settings || RESTAURANT_SETTINGS_DEFAULT_DRAFT
          );
          adminState.actionMessage = "";
          renderModuleContent();
          return;
        }

        if (action === "save") {
          void saveRestaurantSettings();
          return;
        }
      }

      const boardColumnButton = event.target.closest("[data-board-column-open]");

      if (boardColumnButton) {
        adminState.expandedBoardColumnKey = String(boardColumnButton.dataset.boardColumnOpen || "").trim();
        renderBoardColumnModal();
        return;
      }

      const actionButton = event.target.closest("[data-order-action]");

      if (actionButton) {
        const orderId = String(actionButton.dataset.orderAction || "").trim();
        const nextStatus = String(actionButton.dataset.nextStatus || "").trim();
        const note = String(actionButton.dataset.actionNote || "").trim();

        if (!orderId || !nextStatus) {
          return;
        }

        if (nextStatus === "Cancelado" && !window.confirm("Cancelar este pedido? O cliente deixa de vê-lo em andamento.")) {
          return;
        }

        adminState.selectedOrderId = orderId;
        void updateOrderStatus(orderId, nextStatus, note);
        return;
      }

      const selectButton = event.target.closest("[data-order-select]");

      if (selectButton) {
        const orderId = String(selectButton.dataset.orderSelect || "").trim();

        // Em Pedidos, clicar no cartão abre os detalhes no painel lateral.
        if (orderId && adminState.activeSection === "orders") {
          adminState.ordersDrawerOpen = true;
          syncOrdersDrawer();
        }

        if (!orderId || orderId === adminState.selectedOrderId) {
          return;
        }

        adminState.actionMessage = "";
        void loadOrderDetails(orderId);
        return;
      }

      const customerButton = event.target.closest("[data-customer-key]");

      if (customerButton) {
        adminState.selectedCustomerKey = String(customerButton.dataset.customerKey || "").trim();
        adminState.actionMessage = "";
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const promotionSelectButton = event.target.closest("[data-promotion-select]");

      if (promotionSelectButton) {
        adminState.selectedPromotionId = String(promotionSelectButton.dataset.promotionSelect || "").trim();
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const promotionNewButton = event.target.closest("[data-promotion-new]");

      if (promotionNewButton) {
        adminState.selectedPromotionId = "";
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const inventoryNewButton = event.target.closest("[data-inventory-new]");

      if (inventoryNewButton) {
        adminState.selectedInventoryItemId = INVENTORY_NEW_ITEM_ID;
        adminState.inventoryDrawer = "edit";
        adminState.inventoryMove = null;
        adminState.actionMessage = "";
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const inventorySelectButton = event.target.closest("[data-inventory-select]");

      if (inventorySelectButton) {
        adminState.selectedInventoryItemId = String(inventorySelectButton.dataset.inventorySelect || "").trim();
        adminState.inventoryDrawer = "edit";
        adminState.inventoryMove = null;
        adminState.actionMessage = "";
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const inventoryAdjustButton = event.target.closest("[data-inventory-adjust-start]");

      if (inventoryAdjustButton) {
        const itemId = String(inventoryAdjustButton.dataset.inventoryAdjustStart || "").trim();
        const intent = String(inventoryAdjustButton.dataset.inventoryAdjustIntent || "add").trim();

        if (!itemId) {
          return;
        }

        adminState.selectedInventoryItemId = itemId;
        adminState.actionMessage = "";
        adminState.inventoryDrawer = "move";
        adminState.inventoryMove = { itemId, mode: intent === "remove" ? "remove" : "add", amount: "1", expirationDate: "" };
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        window.setTimeout(() => {
          document.querySelector("[data-inv-amount]")?.select();
        }, 0);
        return;
      }

      const promotionToggleButton = event.target.closest("[data-promotion-toggle]");

      if (promotionToggleButton) {
        const promotionId = String(promotionToggleButton.dataset.promotionToggle || "").trim();
        const isEnabled = String(promotionToggleButton.dataset.promotionEnabled || "").trim() === "true";

        if (!promotionId) {
          return;
        }

        void togglePromotionStatus({
          id: promotionId,
          isEnabled,
        });
        return;
      }

      const promotionDeleteButton = event.target.closest("[data-promotion-delete]");

      if (promotionDeleteButton) {
        const promotionId = String(promotionDeleteButton.dataset.promotionDelete || "").trim();
        const selectedPromotion = getPromotionsSnapshot().promotions.find(
          (promotion) => promotion.id === promotionId
        );

        if (!promotionId) {
          return;
        }

        if (
          !window.confirm(
            `Remover a promoção ${selectedPromotion?.internalName || "selecionada"}? Esta ação não pode ser desfeita.`
          )
        ) {
          return;
        }

        void removePromotion({ id: promotionId });
        return;
      }

      const reviewSelectButton = event.target.closest("[data-review-select]");

      if (reviewSelectButton) {
        const reviewId = String(reviewSelectButton.dataset.reviewSelect || "").trim();
        adminState.selectedReviewId = reviewId;
        // "Detalhes" abre e fecha os dados do pedido e do telefone no próprio cartão.
        if (reviewSelectButton.hasAttribute("data-review-details-toggle")) {
          adminState.reviewDetailsOpenId = adminState.reviewDetailsOpenId === reviewId ? "" : reviewId;
        }
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const reviewVisibilityButton = event.target.closest("[data-review-visibility]");

      if (reviewVisibilityButton) {
        const reviewId = String(reviewVisibilityButton.dataset.reviewVisibility || "").trim();
        const nextVisibility = String(
          reviewVisibilityButton.dataset.reviewNextVisibility || ""
        ).trim();

        if (!reviewId) {
          return;
        }

        void updateReviewVisibility({
          id: reviewId,
          visibilityState: nextVisibility || "hidden",
        });
        return;
      }

      const reviewDeleteButton = event.target.closest("[data-review-delete]");

      if (reviewDeleteButton) {
        const reviewId = String(reviewDeleteButton.dataset.reviewDelete || "").trim();
        const selectedReview = getReviewsSnapshot().reviews.find((review) => review.id === reviewId);

        if (!reviewId) {
          return;
        }

        if (
          !window.confirm(
            `Remover a avaliação de ${selectedReview?.customerName || "cliente"}? Esta ação não pode ser desfeita.`
          )
        ) {
          return;
        }

        void removeReview({ id: reviewId });
      }
    });

    moduleRoot.addEventListener("change", (event) => {
      const restaurantSettingsField = event.target.closest("[data-restaurant-settings-field]");

      if (restaurantSettingsField && event.target.closest("[data-restaurant-settings-root]")) {
        syncRestaurantSettingsDraftFromDom();
        refreshRestaurantSettingsAppearancePreview();
        return;
      }

      const scheduledFilterField = event.target.closest("[data-scheduled-filter]");
      const userFilterField = event.target.closest("[data-user-filter]");
      const userPageSizeField = event.target.closest("[data-user-page-size]");

      const userTypeField = event.target.closest('[data-user-form] select[name="userType"]');
      const userScopeField = event.target.closest('[data-user-form] input[name="userScope"]');

      if (userFilterField) {
        const filterKey = String(userFilterField.dataset.userFilter || "").trim();

        if (["restaurant", "profile", "status"].includes(filterKey)) {
          adminState.userFilters = {
            ...adminState.userFilters,
            [filterKey]: String(userFilterField.value || "").trim(),
          };
          adminState.userPage = 1;
          syncSelectionForActiveSection();
          renderModuleContent();
          renderOrderDetails();
          updateSidebarMeta();
        }

        return;
      }

      if (userPageSizeField) {
        const nextPageSize = Number(userPageSizeField.value || adminState.userPageSize || 10);

        if (USER_PAGE_SIZE_OPTIONS.includes(nextPageSize)) {
          adminState.userPageSize = nextPageSize;
          adminState.userPage = 1;
          renderModuleContent();
          renderOrderDetails();
          updateSidebarMeta();
        }

        return;
      }

      if (userTypeField || userScopeField) {
        const userForm = (userTypeField || userScopeField).closest("[data-user-form]");
        const currentPayload = readAdminUserFormPayload(userForm);
        const users = Array.isArray(getUsersSnapshot().users) ? getUsersSnapshot().users : [];
        const existingIndex = users.findIndex((user) => user.login === currentPayload.login);
        const normalizedScope = normalizeAdminUserScope(currentPayload.userScope, currentPayload.userType);
        const normalizedType =
          normalizedScope === "SYSTEM" && !SYSTEM_USER_TYPE_SET.has(currentPayload.userType)
            ? getManageableSystemUserTypesForActor()[0] || "VENDEDOR"
            : normalizedScope === "RESTAURANT" && !RESTAURANT_USER_TYPE_SET.has(currentPayload.userType)
              ? isSystemAdminActor() && canManageRestaurantUsers()
                ? "OWNER"
                : "GERENTE"
              : currentPayload.userType;
        const nextUser = {
          ...(existingIndex === -1 ? getBlankAdminUser() : users[existingIndex]),
          ...currentPayload,
          userScope: normalizedScope,
          platformScope: normalizedScope === "SYSTEM",
          userType: normalizedType,
          tipo_usuario: normalizedType,
          restaurantKey: normalizedScope === "SYSTEM" ? "" : currentPayload.restaurantKey,
        };

        if (adminState.selectedUserLogin === NEW_ADMIN_USER_LOGIN || existingIndex === -1) {
          adminState.selectedUserLogin = NEW_ADMIN_USER_LOGIN;
          adminState.userDraft = nextUser;
          renderModuleContent();
          return;
        }

        adminState.usersSnapshot = {
          ...getUsersSnapshot(),
          users: users.map((user, index) => (index === existingIndex ? nextUser : user)),
        };
        renderModuleContent();
        return;
      }

      if (scheduledFilterField) {
        const filterKey = String(scheduledFilterField.dataset.scheduledFilter || "").trim();

        if (!filterKey) {
          return;
        }

        adminState.scheduledFilters = {
          ...adminState.scheduledFilters,
          [filterKey]: String(scheduledFilterField.value || "").trim(),
        };

        void loadScheduledOrders({ preserveSelection: false });
        return;
      }

      const menuFilterField = event.target.closest("[data-menu-filter]");

      if (menuFilterField) {
        const filterKey = String(menuFilterField.dataset.menuFilter || "").trim();

        if (!filterKey) {
          return;
        }

        adminState.menuFilters = {
          ...adminState.menuFilters,
          [filterKey]: String(menuFilterField.value || "").trim(),
        };

        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const menuImageUpload = event.target.closest("[data-menu-image-upload]");

      if (menuImageUpload) {
        const menuImageForm = menuImageUpload.closest("form");
        const imageField = menuImageForm?.elements?.image;
        const selectedFile = menuImageUpload.files?.[0] || null;

        if (!imageField || !menuImageForm || !selectedFile) {
          return;
        }

        void (async () => {
          try {
            menuImageForm.dataset.pendingImage = await readAdminFileAsDataUrl(selectedFile);
            imageField.value = "";
          } catch (error) {
            adminState.actionMessage = error.message || "Não foi possível carregar a imagem escolhida.";
            adminState.actionTone = "error";
            renderOrderDetails();
            updateSidebarMeta();
          }
        })();

        return;
      }

      const promotionFilterField = event.target.closest("[data-promotion-filter]");

      if (promotionFilterField) {
        const filterKey = String(promotionFilterField.dataset.promotionFilter || "").trim();

        if (!filterKey) {
          return;
        }

        adminState.promotionsFilters = {
          ...adminState.promotionsFilters,
          [filterKey]: String(promotionFilterField.value || "").trim(),
        };
        syncSelectionForActiveSection();
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const reviewFilterField = event.target.closest("[data-review-filter]");

      if (reviewFilterField) {
        const filterKey = String(reviewFilterField.dataset.reviewFilter || "").trim();

        if (!filterKey) {
          return;
        }

        adminState.reviewsFilters = {
          ...adminState.reviewsFilters,
          [filterKey]: String(reviewFilterField.value || "").trim(),
        };
        syncSelectionForActiveSection();
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const promotionFormToggleField = event.target.closest("[data-promotion-form-toggle]");

      if (promotionFormToggleField) {
        syncPromotionFormVisibility(promotionFormToggleField.closest("[data-promotion-form]"));
        return;
      }

      const metricsFilterField = event.target.closest("[data-metrics-filter]");

      const financeFilterField = event.target.closest("[data-finance-filter]");

      if (financeFilterField) {
        const filterKey = String(financeFilterField.dataset.financeFilter || "").trim();

        if (!filterKey) {
          return;
        }

        adminState.financeFilters = {
          ...adminState.financeFilters,
          period: "custom",
          [filterKey]: String(financeFilterField.value || "").trim(),
        };

        void loadFinance();
        return;
      }

      const financeTableFilterField = event.target.closest("[data-finance-table-filter]");

      if (financeTableFilterField) {
        const filterKey = String(financeTableFilterField.dataset.financeTableFilter || "").trim();

        if (!filterKey) {
          return;
        }

        adminState.financeTableFilters = {
          ...adminState.financeTableFilters,
          [filterKey]: String(financeTableFilterField.value || "").trim(),
        };
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      if (metricsFilterField) {
        const filterKey = String(metricsFilterField.dataset.metricsFilter || "").trim();

        if (!filterKey) {
          return;
        }

        adminState.metricsFilters = {
          ...adminState.metricsFilters,
          ...(filterKey === "startDate" || filterKey === "endDate" ? { period: "custom" } : {}),
          [filterKey]: String(metricsFilterField.value || "").trim(),
        };

        void loadMetrics();
        return;
      }

      const inventoryFilterField = event.target.closest("[data-inventory-filter]");

      if (inventoryFilterField) {
        const filterKey = String(inventoryFilterField.dataset.inventoryFilter || "").trim();

        if (!filterKey) {
          return;
        }

        adminState.inventoryFilters = {
          ...adminState.inventoryFilters,
          [filterKey]: String(inventoryFilterField.value || "").trim(),
        };
        syncSelectionForActiveSection();
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const customerFilterField = event.target.closest("[data-customer-filter]");

      if (customerFilterField) {
        const filterKey = String(customerFilterField.dataset.customerFilter || "").trim();

        if (!filterKey) {
          return;
        }

        adminState.customerFilters = {
          ...adminState.customerFilters,
          [filterKey]: String(customerFilterField.value || "").trim(),
        };
        syncSelectionForActiveSection();
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      const auditFilterField = event.target.closest("[data-audit-filter]");

      if (!auditFilterField) {
        return;
      }

      const filterKey = String(auditFilterField.dataset.auditFilter || "").trim();

      if (!filterKey) {
        return;
      }

      adminState.auditFilters = {
        ...adminState.auditFilters,
        [filterKey]:
          filterKey === "limit"
            ? Number(auditFilterField.value || adminState.auditFilters.limit || 60)
            : String(auditFilterField.value || "").trim(),
      };

      void loadAuditLog({ preserveSelection: false });
    });

    moduleRoot.addEventListener("submit", (event) => {
      const userForm = event.target.closest("[data-user-form]");

      if (userForm) {
        event.preventDefault();
        void saveAdminUserSettings(userForm);
        return;
      }

      const financeClosingForm = event.target.closest("[data-finance-closing-form]");

      if (financeClosingForm) {
        event.preventDefault();
        void saveFinanceClosing(financeClosingForm);
        return;
      }

      const promotionForm = event.target.closest("[data-promotion-form]");

      if (promotionForm) {
        event.preventDefault();
        const formData = new FormData(promotionForm);
        const scopeType = String(formData.get("scopeType") || "item").trim();
        const pricingType = String(formData.get("pricingType") || "fixed_price").trim();
        const payload = {
          id: String(formData.get("id") || "").trim(),
          internalName: String(formData.get("internalName") || "").trim(),
          scopeType,
          targetValue:
            scopeType === "category"
              ? String(formData.get("category") || "").trim()
              : String(formData.get("itemId") || "").trim(),
          pricingType,
          fixedPrice:
            pricingType === "fixed_price" ? normalizeDecimalInput(formData.get("fixedPrice")) : "",
          discountPercent:
            pricingType === "percent_discount"
              ? normalizeDecimalInput(formData.get("discountPercent"))
              : "",
          startsAt: String(formData.get("startsAt") || "").trim(),
          endsAt: String(formData.get("endsAt") || "").trim(),
          isEnabled: formData.get("isEnabled") === "on",
        };

        void savePromotionSettings(payload);
        return;
      }

      const menuSectionForm = event.target.closest("[data-menu-section-form]");

      if (menuSectionForm) {
        event.preventDefault();
        const formData = new FormData(menuSectionForm);
        const sectionId = String(formData.get("sectionId") || "").trim();
        const intent = String(event.submitter?.value || "save-section").trim();
        const busyKey = getMenuBusyKey("section", sectionId || "new");

        if (intent === "delete-section") {
          void runCatalogMutation({
            action: "delete-section",
            payload: { sectionId },
            busyKey,
            successMessage: "Categoria removida com sucesso.",
            errorMessage: "Não foi possível remover esta categoria.",
          });
          return;
        }

        void runCatalogMutation({
          action: "save-section",
          payload: {
            sectionId,
            title: String(formData.get("title") || "").trim(),
            kicker: String(formData.get("kicker") || "").trim(),
            description: String(formData.get("description") || "").trim(),
          },
          busyKey,
          successMessage: "Categoria salva com sucesso.",
          errorMessage: "Não foi possível salvar esta categoria.",
        });
        return;
      }

      const menuItemForm = event.target.closest("[data-menu-item-form]");

      if (!menuItemForm) {
        return;
      }

      event.preventDefault();
      const formData = new FormData(menuItemForm);
      const intent = String(event.submitter?.value || "save-item").trim();
      const itemId = String(formData.get("itemId") || "").trim();
      const sectionId = String(formData.get("sectionId") || "").trim();
      const busyKey = getMenuBusyKey("item", itemId || `new-${sectionId}`);
      const imageValue = String(formData.get("image") || "").trim() || String(menuItemForm.dataset.pendingImage || "").trim();
      const featuredItemIds = getMenuFeaturedItemIds();
      const isAlreadyHighlighted = itemId ? featuredItemIds.includes(itemId) : false;
      const wantsHighlight = formData.get("isHighlighted") === "on";

      if (wantsHighlight && !isAlreadyHighlighted && featuredItemIds.length >= MENU_HOME_HIGHLIGHT_LIMIT) {
        adminState.actionMessage = `Limite de ${MENU_HOME_HIGHLIGHT_LIMIT} destaques atingido. Remova um destaque atual antes de incluir outro prato na home.`;
        adminState.actionTone = "error";
        renderModuleContent();
        renderOrderDetails();
        updateSidebarMeta();
        return;
      }

      if (intent === "delete-item") {
        void runCatalogMutation({
          action: "delete-item",
          payload: { itemId },
          busyKey,
          successMessage: "Prato removido com sucesso.",
          errorMessage: "Não foi possível remover este prato.",
        });
        return;
      }

      // Depois de salvar, a lista é redesenhada e o prato pode mudar de lugar:
      // a tela volta até ele.
      adminState.menuScrollToKey = itemId ? `item:${itemId}` : "";
      void runCatalogMutation({
        action: "save-item",
        payload: {
          itemId,
          sectionId,
          name: String(formData.get("name") || "").trim(),
          category: String(formData.get("category") || "").trim(),
          description: String(formData.get("description") || "").trim(),
          detail: String(formData.get("detail") || "").trim(),
          badge: String(formData.get("badge") || "").trim(),
          price: normalizeDecimalInput(formData.get("price")),
          availabilityState: String(formData.get("availabilityState") || "").trim(),
          isHighlighted: wantsHighlight,
          ...(imageValue ? { image: imageValue } : {}),
        },
        busyKey,
        successMessage: "Prato salvo com sucesso.",
        errorMessage: "Não foi possível salvar este prato.",
      });
    });

    moduleRoot.addEventListener("input", (event) => {
      const restaurantSettingsField = event.target.closest("[data-restaurant-settings-field]");

      if (restaurantSettingsField && event.target.closest("[data-restaurant-settings-root]")) {
        syncRestaurantSettingsDraftFromDom();
        refreshRestaurantSettingsAppearancePreview();
        return;
      }

      const metricsFilterField = event.target.closest("[data-metrics-filter]");

      if (
        metricsFilterField &&
        (metricsFilterField.dataset.metricsFilter === "startDate" ||
          metricsFilterField.dataset.metricsFilter === "endDate")
      ) {
        const filterKey = String(metricsFilterField.dataset.metricsFilter || "").trim();

        adminState.metricsFilters = {
          ...adminState.metricsFilters,
          period: "custom",
          [filterKey]: String(metricsFilterField.value || "").trim(),
        };

        return;
      }

      const auditFilterField = event.target.closest("[data-audit-filter]");

      if (!auditFilterField || auditFilterField.dataset.auditFilter !== "orderQuery") {
        return;
      }

      adminState.auditFilters = {
        ...adminState.auditFilters,
        orderQuery: String(auditFilterField.value || "").trim(),
      };

      void loadAuditLog({ preserveSelection: false, silent: true });
    });
  }

  if (boardModalRoot) {
    boardModalRoot.addEventListener("click", (event) => {
      const boardModalOrderButton = event.target.closest("[data-board-modal-order-select]");

      if (boardModalOrderButton) {
        const orderId = String(boardModalOrderButton.dataset.boardModalOrderSelect || "").trim();

        if (!orderId) {
          return;
        }

        closeBoardColumnModal();
        adminState.actionMessage = "";

        if (orderId === adminState.selectedOrderId) {
          renderOrderDetails();
          return;
        }

        void loadOrderDetails(orderId);
        return;
      }

      if (event.target.closest("[data-admin-board-modal-close]")) {
        closeBoardColumnModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && adminState.dashboardRevenueMenuOpen) {
      adminState.dashboardRevenueMenuOpen = false;
      renderModuleContent();
      return;
    }

    if (event.key !== "Escape" || !adminState.expandedBoardColumnKey) {
      return;
    }

    closeBoardColumnModal();
  });

  if (detailRoot) {
    detailRoot.addEventListener("submit", (event) => {
      const customerNotesForm = event.target.closest("[data-customer-notes-form]");

      if (customerNotesForm) {
        event.preventDefault();
        const formData = new FormData(customerNotesForm);
        const customer = getSelectedCustomerCrmRecord();

        void saveCustomerProfile({
          customerKey: String(formData.get("customerKey") || customer?.customerKey || "").trim(),
          notes: String(formData.get("notes") || "").trim(),
          tags: customer?.tags || [],
        });
        return;
      }

      const inventoryItemForm = event.target.closest("[data-inventory-item-form]");

      if (inventoryItemForm) {
        event.preventDefault();
        void saveInventoryItem(inventoryItemForm);
        return;
      }

      const inventoryAdjustForm = event.target.closest("[data-inventory-adjust-form]");

      if (inventoryAdjustForm) {
        event.preventDefault();
        void adjustInventoryStock(inventoryAdjustForm);
      }
    });

    detailRoot.addEventListener("click", (event) => {
      const customerTagButton = event.target.closest("[data-customer-tag-toggle]");

      if (customerTagButton) {
        const tag = String(customerTagButton.dataset.customerTagToggle || "").trim().toLowerCase();
        const customer = getSelectedCustomerCrmRecord();

        if (!tag || !customer) {
          return;
        }

        const currentTags = normalizeCustomerTags(customer.tags || []);
        const nextTags = currentTags.includes(tag)
          ? currentTags.filter((entry) => entry !== tag)
          : [...currentTags, tag];

        void saveCustomerProfile({
          customerKey: customer.customerKey,
          notes: getCustomerNotesDraftFromDom(),
          tags: nextTags,
        });
        return;
      }

      const orderSelectButton = event.target.closest("[data-order-select]");

      if (orderSelectButton) {
        const orderId = String(orderSelectButton.dataset.orderSelect || "").trim();

        if (!orderId) {
          return;
        }

        adminState.activeSection = "orders";
        renderSectionChrome();
        renderSidebarNav();
        renderDashboardStats();
        renderModuleContent();
        updateSidebarMeta();
        void loadOrderDetails(orderId);
        return;
      }

      const actionButton = event.target.closest("[data-order-action]");

      if (!actionButton) {
        return;
      }

      const orderId = String(actionButton.dataset.orderAction || "").trim();
      const nextStatus = String(actionButton.dataset.nextStatus || "").trim();
      const note = String(actionButton.dataset.actionNote || "").trim();

      if (!orderId || !nextStatus) {
        return;
      }

      // Cancelar sempre pede confirmação (painel de detalhes).
      if (nextStatus === "Cancelado" && !window.confirm("Cancelar este pedido? O cliente deixa de vê-lo em andamento.")) {
        return;
      }

      void updateOrderStatus(orderId, nextStatus, note);
    });
  }

  void (async () => {
    if (await loadInitialAdminSession()) {
      initPresenceControl();
      // Conta bancária obrigatória: carrega a configuração de pagamento
      // (mostra o aviso no topo enquanto não estiver cadastrada).
      if (adminState.isRestaurantUser) void loadPaymentSettings();
      await loadActiveAdminSection({ preserveSelection: false });
    }
  })();
  // Recarga periódica da tela: pausa quando o Gestor não está visível (aba
  // escondida, janela minimizada, outro módulo aberto no app) e recarrega na
  // hora ao voltar. O aviso de pedido novo (pollOrderAlerts) continua rodando.
  let lastSectionRefreshAt = Date.now();
  const refreshActiveSection = () => {
    lastSectionRefreshAt = Date.now();
    void loadActiveAdminSection({ preserveSelection: true });
  };
  window.setInterval(() => {
    if (document.hidden) return;
    refreshActiveSection();
  }, ADMIN_DASHBOARD_REFRESH_MS);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Date.now() - lastSectionRefreshAt >= ADMIN_DASHBOARD_REFRESH_MS) {
      refreshActiveSection();
    }
  });
  // Alertas sonoros em qualquer tela do Gestor.
  syncOrderAlertBanner();
  window.setInterval(() => {
    void pollOrderAlerts();
  }, 10000);
};

const initLoginPage = async () => {
  const form = document.querySelector("[data-admin-login-form]");
  const submitButton = document.querySelector("[data-admin-login-submit]");
  const feedbackNode = document.querySelector("[data-admin-login-feedback]");
  const restaurantSelection = document.querySelector(
    "[data-restaurant-selection]"
  );

  if (!form) {
    return;
  }

  const nextField = form.elements.namedItem("next");
  // Guarda o rótulo original (pode ter ícone) para restaurar depois de "Entrando...".
  const submitLabel = submitButton ? submitButton.innerHTML : "";

  if (nextField) {
    nextField.value = getSafeAdminRedirect();
  }

  const performLogin = async (restaurantKey = "") => {
    const formData = new FormData(form);
    const identifier = String(formData.get("identifier") || "").trim();
    const password = String(formData.get("password") || "");
    const next = String(formData.get("next") || "/admin/");

    if (!identifier || !password) {
      setFeedback(feedbackNode, "Preencha login e senha para continuar.");
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Entrando...";
    }

    setFeedback(feedbackNode, "");

    try {
      const payload = await fetchJson("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({
          identifier,
          password,
          next,
          ...(restaurantKey ? { restaurantKey } : {}),
        }),
      });

      setFeedback(feedbackNode, "Login validado. Abrindo painel...", "success");
      window.location.replace(payload.redirectTo || "/admin/");
    } catch (error) {
      const restaurants = Array.isArray(error?.payload?.details?.restaurants)
        ? error.payload.details.restaurants
        : [];
      if (
        error.errorCode === "restaurant_selection_required" &&
        restaurantSelection &&
        restaurants.length
      ) {
        restaurantSelection.hidden = false;
        restaurantSelection.innerHTML = `
          <strong>Selecione o estabelecimento</strong>
          <div>
            ${restaurants
              .map(
                (restaurant) => `
                  <button type="button" class="admin-button admin-button-secondary"
                    data-restaurant-login="${escapeHtml(
                      restaurant.restaurantKey
                    )}">
                    ${escapeHtml(restaurant.restaurantKey)}
                    <small>${escapeHtml(restaurant.role || "Membro")}</small>
                  </button>
                `
              )
              .join("")}
          </div>
        `;
      }
      setFeedback(feedbackNode, formatAdminLoginError(error));
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = submitLabel;
      }
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (restaurantSelection) {
      restaurantSelection.hidden = true;
      restaurantSelection.innerHTML = "";
    }
    await performLogin();
  };

  form.addEventListener("submit", handleSubmit);
  restaurantSelection?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-restaurant-login]");
    if (!button) return;
    void performLogin(button.dataset.restaurantLogin || "");
  });

  try {
    const session = await fetchJson("/api/admin/session");

    if (session.authenticated) {
      window.location.href = getSafeAdminRedirect();
    }
  } catch (error) {
    setFeedback(feedbackNode, formatAdminLoginError(error));
  }
};

const syncAdminStaticBranding = () => {
  const page = document.body.dataset.adminPage;

  if (page === "login") {
    document.title = ADMIN_BRANDING.loginTitle || "Login | INOVAS Food";
    const eyebrow = document.querySelector(".admin-login-hero .admin-eyebrow");
    const headline = document.querySelector(".admin-login-hero h1");
    const loginInput = document.querySelector('[data-admin-login-form] input[name="identifier"]');

    if (eyebrow) {
      eyebrow.textContent = ADMIN_BRANDING.privateAreaLabel || "Área privada";
    }

    if (headline) {
      headline.textContent =
        ADMIN_BRANDING.loginHeadline || "Gestor web administrativo INOVAS Food";
    }

    if (loginInput && !loginInput.hasAttribute("data-placeholder-fixed")) {
      loginInput.placeholder =
        ADMIN_BRANDING.loginPlaceholder || "seuemail@exemplo.com";
    }

    return;
  }

  if (page === "dashboard") {
    document.title = ADMIN_BRANDING.indexTitle || "Gestor | INOVAS Food";
    const logo = document.querySelector(".admin-brand-logo");
    const eyebrow = document.querySelector(".admin-brand-copy .admin-eyebrow");
    const title = document.querySelector(".admin-brand-copy strong");
    const subtitle = document.querySelector(".admin-brand-copy small");

    if (logo) {
      logo.src = resolveAdminAssetUrl(
        ADMIN_ASSETS.adminSidebarLogo || "../assets/inovas-food-logo-menu.png"
      );
      logo.alt = ADMIN_BRANDING.sidebarTitle || "INOVAS Food";
    }

    if (eyebrow) {
      eyebrow.textContent = ADMIN_BRANDING.sidebarEyebrow || "INOVAS Food";
    }

    if (title) {
      title.textContent = ADMIN_BRANDING.sidebarTitle || "Painel Operacional";
    }

    if (subtitle) {
      subtitle.textContent = ADMIN_BRANDING.sidebarSubtitle || "Gestor de pedidos";
    }
  }
};

const currentPage = document.body.dataset.adminPage;

syncAdminStaticBranding();
initializeAdminTheme();

if (currentPage === "login") {
  void initLoginPage();
}

if (currentPage === "dashboard") {
  initDashboardPage();
}

// Lembra se a lista de encerrados estava aberta (a tela é redesenhada com frequência).
document.addEventListener(
  "toggle",
  (event) => {
    if (event.target instanceof HTMLElement && event.target.matches("[data-orders-closed]")) {
      adminState.ordersClosedOpen = event.target.open;
    }
  },
  true
);
