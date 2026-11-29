const {
  getAdminAuthConfig,
  getAdminAuthDiagnostics,
  getConfiguredAdminUsers,
  hasAdminAuthConfig,
  normalizeIdentifier,
  serializeAdminLogoutCookie,
} = require("./admin-auth.cjs");
const { requireAdminSession } = require("./admin-request.cjs");
const { buildHttpError, json, parseJsonBody } = require("./http.cjs");
const { chargeAddonMonth } = require("./plan-addon-billing.cjs");
const { runWithDatabaseScope } = require("./tenant-sql.cjs");
const {
  deleteCatalogItem,
  deleteCatalogSection,
  deletePromotion,
  getAdminCatalog,
  getAdminPromotions,
  saveCatalogItem,
  saveCatalogSection,
  savePromotion,
  togglePromotionEnabled,
  updateCatalogItem,
} = require("./catalog-store.cjs");
const {
  getAdminDeliverySettings,
  updateDeliverySettings,
} = require("./delivery-settings-store.cjs");
const {
  getAdminRestaurantSettings,
  updateRestaurantSettings,
} = require("./restaurant-settings-store.cjs");
const { saveFinanceClosing } = require("./finance-store.cjs");
const { getWeeklyStatement, listPayouts } = require("./payout-store.cjs");
const { refundOrderIfPaidOnline } = require("./online-checkout.cjs");
const {
  cancelInvoiceForOrder,
  emitInvoiceForOrder,
  getFiscalReadiness,
  listFiscalOrders,
  runForOrders,
  skipInvoiceForOrder,
  syncInvoiceWithOrderStatus,
  unskipInvoiceForOrder,
} = require("./fiscal-invoices.cjs");
const { listInvoicesForOrder, listRecentInvoices } = require("./fiscal-invoice-store.cjs");
const { normalizeFiscalSettings } = require("./fiscal-settings.cjs");
const { getFiscalEnvironment, getFiscalProvider, isFiscalProviderActive } = require("./fiscal-provider.cjs");
const { getPaymentSettings, savePaymentSettings } = require("./payment-settings.cjs");
const {
  CHANNELS,
  isChannelEnabled,
  listChannelAccounts,
  saveChannelAccount,
  syncChannelStatus,
} = require("./marketplace-channels.cjs");
const { ONLINE_PAYMENT_METHODS } = require("./payment-methods.cjs");
const {
  adjustInventoryStock,
  getAdminInventory,
  getInventoryCostData,
  saveInventoryCostSettings,
  saveInventoryItem,
  saveInventoryRecipe,
} = require("./inventory-store.cjs");
const {
  addDiningTable,
  addDiningTabItem,
  beginDiningTabClosing,
  closeCashRegister,
  confirmDiningPayment,
  getCashRegisterSnapshot,
  listRecentCashClosings,
  openCashRegister,
  openDiningTab,
  removeDiningTabItem,
  recordCashMovement,
  reopenDiningTab,
  sendDiningOrder,
  createCounterOrder,
  updateDiningTabItem,
  updateDiningTabOccupancy,
} = require("./cash-register-store.cjs");
const { runCashOperation } = require("./cash-register-operations.cjs");
const { createLeaseToken } = require("./pdv-lease.cjs");
const { PAUSE_OPTIONS_MINUTES, getPresence, recordPresence, setPause } = require("./restaurant-presence.cjs");
const {
  isPdvAppRequest,
  isPdvAppRequiredFor,
  isWaiterAppCashAction,
  isWaiterAppRequest,
} = require("./pdv-client.cjs");
const {
  getAdminAuditLog,
  getAdminFinance,
  getAdminForecastOrders,
  getAdminMetrics,
  getAdminOrderDetails,
  getAdminOrderList,
  getAdminScheduledOrders,
  updateAdminOrderStatus,
} = require("./order-store.cjs");
const {
  deleteReview,
  getAdminReviews,
  updateReviewVisibility,
} = require("./review-store.cjs");
const { attachReviewOrders } = require("./review-order-link.cjs");
const {
  getAdminCustomers,
  saveAdminCustomerProfile,
} = require("./customer-crm-store.cjs");
const {
  createRestaurantOnboarding,
  getMasterPlatformSnapshot,
  getPlanAccessForAdminModule,
  getRestaurantAccessNotice,
  getRestaurantAddons,
  getRestaurantCommercialAccess,
  resolveRestaurantNameByKey,
  setRestaurantAddon,
  updateRestaurantSubscription,
} = require("./master-platform-store.cjs");
const {
  acceptAdminUserInvitation,
  authenticateAdminUser,
  buildUsersPayload,
  deleteAdminUser,
  getAdminAccessContext,
  resendAdminUserInvitation,
  resetAdminUserPassword,
  saveAdminUser,
  setAdminUserStatus,
  SYSTEM_USER_TYPES,
} = require("./user-permissions.cjs");
const {
  assertTenantContextMatchesSession,
  buildTenantContext,
  getOperationalTenant,
  getRequestTenantContext,
  serializeTenantContext,
} = require("./tenant-context.cjs");
const {
  buildRestaurantPublicDisplayUrl,
  buildRestaurantPublicUrl,
} = require("./restaurant-public-url.cjs");
const { getPlatformUrl } = require("./domain-topology.cjs");
const {
  guardSecurity,
  recordSecurityEvent,
  recordSecurityFailure,
} = require("./security-guardian.cjs");
const {
  createDomainAuthHandler,
} = require("./domain-auth-api.cjs");
const {
  getRequestMetadata,
  requireDirectRestaurantSession,
  requireRestaurantAccess,
  requireSupportContext,
  requireSystemSession,
} = require("./domain-access.cjs");
const { appendAuditEvent } = require("./identity-domain-store.cjs");
const {
  SESSION_AUDIENCES,
  serializeDomainLogoutCookie,
} = require("./domain-sessions.cjs");
const {
  ALL_RESTAURANT_PERMISSIONS,
  LEGACY_RESTAURANT_PERMISSION_MAP,
  assertPermission,
} = require("./access-policy.cjs");

// Suporte "Acesso total" (modo ADMIN): a pessoa da INOVAS entra no Gestor do
// restaurante com as permissões do proprietário. A sessão continua temporária
// e o que ela grava leva o login/nome do usuário do System (não o do dono).
const isFullSupportSession = (session) =>
  session?.audience === SESSION_AUDIENCES.SUPPORT && session.supportMode === "ADMIN";

const buildSupportOwnerSession = (supportSession, accessContext) => ({
  ...accessContext.session,
  ...supportSession,
  login: accessContext.session.login,
  displayName: `${accessContext.session.displayName || accessContext.session.login} (suporte INOVAS)`,
  userType: "OWNER",
  tipo_usuario: "OWNER",
  userScope: "RESTAURANT",
  platformScope: false,
  restaurantRole: "OWNER",
  effectivePermissions: [...ALL_RESTAURANT_PERMISSIONS],
  supportActor: true,
  support: {
    mode: supportSession.supportMode,
    supportSessionId: supportSession.supportSessionId,
    restaurantName: supportSession.restaurantName || "",
    reason: supportSession.reason || "",
    expiresAt: supportSession.expiresAt,
  },
});

const auditSupportWrite = async (req, session) => {
  const method = String(req.method || "GET").toUpperCase();
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return;
  const metadata = getRequestMetadata(req);
  await appendAuditEvent({
    actorIdentityId: session.identityId,
    actorType: "SYSTEM",
    tenantId: session.tenantId,
    restaurantId: session.restaurantId,
    eventType: "SUPPORT_ACTION_PERFORMED",
    result: "SUCCESS",
    reason: session.support?.reason || "",
    requestId: metadata.requestId,
    supportSessionId: session.supportSessionId,
    metadata: {
      method,
      path: String(req.url || "").split("?")[0],
      action: getAdminActionFromRequest(req) || "",
      group: getAdminRouteGroup(req),
    },
  });
};

const systemAuthHandler = createDomainAuthHandler(SESSION_AUDIENCES.SYSTEM);
const restaurantAuthHandler = createDomainAuthHandler(
  SESSION_AUDIENCES.RESTAURANT
);

const ADMIN_AUTH_ACTIONS = new Set(["login", "logout", "session", "accept-invite"]);
const ADMIN_DASHBOARD_ACTIONS = new Set([
  "dashboard",
  "audit",
  "scheduled",
  "metrics",
  "finance",
  "forecast",
]);
const ADMIN_ROUTE_GROUPS = new Set([
  "orders",
  "catalog",
  "promotions",
  "reviews",
  "delivery-settings",
  "settings",
  "finance",
  "inventory",
  "cash-register",
  "customers",
  "users",
  "exports",
  "master",
]);

const translateRestaurantPermissionsForLegacyUi = (
  effectivePermissions,
  fallbackPermissions = {}
) => {
  if (!Array.isArray(effectivePermissions)) {
    return { ...(fallbackPermissions || {}) };
  }
  const effective = new Set(effectivePermissions);
  return Object.fromEntries([
    ...Object.entries(fallbackPermissions || {}),
    [
      "menu_visibility_enforced",
      [...effective].some((permission) =>
        String(permission).startsWith("tenant.navigation.")
      ),
    ],
    ...Object.entries(LEGACY_RESTAURANT_PERMISSION_MAP).map(
      ([legacyPermission, modernPermission]) => [
        legacyPermission,
        effective.has(modernPermission),
      ]
    ),
  ]);
};

const getRequestUrl = (req) => new URL(String(req.url || ""), "http://localhost");

const normalizeActionSegments = (value) =>
  String(value || "")
    .split("/")
    .map((entry) => entry.trim())
    .filter(Boolean);

const getAdminPathSegments = (req) => {
  const requestUrl = getRequestUrl(req);
  const segments = requestUrl.pathname.split("/").filter(Boolean).slice(2);
  const queryAction =
    requestUrl.searchParams.get("action") || requestUrl.searchParams.get("...action");

  if (
    queryAction &&
    (!segments.length || (segments.length === 1 && /^\[\.\.\..+\]$/.test(segments[0])))
  ) {
    return normalizeActionSegments(queryAction);
  }

  return segments;
};

const getAdminActionFromRequest = (req) => {
  const segments = getAdminPathSegments(req);
  return segments[segments.length - 1] || "";
};

const getAdminRouteGroup = (req) => {
  const segments = getAdminPathSegments(req);
  const firstSegment = segments[0] || "dashboard";

  if (firstSegment === "auth" || ADMIN_AUTH_ACTIONS.has(firstSegment)) {
    return "auth";
  }

  if (ADMIN_ROUTE_GROUPS.has(firstSegment)) {
    return firstSegment;
  }

  if (ADMIN_DASHBOARD_ACTIONS.has(firstSegment)) {
    return "dashboard";
  }

  return firstSegment;
};

const buildAdminPayload = (session, extra = {}) => {
  const { tenantContext: extraTenantContext, ...extraPayload } = extra;
  const tenantContext = session.tenantContext || extraTenantContext;
  const userType = session.userType || session.tipo_usuario || "MASTER";
  const normalizedUserType = String(userType || "").trim().toUpperCase();
  const isPlatformAdmin =
    session.platformScope === true || SYSTEM_USER_TYPES.includes(normalizedUserType);
  const restaurantKey = isPlatformAdmin ? "" : session.restaurantKey || "default";

  return {
    login: session.login,
    displayName: session.displayName,
    name: session.displayName,
    userType,
    tipo_usuario: session.tipo_usuario || session.userType || "MASTER",
    status: session.status || "ACTIVE",
    restaurantKey,
    userScope: isPlatformAdmin ? "SYSTEM" : "RESTAURANT",
    platformScope: isPlatformAdmin,
    permissions: session.permissions || {},
    permissionModules: session.permissionModules || [],
    ...(tenantContext ? { tenantContext: serializeTenantContext(tenantContext) } : {}),
    ...extraPayload,
  };
};

const getTenantStoreOptions = (session) => ({
  tenantContext: session?.tenantContext,
});

const buildAdminPayloadWithCommercialAccess = async (session, tenantContext = null) => {
  const userType = String(session.userType || session.tipo_usuario || "").trim().toUpperCase();
  const isPlatformAdmin =
    session.platformScope === true || SYSTEM_USER_TYPES.includes(userType);

  if (isPlatformAdmin) {
    return buildAdminPayload(session, {
      commercialAccess: null,
      planAccess: null,
      ...(tenantContext ? { tenantContext } : {}),
    });
  }

  const restaurantKey = session.restaurantKey || tenantContext?.restaurantKey || "default";
  const commercialAccess = await getRestaurantCommercialAccess(restaurantKey);
  const accessNotice = await getRestaurantAccessNotice(restaurantKey).catch(() => null);
  const restaurantName =
    session.restaurantName ||
    session.restaurant ||
    (await resolveRestaurantNameByKey(restaurantKey));

  return buildAdminPayload(session, {
    restaurantName,
    restaurant: restaurantName,
    commercialAccess,
    planAccess: commercialAccess,
    accessNotice,
    ...(tenantContext ? { tenantContext } : {}),
  });
};

const sendMethodNotAllowed = (res, allow) => {
  res.setHeader("Allow", allow);
  return json(res, 405, {
    error: "Metodo nao permitido.",
    errorCode: "method_not_allowed",
  });
};

const sendSecurityGuardianError = (res, error) => {
  if (error?.retryAfterSeconds) {
    res.setHeader("Retry-After", String(error.retryAfterSeconds));
  }

  return json(res, Number(error?.statusCode || 403), {
    error: error?.publicMessage || "Acesso negado.",
    errorCode: error?.errorCode || "security_access_denied",
    featureKey: error?.featureKey || undefined,
    planKey: error?.planKey || undefined,
    reason: error?.reason || undefined,
  });
};

const sendMasterOnboardingError = (res, error) => {
  const statusCode = Number(error?.statusCode || 500);
  const stableCode =
    statusCode >= 500
      ? "restaurant_onboarding_error"
      : error?.errorCode || "restaurant_onboarding_error";
  const message =
    statusCode >= 500
      ? "Não foi possível cadastrar o restaurante."
      : error?.publicMessage || error?.message || "Não foi possível cadastrar o restaurante.";

  return json(res, statusCode, {
    ok: false,
    error: stableCode,
    errorCode: stableCode,
    message,
  });
};

const getSafeRedirectPath = (value) => {
  const candidate = String(value || "").trim();

  if (!candidate.startsWith("/admin")) {
    return "/admin/";
  }

  return candidate;
};

const hasPersistentAdminUserStore = () =>
  Boolean(String(process.env.DATABASE_URL || "").trim());

const runCapturedDomainHandler = async (handler, req) => {
  const captured = {
    statusCode: 200,
    headers: {},
    payload: null,
  };
  const response = {
    setHeader(name, value) {
      captured.headers[name] = value;
    },
    status(statusCode) {
      captured.statusCode = statusCode;
      return this;
    },
    json(payload) {
      captured.payload = payload;
      return payload;
    },
  };
  await handler(req, response);
  return captured;
};

