const RAW_BACKEND_API_URL = String(
  import.meta.env.VITE_BACKEND_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    "",
).trim();

const API_ROOT = resolveApiRoot(RAW_BACKEND_API_URL);

const CATEGORY_IMAGE_BY_SLUG = {
  electronics:
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&h=600&fit=crop",
  fashion:
    "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop",
  "home-garden":
    "https://images.unsplash.com/photo-1741279088867-1a2a4ad0efea?w=800&h=600&fit=crop",
  "home-and-garden":
    "https://images.unsplash.com/photo-1741279088867-1a2a4ad0efea?w=800&h=600&fit=crop",
  "sports-outdoors":
    "https://images.unsplash.com/photo-1759304426524-382146fa97a7?w=800&h=600&fit=crop",
  "sports-and-outdoors":
    "https://images.unsplash.com/photo-1759304426524-382146fa97a7?w=800&h=600&fit=crop",
  books:
    "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&h=600&fit=crop",
  automotive:
    "https://images.unsplash.com/photo-1670496137552-340a104a7ead?w=800&h=600&fit=crop",
  automative:
    "https://images.unsplash.com/photo-1670496137552-340a104a7ead?w=800&h=600&fit=crop",
  "beauty-and-personal-care":
    "https://images.unsplash.com/photo-1566812335496-af416725bc1d?w=800&h=600&fit=crop",
  "beauty-personal-care":
    "https://images.unsplash.com/photo-1566812335496-af416725bc1d?w=800&h=600&fit=crop",
  "kitchen-and-dining":
    "https://images.unsplash.com/photo-1722858812705-47fb50f8c8ce?w=800&h=600&fit=crop",
  "kitchen-dining":
    "https://images.unsplash.com/photo-1722858812705-47fb50f8c8ce?w=800&h=600&fit=crop",
  "toys-and-games":
    "https://images.unsplash.com/photo-1558907353-ceb54f3882ed?w=800&h=600&fit=crop",
  "toys-games":
    "https://images.unsplash.com/photo-1558907353-ceb54f3882ed?w=800&h=600&fit=crop",
};

const FALLBACK_CATEGORY_IMAGE =
  "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop";

const FALLBACK_PRODUCT_IMAGES = [
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&h=900&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&h=900&q=80",
  "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&h=900&q=80",
  "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&h=900&q=80",
  "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&h=900&q=80",
  "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&h=900&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&h=900&q=80",
  "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=900&h=900&q=80",
];

