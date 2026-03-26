import { adminContent } from "../data.js";
import { icon } from "../icons.js";
import { state } from "../state.js";
import { escapeHtml, formatDate, money } from "../utils.js";

const ADMIN_PAGE_SIZE = 6;
const ADMIN_CHART_COLORS = ["#0b66ff", "#19a974", "#ff8a3d", "#8b5cf6", "#f04f78"];
const DEFAULT_ADMIN_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop";

export function renderAdminDashboardPage() {
  const dashboard = adminContent.dashboard || {};
  const salesTrend = toSeriesArray(dashboard.salesTrend || dashboard.salesMonths);
  const ordersPerDay = toSeriesArray(dashboard.ordersPerDay);
  const topCategories = toSegmentArray(dashboard.topCategories);
  const recentActivity = Array.isArray(dashboard.recentActivity) ? dashboard.recentActivity : [];
  const recentOrders = Array.isArray(dashboard.recentOrders) ? dashboard.recentOrders : [];
  const totalRevenue = salesTrend.reduce((sum, item) => sum + item.value, 0);

  return renderAdminPage({
    current: "dashboard",
    title: "Admin dashboard",
    description: "Track marketplace health, revenue movement, fulfillment pressure, and platform-wide activity from one control center.",
    searchRoute: "/admin-products",
    searchPlaceholder: "Search products, sellers, or alerts...",
    headActions: `
      <a href="/admin-analytics" class="button button--ghost">Open analytics</a>
      <a href="/admin-orders" class="button button--primary">Review orders</a>
    `,
    content: `
      <section class="admin-kpi-grid">
        ${(dashboard.stats || []).map(renderAdminKpiCard).join("")}
      </section>
      <section class="admin-dashboard-grid">
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Sales over time</h2>
              <p>Marketplace revenue trend across the current reporting window.</p>
            </div>
            <strong>${money(totalRevenue)}</strong>
          </div>
          ${renderAdminLineChart(salesTrend, {
            valueFormatter: money,
            tone: "primary",
            statLabel: "Gross revenue",
            statValue: salesTrend.length ? money(salesTrend[salesTrend.length - 1].value) : money(0),
          })}
        </article>
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Orders per day</h2>
              <p>Daily fulfillment intake across the operations team.</p>
            </div>
            <strong>${ordersPerDay.reduce((sum, item) => sum + item.value, 0)}</strong>
          </div>
          ${renderAdminBarChart(ordersPerDay, {
            valueFormatter: (value) => `${value}`,
            tone: "success",
          })}
        </article>
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Top categories</h2>
              <p>Share of marketplace demand by category cluster.</p>
            </div>
          </div>
          ${renderAdminPieChart(topCategories)}
        </article>
      </section>
      <section class="admin-dashboard-grid admin-dashboard-grid--secondary">
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Recent activity</h2>
              <p>Operational updates, system alerts, and important events.</p>
            </div>
            <a href="/admin-notifications" class="button button--ghost">See all</a>
          </div>
          <div class="admin-activity-list">
            ${recentActivity.length ? recentActivity.map(renderAdminActivityRow).join("") : renderAdminEmptyState("No recent activity", "The activity stream will populate as new events arrive.")}
          </div>
        </article>
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Recent orders</h2>
              <p>Fast access to the most recent high-priority transactions.</p>
            </div>
            <a href="/admin-orders" class="button button--ghost">View all</a>
          </div>
          ${renderAdminTableShell({
            label: "Recent admin orders",
            table: `
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${recentOrders.length
                    ? recentOrders
                        .map(
                          (order) => `
                            <tr>
                              <td><strong>#${escapeHtml(order.id)}</strong></td>
                              <td>${escapeHtml(order.customer || "Marketplace customer")}</td>
                              <td>${escapeHtml(order.amount || money(Number(order.total || 0)))}</td>
                              <td><span class="status-pill ${getStatusPillClass(order.status)}">${escapeHtml(order.status || "Pending")}</span></td>
                              <td>${escapeHtml(order.date ? formatDate(order.date) : "Today")}</td>
                              <td><a href="/admin-order-details/${encodeURIComponent(order.id)}" class="button button--ghost">View</a></td>
                            </tr>
                          `,
                        )
                        .join("")
                    : `
                      <tr>
                        <td colspan="6">${renderAdminEmptyState("No recent orders", "When new orders arrive, they will appear here.")}</td>
                      </tr>
                    `}
                </tbody>
              </table>
            `,
          })}
        </article>
      </section>
    `,
  });
}

