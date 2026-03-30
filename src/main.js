import "./styles.css";

import { adminContent, categories, heroSlides, hydrateDataStore, sellerContent } from "./data.js";
import { productLookup, rebuildCatalogIndexes } from "./catalog.js";
import { renderShell } from "./components.js";
import { ui, state, createDefaultCheckoutState, createDefaultSellerState, syncStateWithApiData } from "./state.js";
import {
  addToCart,
  applyTheme,
  clearCart,
  clearPasswordReset,
  getCartSubtotal,
  getDetailedCartItems,
  persistListingView,
  persistCheckoutState,
  persistOrders,
  persistPasswordReset,
  persistSellerProfile,
  persistUser,
  removeCartItem,
  toggleTheme,
  toggleWishlist,
  updateCartQuantity,
} from "./store.js";
import { getInternalPath, money } from "./utils.js";
import { renderHomePage } from "./pages/home.js";
import { renderProductsPage, renderProductDetailPage } from "./pages/catalog.js";
import { renderCartPage, renderOrderHistoryPage, renderWishlistPage } from "./pages/cart.js";
import { renderCheckoutPage } from "./pages/checkout.js";
import {
  createPaystackTransaction,
  createStripeCheckoutSession,
  fetchStripeCheckoutSession,
  getCheckoutPaymentSummary,
  getMobileMoneyProviders,
  getPaymentGatewayLabel,
  getStoredOrderPaymentSummary,
  normalizeCheckoutPaymentValue,
  processMockPayment,
  validateCheckoutPayment,
  verifyPaystackTransaction,
} from "./payments.js";
import {
  renderEditProductPage,
  renderOrderDetailsPage,
  renderSellerDashboardPage,
  renderSellerNotificationsPage,
  renderSellerOrdersPage,
  renderSellerProductsPage,
  renderSellerProfilePage,
  renderSellerSettingsPage,
} from "./pages/backoffice.js";
import {
  renderAdminAnalyticsPage,
  renderAdminDashboardPage,
  renderAdminNotificationsPage,
  renderAdminOrderDetailsPage,
  renderAdminOrdersPage,
  renderAdminProductsPage,
  renderAdminSettingsPage,
  renderAdminSellersPage,
  renderAdminUsersPage,
} from "./pages/admin.js";
import {
  renderAboutPage,
  renderAddProductPage,
  renderContactPage,
  renderFaqPage,
  renderForgotPasswordPage,
  renderForgotPasswordVerifyPage,
  renderLoginPage,
  renderNotFoundPage,
  renderOrderConfirmationPage,
  renderProfilePage,
  renderRegisterPage,
  renderResetPasswordPage,
  renderResetPasswordSuccessPage,
} from "./pages/static.js";
import {
  authLoginRequest,
  authLogoutRequest,
  authRegisterRequest,
  createAuditLogEntry,
  createCheckoutOrderRecord,
  createContactMessageRecord,
  createReviewRecord,
  createUserNotificationRecord,
  createSellerProductRecord,
  deleteSellerProductRecord,
  ensureFrontendUserRecord,
  fetchUserRecordByEmail,
  fetchAdminCollectionsSnapshot,
  fetchCategoriesFromBackend,
  fetchNotificationsByUser,
  fetchOrdersByBuyerUser,
  fetchOrdersBySellerUser,
  fetchProductsBySellerUser,
  markAllNotificationsReadForUser,
  markNotificationReadRecord,
  syncCartStateRecords,
  syncAccountProfile,
  syncSellerProfileRecord,
  syncWishlistStateRecords,
  updateSellerProductRecord,
  uploadProductImageFromDataUrl,
  warmBackendEndpointConnections,
} from "./api/crud.js";
import {
  registerUser,
  loginUser,
  logoutUser,
  getSession,
  requestPasswordReset,
  resetPasswordWithRecovery,
  getStoredUser,
  isAuthenticated,
  clearAuth,
} from "./api/authApi.js";

const appRoot = document.querySelector("#app");
const toastRegion = document.querySelector("#toast-region");
const STRIPE_PENDING_CHECKOUT_KEY = "swiftbuy-stripe-pending-checkout";
const PAYSTACK_PENDING_CHECKOUT_KEY = "swiftbuy-paystack-pending-checkout";
const PUBLIC_ROUTE_PATTERNS = [
  /^\/checkout(?:\/(shipping|payment|review))?$/,
  /^\/login$/,
  /^\/register$/,
  /^\/forgot-password$/,
  /^\/forgot-password\/verify$/,
  /^\/reset-password$/,
  /^\/reset-password\/success$/,
];
const MANAGED_FORMS = new Set([
  "newsletter",
  "promo-code",
  "checkout-shipping",
  "checkout-payment",
  "login",
  "register",
  "forgot-password-request",
  "reset-password",
  "account-profile",
  "contact",
  "seller-profile",
  "seller-settings",
  "add-product",
  "edit-product",
  "admin-settings-profile",
  "admin-settings-security",
  "admin-settings-system",
]);
const LOADING_FORMS = new Set([
  "newsletter",
  "checkout-shipping",
  "checkout-payment",
  "login",
  "register",
  "forgot-password-request",
  "reset-password",
  "account-profile",
  "contact",
  "seller-profile",
  "seller-settings",
  "add-product",
  "edit-product",
  "admin-settings-profile",
  "admin-settings-security",
  "admin-settings-system",
]);
const PRODUCT_UPLOAD_MAX_SIZE_BYTES = 10 * 1024 * 1024;
const IMAGE_FALLBACK_SRC =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" viewBox="0 0 960 960">' +
      '<rect width="960" height="960" fill="#edf1f8"/>' +
      '<rect x="200" y="180" width="560" height="600" rx="40" fill="#dce4f1"/>' +
      '<circle cx="350" cy="360" r="60" fill="#9bb0cf"/>' +
      '<path d="M250 680l150-170 110 120 80-90 120 140H250z" fill="#8aa0c2"/>' +
      '<text x="480" y="850" text-anchor="middle" font-family="Arial, sans-serif" font-size="48" fill="#647da3">Image unavailable</text>' +
    "</svg>",
  );
const CHECKOUT_ROUTE_STEP_MAP = {
  "/checkout": 1,
  "/checkout/shipping": 1,
  "/checkout/payment": 2,
  "/checkout/review": 3,
};
const CHECKOUT_STEP_ROUTE_MAP = {
  1: "/checkout/shipping",
  2: "/checkout/payment",
  3: "/checkout/review",
};

init();

async function init() {
  applyTheme();
  await restoreAuthSession();
  document.addEventListener("click", handleDocumentClick);
  document.addEventListener("submit", handleDocumentSubmit);
  document.addEventListener("change", handleDocumentChange);
  document.addEventListener("input", handleDocumentInput);
  document.addEventListener("keydown", handleDocumentKeydown);
  document.addEventListener("error", handleImageError, true);
  window.addEventListener("popstate", () => {
    resetRouteUi();
    render();
  });

  try {
    await hydrateDataStore();
    rebuildCatalogIndexes();
    syncStateWithApiData();
  } catch (error) {
    console.error("Failed to load backend catalog data.", error);
    showToast("Could not load catalog data from backend endpoints.", "error");
  }

  try {
    await finalizePaystackCheckoutFromReturn();
  } catch (error) {
    console.error("Failed to finalize Paystack checkout return flow.", error);
  }

  try {
    await finalizeStripeCheckoutFromReturn();
  } catch (error) {
    console.error("Failed to finalize Stripe checkout return flow.", error);
  }

  void syncSessionDataFromBackend();
  render();
}

async function restoreAuthSession() {
  const storedUser = getStoredUser();
  const previousUserKey = `${String(state.user?.id || "").trim()}::${String(state.user?.email || "").trim().toLowerCase()}`;

  if (!isAuthenticated()) {
    if (state.user) {
      state.user = null;
      persistUser();
      resetBuyerOrderState();
    }
    return;
  }

  const sessionResult = await getSession();

  if (!sessionResult.success) {
    if (sessionResult.error !== "NETWORK_ERROR") {
      clearAuth();
      if (state.user) {
        state.user = null;
        persistUser();
        resetBuyerOrderState();
      }
      return;
    }

    if (storedUser && !state.user) {
      state.user = {
        id: storedUser.id || "",
        name: storedUser.name || storedUser.email?.split("@")[0] || "User",
        email: String(storedUser.email || "").trim().toLowerCase(),
        username: storedUser.username || storedUser.email?.split("@")[0] || "",
        phone: storedUser.phone || "",
      };
      persistUser();
    }
    return;
  }

  const sessionUser = sessionResult.data?.user || storedUser;
  if (!sessionUser?.email) {
    return;
  }

  state.user = {
    ...(state.user || {}),
    id: sessionUser.id || state.user?.id || "",
    name: sessionUser.name || state.user?.name || sessionUser.email.split("@")[0],
    email: String(sessionUser.email || "").trim().toLowerCase(),
    username:
      sessionUser.username ||
      state.user?.username ||
      String(sessionUser.email || "").split("@")[0],
    phone: state.user?.phone || "",
  };

  try {
    const backendUser = await fetchUserRecordByEmail(state.user.email);
    if (backendUser) {
      state.user = {
        ...state.user,
        id: backendUser.id || state.user.id,
        name: backendUser.name || state.user.name,
        username: backendUser.username || state.user.username,
        phone: backendUser.phone || state.user.phone || "",
      };
    }
  } catch {
    // Keep the verified auth session user even when profile enrichment fails.
  }

  const currentUserKey = `${String(state.user?.id || "").trim()}::${String(state.user?.email || "").trim().toLowerCase()}`;
  if (previousUserKey && previousUserKey !== "::" && previousUserKey !== currentUserKey) {
    resetBuyerOrderState();
  }

  persistUser();
}

function matchRoute(pathname) {
  const routes = [
    { name: "home", pattern: /^\/$/, title: state.user ? "Home" : "Sign In", render: () => state.user ? renderHomePage() : renderLoginPage() },
    { name: "products", pattern: /^\/products$/, title: "Products", render: () => renderProductsPage() },
    { name: "product", pattern: /^\/product\/([^/]+)$/, title: "Product Detail", render: ([id]) => renderProductDetailPage(id) },
    { name: "cart", pattern: /^\/cart$/, title: "Cart", render: () => renderCartPage() },
    { name: "checkout", pattern: /^\/checkout$/, title: "Checkout", render: () => renderCheckoutPage() },
    { name: "checkout", pattern: /^\/checkout\/shipping$/, title: "Checkout - Shipping", render: () => renderCheckoutPage() },
    { name: "checkout", pattern: /^\/checkout\/payment$/, title: "Checkout - Payment", render: () => renderCheckoutPage() },
    { name: "checkout", pattern: /^\/checkout\/review$/, title: "Checkout - Review", render: () => renderCheckoutPage() },
    { name: "order-confirmation", pattern: /^\/order-confirmation$/, title: "Order Confirmed", render: () => renderOrderConfirmationPage() },
    { name: "login", pattern: /^\/login$/, title: "Sign In", render: () => renderLoginPage() },
    { name: "forgot-password", pattern: /^\/forgot-password$/, title: "Forgot Password", render: () => renderForgotPasswordPage() },
    { name: "forgot-password-verify", pattern: /^\/forgot-password\/verify$/, title: "Check Email", render: () => renderForgotPasswordVerifyPage() },
    { name: "register", pattern: /^\/register$/, title: "Create Account", render: () => renderRegisterPage() },
    { name: "reset-password", pattern: /^\/reset-password$/, title: "Create New Password", render: () => renderResetPasswordPage() },
    { name: "reset-password-success", pattern: /^\/reset-password\/success$/, title: "Password Updated", render: () => renderResetPasswordSuccessPage() },
    { name: "profile", pattern: /^\/profile$/, title: "My Account", render: () => renderProfilePage() },
    { name: "dashboard", pattern: /^\/dashboard$/, title: "Dashboard", render: () => renderWorkspaceDashboardPage() },
    { name: "add-product", pattern: /^\/add-product$/, title: "Add Product", render: () => renderAddProductPage() },
    { name: "edit-product", pattern: /^\/edit-product\/([^/]+)$/, title: "Edit Product", render: ([id]) => renderEditProductPage(id) },
    { name: "order-details", pattern: /^\/order-details\/([^/]+)$/, title: "Order Details", render: ([id]) => renderOrderDetailsPage(id) },
    { name: "seller-dashboard", pattern: /^\/seller-dashboard$/, title: "Seller Dashboard", render: () => renderSellerDashboardPage() },
    { name: "seller-products", pattern: /^\/seller-products$/, title: "Seller Products", render: () => renderSellerProductsPage() },
    { name: "seller-orders", pattern: /^\/seller-orders$/, title: "Seller Orders", render: () => renderSellerOrdersPage() },
    { name: "seller-analytics", pattern: /^\/seller-analytics$/, title: "Seller Dashboard", render: () => renderSellerDashboardPage() },
    { name: "seller-settings", pattern: /^\/seller-settings$/, title: "Seller Settings", render: () => renderSellerSettingsPage() },
    { name: "seller-notifications", pattern: /^\/seller-notifications$/, title: "Seller Notifications", render: () => renderSellerNotificationsPage() },
    { name: "seller-profile", pattern: /^\/seller-profile$/, title: "Seller Profile", render: () => renderSellerProfilePage() },
    { name: "admin-dashboard", pattern: /^\/admin-dashboard$/, title: "Admin Dashboard", render: () => renderAdminDashboardPage() },
    { name: "admin-products", pattern: /^\/admin-products$/, title: "Admin Products", render: () => renderAdminProductsPage() },
    { name: "admin-orders", pattern: /^\/admin-orders$/, title: "Admin Orders", render: () => renderAdminOrdersPage() },
    { name: "admin-order-details", pattern: /^\/admin-order-details\/([^/]+)$/, title: "Admin Order Details", render: ([id]) => renderAdminOrderDetailsPage(id) },
    { name: "admin-users", pattern: /^\/admin-users$/, title: "Admin Users", render: () => renderAdminUsersPage() },
    { name: "admin-sellers", pattern: /^\/admin-sellers$/, title: "Admin Sellers", render: () => renderAdminSellersPage() },
    { name: "admin-analytics", pattern: /^\/admin-analytics$/, title: "Admin Analytics", render: () => renderAdminAnalyticsPage() },
    { name: "admin-notifications", pattern: /^\/admin-notifications$/, title: "Admin Notifications", render: () => renderAdminNotificationsPage() },
    { name: "admin-settings", pattern: /^\/admin-settings$/, title: "Admin Settings", render: () => renderAdminSettingsPage() },
    { name: "order-history", pattern: /^\/order-history$/, title: "Order History", render: () => renderOrderHistoryPage() },
    { name: "wishlist", pattern: /^\/wishlist$/, title: "Wishlist", render: () => renderWishlistPage() },
    { name: "about", pattern: /^\/about$/, title: "About", render: () => renderAboutPage() },
    { name: "contact", pattern: /^\/contact$/, title: "Contact", render: () => renderContactPage() },
    { name: "faq", pattern: /^\/faq$/, title: "FAQ", render: () => renderFaqPage() },
  ];

  for (const route of routes) {
    const match = pathname.match(route.pattern);
    if (match) {
      return { name: route.name, title: route.title, content: route.render(match.slice(1)) };
    }
  }

  return { name: "not-found", title: "Not Found", content: renderNotFoundPage() };
}

function renderWorkspaceDashboardPage() {
  return renderProfilePage();
}

function render() {
  clearPageEffects();
  syncPasswordRecoveryFromUrl();

  const authRedirect = getAuthRedirectPathForPath(`${window.location.pathname}${window.location.search}`);
  if (authRedirect && `${window.location.pathname}${window.location.search}` !== authRedirect) {
    window.history.replaceState({}, "", authRedirect);
  }

  const checkoutRedirect = getCheckoutRedirectPath(window.location.pathname);
  if (checkoutRedirect && window.location.pathname !== checkoutRedirect) {
    window.history.replaceState({}, "", checkoutRedirect);
  }

  syncCheckoutStepFromPath(window.location.pathname);

  const route = matchRoute(window.location.pathname);
  document.title = `${route.title} | SwiftBuy`;
  appRoot.innerHTML = renderShell(route.name, route.content);

  initFormEnhancements();
  initRevealAnimations();

  if (route.name === "home" && state.user) {
    initHeroCarousel();
    initCountdown();
  }

  void refreshWorkspaceDataForRoute(route.name);
}

