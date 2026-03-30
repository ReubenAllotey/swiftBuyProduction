import { adminContent, categories, sellerContent } from "../data.js";
import { icon } from "../icons.js";
import { state } from "../state.js";
import { escapeHtml, formatDate, money } from "../utils.js";

const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&h=800&fit=crop";
const SELLER_PRODUCTS_PAGE_SIZE = 12;

function renderWorkspaceErrorPanel(title, message) {
  const normalizedMessage = String(message || "").trim();
  if (!normalizedMessage) {
    return "";
  }

  return `
    <article class="workspace-panel workspace-empty">
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(normalizedMessage)}</p>
    </article>
  `;
}

export function renderSellerDashboardPage() {
  const products = getSellerProducts();
  const orders = Array.isArray(sellerContent.orders) ? sellerContent.orders : [];
  const sellerEmail = String(state.user?.email || sellerContent.profile?.email || "").trim().toLowerCase();
  const productsError = String(sellerContent.sync?.productsError || "").trim();
  const ordersError = String(sellerContent.sync?.ordersError || "").trim();
  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const averageOrderValue = orders.length ? totalRevenue / orders.length : 0;
  const lowStockCount = products.filter((item) => item.status === "Low stock").length;
  const outOfStockCount = products.filter((item) => item.status === "Out of stock").length;
  const pendingOrders = orders.filter((order) => /pending|processing/i.test(String(order.status || ""))).length;
  const deliveredOrders = orders.filter((order) => /delivered/i.test(String(order.status || ""))).length;

  return renderWorkspacePage({
    scope: "seller",
    current: "dashboard",
    kicker: "Reseller workspace",
    title: "Tracking dashboard",
    description: "Track products and orders from one dashboard with quick actions for daily operations.",
    main: `
      <section class="workspace-stat-grid workspace-stat-grid--four workspace-stat-grid--seller">
        ${[
          {
            label: "Products",
            value: String(products.length),
            delta: `${lowStockCount} low stock | ${outOfStockCount} out`,
            icon: "package",
          },
          {
            label: "Orders",
            value: String(orders.length),
            delta: `${pendingOrders} pending`,
            icon: "bag",
          },
          {
            label: "Delivered",
            value: String(deliveredOrders),
            delta: "Completed orders",
            icon: "check",
          },
          {
            label: "Revenue (latest)",
            value: money(totalRevenue),
            delta: `Avg order ${money(averageOrderValue)}`,
            icon: "creditCard",
          },
        ]
          .map(renderWorkspaceStatCard)
          .join("")}
      </section>
      <section class="workspace-split">
        <article class="workspace-panel">
          <div class="workspace-panel__header">
            <div>
              <h2>Products snapshot</h2>
              <p>Fast scan of inventory health and pricing.</p>
            </div>
            <a href="/seller-products" class="button button--ghost">Manage goods</a>
          </div>
          <div class="workspace-list workspace-list--compact">
            ${products.length
              ? products
                  .slice(0, 5)
                  .map(
                    (product) => `
                      <article class="workspace-line-item">
                        <div>
                          <strong>${escapeHtml(product.name)}</strong>
                          <p>${escapeHtml(product.category)} | ${escapeHtml(product.brand)}</p>
                          <p>Uploaded by ${escapeHtml(product.sellerDisplayName)}</p>
                        </div>
                        <span class="status-pill ${getStatusPillClass(product.status)}">${escapeHtml(product.status)}</span>
                        <strong>${money(product.price)}</strong>
                      </article>
                    `,
                  )
                  .join("")
              : `
                <article class="workspace-empty">
                  <p>${escapeHtml(
                    productsError ||
                      (sellerEmail
                        ? `No backend products are linked to ${sellerEmail} yet. Add your first product to start tracking inventory.`
                        : "No goods listed yet. Add your first product to start tracking inventory."),
                  )}</p>
                </article>
              `}
          </div>
        </article>
        <article class="workspace-panel">
          <div class="workspace-panel__header">
            <div>
              <h2>Recent orders</h2>
              <p>Your latest reseller order activity.</p>
            </div>
            <a href="/seller-orders" class="button button--ghost">View all orders</a>
          </div>
          <div class="workspace-list workspace-list--compact">
            ${(sellerContent.dashboard?.recentOrders || []).length
              ? (sellerContent.dashboard?.recentOrders || [])
                  .slice(0, 5)
                  .map(
                    (order) => `
                      <article class="workspace-order-row">
                        <div>
                          <strong>#${escapeHtml(order.id)}</strong>
                          <p>${escapeHtml(order.customer)}</p>
                        </div>
                        <span class="status-pill ${getStatusPillClass(order.status)}">${escapeHtml(order.status)}</span>
                        <div>
                          <strong>${money(order.total)}</strong>
                          <p>${escapeHtml(formatDate(order.date))}</p>
                        </div>
                        <a href="/order-details/${encodeURIComponent(order.id)}" class="button button--ghost">Open</a>
                      </article>
                    `,
                  )
                  .join("")
              : `
                <article class="workspace-empty">
                  <p>${escapeHtml(
                    ordersError ||
                      (sellerEmail
                        ? `No orders have been matched to products owned by ${sellerEmail} yet.`
                        : "No seller orders are available yet."),
                  )}</p>
                </article>
              `}
          </div>
        </article>
      </section>
    `,
    aside: `
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Operations focus</h2>
            <p>Keep the storefront clean, current, and conversion-ready.</p>
          </div>
          <a href="/add-product" class="button button--ghost">Add goods</a>
        </div>
        <div class="workspace-checklist">
          ${renderWorkspaceChecklistItem("package", `${products.length} active product${products.length === 1 ? "" : "s"} in your catalog.`)}
          ${renderWorkspaceChecklistItem("clock", `${pendingOrders} order${pendingOrders === 1 ? "" : "s"} waiting for action.`)}
          ${renderWorkspaceChecklistItem("check", "Review low-stock items and refresh primary product photos.")}
        </div>
      </section>
    `,
    layoutClass: "workspace-layout--seller-dashboard",
  });
}