const PRODUCT_IMAGE_OVERRIDES_BY_NAME = {
  "skincare kit":
    "https://images.unsplash.com/photo-1765963449601-02d96e3dcfcb?w=400&fit=crop",
  "skin care kit":
    "https://images.unsplash.com/photo-1765963449601-02d96e3dcfcb?w=400&fit=crop",
  "4k webcam":
    "https://images.unsplash.com/photo-1763905180930-892ee8d37ea6?w=400&fit=crop",
  "external ssd 1tb":
    "https://images.unsplash.com/photo-1720048170598-e96c13300a26?w=400&fit=crop",
  "hair dryer":
    "https://images.unsplash.com/photo-1727364438136-6edc10ef0a52?w=400&fit=crop",
  "lipstick set":
    "https://images.unsplash.com/photo-1671288239289-f01976a87c43?w=400&fit=crop",
  "face mask pack":
    "https://images.unsplash.com/photo-1744798516778-22e8b144eab9?w=400&fit=crop",
  "body lotion":
    "https://images.unsplash.com/photo-1703174323653-0455deaf7f11?w=400&fit=crop",
  "essential oil diffuser":
    "https://images.unsplash.com/photo-1768877460536-92b8092036af?w=400&fit=crop",
  "power bank 20000mah":
    "https://images.unsplash.com/photo-1760708825913-65a50b3dc39b?w=400&fit=crop",
  "usb-c hub":
    "https://images.unsplash.com/photo-1760376789478-c1023d2dc007?w=400&fit=crop",
  "usb c hub":
    "https://images.unsplash.com/photo-1760376789478-c1023d2dc007?w=400&fit=crop",
  "usb flash drive 128gb":
    "https://images.unsplash.com/photo-1607850479109-d64e634c69d3?w=400&fit=crop",
  "wireless charger pad":
    "https://images.unsplash.com/photo-1750332191594-d5387a69f7c8?w=400&fit=crop",
  "gaming mouse":
    "https://images.unsplash.com/photo-1756928626912-17d51297f43d?w=400&fit=crop",
  "fitness tracker":
    "https://images.unsplash.com/photo-1532288744908-b37abee2ed71?w=400&fit=crop",
  "vitamin d3 supplement":
    "https://images.unsplash.com/photo-1700911772670-410b44ac7392?w=400&fit=crop",
  "protein powder":
    "https://images.unsplash.com/photo-1704650311190-7eeb9c4f6e11?w=400&fit=crop",
  "massage gun":
    "https://images.unsplash.com/photo-1746278925416-9d6c71f55c2d?w=400&fit=crop",
  "meditation cushion":
    "https://images.unsplash.com/photo-1768666197944-599ea736a4f7?w=400&fit=crop",
  "herbal tea set":
    "https://images.unsplash.com/photo-1729259586488-f0704fdf1097?w=400&fit=crop",
  "resistance loop bands":
    "https://images.unsplash.com/photo-1757213575796-d70914b8c0ca?w=400&fit=crop",
  "board game set":
    "https://images.unsplash.com/photo-1761716475708-ef98183ccb62?w=400&fit=crop",
  "remote control car":
    "https://images.unsplash.com/photo-1727622738048-29e6f37b2a8c?w=400&fit=crop",
  "drone for kids":
    "https://images.unsplash.com/photo-1651343726950-af1756778738?w=400&fit=crop",
  "action figure set":
    "https://images.unsplash.com/photo-1762089423685-60f5cef02cda?w=400&fit=crop",
  "puzzle 1000pcs":
    "https://images.unsplash.com/photo-1764587492786-29c6e92d405d?w=400&fit=crop",
  "yoga mat":
    "https://images.unsplash.com/photo-1746796751590-a8c0f15d4900?w=400&fit=crop",
  "resistance bands set":
    "https://images.unsplash.com/photo-1757213575796-d70914b8c0ca?w=400&fit=crop",
  "running shoes":
    "https://images.unsplash.com/photo-1705585851308-1b1080ba0144?w=400&fit=crop",
  "hiking backpack":
    "https://images.unsplash.com/photo-1577699247787-03b3e8be84ff?w=400&fit=crop",
  "swimming goggles":
    "https://images.unsplash.com/photo-1747493159056-5deb919c4dda?w=400&fit=crop",
  "dumbbell set":
    "https://images.unsplash.com/photo-1620188489543-326860bd4b45?w=400&fit=crop",
  "yoga blocks":
    "https://images.unsplash.com/photo-1761971975651-4fdd4abc200f?w=400&fit=crop",
  "jump rope":
    "https://images.unsplash.com/photo-1770026136375-9b9d038300e1?w=400&fit=crop",
  "cast iron skillet":
    "https://images.unsplash.com/photo-1637739699971-7d4d5194e75c?w=400&fit=crop",
  "ceramic mug set":
    "https://images.unsplash.com/photo-1544443830-22675fff7986?w=400&fit=crop",
  "cutting board set":
    "https://images.unsplash.com/photo-1721934081906-a92cdc010b75?w=400&fit=crop",
  "dinnerware set":
    "https://images.unsplash.com/photo-1681338764024-e6977bfd18db?w=400&fit=crop",
  "electric kettle":
    "https://images.unsplash.com/photo-1763616828279-03571d453e63?w=400&fit=crop",
  "non-stick frying pan":
    "https://images.unsplash.com/photo-1734212848532-0259146eb876?w=400&fit=crop",
  "spice rack organizer":
    "https://images.unsplash.com/photo-1580116270858-8a0d62b15426?w=400&fit=crop",
  "stainless steel water bottle":
    "https://images.unsplash.com/photo-1725730929864-31959a4f1e50?w=400&fit=crop",
};