async function refreshWorkspaceDataForRoute(routeName) {
  if (!state.user?.email) {
    return;
  }

  const sellerRouteNames = new Set([
    "seller-dashboard",
    "seller-products",
    "seller-orders",
    "seller-analytics",
    "seller-settings",
    "seller-notifications",
    "seller-profile",
    "add-product",
    "edit-product",
  ]);

  if (!sellerRouteNames.has(routeName)) {
    return;
  }

  const currentPath = `${window.location.pathname}${window.location.search}`;
  const now = Date.now();
  if (
    ui.sellerSyncPath === currentPath &&
    Number.isFinite(Number(ui.sellerSyncAt)) &&
    now - Number(ui.sellerSyncAt) < 15000
  ) {
    return;
  }

  if (ui.sellerSyncInFlight) {
    return;
  }

  ui.sellerSyncInFlight = true;
  ui.sellerSyncPath = currentPath;

  try {
    await syncSellerWorkspaceFromBackend();
    ui.sellerSyncAt = Date.now();

    const activeRoute = matchRoute(window.location.pathname).name;
    if (activeRoute === routeName) {
      render();
    }
  } catch (error) {
    console.warn("Seller route refresh failed.", error);
  } finally {
    ui.sellerSyncInFlight = false;
  }
}

function clearPageEffects() {
  if (ui.heroTimer) {
    window.clearInterval(ui.heroTimer);
    ui.heroTimer = null;
  }
  if (ui.countdownTimer) {
    window.clearInterval(ui.countdownTimer);
    ui.countdownTimer = null;
  }
  if (ui.revealObserver) {
    ui.revealObserver.disconnect();
    ui.revealObserver = null;
  }
}

function resetRouteUi() {
  ui.mobileFilterOpen = false;
  ui.modal = null;
  if (!isCheckoutPath(window.location.pathname)) {
    ui.checkout = createDefaultCheckoutState();
    persistCheckoutState();
  }
}

function isCheckoutPath(pathname) {
  return Object.prototype.hasOwnProperty.call(CHECKOUT_ROUTE_STEP_MAP, pathname);
}

function getCheckoutStepForPath(pathname) {
  return CHECKOUT_ROUTE_STEP_MAP[pathname] || 1;
}

function getCheckoutPathForStep(step) {
  return CHECKOUT_STEP_ROUTE_MAP[Number(step)] || CHECKOUT_STEP_ROUTE_MAP[1];
}

function syncCheckoutStepFromPath(pathname) {
  if (!isCheckoutPath(pathname)) {
    return;
  }

  ui.checkout.step = getCheckoutStepForPath(pathname);
  persistCheckoutState();
}

function navigateCheckout(path, options = {}) {
  persistCheckoutState();
  try {
    navigate(path, options);
  } catch (error) {
    console.error("Checkout navigation failed, falling back to full page load.", error);
    window.location[options.replace ? "replace" : "assign"](path);
  }
}

function getCheckoutRedirectPath(pathname) {
  if (!isCheckoutPath(pathname)) {
    return "";
  }

  if (!getDetailedCartItems().length) {
    return "/cart";
  }

  if (pathname === "/checkout") {
    return "/checkout/shipping";
  }

  if (pathname === "/checkout/payment" && !validateShippingStep()) {
    return "/checkout/shipping";
  }

  if (pathname === "/checkout/review") {
    if (!validateShippingStep()) {
      return "/checkout/shipping";
    }
    if (!validateCheckoutPayment(ui.checkout).valid) {
      return "/checkout/payment";
    }
  }

  return "";
}

function startPasswordReset(email) {
  ui.passwordReset = {
    email: String(email || "").trim().toLowerCase(),
    requestedAt: new Date().toISOString(),
    recoveryAccessToken: "",
    recoveryRefreshToken: "",
    completedAt: "",
  };
  persistPasswordReset();
}

function hasPasswordRecoverySession() {
  return Boolean(
    String(ui.passwordReset.recoveryAccessToken || "").trim() &&
      String(ui.passwordReset.recoveryRefreshToken || "").trim(),
  );
}

function syncPasswordRecoveryFromUrl() {
  const hashParams = new URLSearchParams(String(window.location.hash || "").replace(/^#/, ""));
  const queryParams = new URLSearchParams(window.location.search || "");

  const accessToken = String(
    hashParams.get("access_token") || queryParams.get("access_token") || "",
  ).trim();
  const refreshToken = String(
    hashParams.get("refresh_token") || queryParams.get("refresh_token") || "",
  ).trim();
  const resetType = String(hashParams.get("type") || queryParams.get("type") || "").trim().toLowerCase();

  if (!accessToken || !refreshToken || resetType !== "recovery") {
    return;
  }

  ui.passwordReset = {
    ...ui.passwordReset,
    recoveryAccessToken: accessToken,
    recoveryRefreshToken: refreshToken,
    completedAt: "",
  };
  persistPasswordReset();

  const tokenKeys = [
    "access_token",
    "refresh_token",
    "type",
    "token_type",
    "expires_in",
    "expires_at",
  ];
  tokenKeys.forEach((key) => queryParams.delete(key));

  const cleanSearch = queryParams.toString();
  const targetPath = getInternalPath("/reset-password");
  const targetUrl = `${targetPath}${cleanSearch ? `?${cleanSearch}` : ""}`;
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  if (currentUrl !== targetUrl) {
    window.history.replaceState({}, "", targetUrl);
    return;
  }

  if (window.location.hash) {
    window.history.replaceState({}, "", targetUrl);
  }

  return;
}

function clearPasswordRecoverySession() {
  ui.passwordReset = {
    ...ui.passwordReset,
    recoveryAccessToken: "",
    recoveryRefreshToken: "",
  };
  persistPasswordReset();
}

function getPasswordResetRedirectUrl() {
  return new URL(getInternalPath("/reset-password"), window.location.origin).toString();
}

function passwordMeetsRequirements(password) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

function normalizeSellerStock(value) {
  return Math.max(0, Math.floor(Number(value) || 0));
}

function resolveSellerInventoryStatus(stock, requestedStatus = "In stock") {
  const normalizedStatus = String(requestedStatus || "").trim().toLowerCase();

  if (normalizedStatus === "pre-order") {
    return "Pre-order";
  }
  if (stock <= 0 || normalizedStatus === "out of stock") {
    return "Out of stock";
  }
  if (normalizedStatus === "low stock" || stock <= 5) {
    return "Low stock";
  }

  return "In stock";
}

function isNumericId(value) {
  return /^\d+$/.test(String(value || "").trim());
}

function buildSellerProductRecord(apiProduct, fallback = {}) {
  const nextId =
    String(apiProduct?.id || "").trim() ||
    String(fallback.id || "").trim() ||
    `seller-${Date.now()}`;
  const stock = normalizeSellerStock(apiProduct?.stock ?? fallback.stock);
  const inventoryStatus = resolveSellerInventoryStatus(
    stock,
    apiProduct?.inventory_status ||
      apiProduct?.inventoryStatus ||
      fallback.inventoryStatus ||
      "In stock",
  );
  const originalPrice = Number(
    apiProduct?.original_price ?? apiProduct?.originalPrice ?? fallback.originalPrice,
  );

  return {
    id: nextId,
    name: String(apiProduct?.name || fallback.name || "").trim(),
    price: Number(apiProduct?.price ?? fallback.price ?? 0),
    originalPrice: Number.isFinite(originalPrice) && originalPrice > 0 ? originalPrice : null,
    category: String(fallback.category || apiProduct?.category || "General").trim(),
    brand: String(apiProduct?.brand || fallback.brand || "SwiftBuy").trim(),
    stock,
    inventoryStatus,
    imageUrl: String(apiProduct?.image_url || apiProduct?.imageUrl || fallback.imageUrl || "").trim(),
    secondaryImageUrl: String(
      apiProduct?.hover_image ||
        apiProduct?.secondary_image_url ||
        apiProduct?.secondaryImageUrl ||
        fallback.secondaryImageUrl ||
        "",
    ).trim(),
    description: String(apiProduct?.description || fallback.description || "").trim(),
    sellerName: String(fallback.sellerName || apiProduct?.sellerName || "SwiftBuy Seller").trim(),
    sellerEmail: String(fallback.sellerEmail || apiProduct?.sellerEmail || "").trim().toLowerCase(),
    sellerStoreName: String(fallback.sellerStoreName || apiProduct?.sellerStoreName || "").trim(),
    createdAt: String(apiProduct?.created_at || apiProduct?.createdAt || fallback.createdAt || new Date().toISOString()),
  };
}

function buildCurrentUserProfile(overrides = {}) {
  const current = state.user || {};
  return {
    id: overrides.id ?? current.id,
    name: String(overrides.name ?? current.name ?? "").trim(),
    username: String(overrides.username ?? current.username ?? "").trim(),
    email: String(overrides.email ?? current.email ?? "").trim().toLowerCase(),
    phone: String(overrides.phone ?? current.phone ?? "").trim(),
  };
}

function queueAuditEvent(payload = {}) {
  const hasUser = state.user && state.user.email;
  void createAuditLogEntry({
    user: hasUser ? buildCurrentUserProfile() : null,
    action: payload.action || "frontend_action",
    tableName: payload.tableName || null,
    recordId: payload.recordId || null,
    oldValue: payload.oldValue || null,
    newValue: payload.newValue || null,
  }).catch((error) => {
    console.warn("Audit log sync failed.", error);
  });
}

async function ensureBackendUserIdentity(overrides = {}) {
  const profile = buildCurrentUserProfile(overrides);
  if (!profile.email) {
    return null;
  }

  const userRecord = await ensureFrontendUserRecord(profile);
  if (userRecord?.id) {
    state.user = {
      ...state.user,
      ...profile,
      id: userRecord.id,
    };
    persistUser();
  }

  return userRecord;
}

function mapBackendNotificationToSeller(notification) {
  const createdAt = notification?.created_at || new Date().toISOString();
  const relatedId = notification?.related_id ? String(notification.related_id) : "";
  const href = relatedId ? `/order-details/${encodeURIComponent(relatedId)}` : "/seller-notifications";
  return {
    id: String(notification?.id || `seller-notice-${Date.now()}`),
    title: String(notification?.title || "Seller update"),
    message: String(notification?.message || "A new store update is available."),
    category: String(notification?.type || "system"),
    time: new Date(createdAt).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
    href,
    ctaLabel: relatedId ? "Open order" : "Open notifications",
    unread: !Boolean(notification?.is_read),
  };
}

function mapBackendNotificationToAdmin(notification) {
  const createdAt = notification?.created_at || new Date().toISOString();
  return {
    id: String(notification?.id || `admin-notice-${Date.now()}`),
    title: String(notification?.title || "Admin alert"),
    message: String(notification?.message || "A new platform alert is available."),
    category: String(notification?.type || "system"),
    time: new Date(createdAt).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
    severity:
      String(notification?.type || "").toLowerCase() === "system"
        ? "Warning"
        : String(notification?.type || "").toLowerCase() === "order"
          ? "Info"
          : "Critical",
    unread: !Boolean(notification?.is_read),
    href: "/admin-notifications",
  };
}

function mapBackendOrderToHistoryItem(order) {
  const createdAt = order?.created_at || new Date().toISOString();
  return {
    id: String(order?.order_number || order?.id || `ORD-${Date.now()}`),
    backendOrderId: Number(order?.id) || null,
    date: new Date(createdAt).toISOString().slice(0, 10),
    status: String(order?.status || "Pending"),
    subtotal: Number(order?.subtotal || 0),
    shippingFee: Number(order?.shipping_cost || 0),
    tax: Number(order?.tax || 0),
    total: Number(order?.total || 0),
    itemsCount: Number(order?.items_count || 0) || 1,
    customer: state.user?.name || "SwiftBuy Customer",
    email: state.user?.email || "",
    shippingAddress: String(order?.shipping_address || ""),
    paymentMethod: String(order?.notes || "Card payment"),
  };
}

function mapBackendSellerOrder(order) {
  const createdAt = order?.created_at || new Date().toISOString();
  const buyerName = String(order?.buyer_name || order?.customer_name || "").trim();
  const buyerEmail = String(order?.buyer_email || "").trim();
  const shippingName = String(String(order?.shipping_address || "").split(",")[0] || "").trim();
  const lineItems = (Array.isArray(order?.items) ? order.items : []).map((item, index) => {
    const quantity = Math.max(1, Math.floor(Number(item?.quantity) || 1));
    const subtotal = Number(item?.subtotal);
    const rawPrice = Number(item?.price);
    const unitPrice =
      Number.isFinite(rawPrice) && rawPrice > 0
        ? rawPrice
        : Number.isFinite(subtotal)
          ? subtotal / quantity
          : 0;

    return {
      name: String(item?.name || item?.product_name || "Marketplace item"),
      quantity,
      price: unitPrice,
      sku: String(item?.sku || item?.product_id || `ITEM-${index + 1}`),
    };
  });
  const lineItemCount = lineItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
  const productNames = (Array.isArray(order?.product_names) ? order.product_names : [])
    .map((entry) => String(entry || "").trim())
    .filter(Boolean);

  return {
    id: String(order?.order_number || order?.id || ""),
    backendOrderId: Number(order?.id) || null,
    date: new Date(createdAt).toISOString().slice(0, 10),
    status: String(order?.status || "Pending"),
    subtotal: Number(order?.subtotal || 0),
    shippingFee: Number(order?.shipping_cost || 0),
    tax: Number(order?.tax || 0),
    total: Number(order?.total || 0),
    customer: buyerName || shippingName || "Marketplace customer",
    email: buyerEmail,
    paymentMethod: String(order?.notes || "Card payment"),
    quantity: Number(order?.items_count || order?.quantity || lineItemCount || 1),
    itemsCount: Number(order?.items_count || order?.quantity || lineItemCount || 1),
    productName: String(order?.product_name || productNames[0] || lineItems[0]?.name || "Order items"),
    productNames,
    shippingAddress: String(order?.shipping_address || ""),
    trackingNumber: String(order?.tracking_number || ""),
    items: lineItems,
  };
}

function mergeOrdersIntoState(incomingOrders = []) {
  const nextOrders = (Array.isArray(incomingOrders) ? incomingOrders : []).filter((order) =>
    Number(order?.backendOrderId) > 0,
  );

  state.orders = [...nextOrders].sort((left, right) => {
    const leftTime = Date.parse(String(left?.date || "")) || 0;
    const rightTime = Date.parse(String(right?.date || "")) || 0;
    return rightTime - leftTime;
  });
  persistOrders();
}

function resolveCategoryNameFromId(categoryId) {
  const match = categories.find((item) => String(item.id) === String(categoryId));
  return match?.name || "General";
}

async function syncBuyerOrdersFromBackend() {
  if (!state.user?.email) {
    resetBuyerOrderState();
    return;
  }

  try {
    const result = await fetchOrdersByBuyerUser(buildCurrentUserProfile());
    if (result?.user?.id) {
      state.user = {
        ...state.user,
        id: result.user.id,
      };
      persistUser();
    }
    const mapped = (result?.orders || []).map(mapBackendOrderToHistoryItem);
    mergeOrdersIntoState(mapped);
  } catch (error) {
    console.warn("Buyer order sync failed.", error);
    resetBuyerOrderState();
  }
}

async function syncSellerWorkspaceFromBackend() {
  if (!state.user?.email) {
    return;
  }

  const pathname = String(window.location.pathname || "").toLowerCase();
  const isSellerPath =
    pathname.startsWith("/seller") ||
    pathname.startsWith("/add-product") ||
    pathname.startsWith("/edit-product");
  if (!isSellerPath) {
    return;
  }

  try {
    const [productFetchResult, orderFetchResult] = await Promise.allSettled([
      fetchProductsBySellerUser(buildCurrentUserProfile(), sellerContent.profile || {}),
      fetchOrdersBySellerUser(buildCurrentUserProfile(), sellerContent.profile || {}),
    ]);

    const productResult =
      productFetchResult.status === "fulfilled" ? productFetchResult.value : null;
    const orderResult =
      orderFetchResult.status === "fulfilled" ? orderFetchResult.value : null;
    const nextSyncState = {
      ...(sellerContent.sync || {}),
      productsError: "",
      ordersError: "",
    };

    if (productFetchResult.status === "rejected") {
      console.warn("Seller product sync failed.", productFetchResult.reason);
      nextSyncState.productsError = describeSellerWorkspaceSyncError(
        productFetchResult.reason,
        "Seller products",
      );
    }
    if (orderFetchResult.status === "rejected") {
      console.warn("Seller order sync failed.", orderFetchResult.reason);
      nextSyncState.ordersError = describeSellerWorkspaceSyncError(
        orderFetchResult.reason,
        "Seller orders",
      );
    }

    if (productResult?.user?.id || orderResult?.user?.id) {
      state.user = {
        ...state.user,
        id: productResult?.user?.id || orderResult?.user?.id,
      };
      persistUser();
    }

    if (productResult) {
      const backendProducts = (productResult.products || []).map((product) =>
        buildSellerProductRecord(product, {
          id: String(product?.id || `seller-${Date.now()}`),
          category: resolveCategoryNameFromId(product?.category_id),
          sellerName: sellerContent.profile?.sellerName || state.user?.name || "SwiftBuy Seller",
          sellerEmail: sellerContent.profile?.email || state.user?.email || "",
          sellerStoreName: sellerContent.profile?.storeName || "",
        }),
      );

      const localOnlyProducts = (state.seller.products || []).filter((product) => !isNumericId(product?.id));
      state.seller.products = [...backendProducts, ...localOnlyProducts];
      state.seller.ownerEmail = state.user?.email || state.seller.ownerEmail;
      persistSellerProfile();
    }

    if (orderResult) {
      sellerContent.orders = (orderResult.orders || []).map(mapBackendSellerOrder);
      sellerContent.dashboard = {
        ...(sellerContent.dashboard || {}),
        recentOrders: sellerContent.orders.slice(0, 6),
      };
    }

    sellerContent.sync = nextSyncState;
  } catch (error) {
    console.warn("Seller workspace sync failed.", error);
    sellerContent.sync = {
      ...(sellerContent.sync || {}),
      productsError:
        sellerContent.sync?.productsError || describeSellerWorkspaceSyncError(error, "Seller products"),
      ordersError:
        sellerContent.sync?.ordersError || describeSellerWorkspaceSyncError(error, "Seller orders"),
    };
  }
}

async function syncNotificationsFromBackend() {
  if (!state.user?.email) {
    return;
  }

  try {
    const userRecord = await ensureBackendUserIdentity();
    const userId = Number(userRecord?.id) || Number(state.user?.id) || 0;
    if (!userId) {
      return;
    }

    const notifications = await fetchNotificationsByUser(userId, { limit: 100 });
    const pathname = String(window.location.pathname || "").toLowerCase();
    const isSellerPath = pathname.startsWith("/seller") || pathname.startsWith("/add-product") || pathname.startsWith("/edit-product");
    const isAdminPath = pathname.startsWith("/admin");

    if (isSellerPath) {
      sellerContent.notifications = notifications.map(mapBackendNotificationToSeller);
      return;
    }

    if (isAdminPath) {
      adminContent.notifications = notifications.map(mapBackendNotificationToAdmin);
    }
  } catch (error) {
    console.warn("Notification sync failed.", error);
  }
}

async function syncCartWithBackend() {
  if (!state.user?.email) {
    return;
  }
  try {
    await syncCartStateRecords({
      user: buildCurrentUserProfile(),
      cartItems: state.cart,
    });
  } catch (error) {
    console.warn("Cart sync failed.", error);
  }
}

async function syncWishlistWithBackend() {
  if (!state.user?.email) {
    return;
  }
  try {
    await syncWishlistStateRecords({
      user: buildCurrentUserProfile(),
      wishlistProductIds: state.wishlist,
    });
  } catch (error) {
    console.warn("Wishlist sync failed.", error);
  }
}

async function syncAdminWorkspaceFromBackend() {
  const pathname = String(window.location.pathname || "").toLowerCase();
  if (!state.user || !pathname.startsWith("/admin")) {
    return;
  }

  try {
    const snapshot = await fetchAdminCollectionsSnapshot();
    const sellersById = new Map((snapshot.sellers || []).map((item) => [Number(item.id), item]));
    const usersById = new Map((snapshot.users || []).map((item) => [Number(item.id), item]));

    adminContent.products = (snapshot.products || []).map((product) => {
      const seller = sellersById.get(Number(product?.seller_id));
      const owner = usersById.get(Number(seller?.user_id));
      return {
        id: String(product?.id || ""),
        name: String(product?.name || "Product"),
        seller: String(owner?.name || "Marketplace seller"),
        category: resolveCategoryNameFromId(product?.category_id),
        updatedAt: product?.updated_at ? new Date(product.updated_at).toLocaleDateString("en-US") : "Updated recently",
        image: String(product?.image_url || ""),
        price: Number(product?.price || 0),
        stock: Number(product?.stock || 0),
        status: String(product?.inventory_status || "Active"),
      };
    });

    adminContent.orders = (snapshot.orders || []).map((order) => {
      const buyer = usersById.get(Number(order?.buyer_id));
      return {
        id: String(order?.order_number || order?.id || ""),
        backendOrderId: Number(order?.id) || null,
        customer: String(buyer?.name || "Marketplace customer"),
        email: String(buyer?.email || ""),
        itemsCount: Number(order?.items_count || 0),
        total: Number(order?.total || 0),
        status: String(order?.status || "Pending"),
        paymentMethod: String(order?.notes || "Card payment"),
        date: order?.created_at ? new Date(order.created_at).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      };
    });

    adminContent.users = (snapshot.users || []).map((user) => ({
      id: String(user?.id || ""),
      name: String(user?.name || "User"),
      email: String(user?.email || ""),
      role: "user",
      status: user?.is_active === false ? "Suspended" : "Active",
      joinedAt: user?.created_at ? new Date(user.created_at).toISOString().slice(0, 10) : "",
    }));

    adminContent.sellers = (snapshot.sellers || []).map((seller) => {
      const owner = usersById.get(Number(seller?.user_id));
      return {
        id: String(seller?.id || ""),
        storeName: String(seller?.store_name || "Store"),
        ownerName: String(owner?.name || "Seller"),
        email: String(owner?.email || ""),
        productsCount: Number(seller?.total_products || 0),
        totalSales: money(Number(seller?.earnings || 0)),
        rating: `${Number(seller?.rating || 0).toFixed(1)} / 5`,
        status: seller?.is_verified ? "Approved" : "Pending",
        joinDate: seller?.created_at ? new Date(seller.created_at).toISOString().slice(0, 10) : "",
      };
    });

    adminContent.notifications = (snapshot.notifications || []).map(mapBackendNotificationToAdmin);
    adminContent.dashboard = {
      ...(adminContent.dashboard || {}),
      recentOrders: adminContent.orders.slice(0, 6),
      recentActivity: adminContent.notifications.slice(0, 6).map((item) => ({
        title: item.title,
        meta: item.message,
        icon: "mail",
        type: item.category,
      })),
    };
  } catch (error) {
    console.warn("Admin workspace sync failed.", error);
  }
}

async function syncSessionDataFromBackend() {
  try {
    const result = await warmBackendEndpointConnections();
    console.info(`Backend endpoint warmup: ${result.connected}/${result.total} reachable.`);
  } catch (error) {
    console.warn("Endpoint warmup failed.", error);
  }

  try {
    const backendCategories = await fetchCategoriesFromBackend();
    const existingIds = new Set(categories.map((item) => String(item.id)));
    backendCategories.forEach((category) => {
      const id = String(category?.id || "");
      if (!id || existingIds.has(id)) {
        return;
      }
      categories.push({
        id,
        name: String(category?.name || "Category"),
        slug: String(category?.name || "category")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, ""),
        image: "",
      });
    });
  } catch (error) {
    console.warn("Category sync failed.", error);
  }

  if (!state.user?.email) {
    return;
  }

  await ensureBackendUserIdentity();
  await Promise.allSettled([
    syncBuyerOrdersFromBackend(),
    syncSellerWorkspaceFromBackend(),
    syncAdminWorkspaceFromBackend(),
    syncNotificationsFromBackend(),
    syncCartWithBackend(),
    syncWishlistWithBackend(),
  ]);
}

function clearUiSessionState() {
  ui.mobileFilterOpen = false;
  ui.promoCode = "";
  ui.modal = null;
  ui.checkout = createDefaultCheckoutState();
  persistCheckoutState();
  ui.lastOrderId = null;
  clearPasswordReset();
}

function resetBuyerOrderState() {
  state.orders = [];
  persistOrders();
  ui.lastOrderId = null;
}

function describeSellerWorkspaceSyncError(error, label = "Seller data") {
  const status = Number(error?.status || 0);
  const message = String(
    error?.message ||
      error?.payload?.message ||
      error?.payload?.error?.message ||
      error?.payload?.error ||
      "",
  ).trim();

  if (status === 401 || status === 403) {
    return "Your seller session is missing or expired. Sign out, sign back in, and reload this page.";
  }

  if (/failed to fetch|fetch failed|network|econnrefused|timed out|load failed/i.test(message)) {
    return "The backend API could not be reached at http://localhost:5001. Start the backend server and reload this page.";
  }

  return message || `${label} could not be loaded right now.`;
}

function isPublicPath(pathname) {
  return PUBLIC_ROUTE_PATTERNS.some((pattern) => pattern.test(pathname));
}

function isSafeInternalPath(path) {
  return typeof path === "string" && path.startsWith("/") && !path.startsWith("//");
}

function getAuthRedirectPathForPath(path) {
  if (state.user) {
    return "";
  }

  const url = new URL(path || "/", window.location.origin);
  if (isPublicPath(url.pathname)) {
    return "";
  }

  // Home page now shows login for unauthenticated users, so don't redirect
  if (url.pathname === "/") {
    return "";
  }

  const params = new URLSearchParams();
  params.set("next", `${url.pathname}${url.search}`);
  return `/login?${params.toString()}`;
}

function getPostAuthDestination() {
  const params = new URLSearchParams(window.location.search);
  const next = params.get("next");

  if (!isSafeInternalPath(next || "")) {
    return "/profile";
  }

  const nextUrl = new URL(next, window.location.origin);
  if (isPublicPath(nextUrl.pathname)) {
    return "/profile";
  }

  return `${nextUrl.pathname}${nextUrl.search}`;
}

function navigate(path, options = {}) {
  const { replace = false, scroll = true } = options;
  const requestedPath = path || "/";
  const nextPath = getAuthRedirectPathForPath(requestedPath) || requestedPath;
  const currentPath = `${window.location.pathname}${window.location.search}`;

  if (currentPath !== nextPath) {
    console.debug("[router] route transition", { from: currentPath, to: nextPath, replace });
    window.history[replace ? "replaceState" : "pushState"]({}, "", nextPath);
    resetRouteUi();
    render();
  }

  if (scroll) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function initFormEnhancements() {
  document.querySelectorAll("form[data-form]").forEach((form) => {
    form.noValidate = true;
    form.querySelectorAll("input, textarea, select").forEach((field) => {
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) {
        return;
      }
      ensureFieldFeedback(field);
    });
    syncFormState(form);
  });
}

function ensureFieldFeedback(field) {
  const container = field.closest(".form-field");
  if (!container) {
    return;
  }

  const key = getFieldKey(field);
  if (!container.querySelector(`[data-field-feedback="${key}"]`)) {
    const feedback = document.createElement("span");
    feedback.className = "form-feedback";
    feedback.dataset.fieldFeedback = key;
    container.appendChild(feedback);
  }
}

function getFieldKey(field) {
  return field.name || field.dataset.checkoutField || field.id || field.type || "field";
}

function syncFormState(form, options = {}) {
  const { showAll = false } = options;
  applyCustomFormRules(form);
  syncRequiredFieldIndicators(form);

  let valid = true;
  form.querySelectorAll("input, textarea, select").forEach((field) => {
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) {
      return;
    }

    const fieldValid = field.disabled || field.checkValidity();
    if (!fieldValid) {
      valid = false;
    }

    updateFieldFeedback(field, showAll || field.dataset.touched === "true");
  });

  form.querySelectorAll('button[type="submit"]').forEach((button) => {
    button.disabled = !valid || form.dataset.loading === "true";
    button.setAttribute("aria-disabled", String(button.disabled));
  });

  return valid;
}