const handleAdminLogin = async (req, res) => {
  if (req.method !== "POST") {
    return sendMethodNotAllowed(res, "POST");
  }

  const configuredUsers = getConfiguredAdminUsers();
  const authConfig = getAdminAuthConfig();
  const hasConfiguredAccess =
    Boolean(authConfig.sessionSecret) &&
    (hasAdminAuthConfig() || hasPersistentAdminUserStore());

  if (!hasConfiguredAccess) {
    const diagnostics = getAdminAuthDiagnostics();
    return json(res, 503, {
      error: "O login administrativo ainda nao foi configurado no servidor.",
      errorCode: "admin_not_configured",
      missingRequirements: diagnostics.missingRequirements,
      configurationIssues: diagnostics.configurationIssues,
      acceptedEnvNames: diagnostics.acceptedEnvNames,
    });
  }

  const payload = parseJsonBody(req.body, { strict: true });
  const identifier = normalizeIdentifier(payload.identifier);
  const password = String(payload.password || "");

  if (!identifier || !password) {
    recordSecurityFailure(req, {
      routeType: "admin-auth",
      action: "login",
      reason: "missing_credentials",
      userKey: identifier,
    });
    return json(res, 400, {
      error: "Login e senha sao obrigatorios.",
      errorCode: "missing_credentials",
    });
  }

  let authenticatedAdmin = null;

  try {
    authenticatedAdmin = await runWithDatabaseScope(
      {
        audience: "authentication",
        login: identifier,
      },
      () => authenticateAdminUser(identifier, password, configuredUsers)
    );
  } catch (error) {
    recordSecurityFailure(req, {
      routeType: "admin-auth",
      action: "login",
      reason: error?.errorCode || "admin_login_error",
      userKey: identifier,
    });
    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || "Nao foi possivel autenticar o usuario.",
      errorCode: error?.errorCode || "admin_login_error",
    });
  }

  if (!authenticatedAdmin) {
    recordSecurityFailure(req, {
      routeType: "admin-auth",
      action: "login",
      reason: "invalid_credentials",
      userKey: identifier,
    });
    return json(res, 401, {
      error: "Login ou senha invalidos.",
      errorCode: "invalid_credentials",
    });
  }

  const audience =
    String(authenticatedAdmin.userScope || "").trim().toUpperCase() === "SYSTEM"
      ? SESSION_AUDIENCES.SYSTEM
      : SESSION_AUDIENCES.RESTAURANT;
  req.query = {
    ...(req.query || {}),
    action: "login",
  };
  req.domainSecurityValidated = true;
  const captured = await runCapturedDomainHandler(
    audience === SESSION_AUDIENCES.SYSTEM
      ? systemAuthHandler
      : restaurantAuthHandler,
    req
  );

  if (captured.statusCode >= 400 || captured.payload?.success !== true) {
    const domainError = captured.payload?.error || {};
    return json(res, captured.statusCode, {
      error:
        domainError.message ||
        "Não foi possível criar a sessão de domínio.",
      errorCode:
        domainError.code || "domain_session_creation_failed",
      details: domainError.details || undefined,
      selectionRequired:
        domainError.code === "restaurant_selection_required",
    });
  }

  const domainSession = captured.payload.data.session;
  let tenantContext = null;
  let adminPayload = null;

  // Erro aqui não pode escapar: sem tratamento a Vercel respondia um objeto e a
  // tela de login mostrava "[object Object]".
  try {
    tenantContext =
      audience === SESSION_AUDIENCES.RESTAURANT
        ? await getRequestTenantContext(req, {
            authenticatedSession: domainSession,
          })
        : null;
    adminPayload = await buildAdminPayloadWithCommercialAccess(
      authenticatedAdmin,
      tenantContext
    );
  } catch (error) {
    const statusCode = Number(error?.statusCode || 500);
    console.error("[admin-login] contexto do restaurante", {
      errorCode: error?.errorCode || error?.code || "",
      message: error instanceof Error ? error.message : "Unknown error",
    });
    return json(res, statusCode >= 400 && statusCode < 600 ? statusCode : 500, {
      error:
        statusCode >= 500
          ? "Não foi possível abrir o restaurante agora. Tente novamente em instantes."
          : error?.message || "Não foi possível abrir o restaurante desta conta.",
      errorCode: error?.errorCode || "admin_login_tenant_error",
    });
  }

  return json(
    res,
    200,
    {
      ok: true,
      redirectTo:
        audience === SESSION_AUDIENCES.SYSTEM
          ? "/system"
          : getSafeRedirectPath(payload.next),
      admin: adminPayload,
    },
    {
      "Set-Cookie": captured.headers["Set-Cookie"],
    }
  );
};

const handleAdminLogout = async (req, res) => {
  if (!["POST", "GET"].includes(req.method)) {
    return sendMethodNotAllowed(res, "GET, POST");
  }

  req.query = {
    ...(req.query || {}),
    action: "logout",
  };
  const systemLogout = await runCapturedDomainHandler(systemAuthHandler, req);
  const restaurantLogout = await runCapturedDomainHandler(
    restaurantAuthHandler,
    req
  );
  const cookies = [
    systemLogout.headers["Set-Cookie"],
    restaurantLogout.headers["Set-Cookie"],
    serializeDomainLogoutCookie(SESSION_AUDIENCES.SUPPORT, req),
    serializeAdminLogoutCookie(req),
  ].flat().filter(Boolean);

  return json(
    res,
    200,
    {
      ok: true,
    },
    {
      "Set-Cookie": cookies,
    }
  );
};

const handleAdminSession = async (req, res) => {
  if (req.method !== "GET") {
    return sendMethodNotAllowed(res, "GET");
  }

  const configuredUsers = getConfiguredAdminUsers();
  const authConfig = getAdminAuthConfig();
  const hasConfiguredAccess =
    Boolean(authConfig.sessionSecret) &&
    (hasAdminAuthConfig() || hasPersistentAdminUserStore());

  if (!hasConfiguredAccess) {
    const diagnostics = getAdminAuthDiagnostics();
    return json(res, 503, {
      authenticated: false,
      configured: false,
      error: "O login administrativo ainda nao foi configurado no servidor.",
      errorCode: "admin_not_configured",
      missingRequirements: diagnostics.missingRequirements,
      configurationIssues: diagnostics.configurationIssues,
      acceptedEnvNames: diagnostics.acceptedEnvNames,
    });
  }

  try {
    // Suporte "Acesso total" aberto: o Gestor abre o restaurante do suporte.
    const supportContext = await requireSupportContext(req).catch(() => null);
    if (isFullSupportSession(supportContext)) {
      const supportAccess = await getAdminAccessContext(supportContext, [], configuredUsers);
      const supportTenantContext = await getRequestTenantContext(req, {
        authenticatedSession: supportContext,
      });
      const ownerSession = buildSupportOwnerSession(supportContext, supportAccess);
      const scopedSupportSession = {
        ...ownerSession,
        permissions: translateRestaurantPermissionsForLegacyUi(ownerSession.effectivePermissions, {}),
        tenantContext: supportTenantContext,
      };
      return json(res, 200, {
        authenticated: true,
        configured: true,
        admin: {
          ...(await buildAdminPayloadWithCommercialAccess(scopedSupportSession, supportTenantContext)),
          support: ownerSession.support,
        },
        expiresAt: supportContext.expiresAt,
      });
    }

    let domainSession = null;
    try {
      domainSession = await requireSystemSession(req);
    } catch (error) {
      if (error?.errorCode !== "system_session_required") {
        throw error;
      }
    }
    if (!domainSession) {
      domainSession = await requireDirectRestaurantSession(req);
    }
    if (!domainSession) {
      return json(res, 200, {
        authenticated: false,
        configured: true,
      });
    }

    const accessContext = await getAdminAccessContext(
      domainSession,
      [],
      configuredUsers
    );
    const tenantContext =
      domainSession.audience === SESSION_AUDIENCES.RESTAURANT
        ? await getRequestTenantContext(req, {
            authenticatedSession: domainSession,
          })
        : null;
    const scopedSession = {
      ...accessContext.session,
      audience: domainSession.audience,
      identityId: domainSession.identityId,
      sessionId: domainSession.sessionId,
      effectivePermissions: domainSession.effectivePermissions,
      permissions: translateRestaurantPermissionsForLegacyUi(
        domainSession.effectivePermissions,
        accessContext.session.permissions
      ),
      tenantContext,
    };

    return json(res, 200, {
      authenticated: true,
      configured: true,
      admin: await buildAdminPayloadWithCommercialAccess(scopedSession, tenantContext),
      expiresAt: domainSession.expiresAt,
      // Pedidos e Caixa só no app: a tela do navegador mostra "use o app".
      pdvApp: {
        required: isPdvAppRequiredForSession(scopedSession),
        isApp: isPdvAppRequest(req),
      },
    });
  } catch (error) {
    return json(res, Number(error?.statusCode || 403), {
      authenticated: false,
      configured: true,
      error: error?.message || "Sessao administrativa sem permissao.",
      errorCode: error?.errorCode || "admin_session_forbidden",
    });
  }
};

const handleAdminInvitationAcceptance = async (req, res) => {
  if (req.method !== "POST") {
    return sendMethodNotAllowed(res, "POST");
  }

  try {
    const payload = parseJsonBody(req.body, { strict: true });
    const result = await acceptAdminUserInvitation(payload, getConfiguredAdminUsers());

    return json(res, 200, {
      ok: true,
      user: result.user,
      message: result.message,
    });
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      ok: false,
      error:
        Number(error?.statusCode || 500) >= 500
          ? "Nao foi possivel ativar este convite."
          : error?.message || "Convite invalido.",
      errorCode: error?.errorCode || "admin_invitation_error",
    });
  }
};

const handleAdminAuth = async (req, res) => {
  const action = getAdminActionFromRequest(req);

  if (action === "login") {
    return handleAdminLogin(req, res);
  }

  if (action === "logout") {
    return handleAdminLogout(req, res);
  }

  if (action === "session") {
    return handleAdminSession(req, res);
  }

  if (action === "accept-invite") {
    return handleAdminInvitationAcceptance(req, res);
  }

  return json(res, 404, {
    error: "Operacao administrativa de autenticacao nao encontrada.",
    errorCode: "admin_auth_action_not_found",
  });
};

const { buildForecast } = require("./forecast.cjs");
const { assertRestaurantUserSeat } = require("./plan-limits.cjs");

// Previsão inteligente: só leitura, no escopo do restaurante da sessão.
// O estoque é opcional: se falhar, a previsão de vendas segue normal.
const getAdminForecast = async (tenantOptions) => {
  const orders = await getAdminForecastOrders(tenantOptions);
  let costData = { items: [], recipes: [], settings: {}, movements: [] };
  try {
    costData = await getInventoryCostData(tenantOptions);
  } catch (error) {
    costData = { items: [], recipes: [], settings: {}, movements: [] };
  }
  return {
    forecast: buildForecast({
      orders,
      inventoryItems: costData.items,
      recipes: costData.recipes,
      costSettings: costData.settings,
      movements: costData.movements,
      now: new Date(),
    }),
  };
};

const resolveAdminDashboardAction = (req) => {
  const requestUrl = getRequestUrl(req);
  const segments = getAdminPathSegments(req);
  const pathAction = ADMIN_DASHBOARD_ACTIONS.has(segments[0]) ? segments[0] : "";

  return {
    requestUrl,
    action: String(requestUrl.searchParams.get("adminView") || pathAction || "dashboard")
      .trim()
      .toLowerCase(),
  };
};

const resolveDashboardPermission = (req) => {
  const { action } = resolveAdminDashboardAction(req);

  if (action === "audit") {
    return "developer_logs_view";
  }

  if (action === "scheduled") {
    return "orders_view";
  }

  if (action === "metrics" || action === "forecast") {
    return "reports_view";
  }

  if (action === "finance") {
    return "financial_view";
  }

  return "dashboard_view";
};

const resolveAdminRequiredPermissions = (req, group) => {
  const action = getAdminActionFromRequest(req);

  if (group === "auth") {
    return [];
  }

  if (group === "master") {
    return [];
  }

  if (group === "dashboard") {
    return resolveDashboardPermission(req);
  }

  if (group === "orders") {
    return ["status", "invoice-emit", "invoice-cancel", "invoice-skip", "invoice-unskip"].includes(action) ? "orders_edit" : "orders_view";
  }

  if (group === "catalog") {
    if (action === "delete-item" || action === "delete-section") {
      return "catalog_delete";
    }

    if (action === "update") {
      return "catalog_edit";
    }

    if (action === "pizza-builder") {
      return req.method === "GET" ? "catalog_view" : "catalog_edit";
    }

    if (action === "save-item" || action === "save-section") {
      return ["catalog_create", "catalog_edit"];
    }

    return "catalog_view";
  }

  if (group === "promotions") {
    if (action === "delete") {
      return "promotions_delete";
    }

    if (action === "toggle") {
      return "promotions_edit";
    }

    if (action === "save") {
      return ["promotions_create", "promotions_edit"];
    }

    return "promotions_view";
  }

  if (group === "reviews") {
    if (action === "delete") {
      return "reviews_delete";
    }

    if (action === "visibility") {
      return "reviews_edit";
    }

    return "reviews_view";
  }

  if (group === "customers") {
    return action === "save" ? "customers_edit" : "customers_view";
  }

  if (group === "delivery-settings") {
    return action === "save" ? "delivery_edit" : "delivery_view";
  }

  if (group === "settings") {
    return action === "save" || action === "fiscal-save" || action === "addons-toggle" ? "settings_edit" : "settings_view";
  }

  if (group === "inventory") {
    if (action === "save-item") {
      return ["inventory_create", "inventory_edit"];
    }

    if (action === "adjust-stock" || action === "save-recipe" || action === "save-cost-settings") {
      return "inventory_edit";
    }

    return "inventory_view";
  }

  if (group === "pdv") {
    // Passe de 24 h do caixa local: quem usa o caixa.
    return "cash_register_view";
  }

  if (group === "presence") {
    // "Fechar Gestor": ver status = quem vê pedidos; fechar/reabrir = quem altera pedidos.
    return action === "pause" || action === "resume" ? "orders_edit" : "orders_view";
  }

  if (group === "cash-register") {
    const permissionByAction = {
      snapshot: "cash_register_view",
      "add-table": "cash_register_open",
      open: "cash_register_open",
      close: "cash_register_close",
      movement: "cash_register_close",
      "open-tab": "cash_register_open_tab",
      "update-tab": "cash_register_open_tab",
      "add-item": "cash_register_add_item",
      "update-item": "cash_register_add_item",
      "remove-item": "cash_register_add_item",
      "send-order": "cash_register_send_order",
      "counter-order": "cash_register_send_order",
      "begin-closing": "cash_register_close_tab",
      "reopen-tab": "cash_register_close_tab",
      "confirm-payment": "cash_register_confirm_payment",
    };
    return permissionByAction[action] || "cash_register_view";
  }

  if (group === "finance") {
    return req.method === "POST" ? "financial_edit" : "financial_view";
  }

  if (group === "payouts") {
    // Extrato e repasses: só leitura para o restaurante.
    return "financial_view";
  }

  if (group === "payment-settings") {
    return action === "save" ? "settings_edit" : "settings_view";
  }

  if (group === "channels") {
    return action === "save" ? "settings_edit" : "settings_view";
  }

  if (group === "exports") {
    return "exports_view";
  }

  if (group === "users") {
    if (["create", "create-context"].includes(action)) {
      return "users_create";
    }

    if (action === "save") {
      try {
        const payload = parseJsonBody(req.body, { strict: false });
        const userPayload =
          payload?.user && typeof payload.user === "object" ? payload.user : payload;
        return userPayload?.id ? "users_edit" : "users_create";
      } catch (error) {
        return ["users_create", "users_edit"];
      }
    }

    if (action === "delete") {
      return "users_delete";
    }

    if (["status", "reset-password", "resend-invite"].includes(action)) {
      return "users_edit";
    }

    return "users_view";
  }

  return "dashboard_view";
};

const requireAdminAccessForRequest = async (req, requiredPermissions = []) => {
  const group = getAdminRouteGroup(req);
  let domainSession;

  if (group === "master") {
    domainSession = await requireSystemSession(req);
    const accessContext = await getAdminAccessContext(
      domainSession,
      [],
      getConfiguredAdminUsers()
    );
    req.adminSession = {
      ...accessContext.session,
      ...domainSession,
      tenantId: null,
      restaurantId: null,
      restaurantKey: null,
      tenantContext: null,
      platformScope: true,
      userScope: "SYSTEM",
    };
    req.adminUser = accessContext.user;
    return req.adminSession;
  }

  domainSession = await requireRestaurantAccess(req);

  if (isFullSupportSession(domainSession)) {
    const supportAccess = await getAdminAccessContext(domainSession, [], getConfiguredAdminUsers());
    const supportTenantContext = await getRequestTenantContext(req, {
      authenticatedSession: domainSession,
    });
    assertTenantContextMatchesSession(supportTenantContext, domainSession);
    const ownerSession = buildSupportOwnerSession(domainSession, supportAccess);
    req.adminSession = {
      ...ownerSession,
      permissions: translateRestaurantPermissionsForLegacyUi(ownerSession.effectivePermissions, {}),
      tenantContext: supportTenantContext,
    };
    req.adminUser = supportAccess.user;
    await auditSupportWrite(req, req.adminSession);
    return req.adminSession;
  }

  if (domainSession.audience === SESSION_AUDIENCES.SUPPORT) {
    throw buildHttpError(
      403,
      "A sessão de suporte deve usar as APIs /api/tenant explicitamente autorizadas.",
      "support_legacy_api_denied"
    );
  }

  const legacyRequirements = (Array.isArray(requiredPermissions)
    ? requiredPermissions
    : [requiredPermissions]
  ).filter(Boolean);
  const modernRequirements = legacyRequirements
    .map((permission) => LEGACY_RESTAURANT_PERMISSION_MAP[permission])
    .filter(Boolean);
  const accessContext = await getAdminAccessContext(
    domainSession,
    modernRequirements.length ? [] : legacyRequirements,
    getConfiguredAdminUsers()
  );
  if (
    modernRequirements.length &&
    !modernRequirements.some((permission) =>
      (domainSession.effectivePermissions || []).includes(permission)
    )
  ) {
    throw buildHttpError(
      403,
      "Acesso negado para esta ação.",
      "admin_permission_denied",
      { requiredPermissions: modernRequirements }
    );
  }
  const tenantContext = await getRequestTenantContext(req, {
    authenticatedSession: domainSession,
  });
  assertTenantContextMatchesSession(tenantContext, domainSession);

  req.adminSession = {
    ...accessContext.session,
    ...domainSession,
    permissions: translateRestaurantPermissionsForLegacyUi(
      domainSession.effectivePermissions,
      accessContext.session.permissions
    ),
    tenantContext,
  };
  req.adminUser = accessContext.user;

  return req.adminSession;
};