export function renderAdminProductsPage() {
  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim().toLowerCase();
  const category = params.get("category") || "all";
  const stock = params.get("stock") || "all";
  const sort = params.get("sort") || "updated";
  const categoryOptions = Array.from(
    new Set((adminContent.products || []).map((item) => item.category).filter(Boolean)),
  ).sort((left, right) => left.localeCompare(right));

  const items = [...(adminContent.products || [])]
    .filter((item) => {
      const haystack = `${item.name} ${item.seller} ${item.category}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const matchesCategory = category === "all" || item.category === category;
      const matchesStock = stock === "all" || normalizeStockStatus(item) === stock;
      return matchesQuery && matchesCategory && matchesStock;
    })
    .sort((left, right) => sortAdminProducts(left, right, sort));

  const pageInfo = paginateItems(items, getCurrentPage(params.get("page")), ADMIN_PAGE_SIZE);

  return renderAdminPage({
    current: "products",
    title: "Products management",
    description: "Moderate marketplace listings, track inventory pressure, and take action on product quality from one place.",
    searchRoute: "/admin-products",
    searchPlaceholder: "Search products or sellers...",
    headActions: `
      <a href="/add-product" class="button button--primary">+ Add product</a>
    `,
    content: `
      ${renderAdminFilterBar({
        route: "/admin-products",
        query,
        placeholder: "Search by product name or seller...",
        filters: [
          {
            label: "Category",
            name: "category",
            value: category,
            options: [["all", "All categories"], ...categoryOptions.map((item) => [item, item])],
          },
          {
            label: "Stock",
            name: "stock",
            value: stock,
            options: [
              ["all", "All stock"],
              ["in-stock", "In stock"],
              ["low", "Low stock"],
              ["out", "Out of stock"],
            ],
          },
          {
            label: "Sort",
            name: "sort",
            value: sort,
            options: [
              ["updated", "Recently updated"],
              ["price-desc", "Price high to low"],
              ["price-asc", "Price low to high"],
              ["stock-desc", "Highest stock"],
              ["stock-asc", "Lowest stock"],
            ],
          },
        ],
      })}
      <section class="admin-panel">
        <div class="admin-panel__header">
          <div>
            <h2>Product catalog</h2>
            <p>${pageInfo.total} listing${pageInfo.total === 1 ? "" : "s"} matched the current filters.</p>
          </div>
          <strong>Page ${pageInfo.page} of ${pageInfo.totalPages}</strong>
        </div>
        ${renderAdminTableShell({
          label: "Admin product list",
          table: `
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Seller</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${pageInfo.items.length
                  ? pageInfo.items
                      .map(
                        (item) => `
                          <tr>
                            <td>
                              <div class="admin-table__product">
                                <img src="${escapeHtml(item.image || DEFAULT_ADMIN_IMAGE)}" alt="${escapeHtml(item.name)}" />
                                <div>
                                  <strong>${escapeHtml(item.name)}</strong>
                                  <span>${escapeHtml(item.category || "General")} | ${escapeHtml(item.updatedAt || "Updated recently")}</span>
                                </div>
                              </div>
                            </td>
                            <td>${escapeHtml(item.seller || "Marketplace seller")}</td>
                            <td>${money(Number(item.price || 0))}</td>
                            <td>${Number(item.stock || 0)} units</td>
                            <td><span class="status-pill ${getStatusPillClass(item.status)}">${escapeHtml(item.status || "Active")}</span></td>
                            <td>
                              <div class="admin-action-row">
                                <button type="button" class="button button--ghost" data-action="show-toast" data-message="Product preview is available in the backend-ready admin flow.">View</button>
                                <button type="button" class="button button--ghost" data-action="show-toast" data-message="Edit flow is staged for API-backed moderation.">Edit</button>
                                <button type="button" class="button button--ghost" data-action="show-toast" data-message="Delete confirmation is UI-only in this admin review.">Delete</button>
                                <button type="button" class="button button--ghost" data-action="show-toast" data-message="Product has been flagged for moderation review.">Flag</button>
                              </div>
                            </td>
                          </tr>
                        `,
                      )
                      .join("")
                  : `
                    <tr>
                      <td colspan="6">${renderAdminEmptyState("No products found", "Try changing your filters or search query.")}</td>
                    </tr>
                  `}
              </tbody>
            </table>
          `,
        })}
        ${renderAdminPagination("/admin-products", params, pageInfo.page, pageInfo.totalPages)}
      </section>
    `,
  });
}

export function renderAdminOrdersPage() {
  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim().toLowerCase();
  const status = params.get("status") || "all";
  const orders = (adminContent.orders || []).filter((order) => {
    const haystack = `${order.id} ${order.customer} ${order.paymentMethod}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesStatus = status === "all" || String(order.status || "").toLowerCase() === status;
    return matchesQuery && matchesStatus;
  });
  const pageInfo = paginateItems(orders, getCurrentPage(params.get("page")), ADMIN_PAGE_SIZE);

  return renderAdminPage({
    current: "orders",
    title: "Orders management",
    description: "Audit every order, inspect customer details, and follow fulfillment status across the marketplace.",
    searchRoute: "/admin-orders",
    searchPlaceholder: "Search order ID or customer...",
    headActions: `
      <a href="/admin-notifications" class="button button--ghost">Alert queue</a>
    `,
    content: `
      ${renderAdminFilterBar({
        route: "/admin-orders",
        query,
        placeholder: "Search by order ID, customer, or payment...",
        filters: [
          {
            label: "Status",
            name: "status",
            value: status,
            options: [
              ["all", "All status"],
              ["pending", "Pending"],
              ["processing", "Processing"],
              ["shipped", "Shipped"],
              ["delivered", "Delivered"],
              ["cancelled", "Cancelled"],
            ],
          },
        ],
      })}
      <section class="admin-panel">
        <div class="admin-panel__header">
          <div>
            <h2>Marketplace orders</h2>
            <p>${pageInfo.total} order${pageInfo.total === 1 ? "" : "s"} in the current view.</p>
          </div>
          <strong>${money(pageInfo.items.reduce((sum, item) => sum + Number(item.total || 0), 0))}</strong>
        </div>
        ${renderAdminTableShell({
          label: "Admin orders table",
          table: `
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Products</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${pageInfo.items.length
                  ? pageInfo.items
                      .map(
                        (order) => `
                          <tr>
                            <td><strong>#${escapeHtml(order.id)}</strong></td>
                            <td>
                              <div class="admin-table__stack">
                                <strong>${escapeHtml(order.customer || "Marketplace customer")}</strong>
                                <span>${escapeHtml(order.email || "customer@swiftbuy.demo")}</span>
                              </div>
                            </td>
                            <td>${Number(order.itemsCount || 0)} item${Number(order.itemsCount || 0) === 1 ? "" : "s"}</td>
                            <td>${money(Number(order.total || 0))}</td>
                            <td><span class="status-pill ${getStatusPillClass(order.status)}">${escapeHtml(order.status || "Pending")}</span></td>
                            <td>${escapeHtml(order.paymentMethod || "Card payment")}</td>
                            <td>${escapeHtml(order.date ? formatDate(order.date) : "Today")}</td>
                            <td><a href="/admin-order-details/${encodeURIComponent(order.id)}" class="button button--ghost">View</a></td>
                          </tr>
                        `,
                      )
                      .join("")
                  : `
                    <tr>
                      <td colspan="8">${renderAdminEmptyState("No orders found", "Change the filters or search terms to broaden the result set.")}</td>
                    </tr>
                  `}
              </tbody>
            </table>
          `,
        })}
        ${renderAdminPagination("/admin-orders", params, pageInfo.page, pageInfo.totalPages)}
      </section>
    `,
  });
}