function syncRequiredFieldIndicators(form) {
  form.querySelectorAll("label.form-field, label.radio-card").forEach((label) => {
    if (!(label instanceof HTMLLabelElement)) {
      return;
    }

    const host = getRequiredIndicatorHost(label);
    if (!host) {
      return;
    }

    const hasRequiredControl = Array.from(label.querySelectorAll("input, textarea, select")).some((field) => {
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) {
        return false;
      }
      if (field.disabled) {
        return false;
      }
      if (field instanceof HTMLInputElement && field.type === "hidden") {
        return false;
      }
      return field.required;
    });

    const existing = host.querySelector('[data-required-asterisk="true"]');
    if (hasRequiredControl) {
      if (!existing) {
        const marker = document.createElement("span");
        marker.className = "required-asterisk";
        marker.dataset.requiredAsterisk = "true";
        marker.setAttribute("aria-hidden", "true");
        marker.textContent = "*";
        host.appendChild(marker);
      }
      return;
    }

    if (existing) {
      existing.remove();
    }
  });
}

function getRequiredIndicatorHost(label) {
  if (label.classList.contains("form-field")) {
    const firstChild = label.firstElementChild;
    if (firstChild instanceof HTMLSpanElement) {
      return firstChild;
    }
  }

  if (label.classList.contains("radio-card")) {
    const title = label.querySelector(".radio-card__title");
    if (title instanceof HTMLSpanElement) {
      return title;
    }
  }

  return null;
}

function updateFieldFeedback(field, shouldShow) {
  const container = field.closest(".form-field");
  if (!container) {
    return;
  }

  const feedback = container.querySelector(`[data-field-feedback="${getFieldKey(field)}"]`);
  const message = shouldShow ? getFieldErrorMessage(field) : "";
  container.classList.toggle("is-invalid", Boolean(message));
  if (feedback) {
    feedback.textContent = message;
  }
}

function getFieldErrorMessage(field) {
  if (field.disabled || field.checkValidity()) {
    return "";
  }
  if (field.validity.customError) {
    return field.validationMessage;
  }

  const label =
    field.closest(".form-field")?.querySelector("span")?.textContent?.replace(/\*+/g, "").trim() ||
    field.name ||
    "This field";

  if (field.validity.valueMissing) {
    return `${label} is required.`;
  }
  if (field.validity.typeMismatch && field.type === "email") {
    return "Enter a valid email address.";
  }
  if (field.validity.typeMismatch && field.type === "url") {
    return "Enter a valid URL.";
  }
  if (field.validity.tooShort) {
    return `${label} is too short.`;
  }
  if (field.validity.rangeUnderflow || field.validity.rangeOverflow) {
    return `${label} is out of range.`;
  }
  if (field.validity.patternMismatch) {
    return `${label} is not in the expected format.`;
  }

  return field.validationMessage || `${label} is invalid.`;
}