// requiredPermission may be a single permission or a list; every listed
// permission is required (least privilege for aggregated payloads).
const requirePlatformAccessForRequest = async (req, { requiredPermission = "system.dashboard.view", errorCode = "platform_access_required" } = {}) => {
  const session = await requireAdminAccessForRequest(req, []);
  try {
    (Array.isArray(requiredPermission) ? requiredPermission : [requiredPermission]).forEach(
      (permission) => assertPermission(session, permission)
    );
  } catch {
    throw buildHttpError(403, "Acesso exclusivo para administradores autorizados da plataforma.", errorCode, {
      requiredPermission,
    });
  }

  return session;
};

const requirePlanAccessForRequest = async (req, group) => {
  const session = req.adminSession || requireAdminSession(req);
  const action =
    group === "dashboard"
      ? resolveAdminDashboardAction(req).action
      : getAdminActionFromRequest(req);
  // Restaurante bloqueado pela equipe INOVAS (ex.: mensalidade atrasada):
  // o Gestor fica travado. Só o suporte INOVAS continua entrando.
  const userType = String(session.userType || session.tipo_usuario || "").trim().toUpperCase();
  const isPlatformUser = session.platformScope === true || SYSTEM_USER_TYPES.includes(userType) || Boolean(session.support);
  if (!isPlatformUser) {
    const notice = await getRestaurantAccessNotice(session.restaurantKey || "default");
    if (notice.suspended) {
      const message = notice.billingBlocked
        ? "Acesso bloqueado por mensalidade em atraso. Fale com a INOVAS Food para regularizar."
        : "Acesso ao sistema suspenso. Fale com a INOVAS Food.";
      throw buildHttpError(403, message, "restaurant_access_suspended", {
        reason: notice.billingBlocked ? "billing" : "suspended",
        publicMessage: message,
      });
    }
  }

  const planAccess = await getPlanAccessForAdminModule({
    group,
    action,
    restaurantKey: session.restaurantKey || "default",
  });

  if (!planAccess.allowed) {
    throw buildHttpError(
      403,
      "Este modulo nao esta disponivel no plano atual.",
      "plan_feature_forbidden",
      {
        featureKey: planAccess.featureKey,
        planKey: planAccess.commercialAccess?.planKey,
        reason: planAccess.reason,
      }
    );
  }

  req.planAccess = planAccess;
  return planAccess;
};

const handleAdminDashboard = async (req, res) => {
  if (req.method !== "GET") {
    return sendMethodNotAllowed(res, "GET");
  }

  try {
    const session = requireAdminSession(req);
    const tenantOptions = getTenantStoreOptions(session);
    const { action, requestUrl } = resolveAdminDashboardAction(req);
    let payload;

    if (action === "audit") {
      payload = await getAdminAuditLog(
        {
          adminLogin: String(requestUrl.searchParams.get("adminLogin") || "").trim(),
          action: String(requestUrl.searchParams.get("action") || "").trim(),
          orderQuery: String(requestUrl.searchParams.get("orderQuery") || "").trim(),
          limit: String(requestUrl.searchParams.get("limit") || "").trim(),
        },
        tenantOptions
      );
    } else if (action === "scheduled") {
      payload = await getAdminScheduledOrders(
        {
          date: String(requestUrl.searchParams.get("date") || "").trim(),
          fulfillmentMode: String(requestUrl.searchParams.get("fulfillmentMode") || "").trim(),
        },
        tenantOptions
      );
    } else if (action === "metrics") {
      payload = await getAdminMetrics(
        {
          period: String(requestUrl.searchParams.get("period") || "").trim(),
          startDate: String(requestUrl.searchParams.get("startDate") || "").trim(),
          endDate: String(requestUrl.searchParams.get("endDate") || "").trim(),
          adminLogin: String(requestUrl.searchParams.get("adminLogin") || "").trim(),
          status: String(requestUrl.searchParams.get("status") || "").trim(),
          flow: String(requestUrl.searchParams.get("flow") || "").trim(),
        },
        tenantOptions
      );
    } else if (action === "forecast") {
      payload = await getAdminForecast(tenantOptions);
    } else if (action === "finance") {
      payload = await getAdminFinance(
        {
          period: String(requestUrl.searchParams.get("period") || "").trim(),
          startDate: String(requestUrl.searchParams.get("startDate") || "").trim(),
          endDate: String(requestUrl.searchParams.get("endDate") || "").trim(),
        },
        tenantOptions
      );
    } else {
      payload = await getAdminOrderList(40, tenantOptions);
    }

    return json(res, 200, {
      ok: true,
      admin: buildAdminPayload(session),
      ...payload,
    });
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      error:
        error?.message ||
        "Nao foi possivel carregar os dados administrativos solicitados.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? "dashboard_error" : "internal_error"),
    });
  }
};

const parseLimit = (value) => {
  const numericValue = Number.parseInt(String(value || ""), 10);

  if (!Number.isFinite(numericValue)) {
    return 40;
  }

  return Math.min(Math.max(numericValue, 1), 100);
};

const handleOrderList = async (req, res, session, requestUrl) => {
  const storeOptions = getTenantStoreOptions(session);
  const payload = await getAdminOrderList(
    parseLimit(requestUrl.searchParams.get("limit")),
    storeOptions
  );
  // "Gestor aberto": a lista de pedidos é consultada a cada 10–20 s pelo
  // Gestor/app; só sessão do próprio restaurante conta (suporte não abre loja).
  // Com Pedidos só no app, só o app conta como "Gestor aberto".
  if (
    session?.audience === SESSION_AUDIENCES.RESTAURANT &&
    (!isPdvAppRequiredForSession(session) || isPdvAppRequest(req))
  ) {
    await recordPresence(storeOptions, { source: isPdvAppRequest(req) ? "app" : "gestor" });
  }

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...payload,
  });
};

const handleOrderDetails = async (req, res, session, requestUrl) => {
  const orderId = String(
    requestUrl.searchParams.get("orderId") || requestUrl.searchParams.get("id") || ""
  ).trim();

  if (!orderId) {
    throw buildHttpError(400, "Informe o pedido que deseja abrir.", "missing_order_identifier");
  }

  const payload = await getAdminOrderDetails(orderId, getTenantStoreOptions(session));

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...payload,
  });
};

const handleOrderStatus = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });
  const orderId = String(payload.orderId || payload.id || "").trim();
  const status = String(payload.status || "").trim();
  const note = String(payload.note || "").trim();
  const manual = Boolean(payload.manual);

  if (!orderId) {
    throw buildHttpError(400, "Informe o pedido que deseja atualizar.", "missing_order_identifier");
  }

  if (!status) {
    throw buildHttpError(400, "Informe o novo status do pedido.", "missing_order_status");
  }

  const result = await updateAdminOrderStatus(orderId, status, note, {
    manual,
    tenantContext: session.tenantContext,
    actor: buildAdminPayload(session),
  });

  // Pedido pago online cancelado: devolve o valor ao cliente e lança a
  // devolução no extrato do repasse. Falha na devolução não desfaz o status.
  let onlineRefund;
  if (/^cancelad/i.test(String(result?.order?.status || status))) {
    try {
      onlineRefund = await refundOrderIfPaidOnline({
        tenantContext: session.tenantContext,
        orderId: String(result?.order?.id || orderId),
        reason: note ? `Pedido cancelado: ${note}` : "Pedido cancelado",
      });
    } catch (error) {
      if (error?.errorCode !== "online_payment_disabled") {
        console.warn("[pagamento-online] devolucao falhou:", error?.message || error);
        onlineRefund = {
          refunded: false,
          error: "Nao foi possivel devolver o pagamento online agora. Avise o suporte INOVAS.",
        };
      }
    }
  }

  // Pedido do iFood: avisa a plataforma da mudança feita no Gestor.
  let channelSync;
  try {
    let order = result?.order;
    if (!order?.rawPayload) {
      order = (await getAdminOrderDetails(String(result?.order?.id || orderId), { tenantContext: session.tenantContext }))?.order;
    }
    const channelAction = await syncChannelStatus(order, result?.order?.status || status, { note });
    if (channelAction) channelSync = { ok: true, action: channelAction };
  } catch (error) {
    console.warn("[integracao] falha ao avisar a plataforma:", error?.message || error);
    channelSync = { ok: false, error: "Nao foi possivel avisar o iFood. Confira o pedido no Portal do Parceiro." };
  }

  // Nota fiscal: entregue/retirado emite sozinho (se o restaurante deixou
  // automático); cancelado cancela a nota. Falha aqui não desfaz o status.
  let fiscal;
  try {
    const fiscalResult = await syncInvoiceWithOrderStatus({
      tenantContext: session.tenantContext,
      orderId: String(result?.order?.id || orderId),
      status: String(result?.order?.status || status),
      note,
      actorLogin: session.login || "",
    });
    if (fiscalResult?.invoice) {
      fiscal = { status: fiscalResult.invoice.status, number: fiscalResult.invoice.number, message: fiscalResult.invoice.message || fiscalResult.message || "" };
    }
  } catch (error) {
    if (!["fiscal_storage_unavailable", "fiscal_provider_inactive", "fiscal_not_ready"].includes(error?.errorCode)) {
      console.warn("[nota-fiscal] falha:", error?.message || error);
      fiscal = { status: "ERROR", message: "Não foi possível emitir/cancelar a nota agora. Tente pelo botão Nota fiscal do pedido." };
    }
  }

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
    ...(onlineRefund ? { onlineRefund } : {}),
    ...(channelSync ? { channelSync } : {}),
    ...(fiscal ? { fiscal } : {}),
  });
};

// Nota fiscal do pedido: ver, emitir e cancelar (Gestor e app PDV).
const publicInvoice = (invoice) => ({
  id: invoice.id,
  orderId: invoice.orderId,
  orderPublicId: invoice.orderPublicId,
  status: invoice.status,
  environment: invoice.environment,
  number: invoice.number,
  series: invoice.series,
  accessKey: invoice.accessKey,
  danfeUrl: invoice.danfeUrl,
  qrcodeUrl: invoice.qrcodeUrl,
  amountCents: invoice.amountCents,
  message: invoice.message,
  createdAt: invoice.createdAt,
  authorizedAt: invoice.authorizedAt,
  canceledAt: invoice.canceledAt,
});

const handleOrderInvoice = async (req, res, session, action, requestUrl) => {
  const tenantContext = getTenantStoreOptions(session).tenantContext;
  const tenant = { tenantId: tenantContext.tenantId, restaurantId: tenantContext.restaurantId, restaurantKey: tenantContext.restaurantKey };
  if (action === "invoice") {
    const orderId = String(requestUrl.searchParams.get("orderId") || "").trim();
    if (!orderId) throw buildHttpError(400, "Informe o pedido.", "missing_order_identifier");
    const readiness = await getFiscalReadiness({ tenantContext });
    const invoices = readiness.storageReady ? await listInvoicesForOrder(tenant, orderId) : [];
    return json(res, 200, {
      ok: true,
      readiness: { ready: readiness.ready, providerActive: readiness.providerActive, planAllowed: readiness.planAllowed, blockers: readiness.blockers, environment: readiness.environment, autoEmit: readiness.fiscal.autoEmit },
      invoices: invoices.map(publicInvoice),
    });
  }
  if (action === "fiscal-list") {
    const result = await listFiscalOrders({ tenantContext, period: String(requestUrl.searchParams.get("period") || "today") });
    const readiness = result.readiness;
    return json(res, 200, {
      ok: true,
      period: result.period,
      readiness: {
        ready: readiness.ready,
        providerActive: readiness.providerActive,
        planAllowed: readiness.planAllowed,
        blockers: readiness.blockers,
        environment: readiness.environment,
        autoEmit: readiness.fiscal.autoEmit,
        legalName: readiness.fiscal.legalName,
        cnpj: readiness.fiscal.cnpj,
        stateRegistration: readiness.fiscal.stateRegistration,
      },
      orders: result.orders.map(({ order, invoice }) => ({
        id: order.id,
        publicId: order.publicId,
        status: order.status,
        customerName: order.customerName,
        fulfillmentMode: order.fulfillmentMode,
        orderType: order.orderType,
        paymentMethod: order.paymentMethod,
        totalAmount: order.totalAmount,
        channel: order.channelOrder?.channel || order.channelOrder?.platform || "",
        createdAt: order.createdAt,
        invoice: invoice ? publicInvoice(invoice) : null,
      })),
    });
  }
  const payload = parseJsonBody(req.body, { strict: true });
  const actorLogin = session.login || "";
  // Vários pedidos de uma vez (barra de seleção da tela NFC-e).
  if (Array.isArray(payload.orderIds) && ["invoice-emit", "invoice-skip"].includes(action)) {
    const results = await runForOrders(payload.orderIds, async (id) => {
      const result =
        action === "invoice-emit"
          ? await emitInvoiceForOrder({ tenantContext, orderId: id, actorLogin })
          : await skipInvoiceForOrder({ tenantContext, orderId: id, actorLogin });
      return { invoice: publicInvoice(result.invoice) };
    });
    return json(res, 200, { ok: true, results });
  }
  const orderId = String(payload.orderId || "").trim();
  if (!orderId) throw buildHttpError(400, "Informe o pedido.", "missing_order_identifier");
  if (action === "invoice-skip") {
    const result = await skipInvoiceForOrder({ tenantContext, orderId, actorLogin });
    return json(res, 200, { ok: true, invoice: publicInvoice(result.invoice) });
  }
  if (action === "invoice-unskip") {
    const result = await unskipInvoiceForOrder({ tenantContext, orderId });
    return json(res, 200, { ok: true, changed: result.changed });
  }
  if (action === "invoice-emit") {
    const result = await emitInvoiceForOrder({ tenantContext, orderId, actorLogin: session.login || "" });
    return json(res, 200, { ok: true, replayed: result.replayed, invoice: publicInvoice(result.invoice) });
  }
  const result = await cancelInvoiceForOrder({ tenantContext, orderId, reason: String(payload.reason || "") });
  return json(res, 200, { ok: true, ...result, invoice: result.invoice ? publicInvoice(result.invoice) : null });
};

// Configurações > Plano e adicionais.
//   GET  /api/admin/settings/addons         o que o plano tem, o que pode ligar e quanto paga
//   POST /api/admin/settings/addons-toggle  { addonKey, on } — ligar cobra o mês inteiro na hora;
//        desligar mantém funcionando até o fim do mês e não cobra o seguinte.
const handleRestaurantAddons = async (req, res, session, action) => {
  const { restaurantKey } = getTenantStoreOptions(session).tenantContext;
  if (action === "addons") {
    return json(res, 200, { ok: true, data: toOwnerAddonsView(await getRestaurantAddons(restaurantKey)) });
  }
  const payload = parseJsonBody(req.body, { strict: true });
  const actor = { kind: "owner", login: session.login || "", displayName: session.displayName || session.login || "" };
  const result = await setRestaurantAddon(restaurantKey, { addonKey: String(payload.addonKey || ""), on: payload.on === true }, actor);
  let chargedCents = 0;
  if (result.charge) {
    chargedCents = await chargeAddonMonth(result.restaurant, result.charge, { actorLogin: session.login || "" }).catch((error) => {
      console.error("[addons] falha ao lançar o mês do adicional", error?.message || error);
      return 0;
    });
  }
  return json(res, 200, { ok: true, chargedCents, data: toOwnerAddonsView(result.view) });
};

