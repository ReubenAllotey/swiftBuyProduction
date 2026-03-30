const RAW_API_BASE_URL = String(
  import.meta.env.VITE_BACKEND_API_URL || import.meta.env.VITE_API_BASE_URL || "",
).trim();

const API_ROOT = resolveApiRoot(RAW_API_BASE_URL);

class ApiError extends Error {
  constructor(message, status = 500, payload = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

function resolveApiRoot(rawBaseUrl) {
  const normalized = String(rawBaseUrl || "").replace(/\/+$/, "");
  if (!normalized) {
    return "/api";
  }
  return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
}

function toRequestUrl(path) {
  const safePath = String(path || "").startsWith("/") ? String(path || "") : `/${String(path || "")}`;
  return `${API_ROOT}${safePath}`;
}

function toSearchParams(query = {}) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, String(entry)));
      return;
    }

    params.append(key, String(value));
  });

  return params;
}

function pickRows(payload) {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  if (Array.isArray(payload.data)) {
    return payload.data;
  }

  if (payload.data && typeof payload.data === "object") {
    return [payload.data];
  }

  return [];
}

function pickRow(payload) {
  const rows = pickRows(payload);
  return rows[0] || null;
}

function trimString(value) {
  return String(value || "").trim();
}

/** Supabase/Postgres often uses VARCHAR(500) for product image URLs; data URLs exceed that. */
function sanitizeVarchar500Url(value) {
  const s = trimString(value);
  if (!s) {
    return null;
  }
  if (s.startsWith("data:")) {
    return null;
  }
  const max = 500;
  return s.length <= max ? s : s.slice(0, max);
}

function toPositiveInteger(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return null;
  }

  const normalized = Math.trunc(numeric);
  return normalized > 0 ? normalized : null;
}

function toRecordReference(value) {
  if (value === undefined || value === null) {
    return null;
  }

  const normalized = trimString(value);
  if (!normalized) {
    return null;
  }

  return normalized;
}

function toForeignKeyValue(value) {
  const normalized = toRecordReference(value);
  if (!normalized) {
    return null;
  }

  if (/^\d+$/.test(normalized)) {
    const numeric = Number(normalized);
    if (Number.isSafeInteger(numeric) && numeric > 0) {
      return numeric;
    }
  }

  return normalized;
}

function toPostgrestEquals(value) {
  const normalized = toRecordReference(value);
  return normalized ? `eq.${normalized}` : null;
}