function applyCustomFormRules(form) {
  const datasetForm = form.dataset.form || "";
  const getField = (name) => form.elements.namedItem(name);

  form.querySelectorAll("input, textarea, select").forEach((field) => {
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) {
      field.setCustomValidity("");
    }
  });

  if (datasetForm === "register" || datasetForm === "reset-password") {
    const password = getField("password");
    const confirmPassword = getField("confirmPassword");

    if (password instanceof HTMLInputElement && password.value && !passwordMeetsRequirements(password.value)) {
      password.setCustomValidity("Use at least 8 characters with letters and numbers.");
    }
    if (
      confirmPassword instanceof HTMLInputElement &&
      password instanceof HTMLInputElement &&
      confirmPassword.value &&
      confirmPassword.value !== password.value
    ) {
      confirmPassword.setCustomValidity("Passwords do not match.");
    }
  }

  if (datasetForm === "contact") {
    const messageField = getField("message");
    if (messageField instanceof HTMLTextAreaElement && messageField.value.trim().length > 0 && messageField.value.trim().length < 10) {
      messageField.setCustomValidity("Message should be at least 10 characters.");
    }
  }

  if (datasetForm === "checkout-payment") {
    const cardNumberField = form.querySelector('[data-checkout-field="card.cardNumber"]');
    const cardNameField = form.querySelector('[data-checkout-field="card.cardName"]');
    const expiryField = form.querySelector('[data-checkout-field="card.expiry"]');
    const cvvField = form.querySelector('[data-checkout-field="card.cvv"]');
    const mobileCountryField = form.querySelector('[data-checkout-field="mobileMoney.country"]');
    const mobileProviderField = form.querySelector('[data-checkout-field="mobileMoney.provider"]');
    const mobilePhoneField = form.querySelector('[data-checkout-field="mobileMoney.phoneNumber"]');

    if (cardNumberField instanceof HTMLInputElement) {
      cardNumberField.required = ui.checkout.paymentMethod === "card";
    }
    if (cardNameField instanceof HTMLInputElement) {
      cardNameField.required = ui.checkout.paymentMethod === "card";
    }
    if (expiryField instanceof HTMLInputElement) {
      expiryField.required = ui.checkout.paymentMethod === "card";
    }
    if (cvvField instanceof HTMLInputElement) {
      cvvField.required = ui.checkout.paymentMethod === "card";
    }
    if (mobileCountryField instanceof HTMLSelectElement) {
      mobileCountryField.required = ui.checkout.paymentMethod === "mobileMoney";
    }
    if (mobileProviderField instanceof HTMLSelectElement) {
      mobileProviderField.required = ui.checkout.paymentMethod === "mobileMoney";
    }
    if (mobilePhoneField instanceof HTMLInputElement) {
      mobilePhoneField.required = ui.checkout.paymentMethod === "mobileMoney";
    }

    if (ui.checkout.paymentMethod !== "card" && ui.checkout.paymentMethod !== "mobileMoney") {
      return;
    }

    const paymentValidation = validateCheckoutPayment(ui.checkout);
    if (!paymentValidation.valid && ui.checkout.paymentMethod === "card") {
      if (
        cardNumberField instanceof HTMLInputElement &&
        String(ui.checkout.card.cardNumber || "").trim() &&
        paymentValidation.message.includes("card number")
      ) {
        cardNumberField.setCustomValidity(paymentValidation.message);
      }
      if (
        cardNameField instanceof HTMLInputElement &&
        String(ui.checkout.card.cardName || "").trim() &&
        paymentValidation.message.includes("cardholder")
      ) {
        cardNameField.setCustomValidity(paymentValidation.message);
      }
      if (
        expiryField instanceof HTMLInputElement &&
        String(ui.checkout.card.expiry || "").trim() &&
        (paymentValidation.message.includes("expiry") || paymentValidation.message.includes("expired"))
      ) {
        expiryField.setCustomValidity(paymentValidation.message);
      }
      if (
        cvvField instanceof HTMLInputElement &&
        String(ui.checkout.card.cvv || "").trim() &&
        paymentValidation.message.includes("CVV")
      ) {
        cvvField.setCustomValidity(paymentValidation.message);
      }
    }

    if (!paymentValidation.valid && ui.checkout.paymentMethod === "mobileMoney") {
      if (
        mobileCountryField instanceof HTMLSelectElement &&
        String(ui.checkout.mobileMoney?.country || "").trim() &&
        paymentValidation.message.toLowerCase().includes("country")
      ) {
        mobileCountryField.setCustomValidity(paymentValidation.message);
      }
      if (
        mobileProviderField instanceof HTMLSelectElement &&
        String(ui.checkout.mobileMoney?.provider || "").trim() &&
        paymentValidation.message.toLowerCase().includes("provider")
      ) {
        mobileProviderField.setCustomValidity(paymentValidation.message);
      }
      if (
        mobilePhoneField instanceof HTMLInputElement &&
        String(ui.checkout.mobileMoney?.phoneNumber || "").trim() &&
        paymentValidation.message.toLowerCase().includes("phone")
      ) {
        mobilePhoneField.setCustomValidity(paymentValidation.message);
      }
    }
  }

  if (datasetForm === "account-profile") {
    const usernameField = getField("username");
    if (usernameField instanceof HTMLInputElement && usernameField.value.startsWith("@")) {
      usernameField.setCustomValidity("Username should not include the @ symbol.");
    }
  }

  if (datasetForm === "add-product" || datasetForm === "edit-product") {
    const priceField = getField("price");
    const originalPriceField = getField("originalPrice");
    const descriptionField = getField("description");

    if (
      priceField instanceof HTMLInputElement &&
      originalPriceField instanceof HTMLInputElement &&
      originalPriceField.value &&
      Number(originalPriceField.value) <= Number(priceField.value || 0)
    ) {
      originalPriceField.setCustomValidity("Original price must be higher than the current price.");
    }
    if (
      descriptionField instanceof HTMLTextAreaElement &&
      descriptionField.value.trim().length > 0 &&
      descriptionField.value.trim().length < 20
    ) {
      descriptionField.setCustomValidity("Description should be at least 20 characters.");
    }
  }
}

function markFieldTouched(target) {
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
    target.dataset.touched = "true";
    const form = target.closest("form[data-form]");
    if (form instanceof HTMLFormElement) {
      syncFormState(form, { showAll: false });
    }
  }
}

function getFormInvalidMessage(formName) {
  switch (formName) {
    case "login":
      return "Please enter a valid email and password.";
    case "register":
      return "Please correct the highlighted registration fields.";
    case "forgot-password-request":
      return "Please enter the email linked to your account.";
    case "reset-password":
      return "Please correct the highlighted password fields.";
    case "account-profile":
      return "Please correct the highlighted profile fields.";
    case "checkout-shipping":
      return "Please complete the required shipping fields.";
    case "checkout-payment":
      return "Please complete the required payment fields.";
    case "promo-code":
      return "Please enter a promo code before applying it.";
    case "contact":
      return "Please complete the required contact fields.";
    case "seller-profile":
      return "Please correct the highlighted seller profile fields.";
    case "seller-settings":
      return "Please correct the highlighted seller settings fields.";
    case "add-product":
    case "edit-product":
      return "Please correct the highlighted product fields.";
    default:
      return "Please correct the highlighted fields.";
  }
}