// O dono não vê o histórico interno nem quem deu a cortesia.
const toOwnerAddonsView = (view) => ({
  plan: view.plan,
  planName: view.planName,
  contractStatus: view.contractStatus,
  planMonthlyValueCents: view.planMonthlyValueCents,
  monthlyValueCents: view.monthlyValueCents,
  otherAddons: view.otherAddons,
  discount: view.discount ? { percent: view.discount.percent, until: view.discount.until, valueCents: view.discount.valueCents } : null,
  addons: view.addons
    .filter((addon) => addon.state !== "unavailable" && (addon.catalogStatus === "live" || ["on", "ending", "gift"].includes(addon.state)))
    .map((addon) => ({
      key: addon.key,
      name: addon.name,
      group: addon.group,
      icon: addon.icon,
      description: addon.description,
      priceCents: addon.priceCents,
      who: addon.who,
      link: addon.link,
      state: addon.state,
      since: addon.since,
      offAt: addon.offAt,
      giftUntil: addon.gift ? addon.gift.until : null,
    })),
  today: require("./plan-addons.cjs").todayInBrazil(),
});

// Configurações > Nota fiscal: dados do restaurante e envio do certificado/CSC
// direto ao emissor (não ficam guardados na INOVAS).
const MAX_CERTIFICATE_BASE64 = 120000;
const handleFiscalSettings = async (req, res, session, action) => {
  const tenantContext = getTenantStoreOptions(session).tenantContext;
  const tenantOptions = getTenantStoreOptions(session);
  const tenant = { tenantId: tenantContext.tenantId, restaurantId: tenantContext.restaurantId, restaurantKey: tenantContext.restaurantKey };
  if (action === "fiscal") {
    const readiness = await getFiscalReadiness({ tenantContext });
    const invoices = readiness.storageReady ? await listRecentInvoices(tenant, 30) : [];
    return json(res, 200, { ok: true, readiness, invoices: invoices.map(publicInvoice) });
  }
  const payload = parseJsonBody(req.body, { strict: true });
  const current = await getAdminRestaurantSettings(tenantOptions);
  const before = normalizeFiscalSettings(current.settings?.fiscal);
  const next = normalizeFiscalSettings({ ...before, ...payload, companyRegistered: before.companyRegistered, certificateExpiresAt: before.certificateExpiresAt, registeredEnvironment: before.registeredEnvironment });
  // Trocou CNPJ: o cadastro no emissor precisa ser refeito.
  if (next.cnpj !== before.cnpj) {
    next.companyRegistered = false;
    next.certificateExpiresAt = "";
    next.registeredEnvironment = "";
  }
  const certificateBase64 = String(payload.certificateBase64 || "").replace(/^data:[^,]*,/, "").trim();
  const certificatePassword = String(payload.certificatePassword || "");
  const cscToken = String(payload.cscToken || "").trim();
  let notice = "";
  if (certificateBase64.length > MAX_CERTIFICATE_BASE64) {
    throw buildHttpError(400, "Arquivo do certificado grande demais. Use o certificado A1 (.pfx).", "fiscal_certificate_too_large");
  }
  if (certificateBase64 || cscToken) {
    if (!isFiscalProviderActive()) {
      notice = "Dados salvos. O certificado e o CSC só podem ser enviados quando a INOVAS ativar o serviço emissor (nada secreto foi guardado).";
    } else {
      if (next.cnpj.length !== 14) throw buildHttpError(400, "Informe o CNPJ antes de enviar o certificado.", "fiscal_cnpj_required");
      if (certificateBase64 && !certificatePassword) throw buildHttpError(400, "Informe a senha do certificado.", "fiscal_certificate_password_required");
      if (cscToken && !next.cscId) throw buildHttpError(400, "Informe o ID do CSC junto com o CSC.", "fiscal_csc_id_required");
      const settings = current.settings || {};
      const registration = await getFiscalProvider().registerCompany({
        cnpj: next.cnpj,
        legalName: next.legalName,
        tradeName: settings.restaurantName || "",
        stateRegistration: next.stateRegistration,
        crt: next.crt,
        address: settings.addressFields || {},
        environment: getFiscalEnvironment(),
        certificateBase64,
        certificatePassword,
        cscId: next.cscId,
        cscToken,
      });
      if (certificateBase64) next.certificateExpiresAt = registration.certificateExpiresAt || next.certificateExpiresAt;
      // Pronto para emitir quando o emissor já recebeu certificado E CSC.
      const hasCertificate = Boolean(certificateBase64) || before.companyRegistered;
      const hasCsc = Boolean(cscToken) || before.companyRegistered;
      next.companyRegistered = hasCertificate && hasCsc && registration.registered === true;
      next.registeredEnvironment = getFiscalEnvironment();
      notice = next.companyRegistered
        ? "Certificado e CSC enviados ao emissor. Nota fiscal pronta."
        : certificateBase64
          ? "Certificado enviado. Falta enviar o CSC."
          : "CSC enviado. Falta enviar o certificado digital.";
    }
  }
  next.updatedAt = new Date().toISOString();
  await updateRestaurantSettings(
    { settings: { ...current.settings, fiscal: next } },
    buildAdminPayload(session),
    tenantOptions
  );
  const readiness = await getFiscalReadiness({ tenantContext });
  return json(res, 200, { ok: true, notice, readiness });
};

const handleAdminOrders = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const action = getAdminActionFromRequest(req);
    const requestUrl = getRequestUrl(req);

    if (action === "list") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return await handleOrderList(req, res, session, requestUrl);
    }

    if (action === "details") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return await handleOrderDetails(req, res, session, requestUrl);
    }

    if (action === "status") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      assertPdvAppForRestaurant(req, session);
      return await handleOrderStatus(req, res, session);
    }

    if (["invoice", "fiscal-list", "invoice-emit", "invoice-cancel", "invoice-skip", "invoice-unskip"].includes(action)) {
      const isRead = action === "invoice" || action === "fiscal-list";
      if (isRead ? req.method !== "GET" : req.method !== "POST") {
        return sendMethodNotAllowed(res, isRead ? "GET" : "POST");
      }
      return await handleOrderInvoice(req, res, session, action, requestUrl);
    }

    return json(res, 404, {
      error: "Operacao administrativa nao encontrada.",
      errorCode: "admin_order_action_not_found",
    });
  } catch (error) {
    const action = getAdminActionFromRequest(req);
    const fallbackMessages = {
      list: "Nao foi possivel listar os pedidos do gestor.",
      details: "Nao foi possivel carregar os detalhes do pedido.",
      status: "Nao foi possivel atualizar o status do pedido.",
    };
    const fallbackErrorCodes = {
      list: "admin_orders_error",
      details: "admin_order_details_error",
      status: "admin_order_status_error",
    };

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || fallbackMessages[action] || "Nao foi possivel concluir a operacao.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? fallbackErrorCodes[action] || "admin_orders_error" : "internal_error"),
    });
  }
};

const handleCatalogList = async (req, res, session, requestUrl) => {
  const payload = await getAdminCatalog(
    {
      query: String(requestUrl.searchParams.get("query") || "").trim(),
      sectionId: String(requestUrl.searchParams.get("sectionId") || "").trim(),
      availabilityState: String(requestUrl.searchParams.get("availabilityState") || "").trim(),
    },
    getTenantStoreOptions(session)
  );

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...payload,
  });
};

const handleCatalogUpdate = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });

  if (!payload || typeof payload !== "object") {
    throw buildHttpError(400, "Informe os dados do item que deseja atualizar.", "invalid_catalog_payload");
  }

  const result = await updateCatalogItem(payload, buildAdminPayload(session), getTenantStoreOptions(session));

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
  });
};

const readCatalogPayload = (req, fallbackMessage) => {
  const payload = parseJsonBody(req.body, { strict: true });

  if (!payload || typeof payload !== "object") {
    throw buildHttpError(400, fallbackMessage, "invalid_catalog_payload");
  }

  return payload;
};

const handleCatalogSaveSection = async (req, res, session) => {
  const result = await saveCatalogSection(
    readCatalogPayload(req, "Informe os dados da categoria que deseja salvar."),
    buildAdminPayload(session),
    getTenantStoreOptions(session)
  );

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
  });
};

const handleCatalogDeleteSection = async (req, res, session) => {
  const result = await deleteCatalogSection(
    readCatalogPayload(req, "Informe a categoria que deseja remover."),
    buildAdminPayload(session),
    getTenantStoreOptions(session)
  );

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
  });
};

const handleCatalogSaveItem = async (req, res, session) => {
  const result = await saveCatalogItem(
    readCatalogPayload(req, "Informe os dados do prato que deseja salvar."),
    buildAdminPayload(session),
    getTenantStoreOptions(session)
  );

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
  });
};

const handleCatalogDeleteItem = async (req, res, session) => {
  const result = await deleteCatalogItem(
    readCatalogPayload(req, "Informe o prato que deseja remover."),
    buildAdminPayload(session),
    getTenantStoreOptions(session)
  );

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
  });
};

const handleAdminCatalog = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const action = getAdminActionFromRequest(req);
    const requestUrl = getRequestUrl(req);

    if (action === "list") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return handleCatalogList(req, res, session, requestUrl);
    }

    if (action === "update") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleCatalogUpdate(req, res, session);
    }

    if (action === "save-section") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleCatalogSaveSection(req, res, session);
    }

    if (action === "delete-section") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleCatalogDeleteSection(req, res, session);
    }

    if (action === "save-item") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleCatalogSaveItem(req, res, session);
    }

    if (action === "delete-item") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleCatalogDeleteItem(req, res, session);
    }

    // Montagem de pizza (cardápio do tipo Pizzaria): sabores, quantos
    // sabores por pizza e bordas recheadas. Fica nas configurações do
    // restaurante; o site e o servidor do pedido leem de lá.
    if (action === "pizza-builder") {
      const tenantOptions = getTenantStoreOptions(session);
      if (req.method === "GET") {
        const current = await getAdminRestaurantSettings(tenantOptions);
        return json(res, 200, { ok: true, pizzaBuilder: current.settings?.pizzaBuilder || null });
      }
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "GET, POST");
      }
      const payload = readCatalogPayload(req, "Informe a montagem de pizza.");
      const current = await getAdminRestaurantSettings(tenantOptions);
      const result = await updateRestaurantSettings(
        { settings: { ...current.settings, pizzaBuilder: payload.pizzaBuilder || payload } },
        buildAdminPayload(session),
        tenantOptions
      );
      return json(res, 200, { ok: true, pizzaBuilder: result.settings?.pizzaBuilder || null });
    }

    return json(res, 404, {
      error: "Operacao administrativa do catalogo nao encontrada.",
      errorCode: "admin_catalog_action_not_found",
    });
  } catch (error) {
    const action = getAdminActionFromRequest(req);
    const fallbackMessages = {
      "delete-item": "Nao foi possivel remover o prato do catalogo.",
      "delete-section": "Nao foi possivel remover a categoria do catalogo.",
      list: "Nao foi possivel carregar o catalogo administrativo.",
      "save-item": "Nao foi possivel salvar o prato do catalogo.",
      "save-section": "Nao foi possivel salvar a categoria do catalogo.",
      update: "Nao foi possivel atualizar o item do catalogo.",
    };
    const fallbackErrorCodes = {
      "delete-item": "admin_catalog_delete_item_error",
      "delete-section": "admin_catalog_delete_section_error",
      list: "admin_catalog_error",
      "save-item": "admin_catalog_save_item_error",
      "save-section": "admin_catalog_save_section_error",
      update: "admin_catalog_update_error",
    };

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || fallbackMessages[action] || "Nao foi possivel concluir a operacao.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? fallbackErrorCodes[action] || "admin_catalog_error" : "internal_error"),
    });
  }
};

const handlePromotionList = async (req, res, session, requestUrl) => {
  const payload = await getAdminPromotions(
    {
      status: String(requestUrl.searchParams.get("status") || "").trim(),
    },
    getTenantStoreOptions(session)
  );

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...payload,
  });
};

const handlePromotionSave = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });

  if (!payload || typeof payload !== "object") {
    throw buildHttpError(400, "Informe os dados da promocao que deseja salvar.", "invalid_promotion_payload");
  }

  const result = await savePromotion(payload, buildAdminPayload(session), getTenantStoreOptions(session));

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
  });
};

const handlePromotionToggle = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });

  if (!payload || typeof payload !== "object") {
    throw buildHttpError(400, "Informe a promocao que deseja ativar ou desativar.", "invalid_promotion_payload");
  }

  const result = await togglePromotionEnabled(payload, buildAdminPayload(session), getTenantStoreOptions(session));

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
  });
};

const handlePromotionDelete = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });

  if (!payload || typeof payload !== "object") {
    throw buildHttpError(400, "Informe a promocao que deseja remover.", "invalid_promotion_payload");
  }

  const result = await deletePromotion(payload, getTenantStoreOptions(session));

  return json(res, 200, {
    ok: true,
    ...result,
  });
};

const handleAdminPromotions = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const action = getAdminActionFromRequest(req);
    const requestUrl = getRequestUrl(req);

    if (action === "list") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return handlePromotionList(req, res, session, requestUrl);
    }

    if (action === "save") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handlePromotionSave(req, res, session);
    }

    if (action === "toggle") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handlePromotionToggle(req, res, session);
    }

    if (action === "delete") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handlePromotionDelete(req, res, session);
    }

    return json(res, 404, {
      error: "Operacao administrativa de promocao nao encontrada.",
      errorCode: "admin_promotion_action_not_found",
    });
  } catch (error) {
    const action = getAdminActionFromRequest(req);
    const fallbackMessages = {
      list: "Nao foi possivel carregar as promocoes administrativas.",
      save: "Nao foi possivel salvar a promocao.",
      toggle: "Nao foi possivel atualizar o status da promocao.",
      delete: "Nao foi possivel remover a promocao.",
    };
    const fallbackErrorCodes = {
      list: "admin_promotions_error",
      save: "admin_promotions_save_error",
      toggle: "admin_promotions_toggle_error",
      delete: "admin_promotions_delete_error",
    };

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || fallbackMessages[action] || "Nao foi possivel concluir a operacao.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode
          ? fallbackErrorCodes[action] || "admin_promotions_error"
          : "internal_error"),
    });
  }
};

const handleReviewList = async (req, res, session) => {
  const tenantOptions = getTenantStoreOptions(session);
  const payload = await getAdminReviews(tenantOptions);
  // Número do pedido e telefone em "Detalhes": liga cada avaliação aos
  // pedidos do mesmo cliente. Se falhar, a lista sai sem esse complemento.
  try {
    const { customers = [] } = await getAdminCustomers({}, tenantOptions);
    payload.reviews = attachReviewOrders(payload.reviews || [], customers);
  } catch {
    // Mantém a lista de avaliações mesmo sem os pedidos.
  }

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...payload,
  });
};

const handleReviewVisibility = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });

  if (!payload || typeof payload !== "object") {
    throw buildHttpError(400, "Informe a avaliacao que deseja atualizar.", "invalid_review_payload");
  }

  const result = await updateReviewVisibility(payload, buildAdminPayload(session), getTenantStoreOptions(session));

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
  });
};

const handleReviewDelete = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });

  if (!payload || typeof payload !== "object") {
    throw buildHttpError(400, "Informe a avaliacao que deseja remover.", "invalid_review_payload");
  }

  return json(res, 200, {
    ok: true,
    ...(await deleteReview(payload, getTenantStoreOptions(session))),
  });
};

const handleAdminReviews = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const action = getAdminActionFromRequest(req);

    if (action === "list") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return handleReviewList(req, res, session);
    }

    if (action === "visibility") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleReviewVisibility(req, res, session);
    }

    if (action === "delete") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleReviewDelete(req, res, session);
    }

    return json(res, 404, {
      error: "Operacao administrativa de avaliacao nao encontrada.",
      errorCode: "admin_reviews_action_not_found",
    });
  } catch (error) {
    const action = getAdminActionFromRequest(req);
    const fallbackMessages = {
      list: "Nao foi possivel carregar as avaliacoes administrativas.",
      visibility: "Nao foi possivel atualizar a visibilidade da avaliacao.",
      delete: "Nao foi possivel remover a avaliacao.",
    };
    const fallbackErrorCodes = {
      list: "admin_reviews_error",
      visibility: "admin_reviews_visibility_error",
      delete: "admin_reviews_delete_error",
    };

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || fallbackMessages[action] || "Nao foi possivel concluir a operacao.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? fallbackErrorCodes[action] || "admin_reviews_error" : "internal_error"),
    });
  }
};

