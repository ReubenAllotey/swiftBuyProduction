import { products } from "./data.js";

export const STORAGE_KEYS = {
  theme: "swiftbuy-theme",
  cart: "swiftbuy-cart",
  wishlist: "swiftbuy-wishlist",
  user: "swiftbuy-user",
  orders: "swiftbuy-orders",
  seller: "swiftbuy-seller",
  listingView: "swiftbuy-listing-view",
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
  mobileSearchOpen: false,
  mobileFilterOpen: false,
  promoCode: "",
  modal: null,
  heroIndex: 0,
  heroTimer: null,
  countdownTimer: null,
  revealObserver: null,
  flashSaleEndsAt: Date.now() + 13 * 60 * 60 * 1000,
  checkout: createDefaultCheckoutState(),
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