async function withFormLoading(form) {
  if (!LOADING_FORMS.has(form.dataset.form || "")) {
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  if (!(submitButton instanceof HTMLButtonElement)) {
    return;
  }

  form.dataset.loading = "true";
  submitButton.dataset.originalLabel = submitButton.innerHTML;
  submitButton.innerHTML = `<span class="button-spinner" aria-hidden="true"></span>${getFormLoadingLabel(form.dataset.form || "")}`;
  syncFormState(form, { showAll: true });
  await delay(280);
  if (submitButton.isConnected) {
    submitButton.innerHTML = submitButton.dataset.originalLabel || submitButton.innerHTML;
  }
  if (form.isConnected) {
    delete form.dataset.loading;
    syncFormState(form, { showAll: true });
  }
}

function getFormLoadingLabel(formName) {
  switch (formName) {
    case "login":
      return "Signing in...";
    case "register":
      return "Creating account...";
    case "forgot-password-request":
      return "Sending reset link...";
    case "reset-password":
      return "Updating password...";
    case "account-profile":
      return "Saving profile...";
    case "checkout-shipping":
      return "Saving shipping...";
    case "checkout-payment":
      return "Saving payment...";
    case "contact":
      return "Sending message...";
    case "seller-profile":
      return "Saving changes...";
    case "seller-settings":
      return "Saving settings...";
    case "add-product":
      return "Publishing...";
    case "edit-product":
      return "Saving product...";
    case "newsletter":
      return "Subscribing...";
    default:
      return "Working...";
  }
}

function handleDocumentClick(event) {
  const actionElement = event.target.closest("[data-action]");
  if (actionElement) {
    event.preventDefault();
    void handleAction(actionElement);
    return;
  }

  const link = event.target.closest("a[href]");
  if (!link) {
    return;
  }

  const href = link.getAttribute("href");
  if (
    !href ||
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  const internalPath = getInternalPath(link.href);
  if (!internalPath) {
    return;
  }

  event.preventDefault();
  navigate(internalPath);
}

async function handleDocumentSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.dataset.form) {
    return;
  }

  event.preventDefault();
  if (MANAGED_FORMS.has(form.dataset.form) && !syncFormState(form, { showAll: true })) {
    showToast(getFormInvalidMessage(form.dataset.form), "error");
    return;
  }
  const formData = new FormData(form);

  switch (form.dataset.form) {
    case "header-search": {
      const searchValue = String(formData.get("search") || "").trim();
      const params = new URLSearchParams();
      if (searchValue) {
        params.set("search", searchValue);
      }
      navigate(`/products${params.toString() ? `?${params.toString()}` : ""}`);
      return;
    }
    case "workspace-search": {
      const route = form.dataset.searchRoute || window.location.pathname;
      const params = new URLSearchParams();
      const query = String(formData.get("q") || "").trim();
      if (query) {
        params.set("q", query);
      }

      for (const [key, value] of formData.entries()) {
        if (key === "q") {
          continue;
        }
        const normalized = String(value || "").trim();
        if (normalized && normalized !== "all") {
          params.set(key, normalized);
        }
      }

      navigate(`${route}${params.toString() ? `?${params.toString()}` : ""}`);
      return;
    }
    case "newsletter":
      await withFormLoading(form);
      showToast("Thanks for joining the SwiftBuy newsletter.", "success");
      form.reset();
      syncFormState(form);
      return;
    case "promo-code": {
      const code = String(formData.get("promoCode") || "").trim().toUpperCase();
      if (!code) {
        showToast("Enter a promo code to continue.", "info");
      } else if (code === "SAVE10") {
        ui.promoCode = code;
        showToast("Promo code applied: 10% off.", "success");
        render();
      } else {
        showToast("That promo code is not valid in this demo.", "error");
      }
      return;
    }
    case "checkout-shipping":
      if (!validateShippingStep()) {
        showToast("Please complete the required shipping fields.", "error");
        return;
      }
      await withFormLoading(form);
      ui.checkout.step = 2;
      persistCheckoutState();
      navigateCheckout(getCheckoutPathForStep(2));
      return;
    case "checkout-payment":
      if (!validatePaymentStep()) {
        showToast(ui.checkout.paymentError || "Please complete the required payment fields.", "error");
        return;
      }
      await withFormLoading(form);
      ui.checkout.paymentError = "";
      ui.checkout.step = 3;
      persistCheckoutState();
      navigateCheckout(getCheckoutPathForStep(3));
      return;
    case "login": {
      const email = String(formData.get("email") || "").trim();
      const password = String(formData.get("password") || "");

      if (!email || !password) {
        showToast("Please enter your email and password.", "error");
        return;
      }

      await withFormLoading(form);

      // Use new auth system with error codes
      const loginResult = await loginUser({ email, password });

      if (!loginResult.success) {
        const errorMessages = {
          EMAIL_ALREADY_EXISTS: "This email is already registered.",
          INVALID_CREDENTIALS: "Email or password is incorrect.",
          USER_NOT_FOUND: "User not found.",
          WEAK_PASSWORD: "Password must be at least 6 characters.",
          INVALID_EMAIL: "Please enter a valid email address.",
          MISSING_FIELDS: "Please fill in all required fields.",
          NETWORK_ERROR: "Network error. Please check your connection.",
          UNKNOWN_ERROR: "An unexpected error occurred.",
        };

        const errorMsg = errorMessages[loginResult.error] || errorMessages.UNKNOWN_ERROR;
        showToast(errorMsg, "error");
        return;
      }

      // Update user state
      const userData = loginResult.data?.user;
      const backendProfile = await fetchUserRecordByEmail(String(userData?.email || email).trim().toLowerCase())
        .catch(() => null);
      state.user = {
        id: backendProfile?.id || userData?.id,
        name: backendProfile?.name || userData?.name,
        email: backendProfile?.email || userData?.email,
        username:
          backendProfile?.username ||
          userData?.username ||
          userData?.email?.split("@")[0],
        phone: backendProfile?.phone || userData?.phone || "",
      };

      persistUser();
      resetBuyerOrderState();
      clearPasswordReset();
      void Promise.allSettled([
        syncBuyerOrdersFromBackend(),
        syncCartWithBackend(),
        syncWishlistWithBackend(),
        syncNotificationsFromBackend(),
      ]);

      queueAuditEvent({
        action: "login",
        tableName: "users",
        recordId: state.user.id || null,
        newValue: { email: state.user.email },
      });

      showToast("Signed in successfully.", "success");
      navigate(getPostAuthDestination());
      return;
    }
    case "forgot-password-request": {
      const email = String(formData.get("email") || "").trim().toLowerCase();
      if (!email) {
        showToast("Enter the email address linked to your account.", "error");
        return;
      }

      await withFormLoading(form);

      const requestResult = await requestPasswordReset({
        email,
        redirectTo: getPasswordResetRedirectUrl(),
      });
      if (!requestResult.success) {
        const errorMessages = {
          INVALID_EMAIL: "Please enter a valid email address.",
          NETWORK_ERROR: "Network error. Please check your connection.",
          UNKNOWN_ERROR: "Could not send reset link right now.",
        };
        showToast(
          requestResult.message || errorMessages[requestResult.error] || errorMessages.UNKNOWN_ERROR,
          "error",
        );
        return;
      }

      startPasswordReset(email);
      showToast("If your account exists, a password reset link has been sent.", "success");
      navigate("/forgot-password/verify");
      return;
    }
    case "reset-password": {
      if (!hasPasswordRecoverySession()) {
        showToast("Open the password reset link sent to your email to continue.", "info");
        navigate("/forgot-password");
        return;
      }

      const password = String(formData.get("password") || "");
      const confirmPassword = String(formData.get("confirmPassword") || "");

      if (!password || !confirmPassword) {
        showToast("Enter and confirm your new password.", "error");
        return;
      }
      if (!passwordMeetsRequirements(password)) {
        showToast("Use at least 8 characters with letters and numbers.", "error");
        return;
      }
      if (password !== confirmPassword) {
        showToast("Passwords do not match.", "error");
        return;
      }

      await withFormLoading(form);
      const resetResult = await resetPasswordWithRecovery({
        accessToken: ui.passwordReset.recoveryAccessToken,
        refreshToken: ui.passwordReset.recoveryRefreshToken,
        password,
        confirmPassword,
      });
      if (!resetResult.success) {
        const errorMessages = {
          INVALID_CREDENTIALS: "That reset link is invalid or has expired.",
          USER_NOT_FOUND: "That reset link is invalid or has expired.",
          WEAK_PASSWORD: "Use a stronger password (minimum 8 characters recommended).",
          NETWORK_ERROR: "Network error. Please check your connection.",
          UNKNOWN_ERROR: "Could not reset password right now.",
        };
        showToast(
          resetResult.message || errorMessages[resetResult.error] || errorMessages.UNKNOWN_ERROR,
          "error",
        );
        return;
      }

      clearPasswordRecoverySession();
      ui.passwordReset.completedAt = new Date().toISOString();
      persistPasswordReset();
      showToast("Your password has been reset.", "success");
      navigate("/reset-password/success");
      return;
    }
    case "register": {
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const password = String(formData.get("password") || "");
      const confirmPassword = String(formData.get("confirmPassword") || "");

      if (!name || !email || !password || !confirmPassword) {
        showToast("Please complete all registration fields.", "error");
        return;
      }

      if (password !== confirmPassword) {
        showToast("Passwords do not match.", "error");
        return;
      }

      await withFormLoading(form);

      // Use new auth system with error codes
      const registerResult = await registerUser({
        name,
        email,
        password,
        confirmPassword,
      });

      if (!registerResult.success) {
        const errorMessages = {
          EMAIL_ALREADY_EXISTS: "This email is already registered. Please sign in instead.",
          INVALID_CREDENTIALS: "Email or password is incorrect.",
          USER_NOT_FOUND: "User not found.",
          WEAK_PASSWORD: "Password must be at least 6 characters long.",
          INVALID_EMAIL: "Please enter a valid email address.",
          MISSING_FIELDS: "Please fill in all required fields.",
          NETWORK_ERROR: "Network error. Please check your connection.",
          UNKNOWN_ERROR: "An unexpected error occurred.",
        };

        const errorMsg = errorMessages[registerResult.error] || errorMessages.UNKNOWN_ERROR;
        showToast(errorMsg, "error");
        return;
      }

      // Update user state
      const userData = registerResult.data?.user;
      const backendProfile = await fetchUserRecordByEmail(String(userData?.email || email).trim().toLowerCase())
        .catch(() => null);
      state.user = {
        id: backendProfile?.id || userData?.id,
        name: backendProfile?.name || userData?.name,
        email: backendProfile?.email || userData?.email,
        username:
          backendProfile?.username ||
          userData?.email?.split("@")[0]?.toLowerCase() ||
          "user",
        phone: backendProfile?.phone || "",
      };

      persistUser();
      resetBuyerOrderState();
      void Promise.allSettled([
        syncBuyerOrdersFromBackend(),
        syncCartWithBackend(),
        syncWishlistWithBackend(),
        syncNotificationsFromBackend(),
      ]);

      queueAuditEvent({
        action: "register",
        tableName: "users",
        recordId: state.user.id || null,
        newValue: { email: state.user.email },
      });

      showToast("Account created successfully.", "success");
      navigate(getPostAuthDestination());
      return;
    }
    case "admin-settings-profile": {
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim().toLowerCase();
      const role = String(formData.get("role") || "").trim();
      const timezone = String(formData.get("timezone") || "").trim();

      if (!name || !email || !role || !timezone) {
        showToast("Please complete the required admin profile fields.", "error");
        return;
      }

      await withFormLoading(form);
      if (state.user?.email) {
        try {
          const adminRecord = await ensureFrontendUserRecord(
            {
              id: state.user.id,
              name,
              username: state.user.username || email.split("@")[0],
              email,
              phone: state.user.phone || "",
            },
          );
          if (adminRecord?.id) {
            state.user = {
              ...state.user,
              id: adminRecord.id,
              name,
              email,
            };
            persistUser();
          }
        } catch (error) {
          console.warn("Admin profile user sync failed.", error);
        }
      }

      adminContent.settings = {
        ...(adminContent.settings || {}),
        profile: {
          ...(adminContent.settings?.profile || {}),
          name,
          email,
          role,
          timezone,
        },
      };
      queueAuditEvent({
        action: "admin_profile_update",
        tableName: "users",
        recordId: state.user?.id || null,
      });
      showToast("Admin profile updated.", "success");
      render();
      return;
    }
    case "admin-settings-security": {
      const newPassword = String(formData.get("newPassword") || "");
      const confirmPassword = String(formData.get("confirmPassword") || "");

      if (newPassword || confirmPassword) {
        if (newPassword.length < 8) {
          showToast("Use at least 8 characters for the new admin password.", "error");
          return;
        }
        if (newPassword !== confirmPassword) {
          showToast("The new password and confirmation do not match.", "error");
          return;
        }
      }

      await withFormLoading(form);
      adminContent.settings = {
        ...(adminContent.settings || {}),
        security: {
          ...(adminContent.settings?.security || {}),
          passwordUpdatedAt: newPassword ? new Date().toISOString() : adminContent.settings?.security?.passwordUpdatedAt || "",
        },
      };
      form.reset();
      queueAuditEvent({
        action: "admin_security_update",
        tableName: "audit_log",
        recordId: state.user?.id || null,
      });
      showToast("Admin security preferences updated.", "success");
      render();
      return;
    }
    case "admin-settings-system": {
      const currency = String(formData.get("currency") || "").trim();
      const moderationMode = String(formData.get("moderationMode") || "").trim();
      const orderAlerts = String(formData.get("orderAlerts") || "").trim();
      const emailDigest = String(formData.get("emailDigest") || "").trim();
      const autoApproveSellers = String(formData.get("autoApproveSellers") || "").trim();

      if (!currency || !moderationMode || !orderAlerts || !emailDigest || !autoApproveSellers) {
        showToast("Please complete the required system preference fields.", "error");
        return;
      }

      await withFormLoading(form);
      adminContent.settings = {
        ...(adminContent.settings || {}),
        system: {
          ...(adminContent.settings?.system || {}),
          currency,
          moderationMode,
          orderAlerts,
          emailDigest,
          autoApproveSellers,
        },
      };
      if (state.user?.email) {
        try {
          const adminRecord = await ensureBackendUserIdentity();
          const userId = Number(adminRecord?.id || state.user?.id) || 0;
          if (userId) {
            await createUserNotificationRecord({
              userId,
              type: "system",
              title: "Admin system settings updated",
              message: `Marketplace settings were updated: currency ${currency}, moderation ${moderationMode}.`,
            });
            void syncNotificationsFromBackend();
          }
        } catch (error) {
          console.warn("Admin system notification sync failed.", error);
        }
      }
      queueAuditEvent({
        action: "admin_system_update",
        tableName: "audit_log",
        recordId: state.user?.id || null,
      });
      showToast("Admin system preferences saved.", "success");
      render();
      return;
    }
    case "account-profile": {
      if (!state.user) {
        showToast("Sign in to update your profile.", "info");
        navigate("/login");
        return;
      }

      const nextName = String(formData.get("name") || "").trim();
      const nextUsername = String(formData.get("username") || "")
        .trim()
        .replace(/^@+/, "")
        .toLowerCase();
      const nextEmail = String(formData.get("email") || "").trim().toLowerCase();
      const nextPhone = String(formData.get("phone") || "").trim();
      const previousEmail = state.user.email || "";
      const sellerOwnsWorkspace = state.seller.ownerEmail === previousEmail;

      if (!nextName || !nextUsername || !nextEmail) {
        showToast("Please complete the required profile details.", "error");
        return;
      }

      await withFormLoading(form);
      let profileSyncedToApi = false;

      try {
        const syncedUser = await syncAccountProfile({
          id: state.user.id,
          name: nextName,
          username: nextUsername,
          email: nextEmail,
          phone: nextPhone,
        });

        if (syncedUser?.id) {
          state.user = {
            ...state.user,
            id: syncedUser.id,
          };
        }

        profileSyncedToApi = Boolean(syncedUser);
      } catch (error) {
        console.error("Failed to sync account profile to backend.", error);
      }

      state.user = {
        ...state.user,
        name: nextName,
        username: nextUsername,
        email: nextEmail,
        phone: nextPhone,
      };
      persistUser();

      if (sellerOwnsWorkspace) {
        state.seller.ownerEmail = nextEmail;
        sellerContent.profile = {
          ...sellerContent.profile,
          sellerName: nextName,
          email: nextEmail,
          phone: nextPhone,
        };
        persistSellerProfile();
      }

      showToast(
        profileSyncedToApi
          ? "Profile updated successfully."
          : "Profile updated locally. Backend sync is pending.",
        profileSyncedToApi ? "success" : "info",
      );
      queueAuditEvent({
        action: "profile_update",
        tableName: "users",
        recordId: state.user.id || null,
        newValue: {
          name: nextName,
          email: nextEmail,
          phone: nextPhone,
        },
      });
      render();
      return;
    }
    case "contact": {
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim().toLowerCase();
      const subject = String(formData.get("subject") || "").trim();
      const message = String(formData.get("message") || "").trim();

      if (!name || !email || !subject || !message) {
        showToast("Please complete the required contact fields.", "error");
        return;
      }

      await withFormLoading(form);
      let contactMessage = null;

      try {
        const result = await createContactMessageRecord({
          name,
          email,
          subject,
          message,
        });
        contactMessage = result?.message || null;
      } catch (error) {
        console.error("Failed to submit contact message.", error);
        showToast(
          String(error?.message || "").trim() || "Could not send your message right now.",
          "error",
        );
        return;
      }

      if (state.user?.email) {
        try {
          const userRecord = await ensureBackendUserIdentity();
          const userId = Number(userRecord?.id) || Number(state.user?.id) || 0;
          if (userId) {
            await createUserNotificationRecord({
              userId,
              type: "message",
              title: "Contact message sent",
              message: "Your support request was submitted successfully. The team will reply soon.",
              relatedId: Number(contactMessage?.id) || null,
            });
          }
        } catch (error) {
          console.warn("Contact notification sync failed.", error);
        }
      }
      queueAuditEvent({
        action: "contact_submit",
        tableName: "contact_messages",
        recordId: contactMessage?.id || null,
        newValue: {
          email,
          subject,
        },
      });
      showToast("Message sent. We will get back to you soon.", "success");
      form.reset();
      syncFormState(form);
      return;
    }
    case "seller-profile":
      await withFormLoading(form);
      let sellerProfileSyncedToApi = false;
      sellerContent.profile = {
        ...sellerContent.profile,
        sellerName: String(formData.get("sellerName") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        storeName: String(formData.get("storeName") || "").trim(),
        phone: String(formData.get("phone") || "").trim(),
      };

      if (state.user) {
        try {
          const syncedProfile = await syncSellerProfileRecord({
            user: {
              id: state.user.id,
              name: sellerContent.profile.sellerName || state.user.name,
              username: state.user.username,
              email: sellerContent.profile.email || state.user.email,
              phone: sellerContent.profile.phone || state.user.phone || "",
            },
            seller: {
              storeName: sellerContent.profile.storeName,
            },
          });

          if (syncedProfile?.user?.id) {
            state.user = {
              ...state.user,
              id: syncedProfile.user.id,
            };
            persistUser();
          }

          sellerProfileSyncedToApi = Boolean(syncedProfile?.seller);
        } catch (error) {
          console.error("Failed to sync seller profile to backend.", error);
        }

        state.user = {
          ...state.user,
          name: sellerContent.profile.sellerName || state.user.name,
          email: sellerContent.profile.email || state.user.email,
          phone: sellerContent.profile.phone || state.user.phone || "",
        };
        persistUser();
      }

      showToast(
        sellerProfileSyncedToApi
          ? "Seller profile updated and synced."
          : "Seller profile updated in the workspace.",
        sellerProfileSyncedToApi ? "success" : "info",
      );
      queueAuditEvent({
        action: "seller_profile_update",
        tableName: "sellers",
        recordId: state.user?.id || null,
        newValue: {
          sellerName: sellerContent.profile.sellerName,
          storeName: sellerContent.profile.storeName,
        },
      });
      render();
      return;
    case "seller-settings":
      await withFormLoading(form);
      sellerContent.settings = {
        ...sellerContent.settings,
        storeEmail: String(formData.get("storeEmail") || "").trim(),
        supportPhone: String(formData.get("supportPhone") || "").trim(),
        currency: String(formData.get("currency") || "").trim(),
        payoutSchedule: String(formData.get("payoutSchedule") || "").trim(),
        shippingLeadTime: String(formData.get("shippingLeadTime") || "").trim(),
        returnWindow: Number(formData.get("returnWindow") || sellerContent.settings.returnWindow || 30),
        orderAlerts: String(formData.get("orderAlerts") || "").trim(),
        lowStockAlerts: String(formData.get("lowStockAlerts") || "").trim(),
        marketingEmails: String(formData.get("marketingEmails") || "").trim(),
        vacationMode: String(formData.get("vacationMode") || "").trim(),
      };
      if (state.user?.email) {
        try {
          const userRecord = await ensureBackendUserIdentity();
          const userId = Number(userRecord?.id) || Number(state.user?.id) || 0;
          if (userId) {
            await createUserNotificationRecord({
              userId,
              type: "system",
              title: "Seller settings updated",
              message: "Operational preferences were updated from the seller settings screen.",
            });
          }
        } catch (error) {
          console.warn("Seller settings notification sync failed.", error);
        }
      }
      queueAuditEvent({
        action: "seller_settings_update",
        tableName: "sellers",
        recordId: state.user?.id || null,
      });
      showToast("Seller settings saved in the workspace.", "success");
      render();
      return;
    case "add-product": {
      if (!state.user) {
        showToast("Sign in to list your first product.", "info");
        navigate("/login");
        return;
      }

      const name = String(formData.get("name") || "").trim();
      const price = Number(formData.get("price") || 0);
      const originalPrice = Number(formData.get("originalPrice") || 0);
      const category = String(formData.get("category") || "").trim();
      const brand = String(formData.get("brand") || "").trim();
      const stock = normalizeSellerStock(formData.get("stock"));
      const inventoryStatus = resolveSellerInventoryStatus(
        stock,
        String(formData.get("inventoryStatus") || "In stock").trim(),
      );
      const uploadedImageDataUrl = String(formData.get("uploadedImageDataUrl") || "").trim();
      const imageUrl = uploadedImageDataUrl || String(formData.get("imageUrl") || "").trim();
      const uploadedSecondaryImageDataUrl = String(
        formData.get("uploadedSecondaryImageDataUrl") || "",
      ).trim();
      const secondaryImageUrl =
        uploadedSecondaryImageDataUrl || String(formData.get("secondaryImageUrl") || "").trim();
      const description = String(formData.get("description") || "").trim();
      const sellerName = String(state.user.name || sellerContent.profile?.sellerName || "SwiftBuy Seller").trim();
      const sellerEmail = String(state.user.email || sellerContent.profile?.email || "").trim().toLowerCase();
      const sellerStoreName = String(sellerContent.profile?.storeName || "").trim();

      if (!name || !category || !brand || !description || price <= 0) {
        showToast("Please complete the required product details.", "error");
        return;
      }

      await withFormLoading(form);
      let apiProductSynced = false;
      let syncedProductResult = null;
      let apiProductSyncError = "";
      let resolvedListingPrimary = imageUrl;
      let resolvedListingSecondary = secondaryImageUrl;

      try {
        try {
          const resolved = await resolveSellerListingImageUrls(imageUrl, secondaryImageUrl);
          resolvedListingPrimary = resolved.imageUrl;
          resolvedListingSecondary = resolved.secondaryImageUrl;
        } catch (uploadError) {
          showToast(String(uploadError?.message || "Could not upload product images."), "error");
          return;
        }

        syncedProductResult = await createSellerProductRecord({
          product: {
            name,
            price,
            originalPrice,
            category,
            brand,
            stock,
            inventoryStatus,
            imageUrl: resolvedListingPrimary,
            secondaryImageUrl: resolvedListingSecondary,
            description,
          },
          user: {
            id: state.user.id,
            name: sellerName,
            username: state.user.username,
            email: sellerEmail,
            phone: state.user.phone || "",
          },
          seller: {
            storeName: sellerStoreName,
          },
        });

        if (syncedProductResult?.user?.id) {
          state.user = {
            ...state.user,
            id: syncedProductResult.user.id,
          };
          persistUser();
        }

        apiProductSynced = Boolean(syncedProductResult?.product);
      } catch (error) {
        apiProductSyncError = String(error?.message || "Unknown backend error.");
        console.error("Failed to create seller product in backend.", error);
      }

      if (state.seller.ownerEmail && state.seller.ownerEmail !== state.user.email) {
        state.seller = createDefaultSellerState();
      }

      const newSellerProduct = buildSellerProductRecord(syncedProductResult?.product, {
        id: `seller-${Date.now()}`,
        name,
        price,
        originalPrice: originalPrice > 0 ? originalPrice : null,
        category: syncedProductResult?.category?.name || category,
        brand,
        stock,
        inventoryStatus,
        imageUrl: resolvedListingPrimary,
        secondaryImageUrl: resolvedListingSecondary,
        description,
        sellerName,
        sellerEmail,
        sellerStoreName: syncedProductResult?.seller?.store_name || sellerStoreName,
        createdAt: new Date().toISOString(),
      });

      state.seller.ownerEmail = state.user.email;
      state.seller.products = [
        newSellerProduct,
        ...state.seller.products,
      ];
      persistSellerProfile();

      showToast(
        apiProductSynced
          ? `"${name}" is now live in your seller dashboard.`
          : apiProductSyncError
            ? `"${name}" was added locally. Backend sync failed: ${apiProductSyncError}`
            : `"${name}" was added locally. Backend sync is pending.`,
        apiProductSynced ? "success" : "info",
      );
      queueAuditEvent({
        action: "product_create",
        tableName: "products",
        recordId: newSellerProduct.id,
        newValue: {
          name: newSellerProduct.name,
          category: newSellerProduct.category,
          price: newSellerProduct.price,
        },
      });
      form.reset();
      navigate("/profile");
      return;
    }
    case "edit-product": {
      const productId = String(form.dataset.productId || "").trim();
      const name = String(formData.get("name") || "").trim();
      const price = Number(formData.get("price") || 0);
      const originalPrice = Number(formData.get("originalPrice") || 0);
      const category = String(formData.get("category") || "").trim();
      const brand = String(formData.get("brand") || "").trim();
      const stock = normalizeSellerStock(formData.get("stock"));
      const inventoryStatus = resolveSellerInventoryStatus(
        stock,
        String(formData.get("inventoryStatus") || "In stock").trim(),
      );
      const uploadedImageDataUrl = String(formData.get("uploadedImageDataUrl") || "").trim();
      const imageUrl = uploadedImageDataUrl || String(formData.get("imageUrl") || "").trim();
      const uploadedSecondaryImageDataUrl = String(
        formData.get("uploadedSecondaryImageDataUrl") || "",
      ).trim();
      const secondaryImageUrl =
        uploadedSecondaryImageDataUrl || String(formData.get("secondaryImageUrl") || "").trim();
      const description = String(formData.get("description") || "").trim();
      const sellerName = String(state.user?.name || sellerContent.profile?.sellerName || "SwiftBuy Seller").trim();
      const sellerEmail = String(state.user?.email || sellerContent.profile?.email || "").trim().toLowerCase();
      const sellerStoreName = String(sellerContent.profile?.storeName || "").trim();

      if (!productId) {
        showToast("That product could not be found for editing.", "error");
        return;
      }
      if (!name || !category || !brand || !description || price <= 0) {
        showToast("Please complete the required product details.", "error");
        return;
      }

      await withFormLoading(form);

      const liveProduct = (state.seller.products || []).find((product) => String(product.id) === productId);
      const mockProduct = sellerContent.products.find((product) => String(product.id) === productId);

      if (!liveProduct && !mockProduct) {
        showToast("That product is not available in the seller workspace.", "error");
        return;
      }

      let apiProductSynced = false;
      let syncedProductResult = null;
      const attemptedApiSync = isNumericId(productId);
      let resolvedListingImageUrl = imageUrl;
      let resolvedListingSecondaryUrl = secondaryImageUrl;

      if (attemptedApiSync) {
        try {
          try {
            const resolved = await resolveSellerListingImageUrls(imageUrl, secondaryImageUrl);
            resolvedListingImageUrl = resolved.imageUrl;
            resolvedListingSecondaryUrl = resolved.secondaryImageUrl;
          } catch (uploadError) {
            showToast(String(uploadError?.message || "Could not upload product images."), "error");
            return;
          }

          syncedProductResult = await updateSellerProductRecord(productId, {
            product: {
              name,
              price,
              originalPrice,
              category,
              brand,
              stock,
              inventoryStatus,
              imageUrl: resolvedListingImageUrl,
              secondaryImageUrl: resolvedListingSecondaryUrl,
              description,
            },
            user: state.user
              ? {
                  id: state.user.id,
                  name: sellerName,
                  username: state.user.username,
                  email: sellerEmail,
                  phone: state.user.phone || "",
                }
              : null,
            seller: {
              storeName: sellerStoreName,
            },
          });

          if (syncedProductResult?.user?.id && state.user) {
            state.user = {
              ...state.user,
              id: syncedProductResult.user.id,
            };
            persistUser();
          }

          apiProductSynced = Boolean(syncedProductResult?.product);
        } catch (error) {
          console.error("Failed to update seller product in backend.", error);
        }
      }

      const nextProductState = buildSellerProductRecord(syncedProductResult?.product, {
        id: productId,
        name,
        price,
        originalPrice: originalPrice > 0 ? originalPrice : null,
        category: syncedProductResult?.category?.name || category,
        brand,
        stock,
        inventoryStatus,
        imageUrl: resolvedListingImageUrl,
        secondaryImageUrl: resolvedListingSecondaryUrl,
        description,
        sellerName,
        sellerEmail,
        sellerStoreName: syncedProductResult?.seller?.store_name || sellerStoreName,
        createdAt: liveProduct?.createdAt || mockProduct?.createdAt || new Date().toISOString(),
      });

      if (liveProduct) {
        Object.assign(liveProduct, {
          ...liveProduct,
          ...nextProductState,
          imageUrl: nextProductState.imageUrl || liveProduct.imageUrl || "",
          secondaryImageUrl: nextProductState.secondaryImageUrl || liveProduct.secondaryImageUrl || "",
          sellerName: liveProduct.sellerName || nextProductState.sellerName,
          sellerEmail: liveProduct.sellerEmail || nextProductState.sellerEmail,
          sellerStoreName: liveProduct.sellerStoreName || nextProductState.sellerStoreName,
        });
        persistSellerProfile();
      }

      if (mockProduct) {
        Object.assign(mockProduct, {
          ...mockProduct,
          ...nextProductState,
          status: nextProductState.inventoryStatus,
          image: nextProductState.imageUrl || mockProduct.image,
          imageUrl: nextProductState.imageUrl || mockProduct.imageUrl || "",
          secondaryImage: nextProductState.secondaryImageUrl || mockProduct.secondaryImage || "",
          secondaryImageUrl: nextProductState.secondaryImageUrl || mockProduct.secondaryImageUrl || "",
          sellerName: mockProduct.sellerName || nextProductState.sellerName,
          sellerEmail: mockProduct.sellerEmail || nextProductState.sellerEmail,
          sellerStoreName: mockProduct.sellerStoreName || nextProductState.sellerStoreName,
        });
      }

      showToast(
        attemptedApiSync && !apiProductSynced
          ? `"${name}" updated in the seller workspace. Backend sync is pending.`
          : `"${name}" updated in the seller workspace.`,
        attemptedApiSync && !apiProductSynced ? "info" : "success",
      );
      queueAuditEvent({
        action: "product_update",
        tableName: "products",
        recordId: productId,
        newValue: {
          name,
          category,
          price,
          stock,
        },
      });
      navigate("/seller-products");
      return;
    }
    default:
      return;
  }
}

function handleDocumentChange(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  markFieldTouched(target);

  if (
    target instanceof HTMLInputElement &&
    target.type === "file" &&
    Boolean(target.dataset.productImagePicker)
  ) {
    void handleProductImagePicker(target);
    return;
  }

  const filterForm = target.closest("[data-filter-form]");
  if (filterForm instanceof HTMLFormElement) {
    applyFiltersFromForm(filterForm);
    return;
  }

  if (target instanceof HTMLSelectElement && target.dataset.role === "sort-products") {
    const params = new URLSearchParams(window.location.search);
    params.set("sort", target.value);
    params.set("page", "1");
    navigate(`/products?${params.toString()}`, { scroll: true });
    return;
  }

  if (
    (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) &&
    target.dataset.checkoutField
  ) {
    setCheckoutValue(target.dataset.checkoutField, target.value);
    if (
      target.dataset.checkoutField === "paymentMethod" ||
      target.dataset.checkoutField === "mobileMoney.country"
    ) {
      render();
    }
  }
}

function handleDocumentInput(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  markFieldTouched(target);

  if (target instanceof HTMLInputElement && target.dataset.checkoutField) {
    target.value = setCheckoutValue(target.dataset.checkoutField, target.value);
    return;
  }

  if (target instanceof HTMLInputElement && target.name === "imageUrl") {
    const form = target.closest("form[data-form]");
    if (form instanceof HTMLFormElement) {
      syncPrimaryImageUrlPreview(form);
    }
    return;
  }

  if (target instanceof HTMLInputElement && target.name === "secondaryImageUrl") {
    const form = target.closest("form[data-form]");
    if (form instanceof HTMLFormElement) {
      syncSecondaryImageUrlPreview(form);
    }
    return;
  }

  const filterForm = target.closest("[data-filter-form]");
  if (filterForm instanceof HTMLFormElement && target instanceof HTMLInputElement) {
    const key = target.name === "minPrice" ? "min" : target.name === "maxPrice" ? "max" : null;
    if (key) {
      const label = filterForm.querySelector(`[data-price-label="${key}"]`);
      if (label) {
        label.textContent = money(Number(target.value));
      }
    }
  }
}

function syncPrimaryImageUrlPreview(form) {
  if (!(form instanceof HTMLFormElement)) {
    return;
  }

  const imageInput = form.querySelector('input[name="imageUrl"]');
  const previewImage = form.querySelector("[data-upload-preview]");
  if (!(imageInput instanceof HTMLInputElement)) {
    return;
  }

  setImagePreviewSource(previewImage, String(imageInput.value || "").trim());
}

function syncSecondaryImageUrlPreview(form) {
  if (!(form instanceof HTMLFormElement)) {
    return;
  }

  const secondaryImageInput = form.querySelector('input[name="secondaryImageUrl"]');
  const secondaryPreviewImage = form.querySelector("[data-secondary-url-preview]");
  if (!(secondaryImageInput instanceof HTMLInputElement)) {
    return;
  }

  setImagePreviewSource(
    secondaryPreviewImage,
    String(secondaryImageInput.value || "").trim(),
  );
}

function handleDocumentKeydown(event) {
  if (event.key === "Escape" && ui.modal) {
    ui.modal = null;
    render();
  }
}

async function handleAction(element) {
  switch (element.dataset.action) {
    case "toggle-theme":
      toggleTheme();
      render();
      return;
    case "hero-prev":
      ui.heroIndex = (ui.heroIndex - 1 + heroSlides.length) % heroSlides.length;
      syncHeroCarousel();
      resetHeroTimer();
      return;
    case "hero-next":
      ui.heroIndex = (ui.heroIndex + 1) % heroSlides.length;
      syncHeroCarousel();
      resetHeroTimer();
      return;
    case "hero-dot":
      ui.heroIndex = Number(element.dataset.index || 0);
      syncHeroCarousel();
      resetHeroTimer();
      return;
    case "add-to-cart":
      addToCart(element.dataset.productId);
      showToast("Added to cart.", "success");
      void syncCartWithBackend();
      queueAuditEvent({
        action: "cart_add",
        tableName: "cart",
        recordId: element.dataset.productId || null,
      });
      render();
      return;
    case "buy-now":
      handleCatalogBuyNow(element.dataset.productId || "");
      return;
    case "toggle-wishlist":
      toggleWishlist(element.dataset.productId);
      void syncWishlistWithBackend();
      queueAuditEvent({
        action: "wishlist_toggle",
        tableName: "wishlist",
        recordId: element.dataset.productId || null,
      });
      showToast(
        state.wishlist.includes(element.dataset.productId)
          ? "Saved to wishlist."
          : "Removed from wishlist.",
        "info",
      );
      render();
      return;
    case "open-filters":
      ui.mobileFilterOpen = true;
      render();
      return;
    case "close-filters":
      ui.mobileFilterOpen = false;
      render();
      return;
    case "clear-filters": {
      const params = new URLSearchParams(window.location.search);
      const searchValue = params.get("search");
      const nextParams = new URLSearchParams();
      if (searchValue) {
        nextParams.set("search", searchValue);
      }
      navigate(`/products${nextParams.toString() ? `?${nextParams.toString()}` : ""}`);
      return;
    }
    case "set-listing-view":
      state.listingView = element.dataset.view === "list" ? "list" : "grid";
      persistListingView();
      render();
      return;
    case "change-page": {
      const params = new URLSearchParams(window.location.search);
      params.set("page", element.dataset.page || "1");
      navigate(`/products?${params.toString()}`);
      return;
    }
    case "select-detail-image": {
      const root = element.closest("[data-product-detail]");
      const mainImage = root?.querySelector("[data-detail-main-image]");
      root?.querySelectorAll("[data-action='select-detail-image']").forEach((button) => {
        button.classList.remove("is-active");
      });
      element.classList.add("is-active");
      if (mainImage) {
        mainImage.setAttribute("src", element.dataset.image || "");
      }
      return;
    }
    case "select-detail-variant": {
      const root = element.closest("[data-product-detail]");
      const field = element.dataset.field;
      root?.querySelectorAll(`[data-action="select-detail-variant"][data-field="${field}"]`).forEach((button) => {
        button.classList.remove("is-active");
      });
      element.classList.add("is-active");
      const hidden = root?.querySelector(`[data-detail-field="${field}"]`);
      const label = root?.querySelector(`[data-detail-label="${field}"]`);
      if (hidden) {
        hidden.value = element.dataset.value || "";
      }
      if (label) {
        label.textContent = element.dataset.value || "";
      }
      return;
    }
    case "change-detail-quantity": {
      const root = element.closest("[data-product-detail]");
      const hidden = root?.querySelector('[data-detail-field="quantity"]');
      if (!hidden) {
        return;
      }
      const nextValue = Math.max(1, Number(hidden.value || "1") + Number(element.dataset.delta || 0));
      hidden.value = String(nextValue);
      root.querySelector("[data-detail-quantity]").textContent = String(nextValue);
      root.querySelector("[data-detail-quantity-label]").textContent = String(nextValue);
      return;
    }
    case "detail-add-to-cart":
      handleDetailPurchase(false);
      return;
    case "detail-buy-now":
      handleDetailPurchase(true);
      return;
    case "change-cart-quantity":
      updateCartQuantity(decodeURIComponent(element.dataset.cartKey || ""), Number(element.dataset.delta || 0));
      void syncCartWithBackend();
      render();
      return;
    case "remove-cart-item":
      removeCartItem(decodeURIComponent(element.dataset.cartKey || ""));
      void syncCartWithBackend();
      queueAuditEvent({
        action: "cart_remove",
        tableName: "cart",
      });
      showToast("Item removed from cart.", "info");
      render();
      return;
    case "clear-cart":
      openConfirmModal({
        title: "Clear cart?",
        message: "Clear all items from the cart?",
        confirmLabel: "Clear cart",
        cancelLabel: "Keep items",
        action: "clear-cart",
      });
      return;
    case "confirm-modal": {
      const modalAction = String(ui.modal?.action || "").trim();
      const modalPayload = ui.modal?.payload && typeof ui.modal.payload === "object" ? ui.modal.payload : {};
      ui.modal = null;

      if (modalAction === "clear-cart") {
        clearCart();
        ui.promoCode = "";
        void syncCartWithBackend();
        queueAuditEvent({
          action: "cart_clear",
          tableName: "cart",
        });
        render();
        return;
      }

      if (modalAction === "delete-seller-product") {
        await deleteSellerProduct(modalPayload.productId || "", modalPayload.source || "", {
          skipConfirm: true,
        });
        return;
      }

      render();
      return;
    }
    case "go-checkout":
      if (!getDetailedCartItems().length) {
        showToast("Your cart is empty.", "error");
        navigate("/cart");
        return;
      }
      if (element instanceof HTMLButtonElement) {
        if (element.disabled) {
          return;
        }
        element.disabled = true;
        element.setAttribute("aria-disabled", "true");
      }
      ui.checkout.step = 1;
      ui.checkout.paymentError = "";
      ui.checkout.paymentProcessing = false;
      persistCheckoutState();
      navigateCheckout(getCheckoutPathForStep(1));
      return;
    case "checkout-back":
      if (window.location.pathname === "/checkout/review") {
        ui.checkout.step = 2;
        persistCheckoutState();
        navigateCheckout("/checkout/payment");
        return;
      }
      if (window.location.pathname === "/checkout/payment") {
        ui.checkout.step = 1;
        persistCheckoutState();
        navigateCheckout("/checkout/shipping");
        return;
      }
      if (window.location.pathname === "/checkout/shipping" || window.location.pathname === "/checkout") {
        navigate("/cart");
        return;
      }
      ui.checkout.step = Math.max(1, Number(ui.checkout.step || 1) - 1);
      persistCheckoutState();
      navigateCheckout(getCheckoutPathForStep(ui.checkout.step));
      return;
    case "place-order":
      void placeOrder();
      return;
    case "toggle-password": {
      const target = document.getElementById(element.dataset.target || "");
      if (target instanceof HTMLInputElement) {
        const isPassword = target.type === "password";
        target.type = isPassword ? "text" : "password";
        element.textContent = isPassword ? "Hide" : "Show";
      }
      return;
    }
    case "resend-password-reset-email": {
      const email = String(ui.passwordReset.email || "").trim().toLowerCase();
      if (!email) {
        showToast("Start by entering your email address first.", "info");
        navigate("/forgot-password");
        return;
      }

      const requestResult = await requestPasswordReset({
        email,
        redirectTo: getPasswordResetRedirectUrl(),
      });
      if (!requestResult.success) {
        showToast(requestResult.message || "Could not resend reset link right now.", "error");
        return;
      }

      ui.passwordReset.requestedAt = new Date().toISOString();
      persistPasswordReset();
      showToast("Reset link sent again. Check your inbox.", "success");
      return;
    }
    case "restart-password-reset":
      clearPasswordReset();
      showToast("You can start a new password reset now.", "info");
      navigate("/forgot-password");
      return;
    case "logout":
      try {
        await logoutUser();
      } catch (error) {
        console.warn("Logout endpoint returned an error; proceeding with local logout.", error);
      }
      clearAuth();
      queueAuditEvent({
        action: "logout",
        tableName: "users",
        recordId: state.user?.id || null,
      });
      state.user = null;
      persistUser();
      resetBuyerOrderState();
      clearUiSessionState();
      showToast("You have been logged out.", "info");
      navigate("/login", { replace: true });
      return;
    case "mark-seller-notifications-read":
      sellerContent.notifications.forEach((item) => {
        item.unread = false;
      });
      if (state.user?.email) {
        const userRecord = await ensureBackendUserIdentity().catch(() => null);
        const userId = Number(userRecord?.id) || Number(state.user?.id) || 0;
        if (userId) {
          void markAllNotificationsReadForUser(userId).catch((error) => {
            console.warn("Failed to mark seller notifications read in backend.", error);
          });
        }
      }
      queueAuditEvent({
        action: "notifications_mark_all_read",
        tableName: "notifications",
      });
      showToast("All seller notifications marked as read.", "success");
      render();
      return;
    case "mark-seller-notification-read": {
      const notification = sellerContent.notifications.find(
        (item) => String(item.id) === String(element.dataset.notificationId || ""),
      );
      if (!notification) {
        showToast("That notification is no longer available.", "error");
        return;
      }
      notification.unread = false;
      if (isNumericId(notification.id)) {
        void markNotificationReadRecord(notification.id).catch((error) => {
          console.warn("Failed to mark seller notification read in backend.", error);
        });
      }
      showToast("Notification marked as read.", "success");
      render();
      return;
    }
    case "mark-admin-notifications-read":
      adminContent.notifications.forEach((item) => {
        item.unread = false;
      });
      if (state.user?.email) {
        const userRecord = await ensureBackendUserIdentity().catch(() => null);
        const userId = Number(userRecord?.id) || Number(state.user?.id) || 0;
        if (userId) {
          void markAllNotificationsReadForUser(userId).catch((error) => {
            console.warn("Failed to mark admin notifications read in backend.", error);
          });
        }
      }
      queueAuditEvent({
        action: "admin_notifications_mark_all_read",
        tableName: "notifications",
      });
      showToast("All admin notifications marked as read.", "success");
      render();
      return;
    case "mark-admin-notification-read": {
      const notification = adminContent.notifications.find(
        (item) => String(item.id) === String(element.dataset.notificationId || ""),
      );
      if (!notification) {
        showToast("That admin notification is no longer available.", "error");
        return;
      }
      notification.unread = false;
      if (isNumericId(notification.id)) {
        void markNotificationReadRecord(notification.id).catch((error) => {
          console.warn("Failed to mark admin notification read in backend.", error);
        });
      }
      showToast("Admin notification marked as read.", "success");
      render();
      return;
    }
    case "export-admin-report":
      showToast("Admin analytics report queued for export.", "success");
      return;
    case "delete-seller-product":
      void deleteSellerProduct(element.dataset.productId || "", element.dataset.productSource || "");
      return;
    case "show-toast":
      showToast(element.dataset.message || "This section is coming soon.", "info");
      return;
    case "view-order-details":
      openOrderModal("buyer", element.dataset.orderId || "");
      return;
    case "submit-order-review":
      await submitOrderReview(element.dataset.orderId || "");
      return;
    case "open-order-modal":
      openOrderModal(element.dataset.scope || "buyer", element.dataset.orderId || "");
      return;
    case "close-modal":
      ui.modal = null;
      render();
      return;
    case "go-back":
      window.history.back();
      return;
    default:
      return;
  }
}

function handleDetailPurchase(shouldNavigateToCart) {
  const root = document.querySelector("[data-product-detail]");
  if (!root) {
    return;
  }

  const product = productLookup.get(root.dataset.productId);
  if (!product) {
    return;
  }

  const selectedColor = root.querySelector('[data-detail-field="selectedColor"]')?.value || "";
  const selectedSize = root.querySelector('[data-detail-field="selectedSize"]')?.value || "";
  const quantity = Number(root.querySelector('[data-detail-field="quantity"]')?.value || "1");

  if (product.colors?.length && !selectedColor) {
    showToast("Please select a color before continuing.", "error");
    return;
  }
  if (product.sizes?.length && !selectedSize) {
    showToast("Please select a size before continuing.", "error");
    return;
  }

  addToCart(product.id, quantity, selectedColor, selectedSize);
  void syncCartWithBackend();
  queueAuditEvent({
    action: "cart_add",
    tableName: "cart",
    recordId: product.id,
  });
  showToast("Added to cart.", "success");

  if (shouldNavigateToCart) {
    navigate("/cart");
  } else {
    render();
  }
}

function handleCatalogBuyNow(productId) {
  const product = productLookup.get(productId);
  if (!product) {
    showToast("That product is no longer available.", "error");
    return;
  }

  if (product.colors?.length || product.sizes?.length) {
    showToast("Choose your product options to continue.", "info");
    navigate(`/product/${product.id}`);
    return;
  }

  addToCart(product.id);
  void syncCartWithBackend();
  queueAuditEvent({
    action: "cart_add",
    tableName: "cart",
    recordId: product.id,
  });
  showToast("Added to cart. Continue to checkout.", "success");
  navigate("/cart");
}

function setArrayParam(params, key, values) {
  if (values.length) {
    params.set(key, values.join(","));
  } else {
    params.delete(key);
  }
}

function applyFiltersFromForm(form) {
  const data = new FormData(form);
  const params = new URLSearchParams(window.location.search);

  setArrayParam(params, "category", data.getAll("category").map(String));
  setArrayParam(params, "brand", data.getAll("brand").map(String));

  const minPrice = Number(data.get("minPrice") || 0);
  const maxPrice = Number(data.get("maxPrice") || 2000);
  const rating = Number(data.get("rating") || 0);

  minPrice > 0 ? params.set("minPrice", String(minPrice)) : params.delete("minPrice");
  maxPrice < 2000 ? params.set("maxPrice", String(maxPrice)) : params.delete("maxPrice");
  rating > 0 ? params.set("rating", String(rating)) : params.delete("rating");
  params.set("page", "1");

  navigate(`/products?${params.toString()}`, { scroll: false });
}

function setCheckoutValue(path, value) {
  const [section, key] = path.split(".");
  const normalizedValue = normalizeCheckoutPaymentValue(path, value);

  if (key) {
    if (!ui.checkout[section] || typeof ui.checkout[section] !== "object") {
      ui.checkout[section] = {};
    }
    ui.checkout[section][key] = normalizedValue;
  } else {
    ui.checkout[section] = normalizedValue;
  }

  if (path === "mobileMoney.country") {
    const providers = getMobileMoneyProviders(normalizedValue);
    if (!providers.some((provider) => provider.value === ui.checkout.mobileMoney.provider)) {
      ui.checkout.mobileMoney.provider = providers[0]?.value || "";
    }
  }

  if (path.startsWith("card.") || path.startsWith("mobileMoney.") || path === "paymentMethod") {
    ui.checkout.paymentError = "";
  }

  persistCheckoutState();
  return normalizedValue;
}

function openConfirmModal({
  title = "Please confirm",
  message = "Are you sure you want to continue?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  action = "",
  payload = {},
} = {}) {
  ui.modal = {
    kind: "confirm",
    title: String(title || "Please confirm"),
    message: String(message || "Are you sure you want to continue?"),
    confirmLabel: String(confirmLabel || "Confirm"),
    cancelLabel: String(cancelLabel || "Cancel"),
    action: String(action || ""),
    payload: payload && typeof payload === "object" ? payload : {},
  };
  render();
}

async function deleteSellerProduct(productId, source = "", options = {}) {
  const normalizedId = String(productId || "").trim();
  if (!normalizedId) {
    showToast("That product is not available for deletion.", "error");
    return;
  }

  const liveIndex = (state.seller.products || []).findIndex((item) => String(item.id) === normalizedId);
  const mockIndex = sellerContent.products.findIndex((item) => String(item.id) === normalizedId);
  const shouldTryLive = source !== "mock";
  const shouldTryMock = source !== "state";
  const canDeleteLive = shouldTryLive && liveIndex >= 0;
  const canDeleteMock = shouldTryMock && mockIndex >= 0;

  if (!canDeleteLive && !canDeleteMock) {
    showToast("That product could not be found.", "error");
    return;
  }

  const productName =
    (canDeleteLive ? state.seller.products[liveIndex]?.name : "") ||
    (canDeleteMock ? sellerContent.products[mockIndex]?.name : "") ||
    "Product";

  const skipConfirm = Boolean(options.skipConfirm);
  if (!skipConfirm) {
    openConfirmModal({
      title: "Delete product?",
      message: `Delete "${productName}" from your goods list?`,
      confirmLabel: "Delete",
      cancelLabel: "Keep product",
      action: "delete-seller-product",
      payload: {
        productId: normalizedId,
        source,
      },
    });
    return;
  }

  const attemptedApiSync = isNumericId(normalizedId);
  let deletedFromApi = false;
  if (attemptedApiSync) {
    try {
      await deleteSellerProductRecord(normalizedId);
      deletedFromApi = true;
    } catch (error) {
      console.error("Failed to delete seller product from backend.", error);
    }
  }

  if (canDeleteLive) {
    state.seller.products.splice(liveIndex, 1);
    persistSellerProfile();
  }

  if (canDeleteMock) {
    sellerContent.products.splice(mockIndex, 1);
  }

  showToast(
    attemptedApiSync && !deletedFromApi
      ? `\"${productName}\" removed from this workspace. Backend sync is pending.`
      : `\"${productName}\" deleted from your goods list.`,
    attemptedApiSync && !deletedFromApi ? "info" : "success",
  );
  queueAuditEvent({
    action: "product_delete",
    tableName: "products",
    recordId: normalizedId,
    oldValue: { name: productName },
  });
  render();
}

async function handleProductImagePicker(input) {
  const form = input.closest("form[data-form]");
  if (!(form instanceof HTMLFormElement)) {
    return;
  }

  const pickerMode = String(input.dataset.productImagePicker || "primary").trim().toLowerCase();
  const isSecondary = pickerMode === "secondary";
  const hiddenField = form.querySelector(
    isSecondary ? 'input[name="uploadedSecondaryImageDataUrl"]' : 'input[name="uploadedImageDataUrl"]',
  );
  const previewImage = form.querySelector(isSecondary ? "[data-secondary-url-preview]" : "[data-upload-preview]");
  if (!(hiddenField instanceof HTMLInputElement)) {
    return;
  }

  const [file] = Array.from(input.files || []);
  if (!file) {
    hiddenField.value = "";
    setImagePreviewSource(previewImage, "");
    syncFormState(form, { showAll: false });
    return;
  }

  if (!file.type.startsWith("image/")) {
    showToast("Please choose an image file.", "error");
    input.value = "";
    hiddenField.value = "";
    setImagePreviewSource(previewImage, "");
    syncFormState(form, { showAll: false });
    return;
  }

  if (file.size > PRODUCT_UPLOAD_MAX_SIZE_BYTES) {
    showToast("Image is too large. Use a file up to 10.0 MB.", "error");
    input.value = "";
    hiddenField.value = "";
    setImagePreviewSource(previewImage, "");
    syncFormState(form, { showAll: false });
    return;
  }

  try {
    const dataUrl = await readFileAsDataUrl(file);
    hiddenField.value = dataUrl;
    setImagePreviewSource(previewImage, dataUrl);
    showToast("Image uploaded from this device.", "success");
    syncFormState(form, { showAll: false });
  } catch (error) {
    console.error("Failed to read selected image file.", error);
    showToast("Could not read that image file.", "error");
    input.value = "";
    hiddenField.value = "";
    setImagePreviewSource(previewImage, "");
    syncFormState(form, { showAll: false });
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("File read failed."));
    reader.readAsDataURL(file);
  });
}