const handleAdminCustomers = async (req, res) => {
  const action = getAdminActionFromRequest(req);

  try {
    const session = requireAdminSession(req);
    const requestUrl = getRequestUrl(req);

    if (action === "list") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      const payload = await getAdminCustomers(
        {
          query: String(requestUrl.searchParams.get("query") || "").trim(),
          tag: String(requestUrl.searchParams.get("tag") || "").trim(),
          inactiveDays: String(requestUrl.searchParams.get("inactiveDays") || "").trim(),
          sortBy: String(requestUrl.searchParams.get("sortBy") || "").trim(),
        },
        getTenantStoreOptions(session)
      );

      return json(res, 200, {
        ok: true,
        admin: buildAdminPayload(session),
        ...payload,
      });
    }

    if (action === "save") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      const payload = parseJsonBody(req.body, { strict: true });
      const result = await saveAdminCustomerProfile(
        payload,
        buildAdminPayload(session),
        getTenantStoreOptions(session)
      );

      return json(res, 200, {
        ok: true,
        admin: buildAdminPayload(session),
        ...result,
      });
    }

    return json(res, 404, {
      error: "Operacao administrativa de clientes nao encontrada.",
      errorCode: "admin_customers_action_not_found",
    });
  } catch (error) {
    const fallbackMessages = {
      list: "Nao foi possivel carregar o CRM de clientes.",
      save: "Nao foi possivel salvar o perfil do cliente.",
    };
    const fallbackErrorCodes = {
      list: "admin_customers_error",
      save: "admin_customer_save_error",
    };

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || fallbackMessages[action] || "Nao foi possivel concluir a operacao.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? fallbackErrorCodes[action] || "admin_customers_error" : "internal_error"),
    });
  }
};

const handleDeliverySettingsList = async (req, res, session) =>
  json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...(await getAdminDeliverySettings(getTenantStoreOptions(session))),
  });

const handleDeliverySettingsSave = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...(await updateDeliverySettings(payload, buildAdminPayload(session), getTenantStoreOptions(session))),
  });
};

const handleAdminDeliverySettings = async (req, res) => {
  const action = getAdminActionFromRequest(req);

  try {
    const session = requireAdminSession(req);

    if (action === "list") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return handleDeliverySettingsList(req, res, session);
    }

    if (action === "save") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleDeliverySettingsSave(req, res, session);
    }

    return json(res, 404, {
      error: "Operacao administrativa de entrega nao encontrada.",
      errorCode: "admin_delivery_settings_action_not_found",
    });
  } catch (error) {
    const fallbackMessages = {
      list: "Nao foi possivel carregar as configuracoes de entrega.",
      save: "Nao foi possivel salvar as configuracoes de entrega.",
    };
    const fallbackErrorCodes = {
      list: "admin_delivery_settings_error",
      save: "admin_delivery_settings_save_error",
    };

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || fallbackMessages[action] || "Nao foi possivel concluir a operacao.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? fallbackErrorCodes[action] || "admin_delivery_settings_error" : "internal_error"),
    });
  }
};

const handleRestaurantSettingsList = async (req, res, session) => {
  const accessAddress = await getRestaurantAccessAddressForKey(
    session.restaurantKey
  );

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...(await getAdminRestaurantSettings(getTenantStoreOptions(session))),
    accessAddress,
  });
};

const handleRestaurantSettingsSave = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });
  const result = await updateRestaurantSettings(
    payload,
    buildAdminPayload(session),
    getTenantStoreOptions(session)
  );

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
    accessAddress: await getRestaurantAccessAddressForKey(
      session.restaurantKey
    ),
  });
};

const handleAdminRestaurantSettings = async (req, res) => {
  const action = getAdminActionFromRequest(req);

  try {
    const session = requireAdminSession(req);

    if (action === "list") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return handleRestaurantSettingsList(req, res, session);
    }

    if (action === "save") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleRestaurantSettingsSave(req, res, session);
    }

    // Configurações > Plano e adicionais (o dono liga e desliga sozinho).
    if (action === "addons" || action === "addons-toggle") {
      if (action === "addons" ? req.method !== "GET" : req.method !== "POST") {
        return sendMethodNotAllowed(res, action === "addons" ? "GET" : "POST");
      }
      return await handleRestaurantAddons(req, res, session, action);
    }

    if (action === "fiscal" || action === "fiscal-save") {
      if (action === "fiscal" ? req.method !== "GET" : req.method !== "POST") {
        return sendMethodNotAllowed(res, action === "fiscal" ? "GET" : "POST");
      }
      return await handleFiscalSettings(req, res, session, action);
    }

    return json(res, 404, {
      error: "Operacao administrativa de configuracoes nao encontrada.",
      errorCode: "admin_restaurant_settings_action_not_found",
    });
  } catch (error) {
    const fallbackMessages = {
      list: "Nao foi possivel carregar as configuracoes do restaurante.",
      save: "Nao foi possivel salvar as configuracoes do restaurante.",
    };
    const fallbackErrorCodes = {
      list: "admin_restaurant_settings_error",
      save: "admin_restaurant_settings_save_error",
    };

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || fallbackMessages[action] || "Nao foi possivel concluir a operacao.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode
          ? fallbackErrorCodes[action] || "admin_restaurant_settings_error"
          : "internal_error"),
    });
  }
};

const handleInventoryList = async (req, res, session, requestUrl) =>
  json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...(await getAdminInventory(
      {
        query: String(requestUrl.searchParams.get("query") || "").trim(),
        category: String(requestUrl.searchParams.get("category") || "").trim(),
        status: String(requestUrl.searchParams.get("status") || "").trim(),
      },
      getTenantStoreOptions(session)
    )),
  });

const handleInventorySaveItem = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });

  if (!payload || typeof payload !== "object") {
    throw buildHttpError(400, "Informe os dados do item do estoque.", "invalid_inventory_payload");
  }

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...(await saveInventoryItem(payload, buildAdminPayload(session), getTenantStoreOptions(session))),
  });
};

const handleInventoryAdjustStock = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });

  if (!payload || typeof payload !== "object") {
    throw buildHttpError(400, "Informe a movimentacao do estoque.", "invalid_inventory_adjustment_payload");
  }

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...(await adjustInventoryStock(payload, buildAdminPayload(session), getTenantStoreOptions(session))),
  });
};

const handleAdminInventory = async (req, res) => {
  const action = getAdminActionFromRequest(req);

  try {
    const session = requireAdminSession(req);
    const requestUrl = getRequestUrl(req);

    if (action === "list") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return handleInventoryList(req, res, session, requestUrl);
    }

    if (action === "save-item") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleInventorySaveItem(req, res, session);
    }

    if (action === "adjust-stock") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      return handleInventoryAdjustStock(req, res, session);
    }

    // Ficha técnica e taxas por canal (Previsão › Lucro por prato).
    if (action === "costs") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }
      const data = await getInventoryCostData(getTenantStoreOptions(session));
      return json(res, 200, {
        ok: true,
        recipes: data.recipes,
        settings: data.settings,
        items: data.items.map((item) => ({ id: item.id, name: item.name, category: item.category, unit: item.unit, unitCost: item.unitCost })),
      });
    }

    if (action === "save-recipe" || action === "save-cost-settings") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }
      const payload = parseJsonBody(req.body, { strict: true });
      if (!payload || typeof payload !== "object") {
        throw buildHttpError(400, "Informe os dados.", "invalid_inventory_cost_payload");
      }
      const saver = action === "save-recipe" ? saveInventoryRecipe : saveInventoryCostSettings;
      return json(res, 200, { ok: true, ...(await saver(payload, buildAdminPayload(session), getTenantStoreOptions(session))) });
    }

    return json(res, 404, {
      error: "Operacao administrativa de estoque nao encontrada.",
      errorCode: "admin_inventory_action_not_found",
    });
  } catch (error) {
    const fallbackMessages = {
      list: "Nao foi possivel carregar o estoque administrativo.",
      "save-item": "Nao foi possivel salvar o item do estoque.",
      "adjust-stock": "Nao foi possivel movimentar o estoque.",
    };
    const fallbackErrorCodes = {
      list: "admin_inventory_error",
      "save-item": "admin_inventory_save_item_error",
      "adjust-stock": "admin_inventory_adjust_stock_error",
    };

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || fallbackMessages[action] || "Nao foi possivel concluir a operacao.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? fallbackErrorCodes[action] || "admin_inventory_error" : "internal_error"),
    });
  }
};

// Repasses do pagamento online (modelo iFood): extrato da semana e histórico.
// O restaurante só lê; lançar valores e fechar semana é do sistema INOVAS.
const handleAdminPayouts = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    if (req.method !== "GET") {
      return sendMethodNotAllowed(res, "GET");
    }
    const action = getAdminActionFromRequest(req) || "statement";
    const tenantOptions = getTenantStoreOptions(session);
    if (action === "list") {
      return json(res, 200, { ok: true, payouts: await listPayouts(tenantOptions) });
    }
    if (action === "statement" || action === "payouts") {
      const weekKey = String(getRequestUrl(req).searchParams.get("week") || "").trim();
      const statement = await getWeeklyStatement(tenantOptions, weekKey ? { weekKey } : {});
      const hasActivity =
        statement.lines.length > 0 || (await listPayouts(tenantOptions)).length > 0;
      return json(res, 200, {
        ok: true,
        hasActivity,
        statement,
        paymentMethods: ONLINE_PAYMENT_METHODS,
      });
    }
    return json(res, 404, {
      error: "Operacao de repasse nao encontrada.",
      errorCode: "payouts_action_not_found",
    });
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      error: error?.statusCode ? error.message : "Nao foi possivel carregar os repasses.",
      errorCode: error?.errorCode || (error?.statusCode ? "payouts_error" : "internal_error"),
    });
  }
};

// Configurações > Pagamentos e repasses. A conta bancária só o dono do
// restaurante altera (nem equipe, nem suporte INOVAS).
const canEditRestaurantBank = (session) =>
  session?.supportActor !== true &&
  session?.audience === SESSION_AUDIENCES.RESTAURANT &&
  [session.restaurantRole, session.userType, session.tipo_usuario].some(
    (value) => String(value || "").toUpperCase() === "OWNER"
  );

const handleAdminPaymentSettings = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const action = getAdminActionFromRequest(req) || "get";
    const canEditBank = canEditRestaurantBank(session);
    if (req.method === "GET") {
      return json(res, 200, {
        ok: true,
        settings: await getPaymentSettings(session.tenantContext, { canEditBank }),
      });
    }
    if (req.method === "POST" && action === "save") {
      const payload = parseJsonBody(req.body, { strict: true });
      const settings = await savePaymentSettings(session.tenantContext, payload, {
        canEditBank,
        actorLogin: session.login,
      });
      return json(res, 200, { ok: true, settings, message: "Configurações de pagamento salvas." });
    }
    return sendMethodNotAllowed(res, "GET, POST");
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      error: error?.statusCode ? error.message : "Nao foi possivel salvar as configuracoes de pagamento.",
      errorCode: error?.errorCode || (error?.statusCode ? "payment_settings_error" : "internal_error"),
      details: error?.details || undefined,
    });
  }
};

// Configurações > Integrações (iFood; 99Food e Uber Eats em breve).
const handleAdminChannels = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const action = getAdminActionFromRequest(req) || "get";
    const tenant = {
      tenantId: session.tenantContext?.tenantId,
      restaurantId: session.tenantContext?.restaurantId,
      restaurantKey: session.tenantContext?.restaurantKey,
    };
    const view = async (accounts) => ({
      channels: Object.values(CHANNELS).map((channel) => {
        const account = accounts.find((entry) => entry.channel === channel.id);
        return {
          id: channel.id,
          label: channel.label,
          available: channel.available,
          standard: channel.standard || "",
          note: channel.note || "",
          platformReady: isChannelEnabled(channel.id),
          externalStoreId: account?.externalStoreId || "",
          enabled: Boolean(account?.enabled),
        };
      }),
    });
    if (req.method === "GET") {
      return json(res, 200, { ok: true, ...(await view(await listChannelAccounts(tenant))) });
    }
    if (req.method === "POST" && action === "save") {
      const payload = parseJsonBody(req.body, { strict: true });
      const accounts = await saveChannelAccount(tenant, {
        channel: String(payload.channel || ""),
        externalStoreId: payload.externalStoreId,
        enabled: payload.enabled !== false,
        actorLogin: session.login,
      });
      return json(res, 200, { ok: true, message: "Integração salva.", ...(await view(accounts)) });
    }
    return sendMethodNotAllowed(res, "GET, POST");
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      error: error?.statusCode ? error.message : "Nao foi possivel salvar a integracao.",
      errorCode: error?.errorCode || (error?.statusCode ? "channels_error" : "internal_error"),
    });
  }
};

const handleAdminFinance = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const requestUrl = getRequestUrl(req);
    const tenantOptions = getTenantStoreOptions(session);

    if (req.method === "GET") {
      const payload = await getAdminFinance(
        {
          period: String(requestUrl.searchParams.get("period") || "").trim(),
          startDate: String(requestUrl.searchParams.get("startDate") || "").trim(),
          endDate: String(requestUrl.searchParams.get("endDate") || "").trim(),
        },
        tenantOptions
      );
      const recentCashClosings = await listRecentCashClosings(tenantOptions, 3).catch(() => []);

      return json(res, 200, {
        ok: true,
        admin: buildAdminPayload(session),
        ...payload,
        recentCashClosings,
      });
    }

    if (req.method === "POST") {
      const body = parseJsonBody(req.body, { strict: true });
      const financeFilters = body.filters || {};
      const snapshot = await getAdminFinance(financeFilters, tenantOptions);
      const closingPayload = body.closing || body;
      const result = await saveFinanceClosing(
        {
          periodKey: snapshot.filters.periodKey,
          periodStartDate: snapshot.filters.startDate,
          periodEndDate: snapshot.filters.endDate,
          countedCash: closingPayload.countedCash,
          notes: closingPayload.notes,
        },
        buildAdminPayload(session),
        tenantOptions
      );
      const updatedSnapshot = await getAdminFinance(snapshot.filters, tenantOptions);

      return json(res, 200, {
        ok: true,
        admin: buildAdminPayload(session),
        message: "Fechamento financeiro salvo com sucesso.",
        storageMode: result.storageMode,
        ...updatedSnapshot,
      });
    }

    return sendMethodNotAllowed(res, "GET, POST");
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || "Nao foi possivel processar o financeiro.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? "admin_finance_error" : "internal_error"),
    });
  }
};

const EXPORT_SCOPE_ACCESS = Object.freeze({
  orders: { permission: "orders_view", group: "orders", action: "list" },
  customers: { permission: "customers_view", group: "customers", action: "list" },
  catalog: { permission: "catalog_view", group: "catalog", action: "list" },
  products: { permission: "catalog_view", group: "catalog", action: "list" },
  inventory: { permission: "inventory_view", group: "inventory", action: "list" },
  stock: { permission: "inventory_view", group: "inventory", action: "list" },
  finance: { permission: "financial_view", group: "finance", action: "finance" },
  settings: { permission: "settings_view", group: "settings", action: "list" },
});
const EXPORT_SCOPE_ALIASES = Object.freeze({
  all: ["orders", "customers", "catalog", "inventory", "finance", "settings"],
  orders: ["orders"],
  pedidos: ["orders"],
  customers: ["customers"],
  clientes: ["customers"],
  catalog: ["catalog"],
  products: ["catalog"],
  produtos: ["catalog"],
  inventory: ["inventory"],
  stock: ["inventory"],
  estoque: ["inventory"],
  finance: ["finance"],
  financeiro: ["finance"],
  settings: ["settings"],
  configuracoes: ["settings"],
});

const normalizeExportScopes = (value) => {
  const requestedScopes = String(value || "all")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  const resolvedScopes = [];

  (requestedScopes.length ? requestedScopes : ["all"]).forEach((scope) => {
    const scopeList = EXPORT_SCOPE_ALIASES[scope];

    if (!scopeList) {
      throw buildHttpError(400, "Escopo de exportacao invalido.", "invalid_export_scope");
    }

    scopeList.forEach((entry) => {
      if (!resolvedScopes.includes(entry)) {
        resolvedScopes.push(entry);
      }
    });
  });

  return resolvedScopes;
};

