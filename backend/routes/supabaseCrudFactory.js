import express from "express";
import {
  SupabaseRequestError,
  ensureSupabaseConfigured,
  supabaseRestRequest,
} from "../config/supabase.js";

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

function getSingleRow(payload) {
  if (Array.isArray(payload)) {
    return payload[0] || null;
  }

  return payload || null;
}

function normalizeId(value) {
  return String(value || "").trim();
}

function buildErrorResponse(error, res) {
  if (error instanceof SupabaseRequestError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
      error: error.payload,
    });
  }

  console.error("Unexpected API error:", error);
  return res.status(500).json({
    success: false,
    message: "Unexpected server error.",
  });
}

export function createSupabaseCrudRouter(tableName, options = {}) {
  const router = express.Router();
  const idColumn = String(options.idColumn || "id");

  router.use((req, res, next) => {
    const configCheck = ensureSupabaseConfigured();
    if (!configCheck.ok) {
      return res.status(500).json({
        success: false,
        message: configCheck.message,
      });
    }
    return next();
  });

  router.get("/", async (req, res) => {
    try {
      const params = parseRequestQuery(req.query);
      if (!params.has("select")) {
        params.set("select", "*");
      }

      const suffix = params.toString();
      const path = suffix ? `${tableName}?${suffix}` : tableName;
      const { data } = await supabaseRestRequest(path, { method: "GET" });

      return res.json({
        success: true,
        data,
      });
    } catch (error) {
      return buildErrorResponse(error, res);
    }
  });

  router.get("/:id", async (req, res) => {
    try {
      const recordId = normalizeId(req.params.id);
      if (!recordId) {
        return res.status(400).json({
          success: false,
          message: "Record id is required.",
        });
      }

      const params = parseRequestQuery(req.query);
      if (!params.has("select")) {
        params.set("select", "*");
      }
      params.set(idColumn, `eq.${recordId}`);
      params.set("limit", "1");

      const { data } = await supabaseRestRequest(`${tableName}?${params.toString()}`, {
        method: "GET",
      });

      const row = getSingleRow(data);
      if (!row) {
        return res.status(404).json({
          success: false,
          message: `${tableName} record not found.`,
        });
      }

      return res.json({
        success: true,
        data: row,
      });
    } catch (error) {
      return buildErrorResponse(error, res);
    }
  });

  router.post("/", async (req, res) => {
    try {
      const payload = req.body;
      if (!payload || typeof payload !== "object") {
        return res.status(400).json({
          success: false,
          message: "Request body must be a valid object or array.",
        });
      }

      const { data } = await supabaseRestRequest(tableName, {
        method: "POST",
        headers: {
          Prefer: "return=representation",
        },
        body: payload,
      });

      return res.status(201).json({
        success: true,
        data,
      });
    } catch (error) {
      return buildErrorResponse(error, res);
    }
  });

  router.patch("/:id", async (req, res) => {
    try {
      const recordId = normalizeId(req.params.id);
      if (!recordId) {
        return res.status(400).json({
          success: false,
          message: "Record id is required.",
        });
      }

      const payload = req.body;
      if (!payload || typeof payload !== "object") {
        return res.status(400).json({
          success: false,
          message: "Request body must be a valid object.",
        });
      }

      const params = new URLSearchParams();
      params.set(idColumn, `eq.${recordId}`);

      const { data } = await supabaseRestRequest(`${tableName}?${params.toString()}`, {
        method: "PATCH",
        headers: {
          Prefer: "return=representation",
        },
        body: payload,
      });

      const row = getSingleRow(data);
      if (!row) {
        return res.status(404).json({
          success: false,
          message: `${tableName} record not found.`,
        });
      }

      return res.json({
        success: true,
        data: row,
      });
    } catch (error) {
      return buildErrorResponse(error, res);
    }
  });

  router.put("/:id", async (req, res) => {
    try {
      const recordId = normalizeId(req.params.id);
      if (!recordId) {
        return res.status(400).json({
          success: false,
          message: "Record id is required.",
        });
      }

      const payload = req.body;
      if (!payload || typeof payload !== "object") {
        return res.status(400).json({
          success: false,
          message: "Request body must be a valid object.",
        });
      }

      const params = new URLSearchParams();
      params.set(idColumn, `eq.${recordId}`);

      // PostgREST primarily uses PATCH for updates; map PUT to PATCH for compatibility.
      const { data } = await supabaseRestRequest(`${tableName}?${params.toString()}`, {
        method: "PATCH",
        headers: {
          Prefer: "return=representation",
        },
        body: payload,
      });

      const row = getSingleRow(data);
      if (!row) {
        return res.status(404).json({
          success: false,
          message: `${tableName} record not found.`,
        });
      }

      return res.json({
        success: true,
        data: row,
      });
    } catch (error) {
      return buildErrorResponse(error, res);
    }
  });

  router.delete("/:id", async (req, res) => {
    try {
      const recordId = normalizeId(req.params.id);
      if (!recordId) {
        return res.status(400).json({
          success: false,
          message: "Record id is required.",
        });
      }

      const params = new URLSearchParams();
      params.set(idColumn, `eq.${recordId}`);

      const { data } = await supabaseRestRequest(`${tableName}?${params.toString()}`, {
        method: "DELETE",
        headers: {
          Prefer: "return=representation",
        },
      });

      return res.json({
        success: true,
        message: `${tableName} record deleted.`,
        data,
      });
    } catch (error) {
      return buildErrorResponse(error, res);
    }
  });

  return router;
}