async function resolveSellerListingImageUrls(primary, secondary) {
  let imageUrl = String(primary || "").trim();
  let secondaryImageUrl = String(secondary || "").trim();
  if (imageUrl.startsWith("data:")) {
    imageUrl = await uploadProductImageFromDataUrl(imageUrl);
  }
  if (secondaryImageUrl.startsWith("data:")) {
    secondaryImageUrl = await uploadProductImageFromDataUrl(secondaryImageUrl);
  }
  return { imageUrl, secondaryImageUrl };
}

function setImagePreviewSource(previewImage, source) {
  if (!(previewImage instanceof HTMLImageElement)) {
    return;
  }

  if (source) {
    previewImage.src = source;
    previewImage.hidden = false;
    return;
  }

  const original = String(previewImage.dataset.originalSrc || "").trim();
  if (original) {
    previewImage.src = original;
    previewImage.hidden = false;
  } else {
    previewImage.removeAttribute("src");
    previewImage.hidden = true;
  }
}

function validateShippingStep() {
  const shipping = ui.checkout.shipping;
  return [
    shipping.fullName,
    shipping.email,
    shipping.phone,
    shipping.addressLine1,
    shipping.city,
    shipping.state,
    shipping.zipCode,
    shipping.country,
  ].every(Boolean);
}