const assertExportScopeAccess = async (session, scopes) => {
  const permissions = session.permissions || {};

  for (const scope of scopes) {
    const access = EXPORT_SCOPE_ACCESS[scope];

    if (access?.permission && permissions[access.permission] !== true) {
      throw buildHttpError(403, "Acesso negado para este modulo.", "admin_permission_denied", {
        requiredPermissions: [access.permission],
      });
    }

    if (access?.group) {
      const planAccess = await getPlanAccessForAdminModule({
        group: access.group,
        action: access.action,
        restaurantKey: session.restaurantKey || "default",
      });

      if (!planAccess.allowed) {
        throw buildHttpError(
          403,
          "Este modulo nao esta disponivel no plano atual.",
          "plan_feature_forbidden",
          {
            featureKey: planAccess.featureKey,
            planKey: planAccess.commercialAccess?.planKey,
            reason: planAccess.reason,
          }
        );
      }
    }
  }
};

const buildExportData = async (scopes, tenantOptions, requestUrl) => {
  const data = {};
  const limit = parseLimit(requestUrl.searchParams.get("limit") || "500");

  if (scopes.includes("orders")) {
    const payload = await getAdminOrderList(limit, tenantOptions);
    data.orders = payload.orders || [];
    data.ordersSummary = payload.summary || null;
  }

  if (scopes.includes("customers")) {
    const payload = await getAdminCustomers({}, tenantOptions);
    data.customers = payload.customers || [];
  }

  if (scopes.includes("catalog")) {
    const payload = await getAdminCatalog({}, tenantOptions);
    data.catalog = {
      sections: payload.sections || [],
      items: payload.items || [],
      promotions: payload.promotions || [],
    };
  }

  if (scopes.includes("inventory")) {
    const payload = await getAdminInventory({}, tenantOptions);
    data.inventory = payload.items || [];
    data.inventorySummary = payload.summary || null;
  }

  if (scopes.includes("finance")) {
    const payload = await getAdminFinance(
      {
        period: String(requestUrl.searchParams.get("period") || "").trim(),
        startDate: String(requestUrl.searchParams.get("startDate") || "").trim(),
        endDate: String(requestUrl.searchParams.get("endDate") || "").trim(),
      },
      tenantOptions
    );
    data.finance = {
      filters: payload.filters || {},
      overview: payload.overview || {},
      paymentBreakdown: payload.paymentBreakdown || [],
      orders: payload.orders || [],
      closing: payload.closing || null,
    };
  }

  if (scopes.includes("settings")) {
    const [restaurantSettings, deliverySettings] = await Promise.all([
      getAdminRestaurantSettings(tenantOptions),
      getAdminDeliverySettings(tenantOptions),
    ]);
    data.settings = {
      restaurant: restaurantSettings.settings || {},
      delivery: deliverySettings.settings || {},
    };
  }

  return data;
};

const handleAdminExports = async (req, res) => {
  if (req.method !== "GET") {
    return sendMethodNotAllowed(res, "GET");
  }

  try {
    const session = requireAdminSession(req);
    const requestUrl = getRequestUrl(req);
    const scopes = normalizeExportScopes(requestUrl.searchParams.get("scope"));

    await assertExportScopeAccess(session, scopes);

    const tenantOptions = getTenantStoreOptions(session);
    const data = await buildExportData(scopes, tenantOptions, requestUrl);

    recordSecurityEvent({
      severity: "audit",
      outcome: "audit",
      routeType: "admin",
      group: "exports",
      action: "export_created",
      method: req.method,
      path: requestUrl.pathname,
      tenant: session.tenantContext?.restaurantKey || session.restaurantKey || "default",
      tenantId: session.tenantContext?.tenantId || session.tenantId || "",
      restaurantId: session.tenantContext?.restaurantId || session.restaurantId || "",
      user: session.login,
      metadata: {
        scopes,
        format: "json",
      },
    });

    return json(res, 200, {
      ok: true,
      admin: buildAdminPayload(session),
      tenantContext: serializeTenantContext(session.tenantContext),
      exportedAt: new Date().toISOString(),
      format: "json",
      scopes,
      data,
    });
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || "Nao foi possivel gerar a exportacao.",
      errorCode:
        error?.errorCode || (error?.statusCode ? "admin_export_error" : "internal_error"),
      requiredPermissions: error?.requiredPermissions || undefined,
      featureKey: error?.featureKey || undefined,
      planKey: error?.planKey || undefined,
      reason: error?.reason || undefined,
    });
  }
};

const normalizeAdminUserType = (value) => String(value || "").trim().toUpperCase();

const normalizeAdminRestaurantKey = (value) =>
  String(value || "default")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "default";

const normalizeAdminUserScope = (value, userType = "") => {
  const normalizedValue = String(value || "")
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (["SYSTEM", "SISTEMA", "PLATFORM", "PLATAFORMA"].includes(normalizedValue)) {
    return "SYSTEM";
  }

  if (["RESTAURANT", "RESTAURANTE", "OPERACIONAL"].includes(normalizedValue)) {
    return "RESTAURANT";
  }

  return SYSTEM_USER_TYPES.includes(userType) ? "SYSTEM" : "RESTAURANT";
};

const isSelectableRestaurantStatus = (value) =>
  ["ACTIVE", "ATIVO", "TRIAL", "PILOT", "CLIENTE_MODELO"].includes(
    String(value || "").trim().toUpperCase()
  );

const normalizeAccessUrl = (value) => {
  const candidate = String(value || "").trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  return candidate ? `https://${candidate}` : "";
};

const getRestaurantAccessAddress = (restaurant = {}, domains = []) => {
  const restaurantKey = normalizeAdminRestaurantKey(restaurant.restaurantKey || restaurant.key);
  const restaurantSlug = String(
    restaurant.slug || restaurant.restaurantKey || restaurant.key || ""
  ).trim();
  const managedPublicUrl = buildRestaurantPublicUrl(restaurantSlug);
  const managedPublicDisplayUrl =
    buildRestaurantPublicDisplayUrl(restaurantSlug);
  const matchingDomains = (Array.isArray(domains) ? domains : []).filter(
    (domain) =>
      normalizeAdminRestaurantKey(domain.restaurantKey) === restaurantKey &&
      domain.isSimulation !== true
  );
  const customDomain = matchingDomains.find((domain) => String(domain.customDomain || "").trim());

  if (!customDomain) {
    if (!managedPublicUrl) {
      return {
        type: "NOT_CONFIGURED",
        typeLabel: "Endereco nao configurado",
        url: "",
        displayUrl: "",
        finalUrl: "",
        fallbackUrl: "",
        status: "NOT_CONFIGURED",
        statusLabel: "Nao configurado",
        dnsStatus: "NOT_AVAILABLE",
        sslStatus: "NOT_AVAILABLE",
        managementLabel: "",
      };
    }

    return {
      type: "INOVAS_ADDRESS",
      typeLabel: "Endereço INOVAS",
      url: managedPublicUrl,
      displayUrl: managedPublicDisplayUrl,
      finalUrl: managedPublicUrl,
      fallbackUrl: "",
      status: "ACTIVE",
      statusLabel: "Ativo",
      dnsStatus: "MANAGED",
      sslStatus: "MANAGED",
      managementLabel: "Gerenciado pelo INOVAS Food",
    };
  }

  const rawStatus = String(customDomain.status || "").trim().toUpperCase();
  const customIsActive = Boolean(
    customDomain &&
      rawStatus === "ACTIVE" &&
      customDomain.dnsIntegrated === true &&
      customDomain.sslIntegrated === true
  );
  const customStatus = customDomain
    ? customIsActive
      ? "ACTIVE"
      : ["SUSPENDED", "SUSPENSO"].includes(rawStatus)
        ? "SUSPENDED"
        : rawStatus === "ERROR"
          ? "CONFIGURATION_ERROR"
          : "PENDING_VERIFICATION"
    : "";
  const customHost = String(customDomain?.customDomain || customDomain?.domain || "").trim();
  const fallbackUrl = managedPublicUrl;
  const finalUrl = customIsActive
    ? normalizeAccessUrl(customHost)
    : fallbackUrl;

  return {
    type: "CUSTOM_DOMAIN",
    typeLabel: "Dominio proprio",
    url: normalizeAccessUrl(customHost),
    displayUrl: customHost,
    finalUrl,
    fallbackUrl,
    status: customStatus,
    statusLabel: customIsActive
      ? "Ativo"
      : customStatus === "SUSPENDED"
        ? "Suspenso"
        : customStatus === "CONFIGURATION_ERROR"
          ? "Erro de configuracao"
          : "Aguardando verificacao",
    dnsStatus: customDomain?.dnsIntegrated === true ? "VERIFIED" : "PENDING",
    sslStatus:
      customDomain?.sslIntegrated === true
        ? "ACTIVE"
        : String(customDomain?.sslStatus || "PENDING").trim().toUpperCase(),
    verifiedAt: customDomain?.verifiedAt || "",
    managementLabel: "Gerenciado pelo proprietario do dominio",
  };
};

const buildUserCreationContext = async (session, configuredUsers) => {
  const actor = buildAdminPayload(session);
  const usersPayload = await buildUsersPayload(configuredUsers);
  const snapshot = await getMasterPlatformSnapshot({ usersPayload });
  const actorType = normalizeAdminUserType(actor.userType || actor.tipo_usuario);
  const platformActor = actor.platformScope === true || SYSTEM_USER_TYPES.includes(actorType);
  const actorRestaurantKey = platformActor
    ? ""
    : normalizeAdminRestaurantKey(actor.restaurantKey);
  const restaurants = (Array.isArray(snapshot.restaurants) ? snapshot.restaurants : [])
    .filter(
      (restaurant) =>
        platformActor ||
        normalizeAdminRestaurantKey(restaurant.restaurantKey || restaurant.key) ===
          actorRestaurantKey
    )
    .map((restaurant) => ({
      key: normalizeAdminRestaurantKey(restaurant.restaurantKey || restaurant.key),
      tenantId: restaurant.tenantId || restaurant.tenant_id || "",
      restaurantId: restaurant.restaurantId || restaurant.restaurant_id || "",
      name: restaurant.name || restaurant.restaurantKey || restaurant.key,
      slug: restaurant.slug || "",
      status: String(restaurant.status || "").trim().toUpperCase(),
      statusLabel: restaurant.statusLabel || restaurant.status || "",
      plan: restaurant.plan || "",
      selectable: isSelectableRestaurantStatus(restaurant.status),
      accessAddress: getRestaurantAccessAddress(restaurant, snapshot.domains),
    }));
  const customProfile =
    (Array.isArray(usersPayload.profiles) ? usersPayload.profiles : []).find(
      (profile) => profile.type === "CUSTOM"
    ) || {
      type: "CUSTOM",
      label: "Personalizado",
      permissions: {},
    };
  const restaurantProfiles = [
    ...(usersPayload.profileGroups?.restaurant || []),
    customProfile,
  ].filter(
    (profile) =>
      platformActor ||
      (profile.type !== "OWNER" && profile.type !== "MASTER")
  );

  return {
    actor: await buildAdminPayloadWithCommercialAccess(session, session.tenantContext),
    canSelectRestaurant: platformActor,
    fixedRestaurantKey: platformActor ? "" : actorRestaurantKey,
    restaurants,
    profiles: restaurantProfiles,
    permissionModules: usersPayload.permissionModules,
    statusOptions: [
      { key: "ACTIVE", label: "Ativo" },
      { key: "PENDING", label: "Pendente" },
      { key: "BLOCKED", label: "Bloqueado" },
    ],
    invitationDelivery: {
      emailConfigured: false,
      provider: "NOT_CONFIGURED",
      linkCopyAllowed:
        process.env.NODE_ENV !== "production" ||
        String(process.env.INOVAS_ALLOW_INVITE_LINK_COPY || "").trim().toLowerCase() === "true",
      expiresInHours: Number(process.env.INOVAS_INVITE_TTL_HOURS || 48),
      requiredEnvironment: [
        "INOVAS_INVITE_EMAIL_PROVIDER",
        "INOVAS_INVITE_EMAIL_FROM",
        "INOVAS_INVITE_EMAIL_API_KEY",
      ],
    },
    userAssociation: {
      strategy: "global_identity_single_restaurant",
      multipleRestaurantsSupported: false,
      emailUniqueness: "global",
    },
  };
};

const buildInvitationDeliveryPayload = (
  req,
  invitationToken = "",
  accessAddress = {}
) => {
  const copyAllowed =
    process.env.NODE_ENV !== "production" ||
    String(process.env.INOVAS_ALLOW_INVITE_LINK_COPY || "").trim().toLowerCase() === "true";
  const configuredOrigin = String(process.env.INOVAS_ADMIN_PUBLIC_URL || "").trim();
  const origin = configuredOrigin || getPlatformUrl();
  const invitationUrl =
    copyAllowed && invitationToken && origin
      ? `${origin.replace(/\/+$/, "")}/admin/convite.html?token=${encodeURIComponent(invitationToken)}`
      : "";

  return {
    emailConfigured: false,
    emailSent: false,
    deliveryStatus: "NOT_CONFIGURED",
    linkCopyAllowed: copyAllowed,
    invitationUrl,
    restaurantAccessUrl:
      accessAddress.finalUrl ||
      accessAddress.fallbackUrl ||
      accessAddress.url ||
      "",
  };
};

const getUserCreationAccessAddress = async (restaurantKey) =>
  getRestaurantAccessAddressForKey(restaurantKey);

const getRestaurantAccessAddressForKey = async (restaurantKey) => {
  const snapshot = await getMasterPlatformSnapshot();
  const restaurant = snapshot.restaurants.find(
    (entry) =>
      normalizeAdminRestaurantKey(entry.restaurantKey || entry.key) ===
      normalizeAdminRestaurantKey(restaurantKey)
  );

  return restaurant
    ? getRestaurantAccessAddress(restaurant, snapshot.domains)
    : {};
};

const scopeUsersPayloadForActor = (usersPayload = {}, actor = {}) => {
  const actorType = normalizeAdminUserType(actor.userType || actor.tipo_usuario);

  if (actor.platformScope === true || SYSTEM_USER_TYPES.includes(actorType)) {
    return usersPayload;
  }

  const actorRestaurantKey = normalizeAdminRestaurantKey(actor.restaurantKey);

  return {
    ...usersPayload,
    users: Array.isArray(usersPayload.users)
      ? usersPayload.users.filter(
          (user) => normalizeAdminRestaurantKey(user.restaurantKey) === actorRestaurantKey
        )
      : [],
  };
};

const assertUsersCommercialAccess = async (payload = {}, actor = {}, usersPayload = {}) => {
  const userPayload = payload.user && typeof payload.user === "object" ? payload.user : payload;
  const actorType = normalizeAdminUserType(actor.userType || actor.tipo_usuario);
  const targetType = normalizeAdminUserType(userPayload.userType || userPayload.tipo_usuario || "CUSTOM");
  const targetScope = normalizeAdminUserScope(
    userPayload.userScope || userPayload.user_scope || userPayload.scope,
    targetType
  );
  const requestedRestaurantKey = userPayload.restaurantKey || userPayload.restaurant_key || "";

  if (targetScope === "SYSTEM") {
    return;
  }

  const restaurantKey =
    SYSTEM_USER_TYPES.includes(actorType)
      ? normalizeAdminRestaurantKey(requestedRestaurantKey || actor.restaurantKey)
      : normalizeAdminRestaurantKey(actor.restaurantKey);
  const commercialAccess = await getRestaurantCommercialAccess(restaurantKey);
  const contractActive = ["ACTIVE", "ATIVO", "TRIAL"].includes(
    String(commercialAccess.contractStatus || "").trim().toUpperCase()
  );

  if (!contractActive) {
    throw buildHttpError(
      403,
      "Assinatura do restaurante nao permite gerenciar usuarios.",
      "subscription_inactive_for_users",
      {
        planKey: commercialAccess.planKey,
        reason: "contract_inactive",
      }
    );
  }

  const existingUsers = Array.isArray(usersPayload.users) ? usersPayload.users : [];
  const targetIdentifier = String(userPayload.id || userPayload.login || "").trim().toLowerCase();
  const isCreating = !existingUsers.some(
    (user) =>
      String(user.id || "").trim() === targetIdentifier ||
      String(user.login || "").trim().toLowerCase() === targetIdentifier
  );

  if (isCreating) {
    await assertRestaurantUserSeat({ restaurantKey, users: existingUsers });
  }
};

