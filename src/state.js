import { products } from "./data.js";

export const STORAGE_KEYS = {
  theme: "swiftbuy-theme",
  cart: "swiftbuy-cart",
  wishlist: "swiftbuy-wishlist",
  user: "swiftbuy-user",
  orders: "swiftbuy-orders",
  seller: "swiftbuy-seller",
  listingView: "swiftbuy-listing-view",
  checkout: "swiftbuy-checkout",
  passwordReset: "swiftbuy-password-reset",
};

function readStorage(storage, key, fallback) {
  try {
    const value = storage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write errors in demo mode.
  }
}

function readLocalStorage(key, fallback) {
  return readStorage(window.localStorage, key, fallback);
}

function readSessionStorage(key, fallback) {
  return readStorage(window.sessionStorage, key, fallback);
}

function writeLocalStorage(key, value) {
  writeStorage(window.localStorage, key, value);
}

function writeSessionStorage(key, value) {
  writeStorage(window.sessionStorage, key, value);
}

export function createDefaultCheckoutState() {
  return {
    step: 1,
    shipping: {
      fullName: "",
      email: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      zipCode: "",
      country: "Ghana",
    },
    paymentMethod: "card",
    card: {
      cardNumber: "",
      cardName: "",
      expiry: "",
      cvv: "",
    },
    mobileMoney: {
      country: "GH",
      provider: "mtn-momo",
      phoneNumber: "",
    },
    paymentError: "",
    paymentProcessing: false,
  };
}

export function createDefaultSellerState() {
  return {
    ownerEmail: "",
    products: [],
    ordersReceived: 0,
    earnings: 0,
  };
}

export function createDefaultPasswordResetState() {
  return {
    email: "",
    requestedAt: "",
    recoveryAccessToken: "",
    recoveryRefreshToken: "",
    completedAt: "",
  };
}

export const state = {
  theme: readLocalStorage(STORAGE_KEYS.theme, "dark"),
  cart: readLocalStorage(STORAGE_KEYS.cart, []),
  wishlist: readLocalStorage(STORAGE_KEYS.wishlist, []),
  user: readLocalStorage(STORAGE_KEYS.user, null),
  orders: sanitizeOrders(readLocalStorage(STORAGE_KEYS.orders, [])),
  seller: sanitizeSeller(readLocalStorage(STORAGE_KEYS.seller, createDefaultSellerState())),
  listingView: readLocalStorage(STORAGE_KEYS.listingView, "grid"),
};

export const ui = {
  mobileFilterOpen: false,
  promoCode: "",
  modal: null,
  heroIndex: 0,
  heroTimer: null,
  countdownTimer: null,
  revealObserver: null,
  flashSaleEndsAt: Date.now() + 13 * 60 * 60 * 1000,
  checkout: sanitizeCheckoutState(
    readSessionStorage(STORAGE_KEYS.checkout, createDefaultCheckoutState()),
  ),
  lastOrderId: null,
  passwordReset: sanitizePasswordReset(
    readSessionStorage(STORAGE_KEYS.passwordReset, createDefaultPasswordResetState()),
  ),
};

function sanitizeCart(cart) {
  return Array.isArray(cart)
    ? cart.filter((item) => item && getProductIds().has(item.productId))
    : [];
}

function sanitizeWishlist(list) {
  return Array.isArray(list)
    ? list.filter((id) => typeof id === "string" && getProductIds().has(id))
    : [];
}

function sanitizeOrders(value) {
  return Array.isArray(value)
    ? value.filter((item) => item && typeof item === "object")
    : [];
}

function sanitizeSeller(value) {
  const fallback = createDefaultSellerState();

  if (!value || typeof value !== "object") {
    return fallback;
  }

  return {
    ownerEmail: typeof value.ownerEmail === "string" ? value.ownerEmail : "",
    products: Array.isArray(value.products) ? value.products : [],
    ordersReceived: Number(value.ordersReceived) || 0,
    earnings: Number(value.earnings) || 0,
  };
}

