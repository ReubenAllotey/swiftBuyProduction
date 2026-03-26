import express from "express";

const router = express.Router();

const PAYSTACK_SECRET_KEY = String(process.env.PAYSTACK_SECRET_KEY || "").trim();
const PAYSTACK_DEFAULT_CURRENCY = String(process.env.PAYSTACK_DEFAULT_CURRENCY || "GHS")
  .trim()
  .toUpperCase();
const PAYSTACK_API_BASE = "https://api.paystack.co";

function ensurePaystackReady(res) {
  if (PAYSTACK_SECRET_KEY) {
    return true;
  }

  res.status(500).json({
    success: false,
    message: "Paystack is not configured. Set PAYSTACK_SECRET_KEY in backend environment.",
  });
  return false;
}

function toSafeUrl(value) {
  try {
    const url = new URL(String(value || "").trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "";
    }
    return url.toString();
  } catch {
    return "";
  }
}

function amountToMinorUnits(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return 0;
  }
  return Math.round(numeric * 100);
}

function resolveCurrency(countryCode, requestedCurrency) {
  const override = String(requestedCurrency || "").trim().toUpperCase();
  if (override) {
    return override;
  }

  const country = String(countryCode || "").trim().toUpperCase();
  switch (country) {
    case "NG":
      return "NGN";
    case "ZA":
      return "ZAR";
    case "US":
      return "USD";
    case "GH":
    default:
      return PAYSTACK_DEFAULT_CURRENCY || "GHS";
  }
}

function toMetadataObject(value) {
  if (!value || typeof value !== "object") {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value)
      .map(([key, item]) => [String(key), String(item)])
      .slice(0, 30),
  );
}

async function paystackRequest(pathname, options = {}) {
  const response = await fetch(`${PAYSTACK_API_BASE}${pathname}`, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload?.status !== true) {
    const message =
      String(payload?.message || "").trim() ||
      `Paystack request failed with status ${response.status}.`;
    throw new Error(message);
  }

  return payload?.data || {};
}

router.post("/initialize", async (req, res) => {
  try {
    if (!ensurePaystackReady(res)) {
      return;
    }

    const {
      email = "",
      amount = 0,
      callbackUrl = "",
      countryCode = "GH",
      currency = "",
      metadata = {},
      channels = [],
    } = req.body || {};

    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedCallback = toSafeUrl(callbackUrl);
    const normalizedCurrency = resolveCurrency(countryCode, currency);
    const minorAmount = amountToMinorUnits(amount);

    if (!normalizedEmail || !normalizedCallback || minorAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid email, amount, and callback URL are required.",
      });
    }

    const channelList = Array.isArray(channels)
      ? channels.map((item) => String(item || "").trim().toLowerCase()).filter(Boolean)
      : [];

    const data = await paystackRequest("/transaction/initialize", {
      method: "POST",
      body: {
        email: normalizedEmail,
        amount: minorAmount,
        currency: normalizedCurrency,
        callback_url: normalizedCallback,
        metadata: toMetadataObject(metadata),
        ...(channelList.length ? { channels: channelList } : {}),
      },
    });

    return res.status(201).json({
      success: true,
      data: {
        authorizationUrl: data.authorization_url || "",
        accessCode: data.access_code || "",
        reference: data.reference || "",
      },
    });
  } catch (error) {
    console.error("Paystack initialize error:", error?.message || error);
    return res.status(500).json({
      success: false,
      message: String(error?.message || "Could not initialize Paystack transaction."),
    });
  }
});

router.get("/verify/:reference", async (req, res) => {
  try {
    if (!ensurePaystackReady(res)) {
      return;
    }

    const reference = String(req.params.reference || "").trim();
    if (!reference) {
      return res.status(400).json({
        success: false,
        message: "Paystack reference is required.",
      });
    }

    const data = await paystackRequest(`/transaction/verify/${encodeURIComponent(reference)}`);

    return res.json({
      success: true,
      data: {
        reference: data.reference || reference,
        status: String(data.status || "").toLowerCase(),
        gatewayResponse: data.gateway_response || "",
        amount: Number(data.amount || 0) / 100,
        currency: String(data.currency || PAYSTACK_DEFAULT_CURRENCY || "GHS").toUpperCase(),
        paidAt: data.paid_at || data.transaction_date || "",
        customerEmail: data.customer?.email || "",
      },
    });
  } catch (error) {
    console.error("Paystack verify error:", error?.message || error);
    return res.status(404).json({
      success: false,
      message: String(error?.message || "Paystack transaction not found."),
    });
  }
});

export default router;