const handleAdminUsers = async (req, res) => {
  const action = getAdminActionFromRequest(req);
  const configuredUsers = getConfiguredAdminUsers();

  try {
    const session = requireAdminSession(req);
    const actor = buildAdminPayload(session);

    if (action === "list") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return json(res, 200, {
        ok: true,
        admin: await buildAdminPayloadWithCommercialAccess(session, session.tenantContext),
        ...scopeUsersPayloadForActor(await buildUsersPayload(configuredUsers), actor),
      });
    }

    if (action === "create-context") {
      if (req.method !== "GET") {
        return sendMethodNotAllowed(res, "GET");
      }

      return json(res, 200, {
        ok: true,
        ...(await buildUserCreationContext(session, configuredUsers)),
      });
    }

    if (["create", "save"].includes(action)) {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      const payload = parseJsonBody(req.body, { strict: true });
      const usersPayload = await buildUsersPayload(configuredUsers);
      await assertUsersCommercialAccess(payload, actor, usersPayload);
      const result = await saveAdminUser(
        action === "create" ? { ...payload, forceCreate: true } : payload,
        actor,
        configuredUsers
      );
      const invitationAccessAddress =
        result.user?.credentialMode === "INVITE"
          ? await getUserCreationAccessAddress(result.user.restaurantKey)
          : {};

      return json(res, 200, {
        ok: true,
        admin: await buildAdminPayloadWithCommercialAccess(session, session.tenantContext),
        ...scopeUsersPayloadForActor(await buildUsersPayload(configuredUsers), actor),
        user: result.user,
        message: result.message,
        invitation:
          result.user?.credentialMode === "INVITE"
            ? buildInvitationDeliveryPayload(
                req,
                result.invitationToken,
                invitationAccessAddress
              )
            : null,
      });
    }

    if (action === "status") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      const payload = parseJsonBody(req.body, { strict: true });
      // Reativar alguém volta a ocupar uma vaga do plano.
      if (["ACTIVE", "ATIVO", "PENDING"].includes(String(payload.status || "").trim().toUpperCase())) {
        const usersNow = (await buildUsersPayload(configuredUsers)).users || [];
        const target = usersNow.find((user) => String(user.id || "") === String(payload.id || ""));
        if (target && target.userScope !== "SYSTEM" && !["ACTIVE", "PENDING"].includes(String(target.status || "").toUpperCase())) {
          await assertRestaurantUserSeat({ restaurantKey: normalizeAdminRestaurantKey(target.restaurantKey), users: usersNow, ignoreUserId: target.id });
        }
      }
      const result = await setAdminUserStatus(payload, actor, configuredUsers);

      return json(res, 200, {
        ok: true,
        admin: await buildAdminPayloadWithCommercialAccess(session, session.tenantContext),
        ...scopeUsersPayloadForActor(await buildUsersPayload(configuredUsers), actor),
        user: result.user,
        message: result.message,
      });
    }

    if (action === "delete") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      const payload = parseJsonBody(req.body, { strict: true });
      const result = await deleteAdminUser(payload, actor, configuredUsers);

      return json(res, 200, {
        ok: true,
        admin: await buildAdminPayloadWithCommercialAccess(session, session.tenantContext),
        ...scopeUsersPayloadForActor(await buildUsersPayload(configuredUsers), actor),
        user: result.user,
        message: result.message,
      });
    }

    if (action === "reset-password") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      const payload = parseJsonBody(req.body, { strict: true });
      const result = await resetAdminUserPassword(payload, actor, configuredUsers);

      return json(res, 200, {
        ok: true,
        admin: await buildAdminPayloadWithCommercialAccess(session, session.tenantContext),
        ...scopeUsersPayloadForActor(await buildUsersPayload(configuredUsers), actor),
        user: result.user,
        message: result.message,
      });
    }

    if (action === "resend-invite") {
      if (req.method !== "POST") {
        return sendMethodNotAllowed(res, "POST");
      }

      const payload = parseJsonBody(req.body, { strict: true });
      const result = await resendAdminUserInvitation(payload, actor, configuredUsers);
      const invitationAccessAddress = await getUserCreationAccessAddress(
        result.user.restaurantKey
      );

      return json(res, 200, {
        ok: true,
        admin: await buildAdminPayloadWithCommercialAccess(session, session.tenantContext),
        user: result.user,
        message: result.message,
        invitation: buildInvitationDeliveryPayload(
          req,
          result.invitationToken,
          invitationAccessAddress
        ),
      });
    }

    return json(res, 404, {
      error: "Operacao administrativa de usuarios nao encontrada.",
      errorCode: "admin_users_action_not_found",
    });
  } catch (error) {
    const fallbackMessages = {
      list: "Nao foi possivel carregar os usuarios.",
      "create-context": "Nao foi possivel preparar a criacao do usuario.",
      create: "Nao foi possivel criar o usuario.",
      save: "Nao foi possivel salvar o usuario.",
      status: "Nao foi possivel alterar o status do usuario.",
      delete: "Nao foi possivel excluir o usuario.",
      "reset-password": "Nao foi possivel redefinir a senha do usuario.",
      "resend-invite": "Nao foi possivel gerar um novo convite.",
    };
    const fallbackErrorCodes = {
      list: "admin_users_error",
      "create-context": "admin_users_create_context_error",
      create: "admin_users_create_error",
      save: "admin_users_save_error",
      status: "admin_users_status_error",
      delete: "admin_users_delete_error",
      "reset-password": "admin_users_password_error",
      "resend-invite": "admin_users_invitation_error",
    };

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || fallbackMessages[action] || "Nao foi possivel concluir a operacao.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? fallbackErrorCodes[action] || "admin_users_error" : "internal_error"),
    });
  }
};

const MASTER_PANEL_ACTIONS = new Set([
  "master",
  "overview",
  "dashboard",
  "restaurants",
  "users",
  "plans",
  "resources",
  "domains",
  "subscriptions",
  "reports",
  "logs",
  "audit",
  "developer",
  "settings",
]);

const buildMasterMetricsSnapshot = async (usersPayload = {}) => {
  const users = Array.isArray(usersPayload.users) ? usersPayload.users : [];
  const systemUsers = users.filter(
    (user) => user.userScope === "SYSTEM" || user.platformScope === true
  );

  return {
    totalUsers: systemUsers.length,
    totalSystemUsers: systemUsers.length,
    activeSystemUsers: systemUsers.filter((user) => user.status === "ACTIVE")
      .length,
    totalAccesses: systemUsers.filter(
      (user) => user.lastAccessAt || user.ultimo_acesso
    ).length,
    totalOrders: 0,
    totalCustomers: 0,
    totalReviews: 0,
    totalRevenue: 0,
    operationalMetricsExcluded: true,
  };
};

const assertCashRegisterPermission = (session, permission) => {
  if (session?.permissions?.[permission] !== true) {
    throw buildHttpError(
      403,
      "Seu perfil nao possui permissao para esta operacao do caixa.",
      "admin_permission_denied",
      { requiredPermissions: [permission] }
    );
  }
};

// Pedidos e Caixa só no app INOVAS PDV (chave INOVAS_REQUIRE_PDV_APP).
// Só a equipe do restaurante é afetada; suporte INOVAS segue pelo navegador.
const getSessionRestaurantKey = (session) =>
  String(session?.tenantContext?.restaurantKey || session?.restaurantKey || "").trim();

const isPdvAppRequiredForSession = (session) =>
  session?.audience === SESSION_AUDIENCES.RESTAURANT && isPdvAppRequiredFor(getSessionRestaurantKey(session));

const assertPdvAppForRestaurant = (req, session) => {
  if (!isPdvAppRequiredForSession(session) || isPdvAppRequest(req)) return;
  throw buildHttpError(
    403,
    "Pedidos e Caixa funcionam somente no app INOVAS PDV. Baixe pelo botao \"Baixar Gestor\" no site da INOVAS.",
    "pdv_app_required"
  );
};

// Passe de 24 h do caixa local (INOVAS PDV). Só para restaurante com
// contrato ativo/teste. A chave privada fica em PDV_LEASE_PRIVATE_KEY (PEM ou
// PEM em base64); sem ela a rota responde 503 e nada é emitido.
const PDV_DEVICE_ID_PATTERN = /^[A-Za-z0-9_-]{8,80}$/;
const PDV_ACTIVE_CONTRACT_STATUSES = new Set(["ACTIVE", "ATIVO", "TRIAL"]);

const readPdvLeasePrivateKey = () => {
  const raw = String(process.env.PDV_LEASE_PRIVATE_KEY || "").trim();
  if (!raw) return "";
  return raw.includes("BEGIN") ? raw : Buffer.from(raw, "base64").toString("utf8");
};

const handleAdminPdv = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const action = getAdminActionFromRequest(req);
    if (action !== "lease") {
      throw buildHttpError(404, "Operacao do PDV nao encontrada.", "pdv_action_not_found");
    }
    if (req.method !== "POST") {
      return sendMethodNotAllowed(res, "POST");
    }
    const privateKeyPem = readPdvLeasePrivateKey();
    if (!privateKeyPem) {
      throw buildHttpError(503, "Licenca do PDV ainda nao configurada no servidor.", "pdv_lease_not_configured");
    }
    const body = parseJsonBody(req.body, { strict: true });
    const deviceId = String(body.deviceId || "").trim();
    if (!PDV_DEVICE_ID_PATTERN.test(deviceId)) {
      throw buildHttpError(400, "Identificacao do computador invalida.", "pdv_device_invalid");
    }
    const tenant = getOperationalTenant(getTenantStoreOptions(session), "pdv:lease");
    const commercialAccess = await getRestaurantCommercialAccess(tenant.restaurantKey);
    const subscriptionActive = PDV_ACTIVE_CONTRACT_STATUSES.has(
      String(commercialAccess?.contractStatus || "").trim().toUpperCase()
    );
    const { token, payload } = createLeaseToken({
      restaurantId: tenant.restaurantId,
      tenantId: tenant.tenantId,
      deviceId,
      subscriptionActive,
      privateKeyPem,
    });
    return json(res, 200, {
      ok: true,
      lease: token,
      issuedAt: payload.issuedAt,
      expiresAt: payload.expiresAt,
      serverTime: Date.now(),
    });
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || "Nao foi possivel emitir a licenca do PDV.",
      errorCode: error?.errorCode || (error?.statusCode ? "pdv_lease_error" : "internal_error"),
    });
  }
};

// "Fechar Gestor": pausa os pedidos do site por 15/30/60/240 min ou reabre.
// GET devolve o status que o site usa ("indisponível" ou não).
const handleAdminPresence = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const action = getAdminActionFromRequest(req) || "status";
    const storeOptions = getTenantStoreOptions(session);
    if (req.method === "POST" && (action === "pause" || action === "resume")) {
      if (session?.audience !== SESSION_AUDIENCES.RESTAURANT) {
        throw buildHttpError(403, "Somente a equipe do restaurante pode fechar o Gestor.", "presence_restaurant_only");
      }
      const body = parseJsonBody(req.body, { strict: true });
      await setPause(storeOptions, {
        minutes: action === "resume" ? 0 : Number(body.minutes),
        actorLogin: session.login,
      });
    } else if (req.method !== "GET" || action !== "status") {
      throw buildHttpError(404, "Operacao nao encontrada.", "presence_action_not_found");
    }
    if (
      session?.audience === SESSION_AUDIENCES.RESTAURANT &&
      (!isPdvAppRequiredForSession(session) || isPdvAppRequest(req))
    ) {
      await recordPresence(storeOptions, { source: isPdvAppRequest(req) ? "app" : "gestor", force: true });
    }
    const presence = await getPresence(storeOptions);
    return json(res, 200, {
      ok: true,
      presence: {
        acceptingOrders: presence.online,
        paused: Boolean(presence.paused),
        pausedUntil: presence.pausedUntil || "",
        options: PAUSE_OPTIONS_MINUTES,
      },
    });
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || "Nao foi possivel atualizar o Gestor.",
      errorCode: error?.errorCode || (error?.statusCode ? "presence_error" : "internal_error"),
    });
  }
};

// App do garçom: só as ações de garçom e uma resposta enxuta (mesas,
// comandas abertas e itens; sem valores do caixa, pagamentos ou auditoria).
const assertWaiterAppCashAction = (action) => {
  if (isWaiterAppCashAction(action)) return;
  throw buildHttpError(
    403,
    "Esta operacao nao esta disponivel no app do garcom.",
    "waiter_app_action_not_allowed"
  );
};

const pickWaiterItem = (item = {}) => ({
  id: item.id,
  productId: item.productId,
  productName: item.productName,
  notes: item.notes || "",
  quantity: item.quantity,
  unitPrice: item.unitPrice,
  totalPrice: item.totalPrice,
  status: item.status,
  createdByDisplayName: item.createdByDisplayName || "",
  sentAt: item.sentAt || null,
  createdAt: item.createdAt || "",
});

const buildWaiterSnapshot = (snapshot = {}) => ({
  generatedAt: snapshot.generatedAt || "",
  register: snapshot.register
    ? { id: snapshot.register.id, status: snapshot.register.status }
    : null,
  tables: (snapshot.tables || []).map((table) => ({
    id: table.id,
    number: table.number,
    label: table.label,
    capacity: table.capacity,
    status: table.status,
    activeTab: table.activeTab
      ? {
          id: table.activeTab.id,
          publicId: table.activeTab.publicId,
          status: table.activeTab.status,
          customerName: table.activeTab.customerName || "",
          guestCount: table.activeTab.guestCount,
          openedAt: table.activeTab.openedAt,
        }
      : null,
  })),
  activeTabs: (snapshot.activeTabs || []).map((tab) => ({
    id: tab.id,
    publicId: tab.publicId,
    status: tab.status,
    tableId: tab.tableId,
    guestCount: tab.guestCount,
    customerName: tab.customerName || "",
    waiterName: tab.waiterName || "",
    openedAt: tab.openedAt,
    items: (tab.items || []).map(pickWaiterItem),
    batches: (tab.batches || []).map((batch) => ({
      id: batch.id,
      batchNumber: batch.batchNumber,
      orderStatus: batch.orderStatus || "",
      sentAt: batch.sentAt || "",
      sentByDisplayName: batch.sentByDisplayName || "",
    })),
  })),
});

const buildWaiterIdentity = async (session) => {
  const restaurantKey = getSessionRestaurantKey(session);
  const restaurantName =
    session.restaurantName ||
    session.restaurant ||
    session.tenantContext?.restaurantName ||
    (await resolveRestaurantNameByKey(restaurantKey).catch(() => "")) ||
    "";
  return {
    login: session.login,
    displayName: session.displayName,
    restaurantKey,
    restaurantName,
  };
};