export function renderSellerProductsPage() {
  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim();
  const search = query.toLowerCase();
  const status = params.get("status") || "all";
  const sellerEmail = String(state.user?.email || sellerContent.profile?.email || "").trim().toLowerCase();
  const requestedPage = getCurrentPage(params.get("page"));
  const allItems = getSellerProducts();
  const filteredItems = allItems.filter((product) => {
    const haystack = `${product.name} ${product.status} ${product.category} ${product.brand}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesStatus = status === "all" || product.status.toLowerCase().replace(/\s+/g, "-") === status;
    return matchesSearch && matchesStatus;
  });
  const pagination = paginateItems(filteredItems, requestedPage, SELLER_PRODUCTS_PAGE_SIZE);
  const items = pagination.items;
  const rangeStart = pagination.total ? (pagination.page - 1) * SELLER_PRODUCTS_PAGE_SIZE + 1 : 0;
  const rangeEnd = pagination.total ? rangeStart + items.length - 1 : 0;
  const hasActiveFilters = Boolean(search) || status !== "all";
  const productsError = String(sellerContent.sync?.productsError || "").trim();

  return renderWorkspacePage({
    scope: "seller",
    current: "products",
    kicker: "Reseller workspace",
    title: "Manage goods",
    description: "Search goods, review live inventory, and keep your listing pipeline tidy.",
    main: `
      ${renderWorkspaceToolbar({
        route: "/seller-products",
        placeholder: "Search products...",
        query,
        selectName: "status",
        selectValue: status,
        selectOptions: [
          ["all", "All status"],
          ["in-stock", "In stock"],
          ["low-stock", "Low stock"],
          ["out-of-stock", "Out of stock"],
          ["pre-order", "Pre-order"],
        ],
        ctaHref: "/add-product",
        ctaLabel: "Add goods",
      })}
      ${renderWorkspaceErrorPanel("Seller products could not be fully loaded", productsError)}
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Products list</h2>
            <p>
              Showing ${rangeStart}${rangeEnd ? `-${rangeEnd}` : ""} of ${pagination.total} matching product${pagination.total === 1 ? "" : "s"}.
              ${hasActiveFilters ? ` Filtered from ${allItems.length} total.` : ""}
              ${pagination.totalPages > 1 ? ` Page ${pagination.page} of ${pagination.totalPages}.` : ""}
            </p>
          </div>
          ${
            hasActiveFilters
              ? '<a href="/seller-products" class="button button--ghost">Clear filters</a>'
              : ""
          }
        </div>
      </section>
      <section class="workspace-list workspace-list--seller-products">
        ${
          items.length
            ? items
                .map(
                  (product) => `
                    <article class="workspace-product-card">
                      <img src="${product.image}" alt="${escapeHtml(product.name)}" />
                      <div class="workspace-product-card__body">
                        <div class="workspace-stack workspace-stack--tight">
                          <div>
                            <h2>${escapeHtml(product.name)}</h2>
                            <p>${escapeHtml(product.category)} | ${escapeHtml(product.brand)}</p>
                          </div>
                          <p>Uploaded by ${escapeHtml(product.sellerDisplayName)}</p>
                          <p>${escapeHtml(product.description)}</p>
                          <p>${escapeHtml(product.stockLabel)}</p>
                        </div>
                        <strong>${money(product.price)}</strong>
                        <span class="status-pill ${getStatusPillClass(product.status)}">${escapeHtml(product.status)}</span>
                        <div class="workspace-actions">
                          <a href="/edit-product/${encodeURIComponent(product.id)}" class="button button--ghost">Edit</a>
                          <button
                            type="button"
                            class="button button--ghost"
                            data-action="delete-seller-product"
                            data-product-id="${escapeHtml(product.id)}"
                            data-product-source="${escapeHtml(product.source || "")}"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  `,
                )
                .join("")
            : `
              <article class="workspace-panel workspace-empty">
                <h2>${allItems.length ? "No products found" : "No seller products yet"}</h2>
                <p>${escapeHtml(
                  allItems.length
                    ? "No products matched your current search and status filters."
                    : sellerEmail
                      ? `No backend products are currently linked to ${sellerEmail}. Add a product with this account to start your seller catalog.`
                      : "No seller products are available for this account yet.",
                )}</p>
                ${
                  hasActiveFilters
                    ? '<a href="/seller-products" class="button button--ghost">Clear filters</a>'
                    : '<a href="/add-product" class="button button--primary">Add goods</a>'
                }
              </article>
            `
        }
      </section>
      ${renderWorkspacePagination("/seller-products", params, pagination.page, pagination.totalPages)}
    `,
    aside: `
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Inventory focus</h2>
            <p>Keep an eye on what needs attention next.</p>
          </div>
        </div>
        <div class="workspace-checklist">
          ${renderWorkspaceChecklistItem("package", `${items.length} product${items.length === 1 ? "" : "s"} shown on this page.`)}
          ${renderWorkspaceChecklistItem("clock", `${filteredItems.filter((item) => item.status === "Low stock").length} item${filteredItems.filter((item) => item.status === "Low stock").length === 1 ? "" : "s"} low on stock in current results.`)}
          ${renderWorkspaceChecklistItem("sparkles", "Open Edit to refine pricing, status, and presentation details.")}
        </div>
      </section>
    `,
  });
}

export function renderEditProductPage(productId) {
  const product = getSellerProductById(productId);

  if (!product) {
    return renderWorkspacePage({
      scope: "seller",
      current: "products",
      kicker: "Seller workspace",
      title: "Product not found",
      description: "The requested product is not available in this mock seller workspace.",
      main: `
        <section class="workspace-panel workspace-empty">
          <h2>That listing could not be loaded.</h2>
          <p>Return to the products page and choose another item to edit.</p>
          <div class="button-row">
            <a href="/seller-products" class="button button--primary">Back to products</a>
          </div>
        </section>
      `,
    });
  }

  return renderWorkspacePage({
    scope: "seller",
    current: "products",
    kicker: "Seller workspace",
    title: "Edit product",
    description: "Update the listing details, validate the form, and save your mock product changes.",
    main: `
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>${escapeHtml(product.name)}</h2>
            <p>Product ID: ${escapeHtml(product.id)}</p>
          </div>
          <span class="status-pill ${getStatusPillClass(product.status)}">${escapeHtml(product.status)}</span>
        </div>
        <form data-form="edit-product" data-product-id="${escapeHtml(product.id)}" class="form-grid listing-form">
          <label class="form-field form-field--wide">
            <span>Product name</span>
            <input type="text" name="name" value="${escapeHtml(product.name)}" required />
          </label>
          <label class="form-field">
            <span>Price</span>
            <input type="number" name="price" min="0.01" step="0.01" value="${product.price}" required />
          </label>
          <label class="form-field">
            <span>Original price</span>
            <input
              type="number"
              name="originalPrice"
              min="0.01"
              step="0.01"
              value="${product.originalPrice ? product.originalPrice : ""}"
            />
          </label>
          <label class="form-field">
            <span>Category</span>
            <select name="category" required>
              ${categories
                .map(
                  (category) => `
                    <option value="${escapeHtml(category.name)}" ${product.category === category.name ? "selected" : ""}>
                      ${escapeHtml(category.name)}
                    </option>
                  `,
                )
                .join("")}
            </select>
          </label>
          <label class="form-field">
            <span>Brand</span>
            <input type="text" name="brand" value="${escapeHtml(product.brand)}" required />
          </label>
          <label class="form-field">
            <span>Stock</span>
            <input type="number" name="stock" min="0" step="1" value="${product.stock}" required />
          </label>
          <label class="form-field">
            <span>Inventory status</span>
            <select name="inventoryStatus">
              ${["In stock", "Low stock", "Out of stock", "Pre-order"]
                .map(
                  (option) => `
                    <option value="${option}" ${product.inventoryStatus === option ? "selected" : ""}>${option}</option>
                  `,
                )
                .join("")}
            </select>
          </label>
          <label class="form-field">
            <span>Image URL</span>
            <input type="url" name="imageUrl" value="${escapeHtml(product.image)}" />
          </label>
          <label class="form-field">
            <span>Secondary image URL</span>
            <input type="url" name="secondaryImageUrl" value="${escapeHtml(product.secondaryImage)}" />
          </label>
          <label class="form-field form-field--wide">
            <span>Secondary image preview (hover image)</span>
            <div class="listing-upload-preview-shell">
              <img
                class="listing-upload-preview"
                data-secondary-url-preview
                data-original-src="${escapeHtml(product.secondaryImage || "")}"
                ${product.secondaryImage ? `src="${escapeHtml(product.secondaryImage)}"` : "hidden"}
                alt="${escapeHtml(product.name)} secondary preview"
              />
              <div class="listing-upload-placeholder">
                <span class="listing-upload-placeholder__icon">${icon("package")}</span>
                <strong>Hover image preview</strong>
                <p>This image appears when users hover the product card.</p>
              </div>
            </div>
            <small class="listing-upload-help">Update the secondary image URL to preview the hover image.</small>
          </label>
          <label class="form-field form-field--wide">
            <span>Upload secondary image from phone or computer</span>
            <div class="listing-upload-shell">
              <div class="listing-upload-picker">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  data-product-image-picker="secondary"
                />
              </div>
              <input type="hidden" name="uploadedSecondaryImageDataUrl" value="" />
            </div>
            <small class="listing-upload-help">Use this for the hover image shown on product cards.</small>
          </label>
          <label class="form-field form-field--wide">
            <span>Upload image from phone or computer</span>
            <div class="listing-upload-shell">
              <div class="listing-upload-picker">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  data-product-image-picker="primary"
                />
              </div>
              <input type="hidden" name="uploadedImageDataUrl" value="" />
              <div class="listing-upload-preview-shell">
                <img
                  class="listing-upload-preview"
                  data-upload-preview
                  data-original-src="${escapeHtml(product.image)}"
                  src="${escapeHtml(product.image)}"
                  alt="${escapeHtml(product.name)} preview"
                />
                <div class="listing-upload-placeholder">
                  <span class="listing-upload-placeholder__icon">${icon("package")}</span>
                  <strong>Product image preview</strong>
                  <p>Choose a local image to replace the current product photo.</p>
                </div>
              </div>
            </div>
            <small class="listing-upload-help">Choose a local image to replace the current product photo.</small>
          </label>
          <label class="form-field form-field--wide">
            <span>Short description</span>
            <textarea name="description" rows="6" minlength="20" required>${escapeHtml(product.description)}</textarea>
          </label>
          <div class="button-row">
            <button type="submit" class="button button--primary">Save product</button>
            <a href="/seller-products" class="button button--ghost">Back to products</a>
          </div>
        </form>
      </section>
    `,
    aside: `
      <section class="workspace-panel">
        <div class="workspace-stack">
          <img class="workspace-media-preview" src="${product.image}" alt="${escapeHtml(product.name)}" />
          <div class="workspace-stack workspace-stack--tight">
            <h2>Listing snapshot</h2>
            <p>${escapeHtml(product.description)}</p>
            <div class="workspace-detail-list">
              ${renderDetailItem("Uploaded by", product.sellerDisplayName)}
              ${renderDetailItem("Brand", product.brand)}
              ${renderDetailItem("Category", product.category)}
              ${renderDetailItem("Stock", String(product.stock))}
              ${renderDetailItem("Status", product.inventoryStatus)}
              ${renderDetailItem("Current price", money(product.price))}
            </div>
          </div>
        </div>
      </section>
    `,
  });
}

export function renderSellerOrdersPage() {
  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim();
  const search = query.toLowerCase();
  const status = params.get("status") || "all";
  const sellerEmail = String(state.user?.email || sellerContent.profile?.email || "").trim().toLowerCase();
  const ordersError = String(sellerContent.sync?.ordersError || "").trim();
  const orders = sellerContent.orders.filter((order) => {
    const haystack = `${order.id} ${order.customer} ${order.productName} ${order.email || ""}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesStatus = status === "all" || normalizeWorkspaceOrderStatus(order.status) === status;
    return matchesSearch && matchesStatus;
  });

  return renderWorkspacePage({
    scope: "seller",
    current: "orders",
    kicker: "Seller workspace",
    title: "Seller orders",
    description: "Review incoming orders, filter by status, and open dedicated order detail pages.",
    main: `
      ${renderWorkspaceToolbar({
        route: "/seller-orders",
        placeholder: "Search order ID or customer...",
        query,
        selectName: "status",
        selectValue: status,
        selectOptions: [
          ["all", "All status"],
          ["pending", "Pending"],
          ["shipped", "Shipped"],
          ["delivered", "Delivered"],
        ],
      })}
      ${renderWorkspaceErrorPanel("Seller orders could not be fully loaded", ordersError)}
      <section class="workspace-list">
        ${
          orders.length
            ? orders
                .map(
                  (order) => `
                    <article class="workspace-order-card">
                      <div class="workspace-order-card__head">
                        <div>
                          <strong>#${escapeHtml(order.id)}</strong>
                          <p>${escapeHtml(formatDate(order.date))}</p>
                        </div>
                        <span class="status-pill ${getStatusPillClass(order.status)}">${escapeHtml(order.status)}</span>
                      </div>
                      <div class="workspace-order-card__body">
                        <div>
                          <h2>${escapeHtml(order.productName)}</h2>
                          <p>${escapeHtml(order.customer)}</p>
                          <p>${escapeHtml(order.paymentMethod || "Payment details available on the order page.")}</p>
                        </div>
                        <div>
                          <strong>Qty ${order.quantity}</strong>
                          <p>Total ${money(order.total)}</p>
                        </div>
                      </div>
                      <div class="workspace-actions">
                        <a href="/order-details/${encodeURIComponent(order.id)}" class="button button--ghost">View details</a>
                      </div>
                    </article>
                  `,
                )
                .join("")
            : `
              <article class="workspace-panel workspace-empty">
                <h2>No seller orders yet</h2>
                <p>${escapeHtml(
                  sellerEmail
                    ? `No backend orders have been matched to products owned by ${sellerEmail} yet. If you expected orders here, sign in with the seller account that created the listings or add products with this account first.`
                    : "Incoming orders for your products will appear here once the product ownership and checkout sync match your seller account.",
                )}</p>
              </article>
            `
        }
      </section>
    `,
  });
}