export function renderAdminOrderDetailsPage(orderId) {
  const order = (adminContent.orders || []).find((item) => String(item.id) === String(orderId));

  if (!order) {
    return renderAdminPage({
      current: "orders",
      title: "Order not found",
      description: "The requested order is not available in the current admin data feed.",
      searchRoute: "/admin-orders",
      searchPlaceholder: "Search admin orders...",
      content: `
        <section class="admin-panel">
          ${renderAdminEmptyState("That order could not be loaded", "Return to the orders table and pick another order to inspect.")}
          <div class="button-row">
            <a href="/admin-orders" class="button button--primary">Back to orders</a>
          </div>
        </section>
      `,
    });
  }

  const lineItems = Array.isArray(order.items) ? order.items : [];
  const timeline = Array.isArray(order.timeline) ? order.timeline : [];
  const subtotal =
    typeof order.subtotal === "number"
      ? order.subtotal
      : lineItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  const shippingFee =
    typeof order.shippingFee === "number" ? order.shippingFee : Math.max(0, Number(order.total || 0) - subtotal);
  const total = typeof order.total === "number" ? order.total : subtotal + shippingFee;

  return renderAdminPage({
    current: "orders",
    title: `Order #${order.id}`,
    description: "Review the full order breakdown, customer record, delivery details, and payment trace from the admin workspace.",
    searchRoute: "/admin-orders",
    searchPlaceholder: "Search admin orders...",
    headActions: `
      <a href="/admin-orders" class="button button--ghost">Back to orders</a>
    `,
    content: `
      <section class="admin-kpi-grid admin-kpi-grid--compact">
        ${[
          { label: "Status", value: order.status || "Pending", delta: "Current workflow state", icon: "bag" },
          { label: "Customer", value: order.customer || "Marketplace customer", delta: order.email || "Email unavailable", icon: "user" },
          { label: "Items", value: String(order.itemsCount || lineItems.length || 0), delta: "Products in this order", icon: "package" },
          { label: "Total", value: money(total), delta: order.date ? formatDate(order.date) : "Today", icon: "creditCard" },
        ]
          .map(renderAdminKpiCard)
          .join("")}
      </section>
      <section class="admin-dashboard-grid admin-dashboard-grid--detail">
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Customer and delivery</h2>
              <p>Identity, address, and support notes for this order.</p>
            </div>
          </div>
          <div class="admin-detail-grid">
            ${renderAdminDetailItem("Customer", order.customer || "Marketplace customer")}
            ${renderAdminDetailItem("Email", order.email || "customer@swiftbuy.demo")}
            ${renderAdminDetailItem("Shipping address", order.shippingAddress || "Address details unavailable")}
            ${renderAdminDetailItem("Tracking", order.trackingNumber || "Awaiting fulfillment")}
            ${renderAdminDetailItem("Payment", order.paymentMethod || "Card")}
            ${renderAdminDetailItem("Reference", order.paymentReference || "Reference pending")}
            ${renderAdminDetailItem("Notes", order.note || "No operational notes attached")}
          </div>
        </article>
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Timeline</h2>
              <p>Operational checkpoints captured for this order.</p>
            </div>
          </div>
          <div class="admin-activity-list">
            ${timeline.length
              ? timeline
                  .map(
                    (item) => `
                      <article class="admin-activity-row">
                        <span class="admin-activity-row__icon">${icon("clock")}</span>
                        <div>
                          <strong>${escapeHtml(item.title)}</strong>
                          <p>${escapeHtml(item.meta)}</p>
                        </div>
                      </article>
                    `,
                  )
                  .join("")
              : renderAdminEmptyState("No timeline available", "Lifecycle updates will appear here as the order moves forward.")}
          </div>
        </article>
      </section>
      <section class="admin-dashboard-grid admin-dashboard-grid--detail">
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Line items</h2>
              <p>Products, quantities, and pricing inside this order.</p>
            </div>
          </div>
          ${renderAdminTableShell({
            label: "Order line items",
            table: `
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Quantity</th>
                    <th>Unit price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${lineItems.length
                    ? lineItems
                        .map(
                          (item) => `
                            <tr>
                              <td><strong>${escapeHtml(item.name)}</strong></td>
                              <td>${escapeHtml(item.sku || "SKU-PENDING")}</td>
                              <td>${Number(item.quantity || 0)}</td>
                              <td>${money(Number(item.price || 0))}</td>
                              <td>${money(Number(item.price || 0) * Number(item.quantity || 0))}</td>
                            </tr>
                          `,
                        )
                        .join("")
                    : `
                      <tr>
                        <td colspan="5">${renderAdminEmptyState("No line items", "The order feed did not include product-level detail for this record.")}</td>
                      </tr>
                    `}
                </tbody>
              </table>
            `,
          })}
        </article>
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Payment summary</h2>
              <p>Financial breakdown captured for the transaction.</p>
            </div>
          </div>
          <div class="admin-detail-grid">
            ${renderAdminDetailItem("Subtotal", money(subtotal))}
            ${renderAdminDetailItem("Shipping", money(shippingFee))}
            ${renderAdminDetailItem("Total", money(total))}
            ${renderAdminDetailItem("Status", order.status || "Pending")}
          </div>
        </article>
      </section>
    `,
  });
}