const handleAdminCashRegister = async (req, res) => {
  try {
    const session = requireAdminSession(req);
    const action = getAdminActionFromRequest(req) || "snapshot";
    const waiterApp = isWaiterAppRequest(req);
    if (waiterApp) assertWaiterAppCashAction(action);
    else assertPdvAppForRestaurant(req, session);
    const tenantOptions = getTenantStoreOptions(session);
    const actor = {
      ...buildAdminPayload(session),
      identityId: session.identityId || "",
    };

    if (req.method === "GET") {
      if (action !== "snapshot" && action !== "cash-register") {
        return json(res, 404, {
          error: "Operacao do Caixa nao encontrada.",
          errorCode: "cash_register_action_not_found",
        });
      }
      if (waiterApp) {
        const [snapshot, catalog] = await Promise.all([
          getCashRegisterSnapshot(tenantOptions),
          getAdminCatalog({}, tenantOptions),
        ]);
        return json(res, 200, {
          ok: true,
          waiter: await buildWaiterIdentity(session),
          snapshot: buildWaiterSnapshot(snapshot),
          catalog: {
            sections: catalog.sections || [],
            generatedAt: catalog.generatedAt || "",
          },
        });
      }
      const [snapshot, catalog, restaurantSettings] = await Promise.all([
        getCashRegisterSnapshot(tenantOptions),
        getAdminCatalog({}, tenantOptions),
        getAdminRestaurantSettings(tenantOptions).catch(() => null),
      ]);
      // Cabeçalho da impressão térmica (só nome, endereço e telefone).
      const settingsData = restaurantSettings?.settings || {};
      const addressFields = settingsData.addressFields || {};
      const printProfile = {
        restaurantName: settingsData.restaurantName || "",
        addressLine: [
          [addressFields.street, addressFields.number].filter(Boolean).join(", "),
          addressFields.neighborhood,
        ].filter(Boolean).join(", "),
        cityLine: [addressFields.city, addressFields.state].filter(Boolean).join(" - "),
        phone: settingsData.whatsapp || "",
      };
      return json(res, 200, {
        ok: true,
        printProfile,
        admin: await buildAdminPayloadWithCommercialAccess(
          session,
          session.tenantContext
        ),
        ...snapshot,
        catalog: {
          sections: catalog.sections || [],
          summary: catalog.summary || {},
          generatedAt: catalog.generatedAt || "",
        },
      });
    }

    if (req.method !== "POST") {
      return sendMethodNotAllowed(res, "GET, POST");
    }

    // Caixa offline: com operationId a ação roda uma vez só; o reenvio da
    // fila devolve o resultado guardado. Sem operationId, nada muda.
    const { operationId, ...body } = parseJsonBody(req.body, { strict: true });
    if (waiterApp) {
      // No app do garçom, a comanda fica sempre no nome de quem está logado.
      delete body.waiterId;
      delete body.waiterLogin;
      delete body.waiterName;
    }
    const executeAction = async () => {
      let result;
      if (action === "open") {
        result = await openCashRegister(body, actor, tenantOptions);
      } else if (action === "add-table") {
        result = await addDiningTable(actor, tenantOptions);
      } else if (action === "close") {
        result = await closeCashRegister(body, actor, tenantOptions);
      } else if (action === "movement") {
        result = await recordCashMovement(body, actor, tenantOptions);
      } else if (action === "open-tab") {
        result = await openDiningTab(body, actor, tenantOptions);
      } else if (action === "update-tab") {
        result = await updateDiningTabOccupancy(body, actor, tenantOptions);
      } else if (action === "add-item") {
        result = await addDiningTabItem(body, actor, tenantOptions);
      } else if (action === "update-item") {
        result = await updateDiningTabItem(body, actor, tenantOptions);
      } else if (action === "remove-item") {
        result = await removeDiningTabItem(body, actor, tenantOptions);
      } else if (action === "send-order") {
        result = await sendDiningOrder(body, actor, tenantOptions);
      } else if (action === "counter-order") {
        result = await createCounterOrder(body, actor, tenantOptions);
      } else if (action === "begin-closing") {
        if (Number(body.discountAmount || 0) > 0) {
          assertCashRegisterPermission(session, "cash_register_discount");
        }
        if (body.serviceChargeEnabled === false) {
          assertCashRegisterPermission(
            session,
            "cash_register_remove_service"
          );
        }
        result = await beginDiningTabClosing(body, actor, tenantOptions);
      } else if (action === "reopen-tab") {
        result = await reopenDiningTab(body, actor, tenantOptions);
      } else if (action === "confirm-payment") {
        result = await confirmDiningPayment(body, actor, tenantOptions);
      } else {
        throw buildHttpError(
          404,
          "Operacao do Caixa nao encontrada.",
          "cash_register_action_not_found"
        );
      }
      return result;
    };
    const { result, replayed } = await runCashOperation({
      operationId,
      action,
      body,
      actor,
      options: tenantOptions,
      execute: executeAction,
    });

    const snapshot = await getCashRegisterSnapshot(tenantOptions);
    if (waiterApp) {
      return json(res, 200, {
        ok: true,
        ...(operationId ? { operation: { id: operationId, replayed } } : {}),
        message: result?.message || "",
        tabId: result?.tab?.id || result?.tabId || body.tabId || "",
        snapshot: buildWaiterSnapshot(snapshot),
      });
    }
    return json(res, 200, {
      ok: true,
      ...(operationId ? { operation: { id: operationId, replayed } } : {}),
      admin: await buildAdminPayloadWithCommercialAccess(
        session,
        session.tenantContext
      ),
      ...result,
      snapshot,
    });
  } catch (error) {
    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || "Nao foi possivel concluir a operacao do Caixa.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? "cash_register_operation_error" : "internal_error"),
      requiredPermissions: error?.requiredPermissions || undefined,
      expectedTotal: error?.expectedTotal,
      paymentTotal: error?.paymentTotal,
      openTabs: error?.openTabs,
      pendingItems: error?.pendingItems,
    });
  }
};

const buildOnboardedTenantContext = (onboarding) =>
  buildTenantContext(
    {
      host: onboarding.domain?.domain || "localhost",
      matched: true,
      tenantId: onboarding.restaurant.tenantId,
      restaurantId: onboarding.restaurant.restaurantId,
      restaurantKey: onboarding.restaurant.restaurantKey,
      restaurantName: onboarding.restaurant.name,
      restaurant: onboarding.restaurant,
      domain: onboarding.domain,
      resolutionMode: "pilot",
      multiRestaurantActive: true,
    },
    {
      source: "master:onboard-restaurant",
    }
  );

const buildDeliverySettingsFromOnboarding = (payload = {}) => {
  const delivery = payload.delivery && typeof payload.delivery === "object" ? payload.delivery : {};
  const radius = Number(delivery.radiusKm || delivery.maxDeliveryRadiusKm || payload.deliveryRadiusKm || 5);
  const fee = Number(delivery.fee || delivery.fixedDeliveryFee || payload.deliveryFee || 0);

  return {
    status: {
      deliveriesEnabled: delivery.deliveriesEnabled !== false,
      pausedMessage: "",
    },
    distanceBands: Array.isArray(delivery.distanceBands) && delivery.distanceBands.length
      ? delivery.distanceBands
      : [
          {
            id: "onboarding-default-band",
            minKm: 0,
            maxKm: Number.isFinite(radius) && radius > 0 ? radius : 5,
            customerFee: Number.isFinite(fee) && fee >= 0 ? fee : 0,
            courierFee: 0,
            minimumOrder: Number(delivery.minimumOrder || 0),
            isActive: true,
          },
        ],
  };
};

const isValidOnboardingEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim().toLowerCase());

const handleMasterOnboardRestaurant = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });
  const actor = buildAdminPayload(session);
  const adminUser = payload.adminUser || payload.admin || payload.restaurant?.adminUser || null;

  if (!adminUser?.login || !adminUser?.password) {
    throw buildHttpError(
      400,
      "Informe login e senha do administrador do restaurante.",
      "missing_restaurant_admin_user"
    );
  }

  if (!isValidOnboardingEmail(adminUser.email || adminUser.login)) {
    throw buildHttpError(
      400,
      "Informe um e-mail valido para o administrador do restaurante.",
      "invalid_restaurant_admin_email"
    );
  }

  const onboarding = await createRestaurantOnboarding(payload, actor);
  const tenantContext = buildOnboardedTenantContext(onboarding);
  const restaurantPayload = payload.restaurant && typeof payload.restaurant === "object" ? payload.restaurant : payload;
  const appearance = restaurantPayload.appearance && typeof restaurantPayload.appearance === "object"
    ? restaurantPayload.appearance
    : {};
  const restaurantSettingsPayload = {
    restaurantName: onboarding.restaurant.name,
    logoUrl: restaurantPayload.logoUrl || appearance.logoUrl || "",
    bannerUrl: restaurantPayload.bannerUrl || appearance.bannerUrl || "",
    primaryColor: restaurantPayload.primaryColor || appearance.primaryColor || "",
    secondaryColor: restaurantPayload.secondaryColor || appearance.secondaryColor || "",
    whatsapp: restaurantPayload.whatsapp || "",
    addressFields: restaurantPayload.address || {},
    businessSchedule: restaurantPayload.businessSchedule || restaurantPayload.hours || {},
    deliveryBase: {
      maxDeliveryRadiusKm: restaurantPayload.delivery?.radiusKm || restaurantPayload.delivery?.maxDeliveryRadiusKm,
      fixedDeliveryFee: restaurantPayload.delivery?.fee || restaurantPayload.delivery?.fixedDeliveryFee,
      minimumDeliveryOrder: restaurantPayload.delivery?.minimumOrder,
      deliveryEnabled: restaurantPayload.delivery?.deliveriesEnabled !== false,
      pickupEnabled: restaurantPayload.pickupEnabled !== false,
    },
    businessHours: restaurantPayload.businessHours || "",
  };
  const [restaurantSettingsResult, deliverySettingsResult, adminUserResult] =
    await runWithDatabaseScope(
      {
        audience: "provisioning",
        tenantId: tenantContext.tenantId,
        restaurantId: tenantContext.restaurantId,
        restaurantKey: tenantContext.restaurantKey,
        identityId: session.identityId,
        sessionId: session.sessionId,
      },
      () =>
        Promise.all([
          updateRestaurantSettings(restaurantSettingsPayload, actor, {
            tenantContext,
          }),
          updateDeliverySettings(
            buildDeliverySettingsFromOnboarding(restaurantPayload),
            actor,
            { tenantContext }
          ),
          saveAdminUser(
            {
              user: {
                login: adminUser.login,
                name:
                  adminUser.name ||
                  adminUser.displayName ||
                  `Admin ${onboarding.restaurant.name}`,
                email: adminUser.email || adminUser.login,
                phone:
                  adminUser.phone ||
                  adminUser.telefone ||
                  restaurantPayload.phone ||
                  restaurantPayload.whatsapp ||
                  "",
                password: adminUser.password,
                status: "ACTIVE",
                userType: "OWNER",
                userScope: "RESTAURANT",
                platformScope: false,
                restaurantKey: onboarding.restaurant.restaurantKey,
                tenantId: onboarding.restaurant.tenantId,
                restaurantId: onboarding.restaurant.restaurantId,
              },
            },
            {
              ...actor,
              onboardingScope: true,
            },
            getConfiguredAdminUsers()
          ),
        ])
    );

  return json(res, 200, {
    ok: true,
    admin: actor,
    ...onboarding,
    tenantContext: serializeTenantContext(tenantContext),
    restaurantSettings: restaurantSettingsResult.settings,
    deliverySettings: deliverySettingsResult.settings,
    restaurantAdmin: adminUserResult.user,
  });
};

const handleMasterSubscriptionUpdate = async (req, res, session) => {
  const payload = parseJsonBody(req.body, { strict: true });
  const result = await updateRestaurantSubscription(payload, buildAdminPayload(session));

  return json(res, 200, {
    ok: true,
    admin: buildAdminPayload(session),
    ...result,
  });
};

const handleAdminMaster = async (req, res) => {
  const action = getAdminActionFromRequest(req) || "overview";

  try {
    if (req.method === "POST") {
      if (["onboard-restaurant", "onboarding", "restaurants"].includes(action)) {
        const platformSession = await requirePlatformAccessForRequest(req, {
          requiredPermission: "system.restaurants.create",
          errorCode: "platform_onboarding_access_required",
        });
        return await handleMasterOnboardRestaurant(req, res, platformSession);
      }

      if (["subscription", "subscriptions"].includes(action)) {
        const platformSession = await requirePlatformAccessForRequest(req, {
          requiredPermission: "system.plans.manage",
          errorCode: "platform_subscription_access_required",
        });
        return await handleMasterSubscriptionUpdate(req, res, platformSession);
      }

      return json(res, 404, {
        error: "Operacao Master de escrita nao encontrada.",
        errorCode: "master_write_action_not_found",
      });
    }

    if (req.method !== "GET") {
      return sendMethodNotAllowed(res, "GET, POST");
    }

    if (!MASTER_PANEL_ACTIONS.has(action)) {
      return json(res, 404, {
        error: "Modulo do Painel Master nao encontrado.",
        errorCode: "master_panel_action_not_found",
      });
    }

    // The Master snapshot aggregates every admin user, billing metrics and all
    // restaurants. Viewing the dashboard alone is not enough: the session must
    // also hold the view permissions for each dataset it exposes. This keeps
    // operational System roles (SUPORTE, DESENVOLVEDOR, COMERCIAL, ...) out of
    // the full platform snapshot, as before the RBAC migration.
    const platformSession = await requirePlatformAccessForRequest(req, {
      requiredPermission: [
        "system.dashboard.view",
        "system.restaurants.view",
        "system.users.view",
        "system.billing.view",
      ],
      errorCode: "master_access_required",
    });

    const usersPayload = await buildUsersPayload(getConfiguredAdminUsers());
    const metrics = await buildMasterMetricsSnapshot(usersPayload);
    const snapshot = await getMasterPlatformSnapshot({
      metrics,
      usersPayload,
    });

    return json(res, 200, {
      ...snapshot,
      admin: buildAdminPayload(platformSession),
      activeModule: action === "master" ? "overview" : action,
    });
  } catch (error) {
    if (req.method === "POST" && ["onboard-restaurant", "onboarding", "restaurants"].includes(action)) {
      return sendMasterOnboardingError(res, error);
    }

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || "Nao foi possivel carregar o Painel Master.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? "master_panel_error" : "internal_error"),
    });
  }
};

const handleAdminApi = async (req, res) => {
  const group = getAdminRouteGroup(req);
  const action = getAdminActionFromRequest(req) || group;

  if (group === "auth") {
    try {
      await guardSecurity(req, {
        routeType: "admin-auth",
        group,
        action,
        requireTenant: false,
        requireSession: false,
      });
    } catch (error) {
      return sendSecurityGuardianError(res, error);
    }

    return handleAdminAuth(req, res);
  }

  try {
    const requiredPermissions = resolveAdminRequiredPermissions(req, group);
    await guardSecurity(req, {
      routeType: "domain-admin",
      group,
      action,
      planAction: group === "dashboard" ? resolveAdminDashboardAction(req).action : action,
      requireTenant: false,
      requireSession: false,
      requireMaster: false,
      requirePlan: group !== "master",
      requiredPermissions,
      rateLimitProfile: "adminApi",
      sensitive: true,
    });

    if (group === "master") {
      await requireAdminAccessForRequest(req, requiredPermissions);
    } else {
      await requireAdminAccessForRequest(req, requiredPermissions);
      await requirePlanAccessForRequest(req, group);
    }
  } catch (error) {
    if (group === "master" && req.method === "POST" && ["onboard-restaurant", "onboarding", "restaurants"].includes(action)) {
      return sendMasterOnboardingError(res, error);
    }

    if (
      error?.publicMessage ||
      [
        "admin_permission_denied",
        "admin_session_required",
        "plan_feature_forbidden",
        "security_access_denied",
        "security_rate_limited",
        "security_temporary_block",
        "tenant_context_required",
      ].includes(error?.errorCode)
    ) {
      return sendSecurityGuardianError(res, error);
    }

    return json(res, Number(error?.statusCode || 500), {
      error: error?.message || "Acesso administrativo negado.",
      errorCode:
        error?.errorCode ||
        (error?.statusCode ? "admin_access_denied" : "internal_error"),
      requiredPermissions: error?.requiredPermissions || undefined,
      featureKey: error?.featureKey || undefined,
      planKey: error?.planKey || undefined,
      reason: error?.reason || undefined,
    });
  }

  if (group === "master") {
    return handleAdminMaster(req, res);
  }

  if (group === "dashboard") {
    return handleAdminDashboard(req, res);
  }

  if (group === "orders") {
    return handleAdminOrders(req, res);
  }

  if (group === "catalog") {
    return handleAdminCatalog(req, res);
  }

  if (group === "promotions") {
    return handleAdminPromotions(req, res);
  }

  if (group === "reviews") {
    return handleAdminReviews(req, res);
  }

  if (group === "customers") {
    return handleAdminCustomers(req, res);
  }

  if (group === "delivery-settings") {
    return handleAdminDeliverySettings(req, res);
  }

  if (group === "settings") {
    return handleAdminRestaurantSettings(req, res);
  }

  if (group === "inventory") {
    return handleAdminInventory(req, res);
  }

  if (group === "cash-register") {
    return handleAdminCashRegister(req, res);
  }

  if (group === "pdv") {
    return handleAdminPdv(req, res);
  }

  if (group === "presence") {
    return handleAdminPresence(req, res);
  }

  if (group === "finance") {
    return handleAdminFinance(req, res);
  }

  if (group === "payouts") {
    return handleAdminPayouts(req, res);
  }

  if (group === "payment-settings") {
    return handleAdminPaymentSettings(req, res);
  }

  if (group === "channels") {
    return handleAdminChannels(req, res);
  }

  if (group === "exports") {
    return handleAdminExports(req, res);
  }

  if (group === "users") {
    return handleAdminUsers(req, res);
  }

  return json(res, 404, {
    error: "Operacao administrativa nao encontrada.",
    errorCode: "admin_action_not_found",
  });
};

module.exports = handleAdminApi;
module.exports.getRestaurantAccessAddress = getRestaurantAccessAddress;
module.exports.translateRestaurantPermissionsForLegacyUi =
  translateRestaurantPermissionsForLegacyUi;