export function renderOrderDetailsPage(orderId) {
  const orderContext = getOrderContext(orderId);

  if (!orderContext) {
    return renderWorkspacePage({
      scope: "seller",
      current: "orders",
      kicker: "Seller workspace",
      title: "Order not found",
      description: "The requested order is not available in the current mock workspace.",
      main: `
        <section class="workspace-panel workspace-empty">
          <h2>That order could not be loaded.</h2>
          <p>Return to the orders page and pick another order to inspect.</p>
          <div class="button-row">
            <a href="/seller-orders" class="button button--primary">Back to orders</a>
          </div>
        </section>
      `,
    });
  }

  const { order, scope } = orderContext;
  const lineItems = order.items?.length
    ? order.items
    : [
        {
          name: order.productName || "Marketplace item",
          quantity: order.quantity || order.itemsCount || 1,
          price: order.total || 0,
          sku: order.sku || "MOCK-LINE-01",
        },
      ];
  const orderDate = order.date ? formatDate(order.date) : "Recently placed";
  const customer = order.customer || "Marketplace customer";
  const customerEmail = order.email || "customer@swiftbuy.demo";
  const shippingAddress = order.shippingAddress || "Address details are mocked for this screen.";
  const paymentMethod = order.paymentMethod || "Card payment";
  const trackingNumber = order.trackingNumber || "Tracking will be assigned after fulfillment.";
  const subtotal =
    typeof order.subtotal === "number"
      ? order.subtotal
      : lineItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
  const shippingFee =
    typeof order.shippingFee === "number" ? order.shippingFee : Math.max(0, Number(order.total || 0) - subtotal);
  const total = typeof order.total === "number" ? order.total : subtotal + shippingFee;
  const timeline = order.timeline?.length
    ? order.timeline
    : [
        { title: "Order created", meta: orderDate },
        { title: "Payment captured", meta: paymentMethod },
        { title: "Status update", meta: order.status || "Pending" },
      ];
  const backHref = scope === "admin" ? "/admin-orders" : "/seller-orders";
  const backLabel = scope === "admin" ? "Back to admin orders" : "Back to seller orders";

  return renderWorkspacePage({
    scope: scope === "admin" ? "admin" : "seller",
    current: "orders",
    kicker: scope === "admin" ? "Admin workspace" : "Seller workspace",
    title: `Order details: #${order.id}`,
    description: "Inspect customer, fulfillment, and line-item data from the mock order record.",
    main: `
      <section class="workspace-stat-grid workspace-stat-grid--four workspace-stat-grid--order-details">
        ${[
          { label: "Status", value: order.status || "Pending", delta: "Current fulfillment state", icon: "bag" },
          { label: "Items", value: String(order.itemsCount || order.quantity || lineItems.length), delta: "Total units in the order", icon: "package" },
          { label: "Customer", value: customer, delta: customerEmail, icon: "user" },
          { label: "Total", value: money(total), delta: orderDate, icon: "creditCard" },
        ]
          .map(renderWorkspaceStatCard)
          .join("")}
      </section>
      <section class="workspace-split">
        <article class="workspace-panel">
          <div class="workspace-panel__header">
            <div>
              <h2>Order summary</h2>
              <p>Quick reference details for processing and support.</p>
            </div>
          </div>
          <div class="workspace-detail-list">
            ${renderDetailItem("Customer", customer)}
            ${renderDetailItem("Email", customerEmail)}
            ${renderDetailItem("Payment", paymentMethod)}
            ${renderDetailItem("Tracking", trackingNumber)}
            ${renderDetailItem("Shipping address", shippingAddress)}
            ${renderDetailItem("Notes", order.note || "No special notes on this order.")}
          </div>
        </article>
        <article class="workspace-panel">
          <div class="workspace-panel__header">
            <div>
              <h2>Timeline</h2>
              <p>Status checkpoints captured in the mock feed.</p>
            </div>
          </div>
          <div class="workspace-list workspace-list--compact">
            ${timeline
              .map(
                (item) => `
                  <article class="workspace-activity-row">
                    <span class="workspace-activity-row__icon">${icon("clock")}</span>
                    <div>
                      <strong>${escapeHtml(item.title)}</strong>
                      <p>${escapeHtml(item.meta)}</p>
                    </div>
                  </article>
                `,
              )
              .join("")}
          </div>
        </article>
      </section>
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Line items</h2>
            <p>Products and quantities included in this order.</p>
          </div>
        </div>
        <div class="workspace-list workspace-list--compact">
          ${lineItems
            .map(
              (item) => `
                <article class="workspace-line-item">
                  <div>
                    <strong>${escapeHtml(item.name)}</strong>
                    <p>SKU: ${escapeHtml(item.sku || "MOCK-SKU")}</p>
                  </div>
                  <div>
                    <strong>Qty ${item.quantity || 1}</strong>
                    <p>${money(Number(item.price || 0))} each</p>
                  </div>
                  <strong>${money(Number(item.price || 0) * Number(item.quantity || 1))}</strong>
                </article>
              `,
            )
            .join("")}
        </div>
      </section>
    `,
    aside: `
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Financials</h2>
            <p>Breakdown for the mock order record.</p>
          </div>
        </div>
        <div class="workspace-detail-list">
          ${renderDetailItem("Subtotal", money(subtotal))}
          ${renderDetailItem("Shipping", money(shippingFee))}
          ${renderDetailItem("Total", money(total))}
        </div>
        <div class="button-row workspace-order-details__back">
          <a href="${backHref}" class="button button--primary">${backLabel}</a>
        </div>
      </section>
    `,
    layoutClass: "workspace-layout--order-details",
  });
}

