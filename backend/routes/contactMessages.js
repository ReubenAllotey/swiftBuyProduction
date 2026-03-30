import express from "express";
import { createSupabaseCrudRouter } from "./supabaseCrudFactory.js";
import {
  SupabaseRequestError,
  ensureSupabaseConfigured,
  supabaseRestRequest,
} from "../config/supabase.js";
import { extractBearerToken, getUserFromAccessToken } from "../config/supabaseAuth.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { isValidEmail } from "../utils/errorHandler.js";

const router = express.Router();
const crudRouter = createSupabaseCrudRouter("contact_messages");

function trimString(value) {
  return String(value || "").trim();
}

function getSingleRow(payload) {
  if (Array.isArray(payload)) {
    return payload[0] || null;
  }
  return payload || null;
}

function buildErrorResponse(error, res) {
  if (error instanceof SupabaseRequestError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
      error: error.payload,
    });
  }

  console.error("Unexpected contact messages route error:", error);
  return res.status(500).json({
    success: false,
    message: "Unexpected server error.",
  });
}

router.post("/", async (req, res) => {
  const configCheck = ensureSupabaseConfigured();
  if (!configCheck.ok) {
    return res.status(500).json({
      success: false,
      message: configCheck.message,
    });
  }

  const name = trimString(req.body?.name);
  const email = trimString(req.body?.email).toLowerCase();
  const subject = trimString(req.body?.subject);
  const message = trimString(req.body?.message);

  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      success: false,
      message: "Name, email, subject, and message are required.",
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address.",
    });
  }

  if (name.length < 2 || subject.length < 3 || message.length < 10) {
    return res.status(400).json({
      success: false,
      message: "Please complete the contact form with valid details.",
    });
  }

  let authUserId = null;
  try {
    const accessToken = extractBearerToken(req.headers.authorization || "");
    const authUser = accessToken ? await getUserFromAccessToken(accessToken) : null;
    authUserId = trimString(authUser?.id) || null;
  } catch (error) {
    console.warn("Contact message auth lookup failed; continuing as guest.", error);
  }

  try {
    const payload = {
      name,
      email,
      subject,
      message,
      status: "sent",
      is_read: false,
      ...(authUserId ? { user_id: authUserId } : {}),
    };

    const { data } = await supabaseRestRequest("contact_messages", {
      method: "POST",
      headers: {
        Prefer: "return=representation",
      },
      body: payload,
    });

    return res.status(201).json({
      success: true,
      data: getSingleRow(data),
    });
  } catch (error) {
    return buildErrorResponse(error, res);
  }
});

router.use("/", verifyToken, crudRouter);

export default router;