function sanitizePasswordReset(value) {
  const fallback = createDefaultPasswordResetState();

  if (!value || typeof value !== "object") {
    return fallback;
  }

  return {
    email: typeof value.email === "string" ? value.email : "",
    requestedAt: typeof value.requestedAt === "string" ? value.requestedAt : "",
    recoveryAccessToken:
      typeof value.recoveryAccessToken === "string" ? value.recoveryAccessToken : "",
    recoveryRefreshToken:
      typeof value.recoveryRefreshToken === "string" ? value.recoveryRefreshToken : "",
    completedAt: typeof value.completedAt === "string" ? value.completedAt : "",
  };
}

function sanitizeCheckoutState(value) {
  const fallback = createDefaultCheckoutState();
  const source = value && typeof value === "object" ? value : {};
  const shipping = source.shipping && typeof source.shipping === "object" ? source.shipping : {};
  const card = source.card && typeof source.card === "object" ? source.card : {};
  const mobileMoney =
    source.mobileMoney && typeof source.mobileMoney === "object" ? source.mobileMoney : {};
  const step = Number(source.step);

  return {
    step: step >= 1 && step <= 3 ? step : fallback.step,
    shipping: {
      fullName: typeof shipping.fullName === "string" ? shipping.fullName : fallback.shipping.fullName,
      email: typeof shipping.email === "string" ? shipping.email : fallback.shipping.email,
      phone: typeof shipping.phone === "string" ? shipping.phone : fallback.shipping.phone,
      addressLine1:
        typeof shipping.addressLine1 === "string"
          ? shipping.addressLine1
          : fallback.shipping.addressLine1,
      addressLine2:
        typeof shipping.addressLine2 === "string"
          ? shipping.addressLine2
          : fallback.shipping.addressLine2,
      city: typeof shipping.city === "string" ? shipping.city : fallback.shipping.city,
      state: typeof shipping.state === "string" ? shipping.state : fallback.shipping.state,
      zipCode: typeof shipping.zipCode === "string" ? shipping.zipCode : fallback.shipping.zipCode,
      country: typeof shipping.country === "string" ? shipping.country : fallback.shipping.country,
    },
    paymentMethod:
      source.paymentMethod === "mobileMoney" || source.paymentMethod === "card"
        ? source.paymentMethod
        : fallback.paymentMethod,
    card: {
      cardNumber: typeof card.cardNumber === "string" ? card.cardNumber : fallback.card.cardNumber,
      cardName: typeof card.cardName === "string" ? card.cardName : fallback.card.cardName,
      expiry: typeof card.expiry === "string" ? card.expiry : fallback.card.expiry,
      cvv: typeof card.cvv === "string" ? card.cvv : fallback.card.cvv,
    },
    mobileMoney: {
      country:
        typeof mobileMoney.country === "string"
          ? mobileMoney.country
          : fallback.mobileMoney.country,
      provider:
        typeof mobileMoney.provider === "string"
          ? mobileMoney.provider
          : fallback.mobileMoney.provider,
      phoneNumber:
        typeof mobileMoney.phoneNumber === "string"
          ? mobileMoney.phoneNumber
          : fallback.mobileMoney.phoneNumber,
    },
    paymentError:
      typeof source.paymentError === "string" ? source.paymentError : fallback.paymentError,
    paymentProcessing: Boolean(source.paymentProcessing),
  };
}

export function writeState(key, value) {
  writeLocalStorage(STORAGE_KEYS[key], value);
}

export function writeUiState(key, value) {
  writeSessionStorage(STORAGE_KEYS[key], value);
}

export function syncStateWithApiData() {
  const nextCart = sanitizeCart(state.cart);
  const nextWishlist = sanitizeWishlist(state.wishlist);

  if (nextCart.length !== state.cart.length) {
    state.cart = nextCart;
    writeState("cart", state.cart);
  } else {
    state.cart = nextCart;
  }

  if (nextWishlist.length !== state.wishlist.length) {
    state.wishlist = nextWishlist;
    writeState("wishlist", state.wishlist);
  } else {
    state.wishlist = nextWishlist;
  }

  state.orders = sanitizeOrders(state.orders);
}

function getProductIds() {
  return new Set(products.map((product) => product.id));
}