export function renderSellerAnalyticsPage() {
  const analytics = sellerContent.analytics;
  const maxBarValue = Math.max(...analytics.revenueMonths.map((item) => item.value), 1);
  const totalRevenue = analytics.revenueMonths.reduce((sum, item) => sum + item.value, 0);
  const latestMonth = analytics.revenueMonths[analytics.revenueMonths.length - 1] || { label: "Latest", value: 0 };
  const previousMonth = analytics.revenueMonths[analytics.revenueMonths.length - 2] || null;
  const averageRevenue = analytics.revenueMonths.length ? totalRevenue / analytics.revenueMonths.length : 0;
  const monthOverMonthLift = previousMonth
    ? ((latestMonth.value - previousMonth.value) / previousMonth.value) * 100
    : 0;
  const revenueTicks = [1, 0.75, 0.5, 0.25, 0].map((step) => ({
    value: maxBarValue * step,
    label: money(maxBarValue * step),
  }));
  const channelMix = analytics.channelMix.map((item, index) => ({
    ...item,
    numericValue: parsePercentageValue(item.value),
    color: ANALYTICS_SERIES_COLORS[index % ANALYTICS_SERIES_COLORS.length],
  }));
  const topChannel = channelMix[0] || { label: "No data", value: "0%", detail: "Waiting for acquisition data." };
  const channelGradient = buildAnalyticsPieGradient(channelMix);
  const maxTopUnits = Math.max(...analytics.topProducts.map((item) => Number(item.units) || 0), 1);

  return renderWorkspacePage({
    scope: "seller",
    current: "analytics",
    kicker: "Seller workspace",
    title: "Seller analytics",
    description: "Review revenue momentum, top products, and the channels driving the mock store forward.",
    main: `
      <section class="workspace-stat-grid workspace-stat-grid--four">
        ${analytics.stats.map(renderWorkspaceStatCard).join("")}
      </section>
      <section class="workspace-split">
        <article class="workspace-panel">
          <div class="workspace-panel__header">
            <div>
              <h2>Revenue trend</h2>
              <p>Last six months of store revenue.</p>
            </div>
            <strong>${money(totalRevenue)}</strong>
          </div>
          <div class="analytics-histogram">
            <div class="analytics-histogram__axis">
              ${revenueTicks
                .map(
                  (tick) => `
                    <span>${escapeHtml(tick.label)}</span>
                  `,
                )
                .join("")}
            </div>
            <div class="analytics-histogram__plot">
              <div class="analytics-histogram__grid">
                ${revenueTicks
                  .slice(0, -1)
                  .map(() => `<span></span>`)
                  .join("")}
              </div>
              <div class="analytics-histogram__bars">
                ${analytics.revenueMonths
                  .map((item, index) => {
                    const height = Math.max(14, Math.round((item.value / maxBarValue) * 100));
                    const highlighted = index === analytics.revenueMonths.length - 1;

                    return `
                      <article class="analytics-histogram__column ${highlighted ? "is-highlighted" : ""}">
                        <span class="analytics-histogram__value">${escapeHtml(money(item.value))}</span>
                        <div class="analytics-histogram__track">
                          <span style="height:${height}%"></span>
                        </div>
                        <strong class="analytics-histogram__label">${escapeHtml(item.label)}</strong>
                      </article>
                    `;
                  })
                  .join("")}
              </div>
            </div>
          </div>
          <div class="analytics-summary-grid">
            <article class="analytics-summary-card">
              <span>Best month</span>
              <strong>${escapeHtml(latestMonth.label)}</strong>
              <p>${money(latestMonth.value)}</p>
            </article>
            <article class="analytics-summary-card">
              <span>Monthly average</span>
              <strong>${money(averageRevenue)}</strong>
              <p>Across ${analytics.revenueMonths.length} months</p>
            </article>
            <article class="analytics-summary-card">
              <span>Month-over-month</span>
              <strong>${monthOverMonthLift >= 0 ? "+" : ""}${monthOverMonthLift.toFixed(1)}%</strong>
              <p>${previousMonth ? `${previousMonth.label} to ${latestMonth.label}` : "Latest available"}</p>
            </article>
          </div>
        </article>
        <article class="workspace-panel">
          <div class="workspace-panel__header">
            <div>
              <h2>Channel mix</h2>
              <p>Where shoppers are discovering the store.</p>
            </div>
          </div>
          <div class="analytics-mix-layout">
            <div class="analytics-pie-panel">
              <div class="analytics-pie" style="background:${channelGradient}">
                <div class="analytics-pie__center">
                  <strong>${escapeHtml(topChannel.value)}</strong>
                  <span>${escapeHtml(topChannel.label)}</span>
                </div>
              </div>
              <p class="analytics-pie-note">${escapeHtml(topChannel.detail)}</p>
            </div>
            <div class="analytics-legend">
              ${channelMix
                .map(
                  (item) => `
                    <article class="analytics-legend-card">
                      <div class="analytics-legend-card__head">
                        <span class="analytics-legend-card__swatch" style="background:${item.color}"></span>
                        <strong>${escapeHtml(item.label)}</strong>
                        <span>${escapeHtml(item.value)}</span>
                      </div>
                      <div class="analytics-legend-card__bar">
                        <span style="width:${item.numericValue}%; background:${item.color}"></span>
                      </div>
                      <p>${escapeHtml(item.detail)}</p>
                    </article>
                  `,
                )
                .join("")}
            </div>
          </div>
        </article>
      </section>
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Top products</h2>
            <p>Best-performing listings in the current mock feed.</p>
          </div>
          <a href="/seller-products" class="button button--ghost">Manage products</a>
        </div>
        <div class="analytics-product-list">
          ${analytics.topProducts
            .map((item) => {
              const units = Number(item.units) || 0;
              const share = Math.max(18, Math.round((units / maxTopUnits) * 100));

              return `
                <article class="analytics-product-card">
                  <div class="analytics-product-card__head">
                    <div>
                      <h2>${escapeHtml(item.name)}</h2>
                      <p>${escapeHtml(item.category)}</p>
                    </div>
                    <a href="/edit-product/${encodeURIComponent(item.id)}" class="button button--ghost">Open</a>
                  </div>
                  <div class="analytics-product-card__meta">
                    <div>
                      <strong>${escapeHtml(item.units)}</strong>
                      <span>Units sold</span>
                    </div>
                    <div>
                      <strong>${escapeHtml(item.revenue)}</strong>
                      <span>Revenue</span>
                    </div>
                  </div>
                  <div class="analytics-product-card__bar">
                    <span style="width:${share}%"></span>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      </section>
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Acquisition breakdown</h2>
            <p>Simple visual comparisons for your strongest growth levers.</p>
          </div>
        </div>
        <div class="analytics-channel-grid">
          ${channelMix
            .map(
              (item) => `
                <article class="analytics-channel-card">
                  <span class="analytics-channel-card__swatch" style="background:${item.color}"></span>
                  <strong>${escapeHtml(item.value)}</strong>
                  <h3>${escapeHtml(item.label)}</h3>
                  <p>${escapeHtml(item.detail)}</p>
                </article>
              `,
            )
            .join("")}
        </div>
      </section>
    `,
    aside: `
      <section class="workspace-panel workspace-panel--accent">
        <span class="promo-chip">Performance pulse</span>
        <h2>${escapeHtml(analytics.highlight.title)}</h2>
        <p>${escapeHtml(analytics.highlight.description)}</p>
      </section>
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Next steps</h2>
            <p>Recommended mock actions for the seller.</p>
          </div>
        </div>
        <div class="workspace-checklist">
          ${analytics.nextSteps
            .map((item) => renderWorkspaceChecklistItem(item.icon, item.text))
            .join("")}
        </div>
      </section>
    `,
  });
}

export function renderSellerSettingsPage() {
  const settings = sellerContent.settings;

  return renderWorkspacePage({
    scope: "seller",
    current: "settings",
    kicker: "Seller workspace",
    title: "Seller settings",
    description: "Tune payout, shipping, and notification preferences for the mock store control panel.",
    main: `
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Operational settings</h2>
            <p>All fields validate before the form can be submitted.</p>
          </div>
        </div>
        <form data-form="seller-settings" class="form-grid">
          <label class="form-field">
            <span>Support email</span>
            <input type="email" name="storeEmail" value="${escapeHtml(settings.storeEmail)}" required />
          </label>
          <label class="form-field">
            <span>Support phone</span>
            <input type="tel" name="supportPhone" value="${escapeHtml(settings.supportPhone)}" required />
          </label>
          <label class="form-field">
            <span>Currency</span>
            <select name="currency" required>
              ${["GHS", "USD", "EUR", "GBP"]
                .map(
                  (option) => `
                    <option value="${option}" ${settings.currency === option ? "selected" : ""}>${option}</option>
                  `,
                )
                .join("")}
            </select>
          </label>
          <label class="form-field">
            <span>Payout schedule</span>
            <select name="payoutSchedule" required>
              ${["Weekly", "Bi-weekly", "Monthly"]
                .map(
                  (option) => `
                    <option value="${option}" ${settings.payoutSchedule === option ? "selected" : ""}>${option}</option>
                  `,
                )
                .join("")}
            </select>
          </label>
          <label class="form-field">
            <span>Shipping lead time</span>
            <select name="shippingLeadTime" required>
              ${["Same day", "1-2 business days", "3-5 business days"]
                .map(
                  (option) => `
                    <option value="${option}" ${settings.shippingLeadTime === option ? "selected" : ""}>${option}</option>
                  `,
                )
                .join("")}
            </select>
          </label>
          <label class="form-field">
            <span>Return window (days)</span>
            <input type="number" name="returnWindow" min="7" max="60" step="1" value="${settings.returnWindow}" required />
          </label>
          <label class="form-field">
            <span>Order alerts</span>
            <select name="orderAlerts" required>
              ${["Enabled", "Disabled"]
                .map(
                  (option) => `
                    <option value="${option}" ${settings.orderAlerts === option ? "selected" : ""}>${option}</option>
                  `,
                )
                .join("")}
            </select>
          </label>
          <label class="form-field">
            <span>Low stock alerts</span>
            <select name="lowStockAlerts" required>
              ${["Enabled", "Disabled"]
                .map(
                  (option) => `
                    <option value="${option}" ${settings.lowStockAlerts === option ? "selected" : ""}>${option}</option>
                  `,
                )
                .join("")}
            </select>
          </label>
          <label class="form-field">
            <span>Marketing emails</span>
            <select name="marketingEmails" required>
              ${["Weekly digest", "Major launches only", "Off"]
                .map(
                  (option) => `
                    <option value="${option}" ${settings.marketingEmails === option ? "selected" : ""}>${option}</option>
                  `,
                )
                .join("")}
            </select>
          </label>
          <label class="form-field">
            <span>Vacation mode</span>
            <select name="vacationMode" required>
              ${["Off", "On"]
                .map(
                  (option) => `
                    <option value="${option}" ${settings.vacationMode === option ? "selected" : ""}>${option}</option>
                  `,
                )
                .join("")}
            </select>
          </label>
          <div class="button-row">
            <button type="submit" class="button button--primary">Save settings</button>
          </div>
        </form>
      </section>
    `,
    aside: `
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Current defaults</h2>
            <p>Reference values used in the mock seller workspace.</p>
          </div>
        </div>
        <div class="workspace-detail-list">
          ${renderDetailItem("Store email", settings.storeEmail)}
          ${renderDetailItem("Payout schedule", settings.payoutSchedule)}
          ${renderDetailItem("Lead time", settings.shippingLeadTime)}
          ${renderDetailItem("Return window", `${settings.returnWindow} days`)}
        </div>
      </section>
    `,
  });
}

export function renderSellerNotificationsPage() {
  const params = new URLSearchParams(window.location.search);
  const search = (params.get("q") || "").trim().toLowerCase();
  const stateFilter = params.get("state") || "all";
  const items = sellerContent.notifications.filter((item) => {
    const haystack = `${item.title} ${item.message} ${item.category}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesState = stateFilter === "all" || (stateFilter === "unread" ? item.unread : !item.unread);
    return matchesSearch && matchesState;
  });
  const unreadCount = sellerContent.notifications.filter((item) => item.unread).length;

  return renderWorkspacePage({
    scope: "seller",
    current: "notifications",
    kicker: "Seller workspace",
    title: "Seller notifications",
    description: "Track alerts, announcements, and store updates from one seller inbox.",
    main: `
      ${renderWorkspaceToolbar({
        route: "/seller-notifications",
        placeholder: "Search notifications...",
        query: search,
        selectName: "state",
        selectValue: stateFilter,
        selectOptions: [
          ["all", "All notifications"],
          ["unread", "Unread"],
          ["read", "Read"],
        ],
      })}
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Inbox</h2>
            <p>${unreadCount} unread notification${unreadCount === 1 ? "" : "s"} in the mock feed.</p>
          </div>
          <button type="button" class="button button--ghost" data-action="mark-seller-notifications-read">Mark all read</button>
        </div>
        <div class="workspace-list workspace-list--compact">
          ${items
            .map(
              (item) => `
                <article class="workspace-notification-card ${item.unread ? "is-unread" : ""}">
                  <div class="workspace-notification-card__meta">
                    <span class="status-pill ${item.unread ? "status-pill--processing" : "status-pill--delivered"}">${item.unread ? "Unread" : "Read"}</span>
                    <span>${escapeHtml(item.category)}</span>
                    <span>${escapeHtml(item.time)}</span>
                  </div>
                  <div class="workspace-stack workspace-stack--tight">
                    <h2>${escapeHtml(item.title)}</h2>
                    <p>${escapeHtml(item.message)}</p>
                  </div>
                  <div class="workspace-actions">
                    <a href="${item.href}" class="button button--ghost">${escapeHtml(item.ctaLabel)}</a>
                    ${
                      item.unread
                        ? `
                          <button
                            type="button"
                            class="button button--ghost"
                            data-action="mark-seller-notification-read"
                            data-notification-id="${escapeHtml(item.id)}"
                          >
                            Mark read
                          </button>
                        `
                        : ""
                    }
                  </div>
                </article>
              `,
            )
            .join("")}
        </div>
      </section>
    `,
    aside: `
      <section class="workspace-panel workspace-panel--accent">
        <span class="promo-chip">Notifications</span>
        <h2>Stay ahead of store issues</h2>
        <p>Review unread alerts daily so stock, shipping, and message queues never drift too far.</p>
      </section>
    `,
  });
}