function validatePaymentStep() {
  const result = validateCheckoutPayment(ui.checkout);
  ui.checkout.paymentError = result.valid ? "" : result.message;
  persistCheckoutState();
  return result.valid;
}

function openOrderModal(scope, orderId = "") {
  const source =
    scope === "seller"
      ? sellerContent.orders
      : scope === "admin"
        ? adminContent.orders
        : state.orders;
  const order = orderId
    ? source.find((item) => String(item.id) === String(orderId))
    : source[0];

  if (!order) {
    showToast("Order details are not available for that item.", "error");
    return;
  }

  const customer =
    order.customer ||
    (scope === "buyer" ? state.user?.name || "SwiftBuy Customer" : "Marketplace customer");
  const summary = [];

  if (order.date) summary.push(`Placed on ${new Date(order.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`);
  if (order.status) summary.push(`Status: ${order.status}`);
  if (customer) summary.push(`Customer: ${customer}`);
  if (order.itemsCount || order.quantity) summary.push(`Items: ${order.itemsCount || order.quantity}`);
  if (order.payment || order.paymentMethod) summary.push(`Payment: ${getStoredOrderPaymentSummary(order)}`);
  if (order.payment?.id) summary.push(`Reference: ${order.payment.id}`);

  ui.modal = {
    kind: "order",
    title: `Order #${order.id}`,
    total: money(order.total || 0),
    summary,
    note:
      scope === "buyer"
        ? "Buyer order detail is sourced from your synced order records."
        : `${scope === "seller" ? "Seller" : "Admin"} order detail is sourced from current workspace records.`,
  };
  render();
}

async function submitOrderReview(orderId = "") {
  if (!state.user?.email) {
    showToast("Sign in to submit a review.", "info");
    navigate("/login");
    return;
  }

  const order = state.orders.find((item) => String(item.id) === String(orderId));
  if (!order) {
    showToast("That order could not be found for review.", "error");
    return;
  }

  const backendOrderId = Number(order.backendOrderId || order.id) || 0;
  const firstItem = Array.isArray(order.items) ? order.items[0] : null;
  const productId = Number(firstItem?.productId || firstItem?.id) || 0;

  if (!backendOrderId || !productId) {
    showToast("Reviews can be submitted once this order is synced to backend records.", "info");
    return;
  }

  try {
    const userRecord = await ensureBackendUserIdentity();
    const reviewResult = await createReviewRecord({
      user: {
        ...(state.user || {}),
        id: userRecord?.id || state.user?.id,
      },
      orderId: backendOrderId,
      productId,
      rating: 5,
      title: "Great purchase",
      comment: "Smooth checkout and delivery experience.",
    });

    if (reviewResult?.duplicate) {
      showToast("A review for this order item already exists.", "info");
      return;
    }

    const notificationUserId = Number(userRecord?.id || state.user?.id) || 0;
    if (notificationUserId) {
      await createUserNotificationRecord({
        userId: notificationUserId,
        type: "product",
        title: "Review submitted",
        message: `Thanks for reviewing order #${order.id}.`,
        relatedId: backendOrderId,
      });
      void syncNotificationsFromBackend();
    }

    queueAuditEvent({
      action: "review_create",
      tableName: "reviews",
      recordId: reviewResult?.review?.id || null,
      newValue: {
        orderId: backendOrderId,
        productId,
      },
    });
    showToast("Review submitted successfully.", "success");
  } catch (error) {
    console.error("Failed to submit review.", error);
    showToast("Could not submit review right now.", "error");
  }
}

function composeShippingAddress(shipping = {}) {
  return [
    shipping.addressLine1,
    shipping.addressLine2,
    `${shipping.city || ""}, ${shipping.state || ""} ${shipping.zipCode || ""}`.trim(),
    shipping.country,
  ]
    .filter(Boolean)
    .join(", ");
}

function toOrderItems(items = []) {
  return items.map((item) => ({
    productId: item.product.id,
    name: item.product.name,
    sku: `SKU-${String(item.product.id).padStart(4, "0")}`,
    quantity: item.quantity,
    price: item.product.price,
  }));
}

function toCheckoutRecordItems(items = []) {
  return items.map((item) => ({
    quantity: item.quantity,
    product: {
      id: item.product.id,
      name: item.product.name,
      price: item.product.price,
      sellerEmail: item.product.sellerEmail || "",
      sellerName: item.product.sellerName || "",
    },
  }));
}