function toPostgrestIn(values = []) {
  const normalizedValues = (Array.isArray(values) ? values : [])
    .map((entry) => toRecordReference(entry))
    .filter(Boolean);

  if (!normalizedValues.length) {
    return null;
  }

  const formatted = normalizedValues.map((entry) => {
    if (/^\d+$/.test(entry)) {
      return entry;
    }
    return `"${entry.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  });

  return `in.(${formatted.join(",")})`;
}

function chunkArray(values = [], chunkSize = 100) {
  const safeChunkSize = Math.max(1, Math.floor(Number(chunkSize) || 1));
  const items = Array.isArray(values) ? values : [];
  const chunks = [];

  for (let index = 0; index < items.length; index += safeChunkSize) {
    chunks.push(items.slice(index, index + safeChunkSize));
  }

  return chunks;
}

async function listOrderItemsByProductFilter(productInFilter, limit = 1500) {
  const resources = ["/order-items", "/order_items"];

  for (const resource of resources) {
    try {
      return await listRecords(resource, {
        select: "order_id,product_id,quantity,price,subtotal",
        product_id: productInFilter,
        limit,
      });
    } catch (error) {
      if (error?.status === 404 || isMissingTableError(error, "order-items") || isMissingTableError(error, "order_items")) {
        continue;
      }
      if (isMissingColumnError(error, "product_id")) {
        return [];
      }
      throw error;
    }
  }

  return [];
}

function sortOrdersByCreatedAt(orders = []) {
  return [...(Array.isArray(orders) ? orders : [])].sort((left, right) => {
    const leftTime = Date.parse(String(left?.created_at || "")) || 0;
    const rightTime = Date.parse(String(right?.created_at || "")) || 0;
    return rightTime - leftTime;
  });
}

function applySellerOrderSummaries(orders = [], orderItems = [], sellerProductsById = new Map()) {
  if (!Array.isArray(orders) || !orders.length) {
    return [];
  }

  const summaryByOrderId = new Map();

  (Array.isArray(orderItems) ? orderItems : []).forEach((row) => {
    const orderId = toRecordReference(row?.order_id);
    if (!orderId) {
      return;
    }

    const productId = toRecordReference(row?.product_id);
    const quantity = Math.max(1, Math.floor(Number(row?.quantity) || 1));
    const subtotal = Number(row?.subtotal);
    const rawPrice = Number(row?.price);
    const unitPrice =
      Number.isFinite(rawPrice) && rawPrice > 0
        ? rawPrice
        : Number.isFinite(subtotal)
          ? subtotal / quantity
          : 0;
    const product = productId ? sellerProductsById.get(String(productId)) : null;
    const name = trimString(product?.name) || "Marketplace item";
    const item = {
      product_id: productId,
      name,
      quantity,
      price: unitPrice,
      subtotal: Number.isFinite(subtotal) ? subtotal : unitPrice * quantity,
      sku: trimString(product?.sku || row?.sku || productId || ""),
    };

    const summary = summaryByOrderId.get(orderId) || {
      items: [],
      itemsCount: 0,
      productNames: new Set(),
    };
    summary.items.push(item);
    summary.itemsCount += quantity;
    if (name) {
      summary.productNames.add(name);
    }
    summaryByOrderId.set(orderId, summary);
  });

  return orders.map((order) => {
    const orderId = toRecordReference(order?.id);
    const summary = orderId ? summaryByOrderId.get(orderId) : null;
    if (!summary) {
      return order;
    }

    const productNames = [...summary.productNames];
    return {
      ...order,
      items_count: Number(order?.items_count || 0) || summary.itemsCount,
      product_name: trimString(order?.product_name) || productNames[0] || null,
      product_names: productNames,
      items: summary.items,
    };
  });
}

function normalizeInventoryStatus(value, stock) {
  const normalized = trimString(value).toLowerCase();
  if (normalized === "pre-order" || normalized === "preorder") {
    return "Pre-order";
  }
  if (normalized === "out of stock" || normalized === "out-of-stock" || stock <= 0) {
    return "Out of stock";
  }
  if (normalized === "low stock" || normalized === "low-stock" || stock <= 5) {
    return "Low stock";
  }
  return "In stock";
}

function normalizeOrderStatus(value) {
  const normalized = trimString(value).toLowerCase();
  if (normalized.includes("deliver")) {
    return "Delivered";
  }
  if (normalized.includes("ship")) {
    return "Shipped";
  }
  if (normalized.includes("cancel")) {
    return "Cancelled";
  }
  if (normalized.includes("refund")) {
    return "Refunded";
  }
  if (normalized.includes("pend")) {
    return "Pending";
  }
  return "Processing";
}

function normalizePaymentMethod(value) {
  const normalized = trimString(value).toLowerCase();
  if (normalized.includes("mobile")) {
    return "mobile_money";
  }
  if (normalized.includes("debit")) {
    return "debit_card";
  }
  if (normalized.includes("paypal")) {
    return "paypal";
  }
  if (normalized.includes("bank")) {
    return "bank_transfer";
  }
  return "credit_card";
}

function extractErrorMessage(payload, status) {
  if (payload && typeof payload === "object") {
    if (typeof payload.message === "string" && payload.message.trim()) {
      return payload.message.trim();
    }
    if (typeof payload.error === "string" && payload.error.trim()) {
      return payload.error.trim();
    }
    if (payload.error && typeof payload.error === "object") {
      if (typeof payload.error.message === "string" && payload.error.message.trim()) {
        return payload.error.message.trim();
      }
      if (typeof payload.error.hint === "string" && payload.error.hint.trim()) {
        return payload.error.hint.trim();
      }
    }
  }

  if (typeof payload === "string" && payload.trim()) {
    return payload.trim();
  }

  return `API request failed with status ${status}.`;
}

function isDuplicateConstraintError(error) {
  return /duplicate|unique/i.test(String(error?.message || ""));
}

function isNotFoundError(error) {
  const status = Number(error?.status || 0);
  return status === 404 || /not found/i.test(String(error?.message || ""));
}

function isMissingColumnError(error, columnName) {
  const message = String(error?.message || "");
  return new RegExp(`Could not find the '${String(columnName || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}' column`, "i").test(message);
}

function isMissingTableError(error, tableName) {
  const message = String(error?.message || "");
  return new RegExp(`Could not find the table 'public\\.${String(tableName || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}'`, "i").test(message);
}

function sanitizeUsername(value, fallback = "swiftbuyuser") {
  const normalized = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^@+/, "")
    .replace(/[^a-z0-9._-]+/g, "");
  if (normalized.length >= 2) {
    return normalized.slice(0, 40);
  }
  return fallback;
}

function defaultUsernameFromEmail(email) {
  const [head = "swiftbuyuser"] = String(email || "").split("@");
  return sanitizeUsername(head, "swiftbuyuser");
}

function nextUsername(baseUsername, attempt) {
  if (attempt <= 0) {
    return baseUsername;
  }

  const suffix = `${Date.now().toString().slice(-5)}${attempt}`;
  return `${baseUsername}${suffix}`.slice(0, 40);
}

function buildOrderNumber(seed) {
  const normalizedSeed = String(seed || "").replace(/[^A-Za-z0-9-]+/g, "").slice(0, 24);
  if (normalizedSeed) {
    return `ORD-${normalizedSeed}`.slice(0, 50);
  }
  return `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`.slice(0, 50);
}

function buildTransactionId(seed) {
  const normalizedSeed = String(seed || "").replace(/[^A-Za-z0-9-]+/g, "").slice(0, 36);
  if (normalizedSeed) {
    return `TXN-${normalizedSeed}`.slice(0, 255);
  }
  return `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`.slice(0, 255);
}

function readAuthTokenFromStorage() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return "";
    }
    return String(window.localStorage.getItem("auth_token") || "").trim();
  } catch {
    return "";
  }
}

async function request(path, options = {}) {
  const { method = "GET", body } = options;
  const authToken = readAuthTokenFromStorage();
  const headers = {
    Accept: "application/json",
    ...(authToken && !options.headers?.Authorization ? { Authorization: `Bearer ${authToken}` } : {}),
    ...(options.headers || {}),
  };

  if (body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const pathForMatch = String(path || "").split("?")[0].replace(/\/+$/, "") || "/";
  if (
    import.meta.env.DEV &&
    method === "POST" &&
    (pathForMatch === "/products" || pathForMatch.endsWith("/products"))
  ) {
    console.info("[POST api/products]", {
      url: toRequestUrl(path),
      body,
    });
  }

  const response = await fetch(toRequestUrl(path), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  let payload = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  const reportedFailure =
    payload && typeof payload === "object" && Object.prototype.hasOwnProperty.call(payload, "success")
      ? payload.success === false
      : false;

  if (!response.ok || reportedFailure) {
    throw new ApiError(extractErrorMessage(payload, response.status), response.status, payload);
  }

  if (payload && typeof payload === "object") {
    return payload;
  }

  return {
    success: true,
    data: payload,
  };
}

async function listRecords(resource, query = {}) {
  const params = toSearchParams(query);
  const suffix = params.toString();
  const payload = await request(`${resource}${suffix ? `?${suffix}` : ""}`);
  return pickRows(payload);
}

async function readRecord(resource, recordId, query = {}) {
  const params = toSearchParams(query);
  const suffix = params.toString();
  const payload = await request(
    `${resource}/${encodeURIComponent(String(recordId))}${suffix ? `?${suffix}` : ""}`,
  );
  return pickRow(payload);
}

async function createRecord(resource, data) {
  const payload = await request(resource, {
    method: "POST",
    body: data,
  });
  return pickRow(payload);
}

async function patchRecord(resource, recordId, data) {
  const payload = await request(`${resource}/${encodeURIComponent(String(recordId))}`, {
    method: "PATCH",
    body: data,
  });
  return pickRow(payload);
}

async function putRecord(resource, recordId, data) {
  const payload = await request(`${resource}/${encodeURIComponent(String(recordId))}`, {
    method: "PUT",
    body: data,
  });
  return pickRow(payload);
}

async function deleteRecord(resource, recordId) {
  return request(`${resource}/${encodeURIComponent(String(recordId))}`, {
    method: "DELETE",
  });
}

/** Upload a device-captured image (data URL) to the backend; returns a short https URL for `image_url` / `hover_image`. */
export async function uploadProductImageFromDataUrl(dataUrl) {
  const trimmed = String(dataUrl || "").trim();
  if (!trimmed.startsWith("data:")) {
    return null;
  }

  const blob = await fetch(trimmed).then((r) => r.blob());
  const formData = new FormData();
  const ext = (blob.type && blob.type.split("/")[1]) || "jpeg";
  formData.append("file", blob, `upload.${ext}`);

  const token = readAuthTokenFromStorage();
  const response = await fetch(toRequestUrl("/uploads/product-image"), {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    throw new ApiError(extractErrorMessage(payload, response.status), response.status, payload);
  }

  const url =
    payload && typeof payload === "object" && payload.url ? String(payload.url).trim() : "";
  if (!url) {
    throw new ApiError("Upload did not return a URL.", response.status, payload);
  }

  return url;
}

function requireObjectPayload(payload, label = "Payload") {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error(`${label} must be a valid object.`);
  }
}

function requireRecordId(value, label = "Record") {
  const normalizedId = trimString(value);
  if (!normalizedId) {
    throw new Error(`${label} id is required.`);
  }
  return normalizedId;
}

export async function listProducts(query = {}) {
  return listRecords("/products", {
    select: "*",
    ...(query || {}),
  });
}

export async function getProductById(productId, query = {}) {
  const normalizedId = requireRecordId(productId, "Product");
  return readRecord("/products", normalizedId, {
    select: "*",
    ...(query || {}),
  });
}

export async function createProduct(payload = {}) {
  requireObjectPayload(payload, "Product payload");
  try {
    return await createRecord("/products", payload);
  } catch (error) {
    if (
      isMissingColumnError(error, "hover_image") &&
      Object.prototype.hasOwnProperty.call(payload, "hover_image")
    ) {
      const fallbackPayload = { ...payload };
      delete fallbackPayload.hover_image;
      return createRecord("/products", fallbackPayload);
    }
    if (
      isMissingColumnError(error, "secondary_image_url") &&
      Object.prototype.hasOwnProperty.call(payload, "secondary_image_url")
    ) {
      const fallbackPayload = { ...payload };
      delete fallbackPayload.secondary_image_url;
      return createRecord("/products", fallbackPayload);
    }
    throw error;
  }
}

export async function updateProduct(productId, payload = {}, options = {}) {
  const normalizedId = requireRecordId(productId, "Product");
  requireObjectPayload(payload, "Product payload");

  try {
    if (Boolean(options?.replace)) {
      return await putRecord("/products", normalizedId, payload);
    }

    return await patchRecord("/products", normalizedId, payload);
  } catch (error) {
    if (
      isMissingColumnError(error, "hover_image") &&
      Object.prototype.hasOwnProperty.call(payload, "hover_image")
    ) {
      const fallbackPayload = { ...payload };
      delete fallbackPayload.hover_image;
      if (Boolean(options?.replace)) {
        return putRecord("/products", normalizedId, fallbackPayload);
      }
      return patchRecord("/products", normalizedId, fallbackPayload);
    }
    if (
      isMissingColumnError(error, "secondary_image_url") &&
      Object.prototype.hasOwnProperty.call(payload, "secondary_image_url")
    ) {
      const fallbackPayload = { ...payload };
      delete fallbackPayload.secondary_image_url;

      if (Boolean(options?.replace)) {
        return putRecord("/products", normalizedId, fallbackPayload);
      }

      return patchRecord("/products", normalizedId, fallbackPayload);
    }

    throw error;
  }
}

export async function deleteProduct(productId) {
  const normalizedId = requireRecordId(productId, "Product");
  return deleteRecord("/products", normalizedId);
}

export async function listOrders(query = {}) {
  return listRecords("/orders", {
    select: "*",
    ...(query || {}),
  });
}

export async function getOrderById(orderId, query = {}) {
  const normalizedId = requireRecordId(orderId, "Order");
  return readRecord("/orders", normalizedId, {
    select: "*",
    ...(query || {}),
  });
}

export async function createOrder(payload = {}) {
  requireObjectPayload(payload, "Order payload");
  return createRecord("/orders", payload);
}

export async function updateOrder(orderId, payload = {}, options = {}) {
  const normalizedId = requireRecordId(orderId, "Order");
  requireObjectPayload(payload, "Order payload");

  if (Boolean(options?.replace)) {
    return putRecord("/orders", normalizedId, payload);
  }

  return patchRecord("/orders", normalizedId, payload);
}

export async function deleteOrder(orderId) {
  const normalizedId = requireRecordId(orderId, "Order");
  return deleteRecord("/orders", normalizedId);
}

export async function listCartItems(query = {}) {
  return listRecords("/cart", {
    select: "*",
    ...(query || {}),
  });
}

export async function getCartItemById(cartItemId, query = {}) {
  const normalizedId = requireRecordId(cartItemId, "Cart item");
  return readRecord("/cart", normalizedId, {
    select: "*",
    ...(query || {}),
  });
}

export async function createCartItem(payload = {}) {
  requireObjectPayload(payload, "Cart payload");
  return createRecord("/cart", payload);
}

export async function updateCartItem(cartItemId, payload = {}, options = {}) {
  const normalizedId = requireRecordId(cartItemId, "Cart item");
  requireObjectPayload(payload, "Cart payload");

  if (Boolean(options?.replace)) {
    return putRecord("/cart", normalizedId, payload);
  }

  return patchRecord("/cart", normalizedId, payload);
}

export async function deleteCartItem(cartItemId) {
  const normalizedId = requireRecordId(cartItemId, "Cart item");
  return deleteRecord("/cart", normalizedId);
}

export async function fetchCartItemsByUser(userId, options = {}) {
  const normalizedUserId = toForeignKeyValue(userId);
  if (normalizedUserId === null) {
    return [];
  }

  const userFilter = toPostgrestEquals(normalizedUserId);
  const limit = Number(options.limit || 500);
  const orderCandidates = [
    String(options.order || "updated_at.desc"),
    "created_at.desc",
    "id.desc",
    "",
  ];

  for (const order of orderCandidates) {
    try {
      return await listCartItems({
        user_id: userFilter,
        ...(order ? { order } : {}),
        limit,
      });
    } catch (error) {
      const orderColumn = String(order || "").split(".")[0];
      if (!orderColumn || !isMissingColumnError(error, orderColumn)) {
        throw error;
      }
    }
  }

  return [];
}

export async function listWishlistItems(query = {}) {
  return listRecords("/wishlist", {
    select: "*",
    ...(query || {}),
  });
}

export async function getWishlistItemById(wishlistItemId, query = {}) {
  const normalizedId = requireRecordId(wishlistItemId, "Wishlist item");
  return readRecord("/wishlist", normalizedId, {
    select: "*",
    ...(query || {}),
  });
}

export async function createWishlistItem(payload = {}) {
  requireObjectPayload(payload, "Wishlist payload");
  return createRecord("/wishlist", payload);
}

export async function updateWishlistItem(wishlistItemId, payload = {}, options = {}) {
  const normalizedId = requireRecordId(wishlistItemId, "Wishlist item");
  requireObjectPayload(payload, "Wishlist payload");

  if (Boolean(options?.replace)) {
    return putRecord("/wishlist", normalizedId, payload);
  }

  return patchRecord("/wishlist", normalizedId, payload);
}

export async function deleteWishlistItem(wishlistItemId) {
  const normalizedId = requireRecordId(wishlistItemId, "Wishlist item");
  return deleteRecord("/wishlist", normalizedId);
}

export async function fetchWishlistItemsByUser(userId, options = {}) {
  const normalizedUserId = toForeignKeyValue(userId);
  if (normalizedUserId === null) {
    return [];
  }

  const userFilter = toPostgrestEquals(normalizedUserId);
  const limit = Number(options.limit || 500);
  const orderCandidates = [
    String(options.order || "added_at.desc"),
    "created_at.desc",
    "id.desc",
    "",
  ];

  for (const order of orderCandidates) {
    try {
      return await listWishlistItems({
        user_id: userFilter,
        ...(order ? { order } : {}),
        limit,
      });
    } catch (error) {
      const orderColumn = String(order || "").split(".")[0];
      if (!orderColumn || !isMissingColumnError(error, orderColumn)) {
        throw error;
      }
    }
  }

  return [];
}

async function findUserByEmail(email) {
  const normalizedEmail = trimString(email).toLowerCase();
  if (!normalizedEmail) {
    return null;
  }

  const users = await listRecords("/users", {
    select: "*",
    email: `eq.${normalizedEmail}`,
    limit: 1,
  });
  return users[0] || null;
}

export async function fetchUserRecordByEmail(email = "") {
  return findUserByEmail(email);
}

async function ensureUserRecord(profile = {}) {
  const normalizedEmail = trimString(profile.email).toLowerCase();
  if (!normalizedEmail) {
    throw new Error("Cannot sync a user record without an email address.");
  }

  const normalizedName = trimString(profile.name) || normalizedEmail.split("@")[0] || "SwiftBuy User";
  const normalizedPhone = trimString(profile.phone);
  const baseUsername = sanitizeUsername(
    trimString(profile.username) || defaultUsernameFromEmail(normalizedEmail),
    "swiftbuyuser",
  );

  let existingUser = null;

  if (profile.id !== undefined && profile.id !== null && String(profile.id).trim()) {
    try {
      existingUser = await readRecord("/users", profile.id, { select: "*" });
    } catch (error) {
      if (!isNotFoundError(error)) {
        throw error;
      }
    }
  }

  if (!existingUser) {
    existingUser = await findUserByEmail(normalizedEmail);
  }

  if (existingUser) {
    const patchPayload = {};

    if (trimString(existingUser.email).toLowerCase() !== normalizedEmail) {
      patchPayload.email = normalizedEmail;
    }
    if (trimString(existingUser.name) !== normalizedName) {
      patchPayload.name = normalizedName;
    }
    if (trimString(existingUser.phone) !== normalizedPhone) {
      patchPayload.phone = normalizedPhone || null;
    }

    if (trimString(profile.username)) {
      const nextUsernameValue = sanitizeUsername(profile.username, baseUsername);
      if (trimString(existingUser.username) !== nextUsernameValue) {
        patchPayload.username = nextUsernameValue;
      }
    }

    if (!Object.keys(patchPayload).length) {
      return existingUser;
    }

    try {
      return await patchRecord("/users", existingUser.id, patchPayload);
    } catch (error) {
      if (!isDuplicateConstraintError(error) || !patchPayload.username) {
        throw error;
      }

      delete patchPayload.username;
      if (!Object.keys(patchPayload).length) {
        return existingUser;
      }
      return patchRecord("/users", existingUser.id, patchPayload);
    }
  }

  const createBasePayload = {
    email: normalizedEmail,
    password_hash: "demo-local-auth",
    name: normalizedName,
    phone: normalizedPhone || null,
  };

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const username = nextUsername(baseUsername, attempt);

    try {
      return await createRecord("/users", {
        ...createBasePayload,
        username,
      });
    } catch (error) {
      if (!isDuplicateConstraintError(error) || attempt === 4) {
        throw error;
      }
    }
  }

  throw new Error("Could not create a unique user account record.");
}

async function findCategoryByName(categoryName) {
  const normalizedName = trimString(categoryName);
  if (!normalizedName) {
    return null;
  }

  const rows = await listRecords("/categories", {
    select: "id,name,description",
    name: `eq.${normalizedName}`,
    limit: 1,
  });

  return rows[0] || null;
}

async function ensureCategoryRecord(categoryName) {
  const normalizedName = trimString(categoryName);
  if (!normalizedName) {
    throw new Error("A category is required before creating or updating products.");
  }

  const existingCategory = await findCategoryByName(normalizedName);
  if (existingCategory) {
    return existingCategory;
  }

  try {
    return await createRecord("/categories", {
      name: normalizedName,
      description: "Auto-created by the seller product workflow.",
    });
  } catch (error) {
    if (!isDuplicateConstraintError(error)) {
      throw error;
    }

    const retried = await findCategoryByName(normalizedName);
    if (retried) {
      return retried;
    }
    throw error;
  }
}

async function ensureSellerRecord({ user, sellerProfile = {} }) {
  const userId = toRecordReference(user?.id);
  if (!userId) {
    throw new Error("A valid user record is required before syncing seller details.");
  }

  const normalizedStoreName =
    trimString(sellerProfile.storeName || sellerProfile.sellerStoreName) ||
    `${trimString(user.name) || "SwiftBuy"} Store`;
  const normalizedStoreDescription = trimString(sellerProfile.storeDescription);
  const normalizedStoreImageUrl = trimString(sellerProfile.storeImageUrl || sellerProfile.storeImage);

  const sellerFilter = toPostgrestEquals(userId);
  try {
    const existingSellers = await listRecords("/sellers", {
      select: "*",
      user_id: sellerFilter,
      limit: 1,
    });
    const existingSeller = existingSellers[0] || null;

    if (existingSeller) {
      const patchPayload = {};

      if (trimString(existingSeller.store_name) !== normalizedStoreName) {
        patchPayload.store_name = normalizedStoreName;
      }
      if (trimString(existingSeller.store_description) !== normalizedStoreDescription) {
        patchPayload.store_description = normalizedStoreDescription || null;
      }
      if (trimString(existingSeller.store_image_url) !== normalizedStoreImageUrl) {
        patchPayload.store_image_url = normalizedStoreImageUrl || null;
      }

      if (!Object.keys(patchPayload).length) {
        return existingSeller;
      }

      return patchRecord("/sellers", existingSeller.id, patchPayload);
    }

    return createRecord("/sellers", {
      user_id: userId,
      store_name: normalizedStoreName,
      store_description: normalizedStoreDescription || null,
      store_image_url: normalizedStoreImageUrl || null,
    });
  } catch (error) {
    if (!isMissingTableError(error, "sellers")) {
      throw error;
    }
  }

  let userRecord = null;
  try {
    userRecord = await readRecord("/users", userId, {
      select: "*",
    });
  } catch (error) {
    if (!isNotFoundError(error)) {
      throw error;
    }
  }

  const userPatchPayload = {};
  if (trimString(userRecord?.store_name) !== normalizedStoreName) {
    userPatchPayload.store_name = normalizedStoreName;
  }
  if (trimString(userRecord?.store_description) !== normalizedStoreDescription) {
    userPatchPayload.store_description = normalizedStoreDescription || null;
  }
  if (trimString(userRecord?.store_image_url) !== normalizedStoreImageUrl) {
    userPatchPayload.store_image_url = normalizedStoreImageUrl || null;
  }

  if (Object.keys(userPatchPayload).length) {
    try {
      userRecord = await patchRecord("/users", userId, userPatchPayload);
    } catch (error) {
      if (
        !isMissingColumnError(error, "store_name") &&
        !isMissingColumnError(error, "store_description") &&
        !isMissingColumnError(error, "store_image_url")
      ) {
        throw error;
      }
    }
  }

  return {
    id: userId,
    user_id: userId,
    store_name: trimString(userRecord?.store_name) || normalizedStoreName,
    store_description: trimString(userRecord?.store_description) || normalizedStoreDescription || null,
    store_image_url: trimString(userRecord?.store_image_url) || normalizedStoreImageUrl || null,
  };
}

function buildProductPayload(product, options = {}) {
  const stock = Math.max(0, Math.floor(Number(product?.stock) || 0));
  const price = Number(product?.price) || 0;
  const originalPrice = Number(product?.originalPrice);

  const payload = {
    name: trimString(product?.name),
    description: trimString(product?.description),
    price,
    original_price: Number.isFinite(originalPrice) && originalPrice > 0 ? originalPrice : null,
    brand: trimString(product?.brand) || null,
    stock,
    inventory_status: normalizeInventoryStatus(product?.inventoryStatus, stock),
    image_url: sanitizeVarchar500Url(product?.imageUrl),
    hover_image: sanitizeVarchar500Url(product?.secondaryImageUrl),
    is_active: true,
  };

  const ownerUserId = toForeignKeyValue(options.userId);
  if (ownerUserId !== null) {
    payload.user_id = ownerUserId;
  }

  const categoryId = toForeignKeyValue(options.categoryId);
  if (categoryId !== null) {
    payload.category_id = categoryId;
  }

  return payload;
}

export async function syncAccountProfile(profile = {}) {
  return ensureUserRecord(profile);
}

export async function syncSellerProfileRecord(payload = {}) {
  const userRecord = await ensureUserRecord({
    ...(payload.user || {}),
  });

  const sellerRecord = await ensureSellerRecord({
    user: userRecord,
    sellerProfile: payload.seller || {},
  });

  return {
    user: userRecord,
    seller: sellerRecord,
  };
}

export async function createSellerProductRecord(payload = {}) {
  const userRecord = await ensureUserRecord({
    ...(payload.user || {}),
  });
  const sellerRecord = await ensureSellerRecord({
    user: userRecord,
    sellerProfile: payload.seller || {},
  });
  const categoryRecord = await ensureCategoryRecord(payload.product?.category);

  const productRecord = await createProduct(
    buildProductPayload(payload.product, {
      userId: payload.user?.id ?? userRecord?.id,
      categoryId: categoryRecord.id,
    }),
  );

  return {
    user: userRecord,
    seller: sellerRecord,
    category: categoryRecord,
    product: productRecord,
  };
}

export async function updateSellerProductRecord(productId, payload = {}) {
  const categoryRecord = await ensureCategoryRecord(payload.product?.category);

  let userRecord = null;
  let sellerRecord = null;

  if (payload.user && payload.user.email) {
    userRecord = await ensureUserRecord({
      ...payload.user,
    });
    sellerRecord = await ensureSellerRecord({
      user: userRecord,
      sellerProfile: payload.seller || {},
    });
  }

  const productRecord = await updateProduct(
    productId,
    buildProductPayload(payload.product, {
      userId: userRecord?.id || sellerRecord?.user_id,
      categoryId: categoryRecord.id,
    }),
  );

  return {
    user: userRecord,
    seller: sellerRecord,
    category: categoryRecord,
    product: productRecord,
  };
}

export async function deleteSellerProductRecord(productId) {
  return deleteProduct(productId);
}

async function enrichOrdersWithBuyerProfiles(orders) {
  if (!Array.isArray(orders) || !orders.length) {
    return orders;
  }

  const buyerIds = new Set();
  for (const order of orders) {
    const bid = order?.user_id ?? order?.buyer_id;
    if (bid !== undefined && bid !== null && String(bid).trim() !== "") {
      buyerIds.add(String(bid));
    }
  }
  if (!buyerIds.size) {
    return orders;
  }

  let userRows = [];
  try {
    const inFilter = toPostgrestIn([...buyerIds]);
    if (inFilter) {
      userRows = await listRecords("/users", {
        select: "id,name,email",
        id: inFilter,
        limit: 200,
      });
    }
  } catch (error) {
    console.warn("Buyer profile lookup for orders failed.", error);
  }

  const byId = new Map(userRows.map((row) => [String(row.id), row]));

  return orders.map((order) => {
    const bid = order?.user_id ?? order?.buyer_id;
    const u = bid != null ? byId.get(String(bid)) : null;
    return {
      ...order,
      buyer_name: u?.name || order.buyer_name || null,
      buyer_email: u?.email || order.buyer_email || null,
    };
  });
}

export async function createCheckoutOrderRecord(payload = {}) {
  const order = payload.order || {};
  const items = Array.isArray(payload.items) ? payload.items : [];
  const checkoutUser = payload.user || {};
  const checkoutSeller = payload.seller || {};
  const payment = payload.payment || {};

  const buyerFallbackEmail = `buyer-${Date.now()}@swiftbuy.local`;
  const buyerRecord = await ensureUserRecord({
    id: checkoutUser.id,
    name: checkoutUser.name || order.customer || "SwiftBuy Buyer",
    email: checkoutUser.email || order.email || buyerFallbackEmail,
    username: checkoutUser.username,
    phone: checkoutUser.phone || "",
  });

  const firstItemProduct = items.find((entry) => entry && entry.product)?.product || {};
  const sellerFallbackEmail = `seller-${Date.now()}@swiftbuy.local`;
  const sellerEmail =
    checkoutSeller.email ||
    firstItemProduct.sellerEmail ||
    sellerFallbackEmail;
  const sellerName =
    checkoutSeller.sellerName ||
    firstItemProduct.sellerName ||
    "SwiftBuy Seller";
  const sellerUsername =
    checkoutSeller.username ||
    defaultUsernameFromEmail(sellerEmail);

  let sellerUserRecord = await ensureUserRecord({
    name: sellerName,
    email: sellerEmail,
    username: sellerUsername,
  });

  const firstProductId = toForeignKeyValue(firstItemProduct?.id);
  if (firstProductId) {
    try {
      const productRow = await getProductById(String(firstProductId), { select: "*" });
      let ownerUserId = productRow?.user_id ?? null;
      if (!ownerUserId && productRow?.seller_id) {
        try {
          const sellerRow = await readRecord("/sellers", String(productRow.seller_id), { select: "user_id" });
          ownerUserId = sellerRow?.user_id ?? null;
        } catch {
          /* ignore */
        }
      }
      if (ownerUserId) {
        try {
          const ownerRow = await readRecord("/users", String(ownerUserId), { select: "*" });
          if (ownerRow) {
            sellerUserRecord = ownerRow;
          }
        } catch {
          sellerUserRecord = await ensureUserRecord({
            id: ownerUserId,
            name: sellerName,
            email: sellerEmail,
            username: sellerUsername,
          });
        }
      }
    } catch (error) {
      console.warn("Could not resolve seller from product; using checkout seller hint.", error);
    }
  }

  const sellerRecord = await ensureSellerRecord({
    user: sellerUserRecord,
    sellerProfile: {
      storeName: checkoutSeller.storeName || checkoutSeller.sellerStoreName || "",
    },
  });

  const buyerId = toForeignKeyValue(buyerRecord?.id);
  const sellerId = toForeignKeyValue(sellerRecord?.id);

  const orderPayload = {
    order_number: buildOrderNumber(order.id),
    total: Number(order.total) || 0,
    subtotal: Number(order.subtotal) || 0,
    tax: Number(order.tax) || 0,
    shipping_cost: Number(order.shippingFee || order.shipping_cost) || 0,
    status: normalizeOrderStatus(order.status),
    shipping_address: trimString(order.shippingAddress || order.shipping_address) || null,
    notes: trimString(order.paymentMethod) || null,
    ...(buyerId !== null ? { user_id: buyerId } : {}),
    ...(sellerId !== null ? { seller_id: sellerId } : {}),
  };

  let orderRecord = null;
  let nextOrderPayload = { ...orderPayload };

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      orderRecord = await createOrder(nextOrderPayload);
      break;
    } catch (error) {
      if (isMissingColumnError(error, "user_id") && Object.prototype.hasOwnProperty.call(nextOrderPayload, "user_id")) {
        delete nextOrderPayload.user_id;
        continue;
      }

      if (isMissingColumnError(error, "seller_id") && Object.prototype.hasOwnProperty.call(nextOrderPayload, "seller_id")) {
        delete nextOrderPayload.seller_id;
        continue;
      }

      throw error;
    }
  }

  if (!orderRecord) {
    throw new Error("Could not create checkout order record.");
  }

  const orderId = toForeignKeyValue(orderRecord?.id);

  if (orderId) {
    for (const item of items) {
      const productId = toForeignKeyValue(item?.product?.id || item?.productId);
      if (!productId) {
        continue;
      }

      const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const price = Number(item?.product?.price || item?.price) || 0;

      try {
        await createRecord("/order-items", {
          order_id: orderId,
          product_id: productId,
          quantity,
          price,
          subtotal: price * quantity,
        });
      } catch (error) {
        console.warn("Failed to create order item record.", error);
      }
    }
  }

  let paymentRecord = null;
  if (orderId) {
    try {
      paymentRecord = await createRecord("/payments", {
        order_id: orderId,
        user_id: buyerId,
        amount: Number(order.total) || 0,
        payment_method: normalizePaymentMethod(payment.method || order.paymentMethod),
        status: "Completed",
        transaction_id: buildTransactionId(payment.id || order.id),
        reference_number: trimString(payment.id || order.id) || null,
      });
    } catch (error) {
      console.warn("Failed to create payment record.", error);
    }
  }

  return {
    buyer: buyerRecord,
    seller: sellerRecord,
    order: orderRecord,
    payment: paymentRecord,
  };
}

function normalizeNotificationType(value) {
  const normalized = trimString(value).toLowerCase();
  if (normalized === "order" || normalized === "product" || normalized === "promotion" || normalized === "message") {
    return normalized;
  }
  return "system";
}

export async function ensureFrontendUserRecord(user = {}) {
  const email = trimString(user?.email).toLowerCase();
  if (!email) {
    return null;
  }

  return ensureUserRecord({
    id: user?.id,
    name: trimString(user?.name) || email.split("@")[0] || "SwiftBuy User",
    username: trimString(user?.username),
    email,
    phone: trimString(user?.phone),
  });
}

export async function authLoginRequest(payload = {}) {
  return request("/auth/login", {
    method: "POST",
    body: {
      email: trimString(payload.email).toLowerCase(),
      password: String(payload.password || ""),
    },
  });
}

export async function authRegisterRequest(payload = {}) {
  return request("/auth/register", {
    method: "POST",
    body: {
      name: trimString(payload.name),
      email: trimString(payload.email).toLowerCase(),
      password: String(payload.password || ""),
      passwordConfirm: String(payload.passwordConfirm || payload.password || ""),
    },
  });
}

export async function authLogoutRequest() {
  return request("/auth/logout", {
    method: "POST",
    body: {},
  });
}

export async function fetchOrdersByBuyerUser(user = {}) {
  const userRecord = await ensureFrontendUserRecord(user);
  const userId = toForeignKeyValue(userRecord?.id);

  if (!userId) {
    return { user: userRecord, orders: [] };
  }

  try {
    const orders = await listRecords("/orders/mine", {
      select: "*",
      order: "created_at.desc",
      limit: 50,
    });
    return { user: userRecord, orders };
  } catch (error) {
    if (Number(error?.status || 0) !== 404) {
      throw error;
    }
  }

  const buyerFilter = toPostgrestEquals(userId);
  const filterColumns = ["user_id", "buyer_id"];

  for (const column of filterColumns) {
    try {
      const orders = await listRecords("/orders", {
        select: "*",
        [column]: buyerFilter,
        order: "created_at.desc",
        limit: 50,
      });
      return { user: userRecord, orders };
    } catch (error) {
      if (!isMissingColumnError(error, column)) {
        throw error;
      }
    }
  }

  return { user: userRecord, orders: [] };
}

export async function fetchOrdersBySellerUser(user = {}, sellerProfile = {}) {
  const userRecord = await ensureFrontendUserRecord(user);
  if (!userRecord) {
    return { user: null, seller: null, orders: [] };
  }

  const sellerRecord = await ensureSellerRecord({
    user: userRecord,
    sellerProfile,
  });
  const sellerId = toForeignKeyValue(sellerRecord?.id || userRecord?.id);
  const sellerUserId = toForeignKeyValue(userRecord?.id);
  let orders = [];
  const directOrderById = new Map();

  try {
    const sellerOrders = await listRecords("/orders/seller", {
      select: "*",
      order: "created_at.desc",
      limit: 100,
    });
    sellerOrders.forEach((order) => {
      const orderKey = String(order?.id || order?.order_number || "").trim();
      if (orderKey) {
        directOrderById.set(orderKey, order);
      }
    });
  } catch (error) {
    const status = Number(error?.status || 0);
    if (status === 401 || status === 403) {
      throw error;
    }
  }

  const sellerProductIds = new Set();
  const sellerProductsById = new Map();
  const productQueryCandidates = [
    sellerUserId ? { column: "user_id", value: sellerUserId } : null,
    sellerId && String(sellerId) !== String(sellerUserId) ? { column: "user_id", value: sellerId } : null,
  ].filter(Boolean);

  for (const candidate of productQueryCandidates) {
    const candidateFilter = toPostgrestEquals(candidate.value);
    if (!candidateFilter) {
      continue;
    }

    try {
      const productRows = await listRecords("/products", {
        select: "id,name",
        [candidate.column]: candidateFilter,
        limit: 500,
      });
      productRows.forEach((row) => {
        const productId = toForeignKeyValue(row?.id);
        if (productId !== null) {
          const productKey = String(productId);
          sellerProductIds.add(productKey);
          sellerProductsById.set(productKey, row);
        }
      });
    } catch (error) {
      if (!isMissingColumnError(error, candidate.column)) {
        throw error;
      }
    }
  }

  const sellerOrderItems = [];
  const orderIds = new Set();
  for (const productIdChunk of chunkArray([...sellerProductIds], 80)) {
    const productInFilter = toPostgrestIn(productIdChunk);
    if (!productInFilter) {
      continue;
    }

    const orderItems = await listOrderItemsByProductFilter(productInFilter, 1500);
    sellerOrderItems.push(...orderItems);

    orderItems.forEach((row) => {
      const orderId = toForeignKeyValue(row?.order_id);
      if (orderId !== null) {
        orderIds.add(String(orderId));
      }
    });
  }

  orderIds.forEach((orderId) => {
    directOrderById.set(String(orderId), directOrderById.get(String(orderId)) || null);
  });

  if (orderIds.size) {
    for (const orderIdChunk of chunkArray([...orderIds], 80)) {
      const orderInFilter = toPostgrestIn(orderIdChunk);
      if (!orderInFilter) {
        continue;
      }

      const orderRows = await listRecords("/orders", {
        select: "*",
        id: orderInFilter,
        order: "created_at.desc",
        limit: 200,
      });
      orderRows.forEach((entry) => {
        const key = String(entry?.id || entry?.order_number || "");
        if (key) {
          directOrderById.set(key, entry);
        }
      });
    }
  }

  orders = [...directOrderById.values()].filter(Boolean);
  const summarizedOrders = applySellerOrderSummaries(
    sortOrdersByCreatedAt(orders),
    sellerOrderItems,
    sellerProductsById,
  );

  const orderById = new Map();
  summarizedOrders.forEach((entry) => {
    const key = String(entry?.id || entry?.order_number || "");
    if (key) {
      orderById.set(key, entry);
    }
  });

  orders = [...orderById.values()].sort((left, right) => {
    const leftTime = Date.parse(String(left?.created_at || "")) || 0;
    const rightTime = Date.parse(String(right?.created_at || "")) || 0;
    return rightTime - leftTime;
  });

  return {
    user: userRecord,
    seller: sellerRecord,
    orders: await enrichOrdersWithBuyerProfiles(orders),
  };
}

export async function fetchProductsBySellerUser(user = {}, sellerProfile = {}) {
  const userRecord = await ensureFrontendUserRecord(user);
  if (!userRecord) {
    return { user: null, seller: null, products: [] };
  }

  const sellerRecord = await ensureSellerRecord({
    user: userRecord,
    sellerProfile,
  });
  const sellerId = toForeignKeyValue(sellerRecord?.id || userRecord?.id);
  let products = [];
  let userFilterSupported = true;

  if (sellerId) {
    const sellerFilter = toPostgrestEquals(sellerId);
    try {
      products = await listRecords("/products", {
        select: "*",
        user_id: sellerFilter,
        order: "created_at.desc",
        limit: 100,
      });
    } catch (error) {
      if (!isMissingColumnError(error, "user_id")) {
        throw error;
      }
      userFilterSupported = false;
    }
  }

  if (!sellerId || !userFilterSupported) {
    products = await listRecords("/products", {
      select: "*",
      order: "created_at.desc",
      limit: 100,
    });
  }

  return { user: userRecord, seller: sellerRecord, products };
}

export async function fetchCategoriesFromBackend() {
  return listRecords("/categories", {
    select: "*",
    order: "name.asc",
    limit: 200,
  });
}

export async function fetchNotificationsByUser(userId, options = {}) {
  const normalizedUserId = toPositiveInteger(userId);
  if (!normalizedUserId) {
    return [];
  }

  return listRecords("/notifications", {
    select: "*",
    user_id: `eq.${normalizedUserId}`,
    order: "created_at.desc",
    limit: Number(options.limit || 100),
  });
}

export async function createUserNotificationRecord(payload = {}) {
  const normalizedUserId = toPositiveInteger(payload.userId);
  if (!normalizedUserId) {
    throw new Error("A valid user id is required to create notifications.");
  }

  return createRecord("/notifications", {
    user_id: normalizedUserId,
    type: normalizeNotificationType(payload.type),
    title: trimString(payload.title) || "Update",
    message: trimString(payload.message) || "New activity was recorded.",
    related_id: toPositiveInteger(payload.relatedId) || null,
    is_read: Boolean(payload.isRead),
  });
}

export async function createContactMessageRecord(payload = {}) {
  const name = trimString(payload.name);
  const email = trimString(payload.email).toLowerCase();
  const subject = trimString(payload.subject);
  const message = trimString(payload.message);

  if (!name || !email || !subject || !message) {
    throw new Error("Name, email, subject, and message are required.");
  }

  const messageRecord = await createRecord("/contact-messages", {
    name,
    email,
    subject,
    message,
  });

  return {
    message: messageRecord,
  };
}

export async function markNotificationReadRecord(notificationId) {
  const normalizedId = toPositiveInteger(notificationId);
  if (!normalizedId) {
    return null;
  }

  return patchRecord("/notifications", normalizedId, {
    is_read: true,
  });
}

export async function markAllNotificationsReadForUser(userId) {
  const normalizedUserId = toPositiveInteger(userId);
  if (!normalizedUserId) {
    return [];
  }

  const unread = await listRecords("/notifications", {
    select: "*",
    user_id: `eq.${normalizedUserId}`,
    is_read: "eq.false",
    order: "created_at.desc",
    limit: 200,
  });

  const updates = await Promise.allSettled(
    unread
      .map((item) => toPositiveInteger(item?.id))
      .filter(Boolean)
      .map((id) => markNotificationReadRecord(id)),
  );

  return updates;
}

export async function syncCartStateRecords(payload = {}) {
  const userRecord = await ensureFrontendUserRecord(payload.user || {}, "buyer");
  const userId = toForeignKeyValue(userRecord?.id);
  if (userId === null) {
    return { user: userRecord, synced: false };
  }

  const cartItems = Array.isArray(payload.cartItems) ? payload.cartItems : [];
  const desiredByProduct = new Map();

  cartItems.forEach((item) => {
    const productId = toForeignKeyValue(item?.productId || item?.product?.id);
    if (productId === null) {
      return;
    }
    const quantity = Math.max(1, Math.floor(Number(item?.quantity) || 1));
    const productKey = String(productId);
    const existing = desiredByProduct.get(productKey);
    desiredByProduct.set(productKey, {
      productId,
      quantity: (existing?.quantity || 0) + quantity,
    });
  });

  const existingRows = await fetchCartItemsByUser(userId, { limit: 500 });

  const existingByProduct = new Map();
  existingRows.forEach((row) => {
    const productId = toForeignKeyValue(row?.product_id);
    if (productId === null) {
      return;
    }
    const productKey = String(productId);
    if (existingByProduct.has(productKey)) {
      return;
    }
    existingByProduct.set(productKey, row);
  });

  for (const [productKey, desired] of desiredByProduct.entries()) {
    const existingRow = existingByProduct.get(productKey);

    if (existingRow) {
      if (Number(existingRow.quantity || 0) !== desired.quantity) {
        await updateCartItem(existingRow.id, { quantity: desired.quantity });
      }
      continue;
    }

    await createCartItem({
      user_id: userId,
      product_id: desired.productId,
      quantity: desired.quantity,
    });
  }

  for (const row of existingRows) {
    const productId = toForeignKeyValue(row?.product_id);
    if (productId === null) {
      continue;
    }
    if (!desiredByProduct.has(String(productId))) {
      await deleteCartItem(row.id);
    }
  }

  return { user: userRecord, synced: true };
}

export async function syncWishlistStateRecords(payload = {}) {
  const userRecord = await ensureFrontendUserRecord(payload.user || {}, "buyer");
  const userId = toForeignKeyValue(userRecord?.id);
  if (userId === null) {
    return { user: userRecord, synced: false };
  }

  const desiredProductIds = new Map(
    (Array.isArray(payload.wishlistProductIds) ? payload.wishlistProductIds : [])
      .map((id) => toForeignKeyValue(id))
      .filter((id) => id !== null)
      .map((id) => [String(id), id]),
  );

  const existingRows = await fetchWishlistItemsByUser(userId, { limit: 500 });
  const existingProductIds = new Set(
    existingRows
      .map((item) => toForeignKeyValue(item?.product_id))
      .filter((id) => id !== null)
      .map((id) => String(id)),
  );

  for (const [productKey, productId] of desiredProductIds.entries()) {
    if (existingProductIds.has(productKey)) {
      continue;
    }

    try {
      await createWishlistItem({
        user_id: userId,
        product_id: productId,
      });
    } catch (error) {
      if (!isDuplicateConstraintError(error)) {
        throw error;
      }
    }
  }

  for (const row of existingRows) {
    const productId = toForeignKeyValue(row?.product_id);
    if (productId === null) {
      continue;
    }
    if (!desiredProductIds.has(String(productId))) {
      await deleteWishlistItem(row.id);
    }
  }

  return { user: userRecord, synced: true };
}

export async function createReviewRecord(payload = {}) {
  const userRecord = await ensureFrontendUserRecord(payload.user || {}, "buyer");
  const userId = toPositiveInteger(userRecord?.id);
  const orderId = toPositiveInteger(payload.orderId);
  const productId = toPositiveInteger(payload.productId);

  if (!userId || !orderId || !productId) {
    return { user: userRecord, review: null };
  }

  const existing = await listRecords("/reviews", {
    select: "*",
    user_id: `eq.${userId}`,
    order_id: `eq.${orderId}`,
    product_id: `eq.${productId}`,
    limit: 1,
  });

  if (existing[0]) {
    return { user: userRecord, review: existing[0], duplicate: true };
  }

  const review = await createRecord("/reviews", {
    user_id: userId,
    order_id: orderId,
    product_id: productId,
    rating: Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5))),
    title: trimString(payload.title) || null,
    comment: trimString(payload.comment) || null,
    is_verified_purchase: true,
  });

  return { user: userRecord, review };
}

export async function createAuditLogEntry(payload = {}) {
  const userFromPayload = payload.user || {};
  let userId = toPositiveInteger(payload.userId) || toPositiveInteger(userFromPayload?.id);

  if (!userId && userFromPayload?.email) {
    try {
      const userRecord = await ensureFrontendUserRecord(userFromPayload, "buyer");
      userId = toPositiveInteger(userRecord?.id);
    } catch {
      userId = null;
    }
  }

  return createRecord("/audit-log", {
    user_id: userId || null,
    action: trimString(payload.action) || "frontend_action",
    table_name: trimString(payload.tableName) || null,
    record_id: toPositiveInteger(payload.recordId) || null,
    old_value: payload.oldValue && typeof payload.oldValue === "object" ? payload.oldValue : null,
    new_value: payload.newValue && typeof payload.newValue === "object" ? payload.newValue : null,
    ip_address: trimString(payload.ipAddress) || null,
  });
}

export async function fetchAdminCollectionsSnapshot() {
  const [productsResult, ordersResult, usersResult, notificationsResult] = await Promise.allSettled([
    listRecords("/products", { select: "*", order: "created_at.desc", limit: 100 }),
    listRecords("/orders", { select: "*", order: "created_at.desc", limit: 100 }),
    listRecords("/users", { select: "*", order: "created_at.desc", limit: 100 }),
    listRecords("/notifications", { select: "*", order: "created_at.desc", limit: 100 }),
  ]);

  const products = productsResult.status === "fulfilled" ? productsResult.value : [];
  const orders = ordersResult.status === "fulfilled" ? ordersResult.value : [];
  const users = usersResult.status === "fulfilled" ? usersResult.value : [];
  const notifications = notificationsResult.status === "fulfilled" ? notificationsResult.value : [];
  const sellers = [];

  return { products, orders, users, sellers, notifications };
}

export async function warmBackendEndpointConnections() {
  const probes = [
    ["/products", { select: "id", limit: 1 }],
    ["/orders", { select: "id", limit: 1 }],
    ["/users", { select: "id", limit: 1 }],
    ["/categories", { select: "id", limit: 1 }],
    ["/notifications", { select: "id", limit: 1 }],
    ["/order-items", { select: "id", limit: 1 }],
    ["/payments", { select: "id", limit: 1 }],
    ["/reviews", { select: "id", limit: 1 }],
    ["/cart", { select: "id", limit: 1 }],
    ["/wishlist", { select: "id", limit: 1 }],
    ["/audit-log", { select: "id", limit: 1 }],
    // Explicitly touch alias routes as well.
    ["/notification", { select: "id", limit: 1 }],
    ["/order_items", { select: "id", limit: 1 }],
    ["/audit_log", { select: "id", limit: 1 }],
  ];

  const results = await Promise.allSettled(
    probes.map(([resource, query]) => listRecords(resource, query)),
  );

  return {
    total: probes.length,
    connected: results.filter((item) => item.status === "fulfilled").length,
    failed: results.filter((item) => item.status === "rejected").length,
  };
}