const DEFAULT_HERO_SLIDES = [
  {
    image:
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=1800&h=900&fit=crop",
    eyebrow: "New arrivals",
    title: "Discover products in real time",
    copy: "Explore the latest items and updates as they become available.",
    cta: "Shop now",
    ctaPath: "/products",
    secondaryCta: "Today's picks",
    secondaryPath: "/products?sort=featured",
    accent: "sunset",
  },
  {
    image:
      "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=1800&h=900&fit=crop",
    eyebrow: "Built for speed",
    title: "Seamless shopping from start to finish",
    copy: "Browse products, add items to your cart, and check out with ease—all in one smooth experience.",
    cta: "Browse products",
    ctaPath: "/products",
    secondaryCta: "View orders",
    secondaryPath: "/order-history",
    accent: "ocean",
  },
  {
    image:
      "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=1800&h=900&fit=crop",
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
    detail: "Sell your catalog with some few clicks",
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
    answer:
      "Most orders move to processing shortly after payment confirmation.",
  },
  {
    question: "Can I update my seller listing later?",
    answer:
      "Yes, you can edit listing details and inventory from seller tools.",
  },
  {
    question: "Do you support multiple payment methods?",
    answer:
      "Checkout supports card and mobile money based on your region settings.",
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
    info: "+233 (534) 048-292",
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
      "SwiftBuy connects shoppers with trusted sellers through fast and quick clicks.",
    contactPoints: [
      { icon: "mail", text: "support@swiftbuy.com" },
      { icon: "phone", text: "+233 534048292" },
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
    kicker: "Today's only",
    title: "Limited-time picks with bigger savings",
    ctaHref: "/products?sort=featured",
    ctaLabel: "Shop today's deals",
  },
  story: {
    image:
      "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=1000&h=900&fit=crop",
    stats: [
      { value: "99.9%", label: "Uptime" },
      { value: "24/7", label: "Catalog availability" },
      { value: "500+", label: "Active listings" },
    ],
    kicker: "Built for modern commerce",
    title: "A modern and intuitive shopping platform",
    lead: "Browse products, explore categories, and enjoy a smooth and organized journey from start to finish.",
    featureList: [
      { icon: "check", text: "Well-organized product listings" },
      { icon: "check", text: "Smooth experience for buyers and sellers" },
      { icon: "check", text: "Simple and effective management tools" },
    ],
    ctaHref: "/about",
    ctaLabel: "Learn more",
  },
  promo: {
    image:
      "https://images.unsplash.com/photo-1556740749-887f6717d7e4?w=1200&h=700&fit=crop",
    chip: "Seller spotlight",
    title: "Keep your listings active",
    description: "Create, edit, and publish products with API-backed sync.",
    ctaHref: "/add-product",
    ctaLabel: "Add product",
  },
  trustedBrandsLabel: "Trusted by growing marketplace brands",
  ecoBanner: {
    title: "Efficient operations",
    description:
      "Run storefront, seller, and admin workflows from one frontend.",
    ctaHref: "/products",
    ctaLabel: "Explore products",
  },
};

const DEFAULT_ABOUT_CONTENT = {
  hero: {
    kicker: "About",
    title: "SwiftBuy storefront",
    description:
      "A modern commerce platform designed for buyers, sellers, and administrators—delivering a fast, seamless, and intuitive experience for managing and exploring products.",
  },
  story: {
    title: "Why SwiftBuy",
    lead: "We focus on speed, reliability, and clarity in every customer journey.",
    body: "SwiftBuy delivers a fast, reliable, and user-friendly shopping experience. Designed with clarity and performance in mind, it provides a smooth journey from discovery to checkout, making online shopping effortless and enjoyable.",
    image:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=1000&h=800&fit=crop",
  },
  stats: [
    { value: "10k+", label: "Orders processed" },
    { value: "2k+", label: "Catalog items" },
    { value: "99%", label: "Successful checkouts" },
  ],
  cta: {
    title: "Need help with your store?",
    description:
      "Our support team can help you configure catalog and seller workflows.",
    label: "Contact support",
    href: "/contact",
  },
};

const DEFAULT_CONTACT_PAGE_CONTENT = {
  hero: {
    kicker: "Contact",
    title: "Talk to the SwiftBuy team",
    description:
      "Questions, feedback, and partnership requests are always welcome.",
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
  steps: ["Order confirmed", "Preparing shipment", "Out for delivery"],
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
  const [categoriesResult, productsResult, usersResult] =
    await Promise.allSettled([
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
        select: "*",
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
  const backendUsers =
    usersResult.status === "fulfilled" ? usersResult.value : [];

  const mappedCategories = backendCategories
    .map(mapBackendCategory)
    .filter(Boolean);
  const categoryNamesById = new Map(
    mappedCategories.map((category) => [String(category.id), category.name]),
  );
  const userNamesById = new Map();
  backendUsers.forEach((user) => {
    const userId = getUserId(user);
    const displayName = getUserDisplayName(user);
    if (!userId || !displayName) {
      return;
    }
    userNamesById.set(userId, displayName);
    userNamesById.set(userId.toLowerCase(), displayName);
  });
  const productTagsById = buildProductTagsById(backendProducts);
  const mappedProducts = backendProducts
    .map((product, index) =>
      mapBackendProduct(
        product,
        index,
        categoryNamesById,
        productTagsById,
        userNamesById,
      ),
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
  const safePath = String(path || "").startsWith("/")
    ? String(path)
    : `/${String(path || "")}`;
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
      message.trim() ||
        `Backend request failed for ${path} with status ${response.status}.`,
    );
  }

  if (payload && typeof payload === "object" && Array.isArray(payload.data)) {
    return payload.data;
  }

  if (
    payload &&
    typeof payload === "object" &&
    payload.data &&
    typeof payload.data === "object"
  ) {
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
  const name = String(
    user?.name ||
      user?.full_name ||
      user?.fullName ||
      user?.display_name ||
      user?.displayName ||
      "",
  ).trim();
  if (name) {
    return name;
  }
  const firstName = String(user?.first_name || user?.firstName || "").trim();
  const lastName = String(user?.last_name || user?.lastName || "").trim();
  const combinedName = `${firstName} ${lastName}`.trim();
  if (combinedName) {
    return combinedName;
  }
  const username = String(user?.username || "").trim();
  if (username) {
    return username;
  }
  const email = String(user?.email || "")
    .trim()
    .toLowerCase();
  if (email && email.includes("@")) {
    return email.split("@")[0];
  }
  return "";
}

function getUserId(user) {
  return String(
    user?.id || user?.user_id || user?.userId || user?.uuid || user?.uid || "",
  ).trim();
}

function normalizeStock(value) {
  return Math.max(0, Math.floor(toFiniteNumber(value, 0)));
}

function normalizeImageUrl(value, fallback = "") {
  const normalized = String(value || "").trim();
  return normalized || fallback;
}

function normalizeLookupKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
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
    (left, right) =>
      toFiniteNumber(right?.total_sold, 0) -
      toFiniteNumber(left?.total_sold, 0),
  );
  const byRating = [...rows].sort(
    (left, right) =>
      toFiniteNumber(right?.rating, 0) - toFiniteNumber(left?.rating, 0),
  );
  const byCreated = [...rows].sort((left, right) => {
    const leftTime = Date.parse(String(left?.created_at || "")) || 0;
    const rightTime = Date.parse(String(right?.created_at || "")) || 0;
    return rightTime - leftTime;
  });

  const bestsellerIds = new Set(
    bySold
      .slice(0, topCount)
      .map((item) => String(item?.id || ""))
      .filter(Boolean),
  );
  const featuredIds = new Set(
    byRating
      .slice(0, topCount)
      .map((item) => String(item?.id || ""))
      .filter(Boolean),
  );
  const newestIds = new Set(
    byCreated
      .slice(0, topCount)
      .map((item) => String(item?.id || ""))
      .filter(Boolean),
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

function mapBackendProduct(
  product,
  index,
  categoryNamesById,
  productTagsById,
  userNamesById,
) {
  const id = String(product?.id || `product-${index + 1}`);
  const name = String(product?.name || "Product").trim() || "Product";
  const stock = normalizeStock(product?.stock);
  const overrideImage =
    PRODUCT_IMAGE_OVERRIDES_BY_NAME[normalizeLookupKey(name)] || "";
  const baseImage = normalizeImageUrl(
    overrideImage || product?.image_url,
    FALLBACK_PRODUCT_IMAGES[index % FALLBACK_PRODUCT_IMAGES.length],
  );
  const secondaryImage = normalizeImageUrl(
    overrideImage ||
      product?.hover_image ||
      product?.secondary_image_url ||
      product?.secondaryImageUrl ||
      product?.image_url_secondary ||
      product?.image_url_2,
    baseImage,
  );
  const categoryName =
    categoryNamesById.get(String(product?.category_id || "")) || "General";
  const rating = Math.max(0, toFiniteNumber(product?.rating, 4.3));
  const reviewCount = Math.max(
    0,
    Math.floor(toFiniteNumber(product?.total_reviews, 0)),
  );
  const originalPriceValue = toFiniteNumber(product?.original_price, 0);
  const priceValue = Math.max(0, toFiniteNumber(product?.price, 0));
  const tags = [...(productTagsById.get(id) || [])];
  const normalizedInventoryStatus = String(
    product?.inventory_status || "",
  ).toLowerCase();
  const inStock = stock > 0 && !normalizedInventoryStatus.includes("out");
  const ownerId = String(
    product?.user_id ||
      product?.userId ||
      product?.owner_id ||
      product?.ownerId ||
      product?.seller_id ||
      "",
  ).trim();
  const ownerNameFromUsers = ownerId
    ? String(
        userNamesById.get(ownerId) ||
          userNamesById.get(ownerId.toLowerCase()) ||
          "",
      ).trim()
    : "";
  const postedByName =
    String(
      product?.seller_name ||
        product?.sellerName ||
        product?.owner_name ||
        product?.ownerName ||
        product?.seller ||
        ownerNameFromUsers,
    ).trim() || "Marketplace seller";

  return {
    id,
    name,
    description:
      String(product?.description || "").trim() ||
      "Catalog product synced from backend inventory.",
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
  target.splice(
    0,
    target.length,
    ...(Array.isArray(nextValue) ? nextValue : []),
  );
}

function syncObject(target, nextValue) {
  Object.keys(target).forEach((key) => {
    delete target[key];
  });
  Object.assign(
    target,
    nextValue && typeof nextValue === "object" ? nextValue : {},
  );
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
    sync: {
      productsError: "",
      ordersError: "",
    },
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