export function renderAdminUsersPage() {
  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim().toLowerCase();
  const role = params.get("role") || "all";
  const status = params.get("status") || "all";
  const users = (adminContent.users || []).filter((user) => {
    const haystack = `${user.name} ${user.email} ${user.id}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesRole = role === "all" || String(user.role || "").toLowerCase() === role;
    const matchesStatus = status === "all" || String(user.status || "").toLowerCase() === status;
    return matchesQuery && matchesRole && matchesStatus;
  });
  const pageInfo = paginateItems(users, getCurrentPage(params.get("page")), ADMIN_PAGE_SIZE);

  return renderAdminPage({
    current: "users",
    title: "Users management",
    description: "Review buyer and seller accounts, monitor account health, and stage moderation actions from a single table.",
    searchRoute: "/admin-users",
    searchPlaceholder: "Search users by name, email, or ID...",
    content: `
      <div class="admin-tab-row">
        ${renderAdminTab("/admin-users", params, "role", "all", "All users", role === "all")}
        ${renderAdminTab("/admin-users", params, "role", "buyer", "Buyers", role === "buyer")}
        ${renderAdminTab("/admin-users", params, "role", "seller", "Sellers", role === "seller")}
      </div>
      ${renderAdminFilterBar({
        route: "/admin-users",
        query,
        placeholder: "Search by name, email, or ID...",
        filters: [
          {
            label: "Status",
            name: "status",
            value: status,
            options: [
              ["all", "All status"],
              ["active", "Active"],
              ["suspended", "Suspended"],
              ["inactive", "Inactive"],
            ],
          },
          {
            label: "Role",
            name: "role",
            value: role,
            options: [
              ["all", "All roles"],
              ["buyer", "Buyer"],
              ["seller", "Seller"],
            ],
          },
        ],
      })}
      <section class="admin-panel">
        <div class="admin-panel__header">
          <div>
            <h2>User directory</h2>
            <p>${pageInfo.total} account${pageInfo.total === 1 ? "" : "s"} in the current selection.</p>
          </div>
          <strong>${pageInfo.items.filter((item) => String(item.status || "").toLowerCase() === "suspended").length} suspended</strong>
        </div>
        ${renderAdminTableShell({
          label: "Admin users table",
          table: `
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Join date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${pageInfo.items.length
                  ? pageInfo.items
                      .map(
                        (user) => `
                          <tr>
                            <td>
                              <div class="admin-table__stack">
                                <strong>${escapeHtml(user.name)}</strong>
                                <span>#${escapeHtml(user.id)}</span>
                              </div>
                            </td>
                            <td>${escapeHtml(user.email)}</td>
                            <td>${escapeHtml(user.role)}</td>
                            <td><span class="status-pill ${getStatusPillClass(user.status)}">${escapeHtml(user.status)}</span></td>
                            <td>${escapeHtml(user.joinDate ? formatDate(user.joinDate) : "Recently joined")}</td>
                            <td>
                              <div class="admin-action-row">
                                <button type="button" class="button button--ghost" data-action="show-toast" data-message="Profile drawer is a UI-only admin action in this demo.">View profile</button>
                                <button type="button" class="button button--ghost" data-action="show-toast" data-message="${escapeHtml(String(user.status || "").toLowerCase() === "suspended" ? "User reactivated in the admin moderation queue." : "User suspended in the admin moderation queue.")}">${String(user.status || "").toLowerCase() === "suspended" ? "Reactivate" : "Suspend"}</button>
                                <button type="button" class="button button--ghost" data-action="show-toast" data-message="Delete confirmation is UI-only for frontend review.">Delete</button>
                              </div>
                            </td>
                          </tr>
                        `,
                      )
                      .join("")
                  : `
                    <tr>
                      <td colspan="6">${renderAdminEmptyState("No users found", "Try clearing the current filters or switching tabs.")}</td>
                    </tr>
                  `}
              </tbody>
            </table>
          `,
        })}
        ${renderAdminPagination("/admin-users", params, pageInfo.page, pageInfo.totalPages)}
      </section>
    `,
  });
}

export function renderAdminSellersPage() {
  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim().toLowerCase();
  const status = params.get("status") || "all";
  const sellers = (adminContent.sellers || []).filter((seller) => {
    const haystack = `${seller.storeName} ${seller.ownerName} ${seller.email}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesStatus = status === "all" || String(seller.status || "").toLowerCase() === status;
    return matchesQuery && matchesStatus;
  });
  const pageInfo = paginateItems(sellers, getCurrentPage(params.get("page")), ADMIN_PAGE_SIZE);

  return renderAdminPage({
    current: "sellers",
    title: "Sellers management",
    description: "Inspect merchant performance, approve new stores, and monitor seller quality signals across the marketplace.",
    searchRoute: "/admin-sellers",
    searchPlaceholder: "Search stores or owners...",
    content: `
      ${renderAdminFilterBar({
        route: "/admin-sellers",
        query,
        placeholder: "Search by store name, owner, or email...",
        filters: [
          {
            label: "Status",
            name: "status",
            value: status,
            options: [
              ["all", "All sellers"],
              ["active", "Active"],
              ["pending", "Pending approval"],
              ["suspended", "Suspended"],
            ],
          },
        ],
      })}
      <section class="admin-panel">
        <div class="admin-panel__header">
          <div>
            <h2>Seller directory</h2>
            <p>${pageInfo.total} seller${pageInfo.total === 1 ? "" : "s"} matched the current filters.</p>
          </div>
          <strong>${pageInfo.items.filter((item) => String(item.status || "").toLowerCase() === "pending").length} pending approval</strong>
        </div>
        ${renderAdminTableShell({
          label: "Admin sellers table",
          table: `
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Store</th>
                  <th>Owner</th>
                  <th>Products</th>
                  <th>Total sales</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${pageInfo.items.length
                  ? pageInfo.items
                      .map(
                        (seller) => `
                          <tr>
                            <td>
                              <div class="admin-table__stack">
                                <strong>${escapeHtml(seller.storeName)}</strong>
                                <span>${escapeHtml(seller.joinDate ? formatDate(seller.joinDate) : "Joined recently")}</span>
                              </div>
                            </td>
                            <td>
                              <div class="admin-table__stack">
                                <strong>${escapeHtml(seller.ownerName)}</strong>
                                <span>${escapeHtml(seller.email || "owner@swiftbuy.demo")}</span>
                              </div>
                            </td>
                            <td>${Number(seller.productsCount || 0)}</td>
                            <td>${escapeHtml(seller.totalSales || money(Number(seller.salesValue || 0)))}</td>
                            <td>${escapeHtml(seller.rating || "4.8 / 5")}</td>
                            <td><span class="status-pill ${getStatusPillClass(seller.status)}">${escapeHtml(seller.status || "Active")}</span></td>
                            <td>
                              <div class="admin-action-row">
                                <button type="button" class="button button--ghost" data-action="show-toast" data-message="Store overview is ready for backend wiring.">View store</button>
                                <button type="button" class="button button--ghost" data-action="show-toast" data-message="${escapeHtml(String(seller.status || "").toLowerCase() === "pending" ? "Seller approved in the moderation queue." : "Seller status updated from the admin queue.")}">${String(seller.status || "").toLowerCase() === "pending" ? "Approve" : "Suspend"}</button>
                              </div>
                            </td>
                          </tr>
                        `,
                      )
                      .join("")
                  : `
                    <tr>
                      <td colspan="7">${renderAdminEmptyState("No sellers found", "Adjust the search or status filter to see more stores.")}</td>
                    </tr>
                  `}
              </tbody>
            </table>
          `,
        })}
        ${renderAdminPagination("/admin-sellers", params, pageInfo.page, pageInfo.totalPages)}
      </section>
    `,
  });
}

