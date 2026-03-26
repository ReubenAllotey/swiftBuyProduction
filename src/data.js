const RAW_BACKEND_API_URL = String(
  import.meta.env.VITE_BACKEND_API_URL || import.meta.env.VITE_API_BASE_URL || "",
).trim();

const API_ROOT = resolveApiRoot(RAW_BACKEND_API_URL);

const CATEGORY_IMAGE_BY_SLUG = {
  electronics: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&h=600&fit=crop",
  fashion: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop",
  "home-garden": "https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800&h=600&fit=crop",
  "sports-outdoors": "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=600&fit=crop",
  books: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&h=600&fit=crop",
};

const FALLBACK_CATEGORY_IMAGE =
  "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop";

const FALLBACK_PRODUCT_IMAGES = [
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&h=800&fit=crop",
];

const DEFAULT_HERO_SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=1800&h=900&fit=crop",
    eyebrow: "New arrivals",
    title: "Shop products from live backend inventory",
    copy: "Browse catalog updates synced from your backend endpoints.",
    cta: "Shop now",
    ctaPath: "/products",
    secondaryCta: "Open dashboard",
    secondaryPath: "/dashboard",
    accent: "sunset",
  },
  {
    image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=1800&h=900&fit=crop",
    eyebrow: "Built for speed",
    title: "Catalog, cart, and checkout powered by API",
    copy: "Your storefront now loads products and categories from the backend service.",
    cta: "Browse products",
    ctaPath: "/products",
    secondaryCta: "View orders",
    secondaryPath: "/order-history",
    accent: "ocean",
  },
  {
    image: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=1800&h=900&fit=crop",
    eyebrow: "Seller tools",
    title: "Manage listings and track performance",
    copy: "Add products, review orders, and monitor activity in one place.",
    cta: "Seller workspace",
    ctaPath: "/seller-dashboard",
    secondaryCta: "Admin panel",
    secondaryPath: "/admin-dashboard",
    accent: "violet",
  },
];

const DEFAULT_HOME_BENEFITS = [
  {
    icon: "truck",
    title: "Fast shipping",
    detail: "Reliable delivery with real-time fulfillment updates.",
  },
  {
    icon: "shield",
    title: "Secure checkout",
    detail: "Protected payment and account workflows.",
  },
  {
    icon: "zap",
    title: "Live inventory",
    detail: "Catalog data is synced from backend API endpoints.",
  },
  {
    icon: "sparkles",
    title: "Curated picks",
    detail: "Discover trending products across popular categories.",
  },
];

const DEFAULT_AI_SUGGESTIONS = [
  "Try filtering by category and rating to find your best match faster.",
  "Sort by newest to discover the latest products from sellers.",
  "Use wishlist to track items before your next checkout.",
];

const DEFAULT_FAQ_ITEMS = [
  {
    question: "How quickly are orders processed?",
    answer: "Most orders move to processing shortly after payment confirmation.",
  },
  {
    question: "Can I update my seller listing later?",
    answer: "Yes, you can edit listing details and inventory from seller tools.",
  },
  {
    question: "Do you support multiple payment methods?",
    answer: "Checkout supports card and mobile money based on your region settings.",
  },
];

const DEFAULT_CONTACT_CARDS = [
  {
    icon: "mail",
    title: "Support email",
    info: "support@swiftbuy.com",
    detail: "Reach out for account, order, or payment help.",
  },
  {
    icon: "phone",
    title: "Phone",
    info: "+1 (555) 010-2400",
    detail: "Mon-Fri, 9:00 AM to 6:00 PM",
  },
  {
    icon: "mapPin",
    title: "Office",
    info: "Downtown Accra",
    detail: "Product and seller operations team",
  },
];

const DEFAULT_TRUSTED_BRANDS = [
  "SwiftAudio",
  "TechWear",
  "DataVault",
  "FitLife",
  "UrbanGear",
  "SoundWave",
];

const DEFAULT_SITE_CONTENT = {
  promoBar: "Live backend sync enabled",
  newsletter: {
    kicker: "Stay updated",
    title: "Get product drops and offers",
    description: "Receive curated picks, launch alerts, and seller updates.",
  },
  footer: {
    description:
      "SwiftBuy connects shoppers with trusted sellers through fast, API-powered storefront experiences.",
    contactPoints: [
      { icon: "mail", text: "support@swiftbuy.com" },
      { icon: "phone", text: "+1 (555) 010-2400" },
    ],
    quickLinks: [
      { label: "Home", href: "/" },
      { label: "Products", href: "/products" },
      { label: "Order history", href: "/order-history" },
      { label: "Profile", href: "/profile" },
    ],
    supportLinks: [
      { label: "Contact", href: "/contact" },
      { label: "FAQ", href: "/faq" },
      { label: "About", href: "/about" },
    ],
    socialLinks: ["Instagram", "LinkedIn", "X"],
    paymentMethods: ["Visa", "Mastercard", "PayPal", "Mobile Money"],
  },
};