export function renderSellerProfilePage() {
  const profile = sellerContent.profile;

  return renderWorkspacePage({
    scope: "seller",
    current: "profile",
    kicker: "Seller workspace",
    title: "Seller profile",
    description: "Update store identity details and validate the profile form before saving.",
    main: `
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>${escapeHtml(profile.badge)}</h2>
            <p>Seller identity and storefront details.</p>
          </div>
        </div>
        <form data-form="seller-profile" class="form-grid">
          <label class="form-field">
            <span>Seller name</span>
            <input type="text" name="sellerName" value="${escapeHtml(profile.sellerName)}" minlength="2" required />
          </label>
          <label class="form-field">
            <span>Email address</span>
            <input type="email" name="email" value="${escapeHtml(profile.email)}" required />
          </label>
          <label class="form-field">
            <span>Store name</span>
            <input type="text" name="storeName" value="${escapeHtml(profile.storeName)}" minlength="2" required />
          </label>
          <label class="form-field">
            <span>Phone number</span>
            <input type="tel" name="phone" value="${escapeHtml(profile.phone)}" required />
          </label>
          <div class="button-row">
            <button type="submit" class="button button--primary">Save changes</button>
          </div>
        </form>
      </section>
    `,
  });
}

export function renderAdminDashboardPage() {
  const dashboard = adminContent.dashboard;
  const maxBarValue = Math.max(...dashboard.salesMonths.map((item) => item.value), 1);

  return renderWorkspacePage({
    scope: "admin",
    current: "dashboard",
    kicker: "Admin workspace",
    title: "Admin dashboard",
    description: "Monitor marketplace activity, revenue movement, and recent operational signals from one place.",
    main: `
      <section class="workspace-stat-grid workspace-stat-grid--four">
        ${dashboard.stats.map(renderWorkspaceStatCard).join("")}
      </section>
      <section class="workspace-split">
        <article class="workspace-panel">
          <div class="workspace-panel__header">
            <div>
              <h2>Sales chart</h2>
              <p>Last six months performance</p>
            </div>
            <strong>$42,000</strong>
          </div>
          <div class="workspace-chart">
            ${dashboard.salesMonths
              .map(
                (item) => `
                  <div class="workspace-chart__item">
                    <div class="workspace-chart__bar">
                      <span style="height:${Math.max(18, Math.round((item.value / maxBarValue) * 100))}%"></span>
                    </div>
                    <strong>${escapeHtml(item.label)}</strong>
                  </div>
                `,
              )
              .join("")}
          </div>
        </article>
        <article class="workspace-panel">
          <div class="workspace-panel__header">
            <div>
              <h2>Recent activity</h2>
              <p>Marketplace updates and alerts</p>
            </div>
          </div>
          <div class="workspace-list workspace-list--compact">
            ${dashboard.recentActivity
              .map(
                (item) => `
                  <article class="workspace-activity-row">
                    <span class="workspace-activity-row__icon">${icon("sparkles")}</span>
                    <div>
                      <strong>${escapeHtml(item.title)}</strong>
                      <p>${escapeHtml(item.meta)}</p>
                    </div>
                  </article>
                `,
              )
              .join("")}
          </div>
        </article>
      </section>
      <section class="workspace-panel">
        <div class="workspace-panel__header">
          <div>
            <h2>Recent orders</h2>
            <p>Fast scan of high-value transactions</p>
          </div>
          <a href="/admin-orders" class="button button--ghost">View all</a>
        </div>
        <div class="workspace-table">
          ${dashboard.recentOrders
            .map(
              (item) => `
                <div class="workspace-table__row">
                  <span>${escapeHtml(item.id)}</span>
                  <strong>${escapeHtml(item.amount)}</strong>
                  <span class="status-pill ${getStatusPillClass(item.status)}">${escapeHtml(item.status)}</span>
                </div>
              `,
            )
            .join("")}
        </div>
      </section>
    `,
  });
}