function readStripePendingCheckout() {
  try {
    const raw = window.sessionStorage.getItem(STRIPE_PENDING_CHECKOUT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStripePendingCheckout(payload) {
  try {
    window.sessionStorage.setItem(STRIPE_PENDING_CHECKOUT_KEY, JSON.stringify(payload || {}));
  } catch {
    // Ignore session storage errors in checkout flow.
  }
}

function clearStripePendingCheckout() {
  window.sessionStorage.removeItem(STRIPE_PENDING_CHECKOUT_KEY);
}

function readPaystackPendingCheckout() {
  try {
    const raw = window.sessionStorage.getItem(PAYSTACK_PENDING_CHECKOUT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writePaystackPendingCheckout(payload) {
  try {
    window.sessionStorage.setItem(PAYSTACK_PENDING_CHECKOUT_KEY, JSON.stringify(payload || {}));
  } catch {
    // Ignore session storage errors in checkout flow.
  }
}

function clearPaystackPendingCheckout() {
  window.sessionStorage.removeItem(PAYSTACK_PENDING_CHECKOUT_KEY);
}

function getStripeSessionIdFromUrl() {
  const params = new URLSearchParams(window.location.search || "");
  return String(params.get("session_id") || "").trim();
}

function getPaystackReferenceFromUrl() {
  const params = new URLSearchParams(window.location.search || "");
  return String(params.get("reference") || params.get("trxref") || "").trim();
}

function clearStripeSessionIdFromUrl() {
  const params = new URLSearchParams(window.location.search || "");
  if (!params.has("session_id")) {
    return;
  }
  params.delete("session_id");
  const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}`;
  window.history.replaceState({}, "", nextUrl);
}

function clearPaystackReferenceFromUrl() {
  const params = new URLSearchParams(window.location.search || "");
  if (!params.has("reference") && !params.has("trxref")) {
    return;
  }
  params.delete("reference");
  params.delete("trxref");
  const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}`;
  window.history.replaceState({}, "", nextUrl);
}

function buildOrderRecord({
  items = [],
  payment = null,
  subtotal = 0,
  shippingFee = 0,
  tax = 0,
  total = 0,
  shipping = {},
  paymentSummary = "",
  orderId = "",
} = {}) {
  return {
    id: String(orderId || Math.floor(100000 + Math.random() * 900000)),
    date: new Date().toISOString().slice(0, 10),
    status: "Processing",
    subtotal,
    shippingFee,
    tax,
    total,
    itemsCount: items.length,
    customer: shipping.fullName || "Customer",
    email: shipping.email || "",
    shippingAddress: composeShippingAddress(shipping),
    paymentMethod: paymentSummary,
    payment,
    items: toOrderItems(items),
  };
}

async function finalizePlacedOrder({
  order,
  checkoutItems = [],
  payment,
  userPayload = state.user || {},
  sellerPayload = sellerContent.profile || {},
  navigateToConfirmation = true,
} = {}) {
  const existingOrder = (state.orders || []).find(
    (entry) =>
      String(entry?.payment?.stripeSessionId || entry?.payment?.id || "") ===
      String(order?.payment?.stripeSessionId || order?.payment?.id || ""),
  );

  if (existingOrder) {
    ui.lastOrderId = existingOrder.id;
    if (navigateToConfirmation) {
      navigate("/order-confirmation");
    }
    return { backendOrderSynced: Boolean(existingOrder.backendOrderId), alreadyExists: true };
  }

  let backendOrderSynced = false;

  try {
    const syncedOrder = await createCheckoutOrderRecord({
      order,
      items: checkoutItems,
      user: userPayload || {},
      seller: sellerPayload || {},
      payment,
    });

    if (syncedOrder?.buyer?.id && state.user) {
      state.user = {
        ...state.user,
        id: syncedOrder.buyer.id,
      };
      persistUser();
    }

    if (syncedOrder?.order?.id) {
      order.backendOrderId = syncedOrder.order.id;
    }

    backendOrderSynced = Boolean(syncedOrder?.order);
  } catch (error) {
    console.error("Failed to sync checkout order to backend.", error);
  }

  state.orders = [order, ...state.orders];
  ui.lastOrderId = order.id;
  ui.checkout = createDefaultCheckoutState();
  persistCheckoutState();
  ui.promoCode = "";
  clearCart();
  persistOrders();

  void syncCartWithBackend();
  void syncBuyerOrdersFromBackend();

  if (state.user?.email) {
    try {
      const userRecord = await ensureBackendUserIdentity();
      const userId = Number(userRecord?.id || state.user?.id) || 0;
      if (userId) {
        await createUserNotificationRecord({
          userId,
          type: "order",
          title: "Order placed successfully",
          message: `Order #${order.id} has been placed and is now processing.`,
          relatedId: order.backendOrderId || null,
        });
        void syncNotificationsFromBackend();
      }
    } catch (error) {
      console.warn("Order notification sync failed.", error);
    }
  }

  queueAuditEvent({
    action: "order_create",
    tableName: "orders",
    recordId: order.backendOrderId || order.id,
    newValue: {
      total: order.total,
      status: order.status,
    },
  });

  showToast(
    backendOrderSynced
      ? `Payment approved via ${getPaymentGatewayLabel(payment.method)}.`
      : `Payment approved via ${getPaymentGatewayLabel(payment.method)}. Order saved locally while backend sync is pending.`,
    backendOrderSynced ? "success" : "info",
  );

  if (navigateToConfirmation) {
    navigate("/order-confirmation");
  }

  return { backendOrderSynced, alreadyExists: false };
}

async function startStripeCheckout({
  checkoutItems = [],
  subtotal = 0,
  shippingFee = 0,
  tax = 0,
  total = 0,
} = {}) {
  const successUrl = new URL(getInternalPath("/order-confirmation"), window.location.origin).toString();
  const cancelUrl = new URL(getInternalPath("/checkout/shipping"), window.location.origin).toString();

  const stripeSession = await createStripeCheckoutSession({
    items: checkoutItems.map((item) => ({
      name: item.product.name,
      description: String(item.product.description || "").trim().slice(0, 240),
      image: item.product.images?.[0] || item.product.image || "",
      quantity: item.quantity,
      unitAmount: Number(item.product.price) || 0,
    })),
    customerEmail: ui.checkout.shipping.email || state.user?.email || "",
    successUrl,
    cancelUrl,
    metadata: {
      source: "swiftbuy_checkout",
      user_id: String(state.user?.id || ""),
    },
  });

  if (!stripeSession?.url || !stripeSession?.id) {
    throw new Error("Could not start Stripe checkout.");
  }

  writeStripePendingCheckout({
    createdAt: new Date().toISOString(),
    sessionId: stripeSession.id,
    subtotal,
    shippingFee,
    tax,
    total,
    shipping: { ...(ui.checkout.shipping || {}) },
    user: state.user || {},
    seller: sellerContent.profile || {},
    items: toCheckoutRecordItems(checkoutItems),
  });

  window.location.assign(stripeSession.url);
}

async function startPaystackCheckout({
  checkoutItems = [],
  subtotal = 0,
  shippingFee = 0,
  tax = 0,
  total = 0,
} = {}) {
  const callbackUrl = new URL(getInternalPath("/order-confirmation"), window.location.origin).toString();
  const mobileMoney = ui.checkout.mobileMoney || {};
  const transaction = await createPaystackTransaction({
    email: ui.checkout.shipping.email || state.user?.email || "",
    amount: total,
    callbackUrl,
    countryCode: mobileMoney.country || "GH",
    metadata: {
      source: "swiftbuy_checkout",
      provider: mobileMoney.provider || "",
      phone: mobileMoney.phoneNumber || "",
      user_id: String(state.user?.id || ""),
    },
    channels: ["mobile_money"],
  });

  if (!transaction?.authorizationUrl || !transaction?.reference) {
    throw new Error("Could not start Paystack checkout.");
  }

  writePaystackPendingCheckout({
    createdAt: new Date().toISOString(),
    reference: transaction.reference,
    subtotal,
    shippingFee,
    tax,
    total,
    shipping: { ...(ui.checkout.shipping || {}) },
    paymentSummary: getCheckoutPaymentSummary(ui.checkout),
    user: state.user || {},
    seller: sellerContent.profile || {},
    items: toCheckoutRecordItems(checkoutItems),
  });

  window.location.assign(transaction.authorizationUrl);
}

async function finalizeStripeCheckoutFromReturn() {
  if (window.location.pathname !== getInternalPath("/order-confirmation")) {
    return;
  }

  const sessionId = getStripeSessionIdFromUrl();
  if (!sessionId) {
    return;
  }

  const pendingCheckout = readStripePendingCheckout();
  if (!pendingCheckout) {
    clearStripeSessionIdFromUrl();
    showToast("Card payment returned, but local checkout data was missing.", "error");
    return;
  }

  try {
    const stripeSession = await fetchStripeCheckoutSession(sessionId);
    if (String(stripeSession?.paymentStatus || "").toLowerCase() !== "paid") {
      clearStripeSessionIdFromUrl();
      clearStripePendingCheckout();
      showToast("Card payment was not completed.", "error");
      return;
    }

    const checkoutItems = Array.isArray(pendingCheckout.items) ? pendingCheckout.items : [];
    const payment = {
      id: stripeSession.paymentIntentId || stripeSession.id || sessionId,
      stripeSessionId: stripeSession.id || sessionId,
      status: "Approved",
      method: "card",
      methodLabel: "Credit or debit card",
      provider: "Card Checkout",
      amount: Number(pendingCheckout.total) || Number(stripeSession.amountTotal) || 0,
      summary: stripeSession.customerEmail
        ? `Card Checkout (${stripeSession.customerEmail})`
        : "Card Checkout",
      processedAt: new Date().toISOString(),
    };

    const order = buildOrderRecord({
      orderId: String(Math.floor(100000 + Math.random() * 900000)),
      items: checkoutItems.map((item) => ({
        quantity: Number(item.quantity) || 1,
        product: {
          id: item.product?.id,
          name: item.product?.name,
          price: Number(item.product?.price) || 0,
        },
      })),
      payment,
      subtotal: Number(pendingCheckout.subtotal) || 0,
      shippingFee: Number(pendingCheckout.shippingFee) || 0,
      tax: Number(pendingCheckout.tax) || 0,
      total: Number(pendingCheckout.total) || 0,
      shipping: pendingCheckout.shipping || {},
      paymentSummary: "Card Checkout",
    });

    await finalizePlacedOrder({
      order,
      checkoutItems,
      payment,
      userPayload: pendingCheckout.user || state.user || {},
      sellerPayload: pendingCheckout.seller || sellerContent.profile || {},
      navigateToConfirmation: false,
    });

    clearStripePendingCheckout();
    clearStripeSessionIdFromUrl();
  } catch (error) {
    console.error("Failed to finalize Stripe checkout.", error);
    showToast("Could not verify card payment. Please contact support with your payment reference.", "error");
  }
}

async function finalizePaystackCheckoutFromReturn() {
  if (window.location.pathname !== getInternalPath("/order-confirmation")) {
    return;
  }

  const reference = getPaystackReferenceFromUrl();
  if (!reference) {
    return;
  }

  const pendingCheckout = readPaystackPendingCheckout();
  if (!pendingCheckout) {
    clearPaystackReferenceFromUrl();
    showToast("Paystack payment returned, but local checkout data was missing.", "error");
    return;
  }
  if (
    String(pendingCheckout.reference || "").trim() &&
    String(pendingCheckout.reference || "").trim() !== reference
  ) {
    clearPaystackReferenceFromUrl();
    clearPaystackPendingCheckout();
    showToast("Paystack payment reference did not match this checkout session.", "error");
    return;
  }

  try {
    const paystackTransaction = await verifyPaystackTransaction(reference);
    if (String(paystackTransaction?.status || "").toLowerCase() !== "success") {
      clearPaystackReferenceFromUrl();
      clearPaystackPendingCheckout();
      showToast("Paystack payment was not completed.", "error");
      return;
    }

    const checkoutItems = Array.isArray(pendingCheckout.items) ? pendingCheckout.items : [];
    const payment = {
      id: paystackTransaction.reference || reference,
      paystackReference: paystackTransaction.reference || reference,
      status: "Approved",
      method: "mobileMoney",
      methodLabel: "Mobile Money",
      provider: "Paystack",
      amount: Number(pendingCheckout.total) || Number(paystackTransaction.amount) || 0,
      summary:
        String(pendingCheckout.paymentSummary || "").trim() ||
        (paystackTransaction.customerEmail
          ? `Paystack (${paystackTransaction.customerEmail})`
          : "Paystack Mobile Money"),
      processedAt: paystackTransaction.paidAt || new Date().toISOString(),
    };

    const order = buildOrderRecord({
      orderId: String(Math.floor(100000 + Math.random() * 900000)),
      items: checkoutItems.map((item) => ({
        quantity: Number(item.quantity) || 1,
        product: {
          id: item.product?.id,
          name: item.product?.name,
          price: Number(item.product?.price) || 0,
        },
      })),
      payment,
      subtotal: Number(pendingCheckout.subtotal) || 0,
      shippingFee: Number(pendingCheckout.shippingFee) || 0,
      tax: Number(pendingCheckout.tax) || 0,
      total: Number(pendingCheckout.total) || 0,
      shipping: pendingCheckout.shipping || {},
      paymentSummary: String(pendingCheckout.paymentSummary || "").trim() || "Mobile Money via Paystack",
    });

    await finalizePlacedOrder({
      order,
      checkoutItems,
      payment,
      userPayload: pendingCheckout.user || state.user || {},
      sellerPayload: pendingCheckout.seller || sellerContent.profile || {},
      navigateToConfirmation: false,
    });

    clearPaystackPendingCheckout();
    clearPaystackReferenceFromUrl();
  } catch (error) {
    console.error("Failed to finalize Paystack checkout.", error);
    showToast("Could not verify Paystack payment. Please contact support with your payment reference.", "error");
  }
}

async function placeOrder() {
  const items = getDetailedCartItems();
  if (!items.length) {
    showToast("Your cart is empty.", "error");
    navigate("/cart");
    return;
  }

  if (!validateShippingStep()) {
    showToast("Please complete the required shipping fields.", "error");
    ui.checkout.step = 1;
    persistCheckoutState();
    navigateCheckout("/checkout/shipping");
    return;
  }

  if (!validatePaymentStep()) {
    showToast(ui.checkout.paymentError || "Please complete the required payment fields.", "error");
    ui.checkout.step = 2;
    persistCheckoutState();
    navigateCheckout("/checkout/payment");
    return;
  }

  if (ui.checkout.paymentProcessing) {
    return;
  }

  const subtotal = getCartSubtotal();
  const shippingFee = 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shippingFee + tax;

  ui.checkout.paymentProcessing = true;
  ui.checkout.paymentError = "";
  persistCheckoutState();
  render();

  try {
    if (ui.checkout.paymentMethod === "card") {
      await startStripeCheckout({
        checkoutItems: items,
        subtotal,
        shippingFee,
        tax,
        total,
      });
      return;
    }

    if (ui.checkout.paymentMethod === "mobileMoney") {
      await startPaystackCheckout({
        checkoutItems: items,
        subtotal,
        shippingFee,
        tax,
        total,
      });
      return;
    }

    const payment = await processMockPayment({
      checkout: ui.checkout,
      amount: total,
      email: ui.checkout.shipping.email,
    });

    const order = buildOrderRecord({
      items,
      payment,
      subtotal,
      shippingFee,
      tax,
      total,
      shipping: ui.checkout.shipping,
      paymentSummary: getCheckoutPaymentSummary(ui.checkout),
    });

    await finalizePlacedOrder({
      order,
      checkoutItems: items,
      payment,
      userPayload: state.user || {},
      sellerPayload: sellerContent.profile || {},
      navigateToConfirmation: true,
    });
  } catch (error) {
    ui.checkout.paymentProcessing = false;
    ui.checkout.paymentError = error instanceof Error ? error.message : "Payment could not be completed.";
    persistCheckoutState();
    showToast(ui.checkout.paymentError, "error");
    render();
  }
}

function initHeroCarousel() {
  syncHeroCarousel();
  ui.heroTimer = window.setInterval(() => {
    ui.heroIndex = (ui.heroIndex + 1) % heroSlides.length;
    syncHeroCarousel();
  }, 5500);
}

function syncHeroCarousel() {
  document.querySelectorAll("[data-hero-slide]").forEach((slide, index) => {
    slide.classList.toggle("is-active", index === ui.heroIndex);
  });
  document.querySelectorAll(".hero-dot").forEach((dot, index) => {
    dot.classList.toggle("is-active", index === ui.heroIndex);
  });
}

function resetHeroTimer() {
  if (ui.heroTimer) {
    window.clearInterval(ui.heroTimer);
  }
  ui.heroTimer = window.setInterval(() => {
    ui.heroIndex = (ui.heroIndex + 1) % heroSlides.length;
    syncHeroCarousel();
  }, 5500);
}

function getCountdownParts() {
  if (Date.now() >= ui.flashSaleEndsAt) {
    ui.flashSaleEndsAt = Date.now() + 13 * 60 * 60 * 1000;
  }
  const totalSeconds = Math.floor((ui.flashSaleEndsAt - Date.now()) / 1000);
  return {
    hours: String(Math.floor(totalSeconds / 3600)).padStart(2, "0"),
    minutes: String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0"),
    seconds: String(totalSeconds % 60).padStart(2, "0"),
  };
}

function initCountdown() {
  syncCountdown();
  ui.countdownTimer = window.setInterval(syncCountdown, 1000);
}

function syncCountdown() {
  const countdown = getCountdownParts();
  const hours = document.querySelector('[data-countdown="hours"]');
  const minutes = document.querySelector('[data-countdown="minutes"]');
  const seconds = document.querySelector('[data-countdown="seconds"]');
  if (hours) hours.textContent = countdown.hours;
  if (minutes) minutes.textContent = countdown.minutes;
  if (seconds) seconds.textContent = countdown.seconds;
}

function initRevealAnimations() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) {
    return;
  }

  ui.revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          ui.revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );

  revealItems.forEach((item) => ui.revealObserver.observe(item));
}

function handleImageError(event) {
  const target = event.target;
  if (!(target instanceof HTMLImageElement)) {
    return;
  }

  if (target.dataset.fallbackApplied === "true") {
    return;
  }

  target.dataset.fallbackApplied = "true";
  target.src = target.dataset.fallbackSrc || IMAGE_FALLBACK_SRC;
}

function showToast(message, tone = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast--${tone}`;
  toast.textContent = message;
  toastRegion.appendChild(toast);

  window.setTimeout(() => toast.classList.add("is-leaving"), 2800);
  window.setTimeout(() => toast.remove(), 3300);
}

function delay(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