const DEFAULT_HOME_CONTENT = {
  flashSale: {
    kicker: "Today only",
    title: "Featured picks from live inventory",
    ctaHref: "/products?sort=featured",
    ctaLabel: "View featured",
  },
  story: {
    image: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=1000&h=900&fit=crop",
    stats: [
      { value: "99.9%", label: "Uptime" },
      { value: "24/7", label: "Catalog availability" },
      { value: "500+", label: "Active listings" },
    ],
    kicker: "Built for modern commerce",
    title: "A storefront connected directly to your backend",
    lead: "Products, categories, and operational data are synced through API routes.",
    featureList: [
      { icon: "check", text: "Backend-driven product inventory" },
      { icon: "check", text: "Seller and buyer workflows" },
      { icon: "check", text: "Admin monitoring and controls" },
    ],
    ctaHref: "/about",
    ctaLabel: "Learn more",
  },
  promo: {
    image: "https://images.unsplash.com/photo-1556740749-887f6717d7e4?w=1200&h=700&fit=crop",
    chip: "Seller spotlight",
    title: "Keep your listings active",
    description: "Create, edit, and publish products with API-backed sync.",
    ctaHref: "/add-product",
    ctaLabel: "Add product",
  },
  trustedBrandsLabel: "Trusted by growing marketplace brands",
  ecoBanner: {
    title: "Efficient operations",
    description: "Run storefront, seller, and admin workflows from one frontend.",
    ctaHref: "/dashboard",
    ctaLabel: "Open dashboard",
  },
};

const DEFAULT_ABOUT_CONTENT = {
  hero: {
    kicker: "About",
    title: "SwiftBuy storefront",
    description: "An API-driven commerce frontend for buyers, sellers, and admins.",
  },
  story: {
    title: "Why SwiftBuy",
    lead: "We focus on speed, reliability, and clarity in every customer journey.",
    body: "This storefront integrates directly with backend CRUD endpoints so your live data powers the experience.",
    image: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=1000&h=800&fit=crop",
  },
  stats: [
    { value: "10k+", label: "Orders processed" },
    { value: "2k+", label: "Catalog items" },
    { value: "99%", label: "Successful checkouts" },
  ],
  cta: {
    title: "Need help with your store?",
    description: "Our support team can help you configure catalog and seller workflows.",
    label: "Contact support",
    href: "/contact",
  },
};

const DEFAULT_CONTACT_PAGE_CONTENT = {
  hero: {
    kicker: "Contact",
    title: "Talk to the SwiftBuy team",
    description: "Questions, feedback, and partnership requests are always welcome.",
  },
  form: {
    title: "Send us a message",
    description: "We usually reply within one business day.",
    submitLabel: "Send message",
  },
};

const DEFAULT_FAQ_PAGE_CONTENT = {
  hero: {
    kicker: "FAQ",
    title: "Frequently asked questions",
    description: "Quick answers about orders, sellers, and account workflows.",
  },
  support: {
    title: "Need more help?",
    description: "Our team is here to help with account and store setup.",
    label: "Contact support",
    href: "/contact",
  },
};

const DEFAULT_ORDER_CONFIRMATION_CONTENT = {
  kicker: "Order confirmed",
  title: "Thanks for shopping with SwiftBuy",
  description: "is being prepared and will be updated in your order history.",
  steps: [
    "Order confirmed",
    "Preparing shipment",
    "Out for delivery",
  ],
  primaryLabel: "View orders",
  primaryHref: "/order-history",
  secondaryLabel: "Continue shopping",
  secondaryHref: "/",
};

export const categories = [];
export const products = [];
export const heroSlides = [];
export const homeBenefits = [];
export const aiSuggestions = [];
export const faqItems = [];
export const contactCards = [];
export const trustedBrands = [];
export const siteContent = createEmptySiteContent();
export const homeContent = createEmptyHomeContent();
export const aboutContent = createEmptyAboutContent();
export const contactPageContent = createEmptyContactPageContent();
export const faqPageContent = createEmptyFaqPageContent();
export const orderConfirmationContent = createEmptyOrderConfirmationContent();
export const sellerContent = createEmptySellerContent();
export const adminContent = createEmptyAdminContent();