export function renderAdminProductsPage() {
  const params = new URLSearchParams(window.location.search);
  const search = (params.get("q") || "").trim().toLowerCase();
  const status = params.get("status") || "all";
  const items = adminContent.products.filter((item) => {
    const matchesSearch = !search || `${item.name} ${item.seller}`.toLowerCase().includes(search);
    const matchesStatus = status === "all" || item.status.toLowerCase().replace(/\s+/g, "-") === status;
    return matchesSearch && matchesStatus;
  });

  return renderWorkspacePage({
    scope: "admin",
    current: "products",
    kicker: "Admin workspace",
    title: "Manage products",
    description: "Search by product or seller, filter by stock state, and trigger product actions from the admin list.",
    main: `
      ${renderWorkspaceToolbar({
        route: "/admin-products",
        placeholder: "Search by name or seller...",
        query: search,
        selectName: "status",
        selectValue: status,
        selectOptions: [
          ["all", "All status"],
          ["active", "Active"],
          ["low-stock", "Low stock"],
        ],
      })}
      <section class="workspace-list">
        ${items
          .map(
            (item) => `
              <article class="workspace-admin-row">
                <div>
                  <h2>${escapeHtml(item.name)}</h2>
                  <p>Seller: ${escapeHtml(item.seller)}</p>
                </div>
                <div>
                  <strong>${money(item.price)}</strong>
                  <p>Stock: ${item.stock} units</p>
                </div>
                <span class="status-pill ${getStatusPillClass(item.status)}">${escapeHtml(item.status)}</span>
                <div class="workspace-actions">
                  <button type="button" class="button button--ghost" data-action="show-toast" data-message="Product review tools are mocked in this demo.">Review</button>
                  <button type="button" class="button button--ghost" data-action="show-toast" data-message="Remove flow is mocked in this demo.">Remove</button>
                </div>
              </article>
            `,
          )
          .join("")}
      </section>
    `,
  });
}