export function renderAdminAnalyticsPage() {
  const params = new URLSearchParams(window.location.search);
  const range = params.get("range") || "90d";
  const analytics = adminContent.analytics || {};
  const revenueTrend = toSeriesArray(analytics.revenueTrend);
  const ordersGrowth = toSeriesArray(analytics.ordersGrowth);
  const userGrowth = toSeriesArray(analytics.userGrowth);
  const topProducts = Array.isArray(analytics.topProducts) ? analytics.topProducts : [];

  return renderAdminPage({
    current: "analytics",
    title: "Platform analytics",
    description: "Understand revenue momentum, order volume, user growth, and the products driving the marketplace forward.",
    searchRoute: "/admin-analytics",
    searchPlaceholder: "Search analytics notes or products...",
    headActions: `
      <form data-form="workspace-search" data-search-route="/admin-analytics" class="admin-inline-form">
        <label class="admin-inline-form__field">
          <span>Date range</span>
          <select name="range">
            ${(analytics.dateRanges || [
              { value: "30d", label: "Last 30 days" },
              { value: "90d", label: "Last 90 days" },
              { value: "365d", label: "Last 12 months" },
            ])
              .map(
                (item) => `
                  <option value="${escapeHtml(item.value)}" ${item.value === range ? "selected" : ""}>${escapeHtml(item.label)}</option>
                `,
              )
              .join("")}
          </select>
        </label>
        <button type="submit" class="button button--ghost">Apply range</button>
      </form>
      <button type="button" class="button button--primary" data-action="export-admin-report">Export report</button>
    `,
    content: `
      <section class="admin-kpi-grid admin-kpi-grid--compact">
        ${(analytics.summary || []).map(renderAdminKpiCard).join("")}
      </section>
      <section class="admin-dashboard-grid">
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Revenue trend</h2>
              <p>Revenue direction over the selected reporting period.</p>
            </div>
          </div>
          ${renderAdminLineChart(revenueTrend, {
            valueFormatter: money,
            tone: "primary",
            statLabel: "Current revenue",
            statValue: revenueTrend.length ? money(revenueTrend[revenueTrend.length - 1].value) : money(0),
          })}
        </article>
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Orders growth</h2>
              <p>Daily order intake across the reporting period.</p>
            </div>
          </div>
          ${renderAdminBarChart(ordersGrowth, {
            valueFormatter: (value) => `${value}`,
            tone: "accent",
          })}
        </article>
      </section>
      <section class="admin-dashboard-grid">
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>User growth</h2>
              <p>Buyer and seller expansion across the marketplace.</p>
            </div>
          </div>
          ${renderAdminLineChart(userGrowth, {
            valueFormatter: (value) => `${value.toLocaleString()}`,
            tone: "success",
            statLabel: "Latest user count",
            statValue: userGrowth.length ? `${userGrowth[userGrowth.length - 1].value.toLocaleString()}` : "0",
          })}
        </article>
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Top selling products</h2>
              <p>Best performing products across all sellers.</p>
            </div>
          </div>
          <div class="admin-top-products">
            ${topProducts.length
              ? topProducts
                  .map((item) => {
                    const maxUnits = Math.max(...topProducts.map((product) => Number(product.units || 0)), 1);
                    const width = Math.max(12, Math.round((Number(item.units || 0) / maxUnits) * 100));
                    return `
                      <article class="admin-top-product">
                        <div class="admin-top-product__head">
                          <div>
                            <strong>${escapeHtml(item.name)}</strong>
                            <p>${escapeHtml(item.seller || "Marketplace seller")}</p>
                          </div>
                          <span>${escapeHtml(item.revenue || money(Number(item.revenueValue || 0)))}</span>
                        </div>
                        <div class="admin-top-product__meta">
                          <span>${Number(item.units || 0)} units</span>
                          <span>${escapeHtml(item.category || "General")}</span>
                        </div>
                        <div class="admin-top-product__bar">
                          <span style="width:${width}%"></span>
                        </div>
                      </article>
                    `;
                  })
                  .join("")
              : renderAdminEmptyState("No product analytics", "Top-selling items will appear once the report contains product-level metrics.")}
          </div>
        </article>
      </section>
    `,
  });
}

