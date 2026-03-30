import express from "express";
import { createSupabaseCrudRouter } from "./supabaseCrudFactory.js";
import {
  SupabaseRequestError,
  ensureSupabaseConfigured,
  supabaseRestRequest,
} from "../config/supabase.js";

const router = express.Router();
const crudRouter = createSupabaseCrudRouter("orders");

function parseRequestQuery(query = {}) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, String(item)));
      return;
    }

    params.append(key, String(value));
  });

  return params;
}

function buildErrorResponse(error, res) {
  if (error instanceof SupabaseRequestError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
      error: error.payload,
    });
  }

  console.error("Unexpected orders route error:", error);
  return res.status(500).json({
    success: false,
    message: "Unexpected server error.",
  });
}

function isMissingColumnError(error, columnName) {
  const message = String(error?.message || "");
  const safeColumnName = String(columnName || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`Could not find the '${safeColumnName}' column`, "i").test(message);
}

function isMissingTableError(error, tableName) {
  const message = String(error?.message || "");
  const safeTableName = String(tableName || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`Could not find the table 'public\\.${safeTableName}'`, "i").test(message);
}

function trimString(value) {
  return String(value || "").trim();
}

function normalizeEmail(value) {
  return trimString(value).toLowerCase();
}

function toRecordReference(value) {
  const normalized = trimString(value);
  return normalized || null;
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

function sortOrdersByCreatedAt(orders = []) {
  return [...(Array.isArray(orders) ? orders : [])].sort((left, right) => {
    const leftTime = Date.parse(String(left?.created_at || "")) || 0;
    const rightTime = Date.parse(String(right?.created_at || "")) || 0;
    return rightTime - leftTime;
  });
}

async function listTableRows(tableName, query = {}) {
  const params = parseRequestQuery(query);
  if (!params.has("select")) {
    params.set("select", "*");
  }

  const suffix = params.toString();
  const path = suffix ? `${tableName}?${suffix}` : tableName;
  const { data } = await supabaseRestRequest(path, { method: "GET" });
  return Array.isArray(data) ? data : [];
}

async function listOrderItemsByProductIds(productIds = []) {
  const productIdList = (Array.isArray(productIds) ? productIds : [])
    .map((entry) => toRecordReference(entry))
    .filter(Boolean);

  if (!productIdList.length) {
    return [];
  }

  const rows = [];
  for (const chunk of chunkArray(productIdList, 80)) {
    const inFilter = toPostgrestIn(chunk);
    if (!inFilter) {
      continue;
    }

    try {
      const batch = await listTableRows("order_items", {
        select: "order_id,product_id,quantity,price,subtotal",
        product_id: inFilter,
        limit: 1500,
      });
      rows.push(...batch);
    } catch (error) {
      if (isMissingTableError(error, "order_items") || isMissingColumnError(error, "product_id")) {
        return [];
      }
      throw error;
    }
  }

  return rows;
}

async function listOrdersByIds(orderIds = []) {
  const normalizedIds = (Array.isArray(orderIds) ? orderIds : [])
    .map((entry) => toRecordReference(entry))
    .filter(Boolean);

  if (!normalizedIds.length) {
    return [];
  }

  const rows = [];
  for (const chunk of chunkArray(normalizedIds, 80)) {
    const inFilter = toPostgrestIn(chunk);
    if (!inFilter) {
      continue;
    }

    const batch = await listTableRows("orders", {
      select: "*",
      id: inFilter,
      order: "created_at.desc",
      limit: 200,
    });
    rows.push(...batch);
  }

  return rows;
}

function applyOrderItemSummary(orders = [], orderItems = [], productById = new Map()) {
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
    const product = productId ? productById.get(productId) : null;
    const name = trimString(product?.name) || "Marketplace item";
    const item = {
      product_id: productId,
      name,
      quantity,
      price: unitPrice,
      subtotal: Number.isFinite(subtotal) ? subtotal : unitPrice * quantity,
      sku: productId || null,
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

async function enrichOrdersWithBuyerProfiles(orders = []) {
  const buyerIds = new Set();

  (Array.isArray(orders) ? orders : []).forEach((order) => {
    const buyerId = toRecordReference(order?.user_id ?? order?.buyer_id);
    if (buyerId) {
      buyerIds.add(buyerId);
    }
  });

  if (!buyerIds.size) {
    return orders;
  }

  let buyerRows = [];
  try {
    buyerRows = await listTableRows("users", {
      select: "id,name,email",
      id: toPostgrestIn([...buyerIds]),
      limit: 200,
    });
  } catch (error) {
    if (!isMissingTableError(error, "users")) {
      throw error;
    }
  }

  const buyerById = new Map(buyerRows.map((row) => [String(row.id), row]));
  return (Array.isArray(orders) ? orders : []).map((order) => {
    const buyerId = toRecordReference(order?.user_id ?? order?.buyer_id);
    const buyer = buyerId ? buyerById.get(buyerId) : null;
    return {
      ...order,
      buyer_name: trimString(buyer?.name) || order?.buyer_name || null,
      buyer_email: normalizeEmail(buyer?.email) || order?.buyer_email || null,
    };
  });
}

router.get("/mine", async (req, res) => {
  const configCheck = ensureSupabaseConfigured();
  if (!configCheck.ok) {
    return res.status(500).json({
      success: false,
      message: configCheck.message,
    });
  }

  const authUserId = String(req.auth?.user?.id || "").trim();
  if (!authUserId) {
    return res.status(401).json({
      success: false,
      error: "INVALID_CREDENTIALS",
    });
  }

  const filterColumns = ["user_id", "buyer_id"];

  for (const column of filterColumns) {
    try {
      const params = parseRequestQuery(req.query);
      if (!params.has("select")) {
        params.set("select", "*");
      }
      params.set(column, `eq.${authUserId}`);

      const suffix = params.toString();
      const path = suffix ? `orders?${suffix}` : "orders";
      const { data } = await supabaseRestRequest(path, { method: "GET" });

      return res.json({
        success: true,
        data: Array.isArray(data) ? data : [],
      });
    } catch (error) {
      if (!isMissingColumnError(error, column)) {
        return buildErrorResponse(error, res);
      }
    }
  }

  return res.json({
    success: true,
    data: [],
  });
});

router.get("/seller", async (req, res) => {
  const configCheck = ensureSupabaseConfigured();
  if (!configCheck.ok) {
    return res.status(500).json({
      success: false,
      message: configCheck.message,
    });
  }

  const authUserId = trimString(req.auth?.user?.id);
  if (!authUserId) {
    return res.status(401).json({
      success: false,
      error: "INVALID_CREDENTIALS",
    });
  }

  try {
    const orderById = new Map();

    const productById = new Map();
    const productQueryCandidates = [
      { column: "user_id", value: authUserId },
    ].filter(Boolean);

    for (const candidate of productQueryCandidates) {
      try {
        const rows = await listTableRows("products", {
          select: "id,name",
          [candidate.column]: `eq.${candidate.value}`,
          limit: 500,
        });
        rows.forEach((row) => {
          const productId = toRecordReference(row?.id);
          if (productId) {
            productById.set(productId, row);
          }
        });
      } catch (error) {
        if (!isMissingColumnError(error, candidate.column)) {
          return buildErrorResponse(error, res);
        }
      }
    }

    const sellerProductIds = [...productById.keys()];
    let sellerOrderItems = [];
    if (sellerProductIds.length) {
      sellerOrderItems = await listOrderItemsByProductIds(sellerProductIds);

      const relatedOrderIds = new Set();
      sellerOrderItems.forEach((row) => {
        const orderId = toRecordReference(row?.order_id);
        if (orderId) {
          relatedOrderIds.add(orderId);
        }
      });

      if (relatedOrderIds.size) {
        const relatedOrders = await listOrdersByIds([...relatedOrderIds]);
        relatedOrders.forEach((order) => {
          const orderId = toRecordReference(order?.id || order?.order_number);
          if (orderId) {
            orderById.set(orderId, order);
          }
        });
      }
    }

    const orders = sortOrdersByCreatedAt(
      await enrichOrdersWithBuyerProfiles(
        applyOrderItemSummary([...orderById.values()], sellerOrderItems, productById),
      ),
    );

    return res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    return buildErrorResponse(error, res);
  }
});

router.use("/", crudRouter);

export default router;