export function renderAdminUsersPage() {
  const params = new URLSearchParams(window.location.search);
  const search = (params.get("q") || "").trim().toLowerCase();
  const role = params.get("role") || "all";
  const items = adminContent.users.filter((user) => {
    const matchesSearch = !search || `${user.name} ${user.email} ${user.id}`.toLowerCase().includes(search);
    const matchesRole = role === "all" || user.role.toLowerCase() === role;
    return matchesSearch && matchesRole;
  });

  return renderWorkspacePage({
    scope: "admin",
    current: "users",
    kicker: "Admin workspace",
    title: "Manage users",
    description: "Filter buyer and seller accounts, then test moderation actions from the mock admin UI.",
    main: `
      ${renderWorkspaceToolbar({
        route: "/admin-users",
        placeholder: "Search by name, email, or ID...",
        query: search,
        selectName: "role",
        selectValue: role,
        selectOptions: [
          ["all", "All users"],
          ["buyer", "Buyer"],
          ["seller", "Seller"],
        ],
      })}
      <section class="workspace-list">
        ${items
          .map(
            (user) => `
              <article class="workspace-admin-row">
                <div>
                  <h2>${escapeHtml(user.name)}</h2>
                  <p>#${escapeHtml(user.id)} • ${escapeHtml(user.role)}</p>
                  <p>${escapeHtml(user.email)}</p>
                </div>
                <span class="status-pill ${getStatusPillClass(user.status)}">${escapeHtml(user.status)}</span>
                <div class="workspace-actions">
                  <button type="button" class="button button--ghost" data-action="show-toast" data-message="${escapeHtml(user.status === "Suspended" ? "User reactivated in the mock admin flow." : "User suspended in the mock admin flow.")}">${user.status === "Suspended" ? "Reactivate" : "Suspend"}</button>
                  <button type="button" class="button button--ghost" data-action="show-toast" data-message="Delete confirmation is mocked in this demo.">Delete</button>
                </div>
              </article>
            `,
          )
          .join("")}
      </section>
    `,
  });
}

export function renderAdminOrdersPage() {
  const params = new URLSearchParams(window.location.search);
  const search = (params.get("q") || "").trim().toLowerCase();
  const status = params.get("status") || "all";
  const orders = adminContent.orders.filter((order) => {
    const matchesSearch = !search || `${order.id} ${order.customer}`.toLowerCase().includes(search);
    const matchesStatus = status === "all" || order.status.toLowerCase() === status;
    return matchesSearch && matchesStatus;
  });

  return renderWorkspacePage({
    scope: "admin",
    current: "orders",
    kicker: "Admin workspace",
    title: "Admin orders",
    description: "Review marketplace-wide orders and open detail modals to inspect individual entries.",
    main: `
      ${renderWorkspaceToolbar({
        route: "/admin-orders",
        placeholder: "Search order ID or customer...",
        query: search,
        selectName: "status",
        selectValue: status,
        selectOptions: [
          ["all", "All status"],
          ["pending", "Pending"],
          ["processing", "Processing"],
          ["shipped", "Shipped"],
          ["delivered", "Delivered"],
        ],
      })}
      <section class="workspace-list">
        ${orders
          .map(
            (order) => `
              <article class="workspace-order-card">
                <div class="workspace-order-card__head">
                  <div>
                    <strong>#${escapeHtml(order.id)}</strong>
                    <p>${escapeHtml(formatDate(order.date))}</p>
                  </div>
                  <span class="status-pill ${getStatusPillClass(order.status)}">${escapeHtml(order.status)}</span>
                </div>
                <div class="workspace-order-card__body">
                  <div>
                    <h2>${escapeHtml(order.customer)}</h2>
                    <p>${order.itemsCount} item${order.itemsCount === 1 ? "" : "s"}</p>
                  </div>
                  <div>
                    <strong>${money(order.total)}</strong>
                    <p>Marketplace order</p>
                  </div>
                </div>
                <div class="workspace-actions">
                  <button
                    type="button"
                    class="button button--ghost"
                    data-action="open-order-modal"
                    data-scope="admin"
                    data-order-id="${escapeHtml(order.id)}"
                  >
                    View
                  </button>
                </div>
              </article>
            `,
          )
          .join("")}
      </section>
    `,
  });
}

function renderWorkspacePage({ scope, current, kicker, title, description, main, aside = "", layoutClass = "" }) {
  const layoutClasses = ["workspace-layout", layoutClass].filter(Boolean).join(" ");

  return `
    <section class="container section section--bottom">
      <div class="workspace-shell">
        <div class="workspace-hero">
          <p class="section-kicker">${escapeHtml(kicker)}</p>
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(description)}</p>
        </div>
        <nav class="workspace-nav" aria-label="${escapeHtml(scope)} navigation">
          ${getWorkspaceLinks(scope)
            .map(
              (item) => `
                <a href="${item.href}" class="workspace-nav__link ${current === item.key ? "is-active" : ""}">
                  ${icon(item.icon, "icon tiny-icon")}
                  <span>${escapeHtml(item.label)}</span>
                </a>
              `,
            )
            .join("")}
        </nav>
        <div class="${layoutClasses}">
          <div class="workspace-main">${main}</div>
          ${aside ? `<aside class="workspace-aside">${aside}</aside>` : ""}
        </div>
      </div>
    </section>
  `;
}

function renderWorkspaceStatCard(item) {
  return `
    <article class="workspace-stat-card">
      <span class="workspace-stat-card__icon">${icon(item.icon)}</span>
      <strong>${escapeHtml(item.value)}</strong>
      <h2>${escapeHtml(item.label)}</h2>
      <p>${escapeHtml(item.delta)}</p>
    </article>
  `;
}

function renderWorkspaceChecklistItem(iconName, text) {
  return `
    <div class="workspace-checklist__item">
      <span class="workspace-checklist__icon">${icon(iconName, "icon tiny-icon")}</span>
      <span>${escapeHtml(text)}</span>
    </div>
  `;
}

function renderWorkspaceToolbar({
  route,
  placeholder,
  query,
  selectName,
  selectValue,
  selectOptions = [],
  ctaHref = "",
  ctaLabel = "",
}) {
  return `
    <form data-form="workspace-search" data-search-route="${route}" class="workspace-toolbar">
      <label class="workspace-search">
        ${icon("search", "icon tiny-icon")}
        <input type="search" name="q" value="${escapeHtml(query)}" placeholder="${escapeHtml(placeholder)}" />
      </label>
      ${
        selectOptions.length
          ? `
            <label class="workspace-filter-select">
              <span>Filter</span>
              <select name="${selectName}">
                ${selectOptions
                  .map(
                    ([value, label]) =>
                      `<option value="${value}" ${selectValue === value ? "selected" : ""}>${escapeHtml(label)}</option>`,
                  )
                  .join("")}
              </select>
            </label>
          `
          : ""
      }
      <button type="submit" class="button button--primary">Apply</button>
      ${
        ctaHref
          ? `<a href="${ctaHref}" class="button button--ghost">${escapeHtml(ctaLabel)}</a>`
          : ""
      }
    </form>
  `;
}

function renderDetailItem(label, value) {
  return `
    <div class="workspace-detail-list__item">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>
  `;
}