applyStaticContentDefaults();

export async function hydrateDataStore() {
  const [categoriesResult, productsResult, usersResult] = await Promise.allSettled([
    fetchBackendRows("/categories", {
      select: "id,name,description",
      order: "name.asc",
      limit: 250,
    }),
    fetchBackendRows("/products", {
      select: "*",
      is_active: "eq.true",
      order: "created_at.desc",
      limit: 600,
    }),
    fetchBackendRows("/users", {
      select: "id,name,username",
      order: "created_at.desc",
      limit: 1500,
    }),
  ]);

  if (categoriesResult.status === "rejected") {
    throw categoriesResult.reason;
  }
  if (productsResult.status === "rejected") {
    throw productsResult.reason;
  }

  const backendCategories = categoriesResult.value;
  const backendProducts = productsResult.value;
  const backendUsers = usersResult.status === "fulfilled" ? usersResult.value : [];

  const mappedCategories = backendCategories.map(mapBackendCategory).filter(Boolean);
  const categoryNamesById = new Map(
    mappedCategories.map((category) => [String(category.id), category.name]),
  );
  const userNamesById = new Map(
    backendUsers
      .map((user) => {
        const id = String(user?.id || "").trim();
        const displayName = getUserDisplayName(user);
        if (!id || !displayName) {
          return null;
        }
        return [id, displayName];
      })
      .filter(Boolean),
  );
  const productTagsById = buildProductTagsById(backendProducts);
  const mappedProducts = backendProducts
    .map((product, index) =>
      mapBackendProduct(product, index, categoryNamesById, productTagsById, userNamesById),
    )
    .filter(Boolean);

  syncArray(categories, mappedCategories);
  syncArray(products, mappedProducts);

  return {
    categories: mappedCategories,
    products: mappedProducts,
  };
}