export function renderAdminNotificationsPage() {
  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim().toLowerCase();
  const severity = params.get("severity") || "all";
  const unread = params.get("unread") || "all";
  const notifications = (adminContent.notifications || []).filter((item) => {
    const haystack = `${item.title} ${item.message} ${item.category}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesSeverity = severity === "all" || String(item.severity || "").toLowerCase() === severity;
    const matchesUnread = unread === "all" || (unread === "yes" ? item.unread : !item.unread);
    return matchesQuery && matchesSeverity && matchesUnread;
  });
  const pageInfo = paginateItems(notifications, getCurrentPage(params.get("page")), 8);

  return renderAdminPage({
    current: "notifications",
    title: "Notifications center",
    description: "Manage system alerts, stock signals, seller approvals, and high-priority operational events in one inbox.",
    searchRoute: "/admin-notifications",
    searchPlaceholder: "Search notifications or alerts...",
    headActions: `
      <button type="button" class="button button--ghost" data-action="mark-admin-notifications-read">Mark all read</button>
    `,
    content: `
      ${renderAdminFilterBar({
        route: "/admin-notifications",
        query,
        placeholder: "Search by title, message, or category...",
        filters: [
          {
            label: "Severity",
            name: "severity",
            value: severity,
            options: [
              ["all", "All severities"],
              ["info", "Info"],
              ["warning", "Warning"],
              ["critical", "Critical"],
            ],
          },
          {
            label: "Unread",
            name: "unread",
            value: unread,
            options: [
              ["all", "All alerts"],
              ["yes", "Unread only"],
              ["no", "Read only"],
            ],
          },
        ],
      })}
      <section class="admin-notification-grid">
        ${pageInfo.items.length
          ? pageInfo.items.map(renderAdminNotificationCard).join("")
          : `<article class="admin-panel">${renderAdminEmptyState("No notifications found", "Try clearing the filters or search query.")}</article>`}
      </section>
      ${renderAdminPagination("/admin-notifications", params, pageInfo.page, pageInfo.totalPages)}
    `,
  });
}

export function renderAdminSettingsPage() {
  const settings = adminContent.settings || {};
  const profile = settings.profile || {};
  const security = settings.security || {};
  const system = settings.system || {};
  const appearance = settings.appearance || {};

  return renderAdminPage({
    current: "settings",
    title: "Admin settings",
    description: "Maintain profile details, security preferences, marketplace defaults, and appearance settings from a single admin page.",
    searchRoute: "/admin-settings",
    searchPlaceholder: "Search settings or controls...",
    content: `
      <section class="admin-dashboard-grid admin-dashboard-grid--settings">
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Profile settings</h2>
              <p>Update the visible admin profile information for this control center.</p>
            </div>
          </div>
          <form data-form="admin-settings-profile" class="form-grid">
            <label class="form-field">
              <span>Name</span>
              <input type="text" name="name" value="${escapeHtml(profile.name || "Admin User")}" required />
            </label>
            <label class="form-field">
              <span>Email</span>
              <input type="email" name="email" value="${escapeHtml(profile.email || "admin@swiftbuy.com")}" required />
            </label>
            <label class="form-field">
              <span>Role</span>
              <input type="text" name="role" value="${escapeHtml(profile.role || "Marketplace administrator")}" required />
            </label>
            <label class="form-field">
              <span>Timezone</span>
              <input type="text" name="timezone" value="${escapeHtml(profile.timezone || "UTC")}" required />
            </label>
            <label class="form-field form-field--wide">
              <span>Last login</span>
              <input type="text" value="${escapeHtml(profile.lastLogin || "Mar 20, 2026 at 9:10 AM")}" readonly />
            </label>
            <div class="button-row">
              <button type="submit" class="button button--primary">Save profile</button>
            </div>
          </form>
        </article>
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Security</h2>
              <p>Manage session strength and password policy preferences.</p>
            </div>
          </div>
          <form data-form="admin-settings-security" class="form-grid">
            <label class="form-field">
              <span>Current password</span>
              <input type="password" name="currentPassword" autocomplete="current-password" />
            </label>
            <label class="form-field">
              <span>New password</span>
              <input type="password" name="newPassword" autocomplete="new-password" />
            </label>
            <label class="form-field">
              <span>Confirm password</span>
              <input type="password" name="confirmPassword" autocomplete="new-password" />
            </label>
            <label class="form-field">
              <span>Two-factor authentication</span>
              <input type="text" value="${escapeHtml(security.twoFactor || "Enabled for admin accounts")}" readonly />
            </label>
            <label class="form-field form-field--wide">
              <span>Session policy</span>
              <input type="text" value="${escapeHtml(security.sessionPolicy || "Sessions expire after 12 hours of inactivity")}" readonly />
            </label>
            <div class="button-row">
              <button type="submit" class="button button--primary">Update security</button>
            </div>
          </form>
        </article>
      </section>
      <section class="admin-dashboard-grid admin-dashboard-grid--settings">
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>System preferences</h2>
              <p>Define moderation defaults, alerts, and communication cadence.</p>
            </div>
          </div>
          <form data-form="admin-settings-system" class="form-grid">
            <label class="form-field">
              <span>Currency</span>
              <input type="text" name="currency" value="${escapeHtml(system.currency || "USD")}" required />
            </label>
            <label class="form-field">
              <span>Moderation mode</span>
              <input type="text" name="moderationMode" value="${escapeHtml(system.moderationMode || "Manual review for flagged listings")}" required />
            </label>
            <label class="form-field">
              <span>Order alerts</span>
              <input type="text" name="orderAlerts" value="${escapeHtml(system.orderAlerts || "Instant")}" required />
            </label>
            <label class="form-field">
              <span>Email digest</span>
              <input type="text" name="emailDigest" value="${escapeHtml(system.emailDigest || "Daily")}" required />
            </label>
            <label class="form-field form-field--wide">
              <span>Seller approvals</span>
              <input type="text" name="autoApproveSellers" value="${escapeHtml(system.autoApproveSellers || "Manual approval required")}" required />
            </label>
            <div class="button-row">
              <button type="submit" class="button button--primary">Save preferences</button>
            </div>
          </form>
        </article>
        <article class="admin-panel">
          <div class="admin-panel__header">
            <div>
              <h2>Appearance</h2>
              <p>Choose how the admin console looks and feels during review.</p>
            </div>
          </div>
          <div class="admin-appearance-card">
            <div class="admin-appearance-card__row">
              <span>Current theme</span>
              <strong>${escapeHtml(state.theme === "dark" ? "Dark mode" : "Light mode")}</strong>
            </div>
            <div class="admin-appearance-card__row">
              <span>Density</span>
              <strong>${escapeHtml(appearance.density || "Comfortable")}</strong>
            </div>
            <div class="admin-appearance-card__row">
              <span>Accent profile</span>
              <strong>${escapeHtml(appearance.accentLabel || "SwiftBuy blue")}</strong>
            </div>
            <div class="button-row">
              <button type="button" class="button button--ghost" data-action="toggle-theme">Toggle theme</button>
            </div>
          </div>
        </article>
      </section>
    `,
  });
}

function renderAdminPage({
  current,
  title,
  description,
  searchRoute,
  searchPlaceholder,
  headActions = "",
  content,
}) {
  const notifications = Array.isArray(adminContent.notifications) ? adminContent.notifications : [];
  const unreadCount = notifications.filter((item) => item.unread).length;
  const profile = adminContent.settings?.profile || {};

  return `
    <section class="container section section--bottom">
      <div class="admin-shell">
        <aside class="admin-sidebar">
          <div class="admin-sidebar__brand">
            <span class="admin-sidebar__eyebrow">SwiftBuy Admin</span>
            <h1>Control center</h1>
            <p>Marketplace operations, moderation, analytics, and system oversight in one workspace.</p>
          </div>
          <nav class="admin-sidebar__nav" aria-label="Admin navigation">
            ${getAdminLinks()
              .map(
                (item) => `
                  <a href="${item.href}" class="admin-sidebar__link ${current === item.key ? "is-active" : ""}">
                    ${icon(item.icon, "icon tiny-icon")}
                    <span>${escapeHtml(item.label)}</span>
                  </a>
                `,
              )
              .join("")}
          </nav>
          <div class="admin-sidebar__footer">
            <div class="admin-sidebar__status">
              <span>Unread alerts</span>
              <strong>${unreadCount}</strong>
              <p>${unreadCount ? "Review notifications and marketplace signals." : "All clear across the admin queue."}</p>
            </div>
            <button type="button" class="admin-sidebar__link admin-sidebar__link--danger" data-action="logout">
              ${icon("rotate", "icon tiny-icon")}
              <span>Logout</span>
            </button>
          </div>
        </aside>
        <div class="admin-main">
          <header class="admin-topbar">
            <form data-form="workspace-search" data-search-route="${escapeHtml(searchRoute)}" class="admin-topbar__search">
              ${icon("search", "icon tiny-icon")}
              <input type="search" name="q" placeholder="${escapeHtml(searchPlaceholder)}" />
            </form>
            <div class="admin-topbar__actions">
              <a href="/add-product" class="button button--ghost">+ Add product</a>
              <a href="/admin-notifications" class="admin-topbar__notification ${current === "notifications" ? "is-active" : ""}">
                ${icon("mail", "icon tiny-icon")}
                <span>${unreadCount}</span>
              </a>
              <details class="admin-profile-menu">
                <summary>
                  <span class="admin-profile-menu__avatar">${icon("user", "icon tiny-icon")}</span>
                  <span class="admin-profile-menu__meta">
                    <strong>${escapeHtml(profile.name || "Admin User")}</strong>
                    <span>${escapeHtml(profile.role || "Marketplace admin")}</span>
                  </span>
                  ${icon("chevronDown", "icon tiny-icon")}
                </summary>
                <div class="admin-profile-menu__panel">
                  <a href="/admin-settings">Settings</a>
                  <a href="/admin-analytics">Analytics</a>
                  <button type="button" data-action="logout">Logout</button>
                </div>
              </details>
            </div>
          </header>
          <div class="admin-page-head">
            <div>
              <p class="section-kicker">Admin control center</p>
              <h1>${escapeHtml(title)}</h1>
              <p>${escapeHtml(description)}</p>
            </div>
            ${headActions ? `<div class="admin-page-head__actions">${headActions}</div>` : ""}
          </div>
          <div class="admin-page-content">${content}</div>
        </div>
      </div>
    </section>
  `;
}

function renderAdminKpiCard(item) {
  return `
    <article class="admin-kpi-card">
      <span class="admin-kpi-card__icon">${icon(item.icon || "grid")}</span>
      <div class="admin-kpi-card__copy">
        <span>${escapeHtml(item.label || "Metric")}</span>
        <strong>${escapeHtml(item.value || "0")}</strong>
        <p>${escapeHtml(item.delta || "No change")}</p>
      </div>
    </article>
  `;
}

function renderAdminActivityRow(item) {
  return `
    <article class="admin-activity-row">
      <span class="admin-activity-row__icon">${icon(item.icon || resolveActivityIcon(item.type), "icon tiny-icon")}</span>
      <div>
        <strong>${escapeHtml(item.title || "Activity")}</strong>
        <p>${escapeHtml(item.meta || "")}</p>
      </div>
    </article>
  `;
}

function renderAdminNotificationCard(item) {
  return `
    <article class="admin-panel admin-notification-card ${item.unread ? "is-unread" : ""}">
      <div class="admin-panel__header">
        <div>
          <h2>${escapeHtml(item.title || "Notification")}</h2>
          <p>${escapeHtml(item.category || "System alert")} | ${escapeHtml(item.time || "Just now")}</p>
        </div>
        <span class="status-pill ${getNotificationSeverityClass(item.severity)}">${escapeHtml(item.severity || "Info")}</span>
      </div>
      <p>${escapeHtml(item.message || "")}</p>
      <div class="admin-action-row">
        ${
          item.href
            ? `<a href="${escapeHtml(item.href)}" class="button button--ghost">Open</a>`
            : ""
        }
        <button
          type="button"
          class="button button--ghost"
          data-action="mark-admin-notification-read"
          data-notification-id="${escapeHtml(item.id || "")}"
        >
          ${item.unread ? "Mark read" : "Keep read"}
        </button>
      </div>
    </article>
  `;
}

function renderAdminFilterBar({ route, query, placeholder, filters = [] }) {
  return `
    <form data-form="workspace-search" data-search-route="${escapeHtml(route)}" class="admin-filter-bar">
      <label class="admin-filter-bar__search">
        ${icon("search", "icon tiny-icon")}
        <input type="search" name="q" value="${escapeHtml(query)}" placeholder="${escapeHtml(placeholder)}" />
      </label>
      ${filters
        .map(
          (filter) => `
            <label class="admin-filter-bar__field">
              <span>${escapeHtml(filter.label)}</span>
              <select name="${escapeHtml(filter.name)}">
                ${filter.options
                  .map(
                    ([value, label]) => `
                      <option value="${escapeHtml(value)}" ${filter.value === value ? "selected" : ""}>${escapeHtml(label)}</option>
                    `,
                  )
                  .join("")}
              </select>
            </label>
          `,
        )
        .join("")}
      <div class="admin-filter-bar__actions">
        <button type="submit" class="button button--primary">Apply</button>
      </div>
    </form>
  `;
}

function renderAdminTableShell({ label, table }) {
  return `
    <div class="admin-table-shell" role="region" aria-label="${escapeHtml(label)}">
      ${table}
    </div>
  `;
}

function renderAdminPagination(route, params, currentPage, totalPages) {
  if (totalPages <= 1) {
    return "";
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return `
    <nav class="admin-pagination" aria-label="Pagination">
      <a href="${buildPaginationHref(route, params, Math.max(1, currentPage - 1))}" class="button button--ghost ${currentPage === 1 ? "is-disabled" : ""}">Previous</a>
      <div class="admin-pagination__pages">
        ${pageNumbers
          .map(
            (page) => `
              <a href="${buildPaginationHref(route, params, page)}" class="admin-pagination__page ${page === currentPage ? "is-active" : ""}">
                ${page}
              </a>
            `,
          )
          .join("")}
      </div>
      <a href="${buildPaginationHref(route, params, Math.min(totalPages, currentPage + 1))}" class="button button--ghost ${currentPage === totalPages ? "is-disabled" : ""}">Next</a>
    </nav>
  `;
}

function renderAdminTab(route, params, key, value, label, active) {
  const next = new URLSearchParams(params);
  if (!value || value === "all") {
    next.delete(key);
  } else {
    next.set(key, value);
  }
  next.delete("page");

  return `
    <a href="${route}${next.toString() ? `?${next.toString()}` : ""}" class="admin-tab ${active ? "is-active" : ""}">
      ${escapeHtml(label)}
    </a>
  `;
}

function renderAdminDetailItem(label, value) {
  return `
    <div class="admin-detail-item">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>
  `;
}

function renderAdminEmptyState(title, description) {
  return `
    <div class="admin-empty-state">
      <strong>${escapeHtml(title)}</strong>
      <p>${escapeHtml(description)}</p>
    </div>
  `;
}

function renderAdminLineChart(items, { valueFormatter = (value) => `${value}`, tone = "primary", statLabel = "", statValue = "" } = {}) {
  if (!items.length) {
    return renderAdminEmptyState("No trend data", "Trend data will appear when the analytics feed is available.");
  }

  const width = 420;
  const height = 210;
  const padding = 20;
  const max = Math.max(...items.map((item) => item.value), 1);
  const baseline = height - padding;
  const points = items.map((item, index) => {
    const x = items.length === 1 ? width / 2 : padding + (index / (items.length - 1)) * (width - padding * 2);
    const y = baseline - (item.value / max) * (height - padding * 2);
    return { x, y };
  });
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`;
  const gridY = [0.25, 0.5, 0.75].map((step) => baseline - step * (height - padding * 2));

  return `
    <div class="admin-chart admin-chart--${escapeHtml(tone)}">
      <svg viewBox="0 0 ${width} ${height}" class="admin-chart__svg" aria-hidden="true">
        ${gridY.map((value) => `<line x1="${padding}" y1="${value}" x2="${width - padding}" y2="${value}"></line>`).join("")}
        <path d="${areaPath}" class="admin-chart__area"></path>
        <path d="${linePath}" class="admin-chart__line"></path>
        ${points.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="4"></circle>`).join("")}
      </svg>
      <div class="admin-chart__labels">
        ${items.map((item) => `<span>${escapeHtml(item.label)}</span>`).join("")}
      </div>
      <div class="admin-chart__meta">
        <div>
          <span>${escapeHtml(statLabel || "Latest value")}</span>
          <strong>${escapeHtml(statValue || valueFormatter(items[items.length - 1].value))}</strong>
        </div>
        <div>
          <span>Peak</span>
          <strong>${escapeHtml(valueFormatter(max))}</strong>
        </div>
      </div>
    </div>
  `;
}

function renderAdminBarChart(items, { valueFormatter = (value) => `${value}`, tone = "primary" } = {}) {
  if (!items.length) {
    return renderAdminEmptyState("No bar chart data", "Bar metrics will appear once the analytics feed is populated.");
  }

  const max = Math.max(...items.map((item) => item.value), 1);

  return `
    <div class="admin-bar-chart admin-bar-chart--${escapeHtml(tone)}">
      <div class="admin-bar-chart__bars">
        ${items
          .map(
            (item) => `
              <article class="admin-bar-chart__item">
                <span class="admin-bar-chart__value">${escapeHtml(valueFormatter(item.value))}</span>
                <div class="admin-bar-chart__track">
                  <span style="height:${Math.max(10, Math.round((item.value / max) * 100))}%"></span>
                </div>
                <strong>${escapeHtml(item.label)}</strong>
              </article>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderAdminPieChart(items) {
  if (!items.length) {
    return renderAdminEmptyState("No category mix", "Category share data will appear once the admin feed is available.");
  }

  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  const segments = items.map((item, index) => ({
    ...item,
    share: (item.value / total) * 100,
    color: ADMIN_CHART_COLORS[index % ADMIN_CHART_COLORS.length],
  }));

  return `
    <div class="admin-pie-layout">
      <div class="admin-pie-chart" style="background:${buildPieGradient(segments)}">
        <div class="admin-pie-chart__center">
          <span>Total mix</span>
          <strong>${total}</strong>
        </div>
      </div>
      <div class="admin-pie-legend">
        ${segments
          .map(
            (item) => `
              <article class="admin-pie-legend__item">
                <div class="admin-pie-legend__head">
                  <span class="admin-pie-legend__swatch" style="background:${item.color}"></span>
                  <strong>${escapeHtml(item.label)}</strong>
                  <span>${item.share.toFixed(0)}%</span>
                </div>
                <p>${escapeHtml(item.revenue || `${item.value} orders`)}</p>
              </article>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function getAdminLinks() {
  return [
    { key: "dashboard", href: "/admin-dashboard", label: "Dashboard", icon: "grid" },
    { key: "products", href: "/admin-products", label: "Products", icon: "package" },
    { key: "orders", href: "/admin-orders", label: "Orders", icon: "bag" },
    { key: "users", href: "/admin-users", label: "Users", icon: "user" },
    { key: "sellers", href: "/admin-sellers", label: "Sellers", icon: "home" },
    { key: "analytics", href: "/admin-analytics", label: "Analytics", icon: "sparkles" },
    { key: "notifications", href: "/admin-notifications", label: "Notifications", icon: "mail" },
    { key: "settings", href: "/admin-settings", label: "Settings", icon: "shield" },
  ];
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

function toSeriesArray(items) {
  return Array.isArray(items)
    ? items
        .map((item) => ({
          label: item?.label ? String(item.label) : "",
          value: Number(item?.value || 0),
        }))
        .filter((item) => item.label)
    : [];
}

function toSegmentArray(items) {
  return Array.isArray(items)
    ? items
        .map((item) => ({
          label: item?.label ? String(item.label) : "",
          value: Number(item?.value || 0),
          revenue: item?.revenue ? String(item.revenue) : "",
        }))
        .filter((item) => item.label)
    : [];
}

function sortAdminProducts(left, right, sort) {
  switch (sort) {
    case "price-desc":
      return Number(right.price || 0) - Number(left.price || 0);
    case "price-asc":
      return Number(left.price || 0) - Number(right.price || 0);
    case "stock-desc":
      return Number(right.stock || 0) - Number(left.stock || 0);
    case "stock-asc":
      return Number(left.stock || 0) - Number(right.stock || 0);
    default:
      return Date.parse(String(right.updatedAt || "")) - Date.parse(String(left.updatedAt || ""));
  }
}

function normalizeStockStatus(item) {
  const stock = Number(item?.stock || 0);
  const status = String(item?.status || "").toLowerCase();

  if (status.includes("out") || stock <= 0) {
    return "out";
  }
  if (status.includes("low") || stock <= 5) {
    return "low";
  }

  return "in-stock";
}

function resolveActivityIcon(type) {
  switch (String(type || "").toLowerCase()) {
    case "seller":
      return "home";
    case "order":
      return "bag";
    case "product":
      return "package";
    case "stock":
    case "alert":
      return "shield";
    default:
      return "sparkles";
  }
}

function buildPieGradient(items) {
  let current = 0;
  const segments = items.map((item) => {
    const start = current;
    current += item.share;
    return `${item.color} ${start}% ${current}%`;
  });

  return `conic-gradient(${segments.join(", ")})`;
}

function getNotificationSeverityClass(severity) {
  switch (String(severity || "").toLowerCase()) {
    case "critical":
      return "status-pill--cancelled";
    case "warning":
      return "status-pill--processing";
    default:
      return "status-pill--shipped";
  }
}

function getStatusPillClass(status) {
  const normalized = String(status || "").toLowerCase();

  if (normalized.includes("cancel") || normalized.includes("suspend") || normalized.includes("out")) {
    return "status-pill--cancelled";
  }
  if (
    normalized.includes("deliver") ||
    normalized.includes("active") ||
    normalized.includes("approve") ||
    normalized.includes("stock")
  ) {
    return "status-pill--delivered";
  }
  if (normalized.includes("ship")) {
    return "status-pill--shipped";
  }
  if (
    normalized.includes("process") ||
    normalized.includes("pend") ||
    normalized.includes("low") ||
    normalized.includes("inactive")
  ) {
    return "status-pill--processing";
  }

  return "status-pill--shipped";
}
