const MOCK_PAYMENT_DELAY_MS = 900;
const RAW_BACKEND_API_URL = String(import.meta.env.VITE_BACKEND_API_URL || "http://localhost:5000").trim();
const BACKEND_API_URL = RAW_BACKEND_API_URL.replace(/\/+$/, "");

const MOBILE_MONEY_COUNTRIES = [
  {
    code: "GH",
    name: "Ghana",
    dialCode: "+233",
    providers: [
      { value: "mtn-momo", label: "MTN MoMo" },
      { value: "telecel-cash", label: "Telecel Cash" },
      { value: "airteltigo-money", label: "AirtelTigo Money" },
    ],
  },
  {
    code: "KE",
    name: "Kenya",
    dialCode: "+254",
    providers: [
      { value: "mpesa", label: "M-Pesa" },
      { value: "airtel-money-ke", label: "Airtel Money" },
    ],
  },
  {
    code: "NG",
    name: "Nigeria",
    dialCode: "+234",
    providers: [
      { value: "opay", label: "OPay" },
      { value: "palmpay", label: "PalmPay" },
      { value: "airtel-smartcash", label: "Airtel SmartCash" },
    ],
  },
  {
    code: "UG",
    name: "Uganda",
    dialCode: "+256",
    providers: [
      { value: "mtn-momo-ug", label: "MTN MoMo" },
      { value: "airtel-money-ug", label: "Airtel Money" },
    ],
  },
  {
    code: "TZ",
    name: "Tanzania",
    dialCode: "+255",
    providers: [
      { value: "mpesa-tz", label: "M-Pesa" },
      { value: "airtel-money-tz", label: "Airtel Money" },
      { value: "tigopesa", label: "Tigo Pesa" },
    ],
  },
  {
    code: "RW",
    name: "Rwanda",
    dialCode: "+250",
    providers: [
      { value: "mtn-momo-rw", label: "MTN MoMo" },
      { value: "airtel-money-rw", label: "Airtel Money" },
    ],
  },
  {
    code: "ZA",
    name: "South Africa",
    dialCode: "+27",
    providers: [
      { value: "vodapay", label: "VodaPay" },
      { value: "mtn-momo-za", label: "MTN MoMo" },
    ],
  },
];

const MOBILE_MONEY_COUNTRY_LOOKUP = new Map(
  MOBILE_MONEY_COUNTRIES.map((country) => [country.code, country]),
);

const PAYMENT_METHODS = {
  card: {
    label: "Credit or debit card",
    gateway: "Secure hosted checkout",
  },
  applePay: {
    label: "Apple Pay",
    gateway: "Apple Pay sandbox",
  },
  mobileMoney: {
    label: "Mobile Money",
    gateway: "Secure mobile wallet checkout",
  },
  paypal: {
    label: "PayPal",
    gateway: "PayPal sandbox",
  },
};

export function getPaymentMethodLabel(method) {
  return PAYMENT_METHODS[method]?.label || "Payment method";
}

export function getPaymentGatewayLabel(method) {
  return PAYMENT_METHODS[method]?.gateway || "Mock gateway";
}

function resolveStripeApiUrl(pathname = "") {
  const normalized = String(pathname || "").startsWith("/")
    ? String(pathname || "")
    : `/${String(pathname || "")}`;
  return `${BACKEND_API_URL}/api/stripe${normalized}`;
}

function resolvePaystackApiUrl(pathname = "") {
  const normalized = String(pathname || "").startsWith("/")
    ? String(pathname || "")
    : `/${String(pathname || "")}`;
  return `${BACKEND_API_URL}/api/paystack${normalized}`;
}