function resolveApiRoot(rawBaseUrl) {
  const normalized = String(rawBaseUrl || "").replace(/\/+$/, "");
  if (!normalized) {
    return "/api";
  }

  return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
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

function toApiUrl(path, query = {}) {
  const safePath = String(path || "").startsWith("/") ? String(path) : `/${String(path || "")}`;
  const params = toSearchParams(query);
  const suffix = params.toString();

  return `${API_ROOT}${safePath}${suffix ? `?${suffix}` : ""}`;
}

async function fetchBackendRows(path, query = {}) {
  const response = await fetch(toApiUrl(path, query), {
    headers: {
      Accept: "application/json",
    },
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

  const hasExplicitFailure =
    payload &&
    typeof payload === "object" &&
    Object.prototype.hasOwnProperty.call(payload, "success") &&
    payload.success === false;

  if (!response.ok || hasExplicitFailure) {
    const message =
      payload && typeof payload === "object"
        ? String(payload.message || payload.error || "")
        : "";

    throw new Error(
      message.trim() || `Backend request failed for ${path} with status ${response.status}.`,
    );
  }

  if (payload && typeof payload === "object" && Array.isArray(payload.data)) {
    return payload.data;
  }

  if (payload && typeof payload === "object" && payload.data && typeof payload.data === "object") {
    return [payload.data];
  }

  return [];
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toFiniteNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function getUserDisplayName(user) {
  const name = String(user?.name || "").trim();
  if (name) {
    return name;
  }
  const username = String(user?.username || "").trim();
  if (username) {
    return username;
  }
  return "";
}

function normalizeStock(value) {
  return Math.max(0, Math.floor(toFiniteNumber(value, 0)));
}

function normalizeImageUrl(value, fallback = "") {
  const normalized = String(value || "").trim();
  return normalized || fallback;
}

function mapBackendCategory(category, index) {
  const id = String(category?.id || `category-${index + 1}`);
  const name = String(category?.name || "General").trim() || "General";
  const slug = slugify(name) || `category-${index + 1}`;

  return {
    id,
    name,
    slug,
    image: CATEGORY_IMAGE_BY_SLUG[slug] || FALLBACK_CATEGORY_IMAGE,
  };
}

function buildProductTagsById(productRows = []) {
  const rows = Array.isArray(productRows) ? productRows : [];

  const topCount = Math.max(1, Math.min(12, rows.length));
  const bySold = [...rows].sort(
    (left, right) => toFiniteNumber(right?.total_sold, 0) - toFiniteNumber(left?.total_sold, 0),
  );
  const byRating = [...rows].sort(
    (left, right) => toFiniteNumber(right?.rating, 0) - toFiniteNumber(left?.rating, 0),
  );
  const byCreated = [...rows].sort((left, right) => {
    const leftTime = Date.parse(String(left?.created_at || "")) || 0;
    const rightTime = Date.parse(String(right?.created_at || "")) || 0;
    return rightTime - leftTime;
  });

  const bestsellerIds = new Set(
    bySold.slice(0, topCount).map((item) => String(item?.id || "")).filter(Boolean),
  );
  const featuredIds = new Set(
    byRating.slice(0, topCount).map((item) => String(item?.id || "")).filter(Boolean),
  );
  const newestIds = new Set(
    byCreated.slice(0, topCount).map((item) => String(item?.id || "")).filter(Boolean),
  );

  const tagsById = new Map();

  rows.forEach((item, index) => {
    const id = String(item?.id || `product-${index + 1}`);
    const tags = [];

    if (featuredIds.has(id)) {
      tags.push("featured");
    }
    if (bestsellerIds.has(id)) {
      tags.push("bestseller");
    }
    if (newestIds.has(id)) {
      tags.push("new");
    }

    if (!tags.length && index < 6) {
      tags.push("featured");
    }

    tagsById.set(id, tags);
  });

  return tagsById;
}

function mapBackendProduct(product, index, categoryNamesById, productTagsById, userNamesById) {
  const id = String(product?.id || `product-${index + 1}`);
  const name = String(product?.name || "Product").trim() || "Product";
  const stock = normalizeStock(product?.stock);
  const baseImage = normalizeImageUrl(
    product?.image_url,
    FALLBACK_PRODUCT_IMAGES[index % FALLBACK_PRODUCT_IMAGES.length],
  );
  const secondaryImage = normalizeImageUrl(
    product?.secondary_image_url || product?.secondaryImageUrl || product?.image_url_secondary || product?.image_url_2,
    baseImage,
  );
  const categoryName =
    categoryNamesById.get(String(product?.category_id || "")) || "General";
  const rating = Math.max(0, toFiniteNumber(product?.rating, 4.3));
  const reviewCount = Math.max(0, Math.floor(toFiniteNumber(product?.total_reviews, 0)));
  const originalPriceValue = toFiniteNumber(product?.original_price, 0);
  const priceValue = Math.max(0, toFiniteNumber(product?.price, 0));
  const tags = [...(productTagsById.get(id) || [])];
  const normalizedInventoryStatus = String(product?.inventory_status || "").toLowerCase();
  const inStock = stock > 0 && !normalizedInventoryStatus.includes("out");
  const ownerId = String(product?.user_id || product?.seller_id || "").trim();
  const ownerNameFromUsers = ownerId ? String(userNamesById.get(ownerId) || "").trim() : "";
  const postedByName =
    String(
      product?.seller_name ||
      product?.sellerName ||
      product?.seller ||
      ownerNameFromUsers,
    ).trim() || "Marketplace seller";

  return {
    id,
    name,
    description:
      String(product?.description || "").trim() || "Catalog product synced from backend inventory.",
    price: priceValue,
    originalPrice:
      Number.isFinite(originalPriceValue) && originalPriceValue > priceValue
        ? originalPriceValue
        : null,
    category: categoryName,
    brand: String(product?.brand || "SwiftBuy").trim() || "SwiftBuy",
    rating: Number(rating.toFixed(1)),
    reviewCount,
    images: [baseImage, secondaryImage],
    inStock,
    tags,
    colors: [],
    sizes: [],
    stock,
    postedByName,
    createdAt: String(product?.created_at || new Date().toISOString()),
  };
}

function applyStaticContentDefaults() {
  syncArray(heroSlides, DEFAULT_HERO_SLIDES);
  syncArray(homeBenefits, DEFAULT_HOME_BENEFITS);
  syncArray(aiSuggestions, DEFAULT_AI_SUGGESTIONS);
  syncArray(faqItems, DEFAULT_FAQ_ITEMS);
  syncArray(contactCards, DEFAULT_CONTACT_CARDS);
  syncArray(trustedBrands, DEFAULT_TRUSTED_BRANDS);

  syncObject(siteContent, DEFAULT_SITE_CONTENT);
  syncObject(homeContent, DEFAULT_HOME_CONTENT);
  syncObject(aboutContent, DEFAULT_ABOUT_CONTENT);
  syncObject(contactPageContent, DEFAULT_CONTACT_PAGE_CONTENT);
  syncObject(faqPageContent, DEFAULT_FAQ_PAGE_CONTENT);
  syncObject(orderConfirmationContent, DEFAULT_ORDER_CONFIRMATION_CONTENT);
}

function syncArray(target, nextValue) {
  target.splice(0, target.length, ...(Array.isArray(nextValue) ? nextValue : []));
}

function syncObject(target, nextValue) {
  Object.keys(target).forEach((key) => {
    delete target[key];
  });
  Object.assign(target, nextValue && typeof nextValue === "object" ? nextValue : {});
}

function createEmptySiteContent() {
  return {
    promoBar: "",
    newsletter: {
      kicker: "",
      title: "",
      description: "",
    },
    footer: {
      description: "",
      contactPoints: [],
      quickLinks: [],
      supportLinks: [],
      socialLinks: [],
      paymentMethods: [],
    },
  };
}

function createEmptyHomeContent() {
  return {
    flashSale: {
      kicker: "",
      title: "",
      ctaHref: "/products",
      ctaLabel: "",
    },
    story: {
      image: "",
      stats: [],
      kicker: "",
      title: "",
      lead: "",
      featureList: [],
      ctaHref: "/about",
      ctaLabel: "",
    },
    promo: {
      image: "",
      chip: "",
      title: "",
      description: "",
      ctaHref: "/products",
      ctaLabel: "",
    },
    trustedBrandsLabel: "",
    ecoBanner: {
      title: "",
      description: "",
      ctaHref: "/about",
      ctaLabel: "",
    },
  };
}

function createEmptyAboutContent() {
  return {
    hero: {
      kicker: "",
      title: "",
      description: "",
    },
    story: {
      title: "",
      lead: "",
      body: "",
      image: "",
    },
    stats: [],
    cta: {
      title: "",
      description: "",
      label: "",
      href: "/contact",
    },
  };
}

function createEmptyContactPageContent() {
  return {
    hero: {
      kicker: "",
      title: "",
      description: "",
    },
    form: {
      title: "",
      description: "",
      submitLabel: "",
    },
  };
}

function createEmptyFaqPageContent() {
  return {
    hero: {
      kicker: "",
      title: "",
      description: "",
    },
    support: {
      title: "",
      description: "",
      label: "",
      href: "/contact",
    },
  };
}

function createEmptyOrderConfirmationContent() {
  return {
    kicker: "",
    title: "",
    description: "",
    steps: [],
    primaryLabel: "",
    primaryHref: "/order-history",
    secondaryLabel: "",
    secondaryHref: "/",
  };
}

function createEmptySellerContent() {
  return {
    dashboard: {
      stats: [],
      recentOrders: [],
    },
    products: [],
    orders: [],
    analytics: {
      stats: [],
      revenueMonths: [],
      channelMix: [],
      topProducts: [],
      highlight: {
        title: "",
        description: "",
      },
      nextSteps: [],
    },
    settings: {
      storeEmail: "",
      supportPhone: "",
      currency: "GHS",
      payoutSchedule: "",
      shippingLeadTime: "",
      returnWindow: 30,
      orderAlerts: "",
      lowStockAlerts: "",
      marketingEmails: "",
      vacationMode: "",
    },
    notifications: [],
    profile: {
      sellerName: "",
      email: "",
      storeName: "",
      phone: "",
      badge: "",
    },
  };
}

function createEmptyAdminContent() {
  return {
    dashboard: {
      stats: [],
      salesTrend: [],
      ordersPerDay: [],
      topCategories: [],
      recentActivity: [],
      recentOrders: [],
    },
    products: [],
    users: [],
    orders: [],
    sellers: [],
    analytics: {
      summary: [],
      dateRanges: [],
      revenueTrend: [],
      ordersGrowth: [],
      userGrowth: [],
      topProducts: [],
    },
    notifications: [],
    settings: {
      profile: {
        name: "",
        email: "",
        role: "",
        timezone: "",
        lastLogin: "",
      },
      security: {
        twoFactor: "",
        sessionPolicy: "",
        passwordUpdatedAt: "",
      },
      system: {
        currency: "GHS",
        moderationMode: "",
        orderAlerts: "",
        emailDigest: "",
        autoApproveSellers: "",
      },
      appearance: {
        theme: "dark",
        density: "",
        accentLabel: "",
      },
    },
  };
}