function renderWorkspacePagination(route, params, currentPage, totalPages) {
  if (totalPages <= 1) {
    return "";
  }

  const pageItems = getPaginationPages(currentPage, totalPages);

  return `
    <nav class="workspace-pagination" aria-label="Products pagination">
      <a href="${buildPaginationHref(route, params, Math.max(1, currentPage - 1))}" class="button button--ghost ${currentPage === 1 ? "is-disabled" : ""}">
        Previous
      </a>
      <div class="workspace-pagination__pages">
        ${pageItems
          .map((item) =>
            item === "ellipsis"
              ? '<span class="workspace-pagination__ellipsis">...</span>'
              : `<a href="${buildPaginationHref(route, params, item)}" class="workspace-pagination__page ${item === currentPage ? "is-active" : ""}">${item}</a>`,
          )
          .join("")}
      </div>
      <a href="${buildPaginationHref(route, params, Math.min(totalPages, currentPage + 1))}" class="button button--ghost ${currentPage === totalPages ? "is-disabled" : ""}">
        Next
      </a>
    </nav>
  `;
}

function getPaginationPages(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  pages.push(1);
  if (windowStart > 2) {
    pages.push("ellipsis");
  }

  for (let page = windowStart; page <= windowEnd; page += 1) {
    pages.push(page);
  }

  if (windowEnd < totalPages - 1) {
    pages.push("ellipsis");
  }
  pages.push(totalPages);

  return pages;
}

function paginateItems(items, requestedPage, pageSize) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    total,
    totalPages,
    page,
  };
}

function buildPaginationHref(route, params, page) {
  const next = new URLSearchParams(params);
  if (page <= 1) {
    next.delete("page");
  } else {
    next.set("page", String(page));
  }
  return `${route}${next.toString() ? `?${next.toString()}` : ""}`;
}

function getCurrentPage(value) {
  return Math.max(1, Number(value || 1) || 1);
}

function getWorkspaceLinks(scope) {
  if (scope === "seller") {
    return [
      { key: "dashboard", href: "/seller-dashboard", label: "Dashboard", icon: "grid" },
      { key: "products", href: "/seller-products", label: "Manage goods", icon: "package" },
      { key: "orders", href: "/seller-orders", label: "Orders", icon: "bag" },
    ];
  }

  return [
    { key: "dashboard", href: "/admin-dashboard", label: "Dashboard", icon: "grid" },
    { key: "products", href: "/admin-products", label: "Products", icon: "package" },
    { key: "orders", href: "/admin-orders", label: "Orders", icon: "bag" },
    { key: "users", href: "/admin-users", label: "Users", icon: "user" },
  ];
}

function getSellerProducts() {
  const liveProducts = (state.seller.products || []).map((product) => normalizeSellerProduct(product, "state"));
  if (liveProducts.length) {
    return liveProducts;
  }
  const mockProducts = sellerContent.products.map((product) => normalizeSellerProduct(product, "mock"));
  return mockProducts;
}

function getSellerProductById(productId) {
  const liveProduct = (state.seller.products || []).find((product) => String(product.id) === String(productId));
  if (liveProduct) {
    return normalizeSellerProduct(liveProduct, "state");
  }

  const mockProduct = sellerContent.products.find((product) => String(product.id) === String(productId));
  if (mockProduct) {
    return normalizeSellerProduct(mockProduct, "mock");
  }

  return null;
}

function normalizeSellerProduct(product, source) {
  const stock = Number.isFinite(Number(product.stock)) ? Number(product.stock) : 0;
  const inventoryStatus = resolveSellerInventoryStatus(stock, product.inventoryStatus || product.status || "In stock");
  const image = product.imageUrl || product.image || DEFAULT_PRODUCT_IMAGE;
  const secondaryImage = product.secondaryImageUrl || product.secondaryImage || image;
  const fallbackSellerName = sellerContent.profile?.sellerName || state.user?.name || "SwiftBuy Seller";
  const sellerName = String(product.sellerName || product.seller || fallbackSellerName).trim();
  const sellerEmail = String(product.sellerEmail || product.ownerEmail || sellerContent.profile?.email || state.user?.email || "").trim();
  const sellerStoreName = String(product.sellerStoreName || product.storeName || sellerContent.profile?.storeName || "").trim();
  const sellerDisplayName = sellerStoreName ? `${sellerName} (${sellerStoreName})` : sellerName;

  return {
    id: product.id,
    source,
    name: product.name,
    stock,
    stockLabel: `Stock: ${stock}`,
    price: Number(product.price || 0),
    originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
    status: inventoryStatus,
    inventoryStatus,
    image,
    secondaryImage,
    category: product.category || "General",
    brand: product.brand || "SwiftBuy",
    sellerName,
    sellerEmail,
    sellerStoreName,
    sellerDisplayName,
    description:
      product.description || "A polished mock listing ready for future API wiring and seller-side editing.",
    sku: product.sku || `SKU-${String(product.id).toUpperCase().slice(-6)}`,
  };
}

function getOrderContext(orderId) {
  const sellerOrder = sellerContent.orders.find((order) => String(order.id) === String(orderId));
  if (sellerOrder) {
    return { scope: "seller", order: sellerOrder };
  }

  const adminOrder = adminContent.orders.find((order) => String(order.id) === String(orderId));
  if (adminOrder) {
    return { scope: "admin", order: adminOrder };
  }

  return null;
}

function getStatusPillClass(status) {
  const normalized = String(status || "").toLowerCase();

  if (normalized.includes("out of stock")) {
    return "status-pill--cancelled";
  }
  if (normalized.includes("deliver")) {
    return "status-pill--delivered";
  }
  if (normalized.includes("ship")) {
    return "status-pill--shipped";
  }
  if (normalized.includes("process") || normalized.includes("pend") || normalized.includes("low")) {
    return "status-pill--processing";
  }
  if (normalized.includes("active") || normalized.includes("live") || normalized.includes("stock")) {
    return "status-pill--delivered";
  }
  if (normalized.includes("inactive")) {
    return "status-pill--processing";
  }
  if (normalized.includes("suspend")) {
    return "status-pill--cancelled";
  }

  return "status-pill--shipped";
}

function normalizeWorkspaceOrderStatus(status) {
  const normalized = String(status || "").trim().toLowerCase();

  if (normalized.includes("deliver")) {
    return "delivered";
  }
  if (normalized.includes("ship")) {
    return "shipped";
  }
  if (normalized.includes("process") || normalized.includes("pend")) {
    return "pending";
  }

  return normalized;
}

function resolveSellerInventoryStatus(stock, requestedStatus) {
  const normalizedStatus = String(requestedStatus || "").trim().toLowerCase();

  if (normalizedStatus === "pre-order") {
    return "Pre-order";
  }
  if (stock <= 0 || normalizedStatus === "out of stock") {
    return "Out of stock";
  }
  if (normalizedStatus === "low stock" || stock <= 5) {
    return "Low stock";
  }

  return "In stock";
}

function parsePercentageValue(value) {
  return Number(String(value || "").replace(/[^0-9.]/g, "")) || 0;
}

function buildAnalyticsPieGradient(items) {
  if (!items.length) {
    return "conic-gradient(color-mix(in srgb, var(--surface) 65%, var(--panel)) 0% 100%)";
  }

  let current = 0;
  const segments = items.map((item) => {
    const start = current;
    current += item.numericValue;
    return `${item.color} ${start}% ${current}%`;
  });

  return `conic-gradient(${segments.join(", ")})`;
}

const ANALYTICS_SERIES_COLORS = ["#0b66ff", "#19a974", "#ff8a3d", "#8b5cf6"];
