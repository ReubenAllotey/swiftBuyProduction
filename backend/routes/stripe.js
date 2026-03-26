import express from "express";
import Stripe from "stripe";

const router = express.Router();

const STRIPE_SECRET_KEY = String(process.env.STRIPE_SECRET_KEY || "").trim();
const STRIPE_CURRENCY = String(process.env.STRIPE_CURRENCY || "usd")
  .trim()
  .toLowerCase();

const stripe = STRIPE_SECRET_KEY
  ? new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: "2025-02-24.acacia",
    })
  : null;

function ensureStripeReady(res) {
  if (stripe) {
    return true;
  }

  res.status(500).json({
    success: false,
    message: "Stripe is not configured. Set STRIPE_SECRET_KEY in backend environment.",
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

function withSessionIdPlaceholder(successUrl) {
  const normalized = toSafeUrl(successUrl);
  if (!normalized) {
    return "";
  }

  if (normalized.includes("{CHECKOUT_SESSION_ID}")) {
    return normalized;
  }

  const url = new URL(normalized);
  url.searchParams.set("session_id", "{CHECKOUT_SESSION_ID}");
  return url.toString();
}

function toStripeLineItems(items = []) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item) => {
      const quantity = Math.max(1, Math.floor(Number(item?.quantity) || 1));
      const unitAmount = Math.round(Number(item?.unitAmount || item?.price || 0) * 100);
      const name = String(item?.name || "").trim();
      const description = String(item?.description || "").trim();
      const imageUrl = toSafeUrl(item?.image || item?.imageUrl || "");

      if (!name || unitAmount <= 0) {
        return null;
      }

      return {
        quantity,
        price_data: {
          currency: String(item?.currency || STRIPE_CURRENCY).trim().toLowerCase() || STRIPE_CURRENCY,
          unit_amount: unitAmount,
          product_data: {
            name,
            ...(description ? { description } : {}),
            ...(imageUrl ? { images: [imageUrl] } : {}),
          },
        },
      };
    })
    .filter(Boolean);
}

router.post("/checkout-session", async (req, res) => {
  try {
    if (!ensureStripeReady(res)) {
      return;
    }

    const { items = [], customerEmail = "", successUrl = "", cancelUrl = "", metadata = {} } = req.body || {};
    const lineItems = toStripeLineItems(items);
    const normalizedSuccessUrl = withSessionIdPlaceholder(successUrl);
    const normalizedCancelUrl = toSafeUrl(cancelUrl);
    const normalizedEmail = String(customerEmail || "").trim().toLowerCase();

    if (!lineItems.length) {
      return res.status(400).json({
        success: false,
        message: "At least one valid checkout item is required.",
      });
    }

    if (!normalizedSuccessUrl || !normalizedCancelUrl) {
      return res.status(400).json({
        success: false,
        message: "Valid success and cancel URLs are required.",
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      success_url: normalizedSuccessUrl,
      cancel_url: normalizedCancelUrl,
      ...(normalizedEmail ? { customer_email: normalizedEmail } : {}),
      metadata:
        metadata && typeof metadata === "object"
          ? Object.fromEntries(
              Object.entries(metadata)
                .map(([key, value]) => [String(key), String(value)])
                .slice(0, 20),
            )
          : {},
    });

    return res.status(201).json({
      success: true,
      data: {
        id: session.id,
        url: session.url,
      },
    });
  } catch (error) {
    console.error("Stripe checkout session error:", error?.message || error);
    return res.status(500).json({
      success: false,
      message: "Could not start Stripe checkout session.",
    });
  }
});

router.get("/sessions/:id", async (req, res) => {
  try {
    if (!ensureStripeReady(res)) {
      return;
    }

    const sessionId = String(req.params.id || "").trim();
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: "Stripe session id is required.",
      });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent", "customer_details"],
    });

    return res.json({
      success: true,
      data: {
        id: session.id,
        status: session.status,
        paymentStatus: session.payment_status,
        amountTotal: Number(session.amount_total || 0) / 100,
        currency: session.currency || STRIPE_CURRENCY,
        customerEmail: session.customer_details?.email || session.customer_email || null,
        paymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id || null,
      },
    });
  } catch (error) {
    console.error("Stripe session fetch error:", error?.message || error);
    return res.status(404).json({
      success: false,
      message: "Stripe session not found or unavailable.",
    });
  }
});

export default router;