async function fetchStripeApi(pathname, options = {}) {
  const response = await fetch(resolveStripeApiUrl(pathname), {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const message =
      String(payload?.message || payload?.error || "").trim() ||
      `Stripe request failed with status ${response.status}.`;
    throw new Error(message);
  }

  return payload.data || payload;
}

async function fetchPaystackApi(pathname, options = {}) {
  const response = await fetch(resolvePaystackApiUrl(pathname), {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const message =
      String(payload?.message || payload?.error || "").trim() ||
      `Paystack request failed with status ${response.status}.`;
    throw new Error(message);
  }

  return payload.data || payload;
}

export async function createStripeCheckoutSession(payload = {}) {
  return fetchStripeApi("/checkout-session", {
    method: "POST",
    body: payload,
  });
}

export async function fetchStripeCheckoutSession(sessionId) {
  const normalizedSessionId = String(sessionId || "").trim();
  if (!normalizedSessionId) {
    throw new Error("Stripe session id is required.");
  }
  return fetchStripeApi(`/sessions/${encodeURIComponent(normalizedSessionId)}`);
}

export async function createPaystackTransaction(payload = {}) {
  return fetchPaystackApi("/initialize", {
    method: "POST",
    body: payload,
  });
}

export async function verifyPaystackTransaction(reference) {
  const normalizedReference = String(reference || "").trim();
  if (!normalizedReference) {
    throw new Error("Paystack reference is required.");
  }

  return fetchPaystackApi(`/verify/${encodeURIComponent(normalizedReference)}`);
}

export function getMobileMoneyCountries() {
  return MOBILE_MONEY_COUNTRIES;
}

export function getMobileMoneyDialCode(countryCode) {
  return MOBILE_MONEY_COUNTRY_LOOKUP.get(String(countryCode || "").toUpperCase())?.dialCode || "+233";
}

export function getMobileMoneyProviders(countryCode) {
  const country = MOBILE_MONEY_COUNTRY_LOOKUP.get(String(countryCode || "").toUpperCase());
  return country?.providers || MOBILE_MONEY_COUNTRIES[0].providers;
}

export function getMobileMoneyProviderLabel(countryCode, providerValue) {
  const providers = getMobileMoneyProviders(countryCode);
  const provider = providers.find((item) => item.value === providerValue);
  return provider?.label || providers[0]?.label || "Mobile Money";
}

export function getCardDigits(value) {
  return String(value || "").replace(/\D+/g, "");
}

export function getPhoneDigits(value) {
  return String(value || "").replace(/\D+/g, "");
}

export function normalizeCheckoutPaymentValue(path, value) {
  const nextValue = String(value || "");

  switch (path) {
    case "paymentMethod":
      return nextValue === "mobileMoney" || nextValue === "card" ? nextValue : "card";
    case "card.cardNumber":
      return formatCardNumber(nextValue);
    case "card.expiry":
      return formatCardExpiry(nextValue);
    case "card.cvv":
      return nextValue.replace(/\D+/g, "").slice(0, 4);
    case "card.cardName":
      return nextValue.replace(/\s+/g, " ").trimStart();
    case "mobileMoney.country": {
      const normalized = nextValue.trim().toUpperCase();
      return MOBILE_MONEY_COUNTRY_LOOKUP.has(normalized) ? normalized : "GH";
    }
    case "mobileMoney.provider":
      return nextValue.trim().toLowerCase();
    case "mobileMoney.phoneNumber":
      return getPhoneDigits(nextValue).slice(0, 12);
    default:
      return nextValue;
  }
}

export function detectCardBrand(cardNumber) {
  const digits = getCardDigits(cardNumber);

  if (/^4/.test(digits)) {
    return "Visa";
  }
  if (/^(5[1-5]|2[2-7])/.test(digits)) {
    return "Mastercard";
  }
  if (/^3[47]/.test(digits)) {
    return "American Express";
  }
  if (/^(6(?:011|5)|64[4-9])/.test(digits)) {
    return "Discover";
  }

  return "Card";
}

export function getCheckoutPaymentSummary(checkout) {
  if (checkout.paymentMethod === "paypal") {
    return `${getPaymentMethodLabel("paypal")} via ${getPaymentGatewayLabel("paypal")}`;
  }

  if (checkout.paymentMethod === "applePay") {
    return "Apple Pay wallet";
  }

  if (checkout.paymentMethod === "mobileMoney") {
    const countryCode = checkout.mobileMoney?.country || "GH";
    const provider = getMobileMoneyProviderLabel(countryCode, checkout.mobileMoney?.provider || "");
    const dialCode = getMobileMoneyDialCode(countryCode);
    const phone = getPhoneDigits(checkout.mobileMoney?.phoneNumber || "");
    return `${provider} ${dialCode} ${maskPhone(phone)}`;
  }

  return "Card payment (secure hosted checkout)";
}

export function getStoredOrderPaymentSummary(order) {
  if (order?.payment?.summary) {
    return order.payment.summary;
  }
  if (order?.paymentMethod) {
    return order.paymentMethod;
  }
  return "Payment details unavailable";
}

export function validateCheckoutPayment(checkout) {
  if (checkout.paymentMethod === "paypal" || checkout.paymentMethod === "applePay") {
    return { valid: true, message: "" };
  }

  if (checkout.paymentMethod === "card") {
    // Card details are collected on Stripe-hosted checkout, not in local inputs.
    return { valid: true, message: "" };
  }

  if (checkout.paymentMethod === "mobileMoney") {
    const countryCode = String(checkout.mobileMoney?.country || "").toUpperCase();
    if (!MOBILE_MONEY_COUNTRY_LOOKUP.has(countryCode)) {
      return { valid: false, message: "Choose a valid mobile money country." };
    }

    const providers = getMobileMoneyProviders(countryCode);
    const providerValue = String(checkout.mobileMoney?.provider || "").trim().toLowerCase();
    if (!providers.some((item) => item.value === providerValue)) {
      return { valid: false, message: "Choose a valid mobile money provider." };
    }

    const phone = getPhoneDigits(checkout.mobileMoney?.phoneNumber || "");
    if (phone.length < 7 || phone.length > 12) {
      return { valid: false, message: "Enter a valid mobile money phone number." };
    }

    return { valid: true, message: "" };
  }

  const digits = getCardDigits(checkout.card.cardNumber);
  if (digits.length < 13 || digits.length > 19 || !passesLuhnCheck(digits)) {
    return { valid: false, message: "Enter a valid card number." };
  }

  if (String(checkout.card.cardName || "").trim().length < 2) {
    return { valid: false, message: "Enter the cardholder name." };
  }

  const expiry = parseExpiry(checkout.card.expiry);
  if (!expiry.valid) {
    return { valid: false, message: "Enter a valid expiry date in MM/YY format." };
  }

  if (expiry.expired) {
    return { valid: false, message: "This card appears to be expired." };
  }

  const cvv = String(checkout.card.cvv || "").replace(/\D+/g, "");
  if (cvv.length < 3 || cvv.length > 4) {
    return { valid: false, message: "Enter a valid CVV." };
  }

  return { valid: true, message: "" };
}

export async function processMockPayment({ checkout, amount, email }) {
  await wait(MOCK_PAYMENT_DELAY_MS);

  if (checkout.paymentMethod === "paypal") {
    return {
      id: createPaymentReference("PY"),
      status: "Approved",
      method: "paypal",
      methodLabel: getPaymentMethodLabel("paypal"),
      provider: getPaymentGatewayLabel("paypal"),
      summary: `PayPal account ${maskEmail(email)}`,
      processedAt: new Date().toISOString(),
    };
  }

  if (checkout.paymentMethod === "applePay") {
    return {
      id: createPaymentReference("AP"),
      status: "Approved",
      method: "applePay",
      methodLabel: getPaymentMethodLabel("applePay"),
      provider: getPaymentGatewayLabel("applePay"),
      amount,
      summary: "Apple Pay wallet",
      processedAt: new Date().toISOString(),
    };
  }

  if (checkout.paymentMethod === "mobileMoney") {
    const validation = validateCheckoutPayment(checkout);
    if (!validation.valid) {
      throw new Error(validation.message);
    }

    const countryCode = checkout.mobileMoney.country;
    const dialCode = getMobileMoneyDialCode(countryCode);
    const providerLabel = getMobileMoneyProviderLabel(countryCode, checkout.mobileMoney.provider);
    const phone = getPhoneDigits(checkout.mobileMoney.phoneNumber);

    return {
      id: createPaymentReference("MM"),
      status: "Approved",
      method: "mobileMoney",
      methodLabel: getPaymentMethodLabel("mobileMoney"),
      provider: getPaymentGatewayLabel("mobileMoney"),
      countryCode,
      dialCode,
      amount,
      summary: `${providerLabel} ${dialCode} ${maskPhone(phone)}`,
      processedAt: new Date().toISOString(),
    };
  }

  return {
    id: createPaymentReference("PAY"),
    status: "Approved",
    method: "card",
    methodLabel: getPaymentMethodLabel("card"),
    provider: getPaymentGatewayLabel("card"),
    amount,
    summary: "Card payment (secure hosted checkout)",
    processedAt: new Date().toISOString(),
  };
}

function formatCardNumber(value) {
  const digits = value.replace(/\D+/g, "").slice(0, 19);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatCardExpiry(value) {
  const digits = value.replace(/\D+/g, "").slice(0, 4);
  if (digits.length < 3) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function parseExpiry(value) {
  const match = String(value || "").match(/^(\d{2})\/(\d{2})$/);
  if (!match) {
    return { valid: false, expired: false };
  }

  const month = Number(match[1]);
  const year = Number(match[2]) + 2000;
  if (month < 1 || month > 12) {
    return { valid: false, expired: false };
  }

  const now = new Date();
  const expiryBoundary = new Date(year, month, 0, 23, 59, 59, 999);
  return {
    valid: true,
    expired: expiryBoundary < now,
  };
}

function passesLuhnCheck(digits) {
  let sum = 0;
  let shouldDouble = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum > 0 && sum % 10 === 0;
}

function maskEmail(email) {
  const [localPart = "user", domain = "swiftbuy.demo"] = String(email || "").split("@");
  if (localPart.length <= 2) {
    return `${localPart[0] || "u"}***@${domain}`;
  }
  return `${localPart.slice(0, 2)}***@${domain}`;
}

function maskPhone(value) {
  const digits = getPhoneDigits(value);
  if (!digits) {
    return "***";
  }
  if (digits.length <= 3) {
    return `${"*".repeat(Math.max(0, digits.length - 1))}${digits.slice(-1)}`;
  }
  return `${"*".repeat(Math.max(0, digits.length - 3))}${digits.slice(-3)}`;
}

function createPaymentReference(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
