import {
  aboutContent,
  categories,
  contactCards,
  contactPageContent,
  faqItems,
  faqPageContent,
  orderConfirmationContent,
  sellerContent,
} from "../data.js";
import { icon } from "../icons.js";
import { getStoredOrderPaymentSummary } from "../payments.js";
import { state, ui } from "../state.js";
import { escapeHtml, money } from "../utils.js";

function getAuthFlowHref(path) {
  const params = new URLSearchParams(window.location.search);
  const next = params.get("next");

  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return path;
  }

  const nextParams = new URLSearchParams();
  nextParams.set("next", next);
  return `${path}?${nextParams.toString()}`;
}

export function renderLoginPage() {
  if (state.user) {
    return renderAlreadySignedIn("You are already signed in.", "/profile", "Go to account");
  }

  return `
    <section class="container section section--bottom">
      <div class="auth-shell">
        <div class="auth-card">
          <div class="auth-head">
            <span class="brand-mark brand-mark--large">${icon("zap", "icon brand-icon")}</span>
            <h1>Sign in</h1>
            <p>Sign in to your SwiftBuy account.</p>
          </div>
          <form data-form="login" class="form-stack">
            <label class="form-field">
              <span>Email</span>
              <input type="email" name="email" required placeholder="you@example.com" />
            </label>
            <label class="form-field">
              <span>Password</span>
              <div class="password-field">
                <input id="login-password" type="password" name="password" minlength="8" required placeholder="Enter password" />
                <button type="button" class="ghost-button" data-action="toggle-password" data-target="login-password">Show</button>
              </div>
            </label>
            <div class="auth-meta">
              <a href="${getAuthFlowHref("/forgot-password")}">Forgot password?</a>
            </div>
            <button type="submit" class="button button--primary button--full">Sign in</button>
          </form>
          <p class="auth-switch">New to SwiftBuy? <a href="${getAuthFlowHref("/register")}">Create an account</a></p>
        </div>
      </div>
    </section>
  `;
}

export function renderRegisterPage() {
  if (state.user) {
    return renderAlreadySignedIn("You already have an active session.", "/profile", "Go to account");
  }

  return `
    <section class="container section section--bottom">
      <div class="auth-shell">
        <div class="auth-card">
          <div class="auth-head">
            <h1>Create account</h1>
            <p>Join SwiftBuy and keep your cart, wishlist, and orders in one place.</p>
          </div>
          <form data-form="register" class="form-stack">
            <label class="form-field">
              <span>Full name</span>
              <input type="text" name="name" minlength="2" required placeholder="John Doe" />
            </label>
            <label class="form-field">
              <span>Email</span>
              <input type="email" name="email" required placeholder="you@example.com" />
            </label>
            <label class="form-field">
              <span>Password</span>
              <div class="password-field">
                <input id="register-password" type="password" name="password" minlength="8" required placeholder="Create password" />
                <button type="button" class="ghost-button" data-action="toggle-password" data-target="register-password">Show</button>
              </div>
            </label>
            <label class="form-field">
              <span>Confirm password</span>
              <input type="password" name="confirmPassword" minlength="8" required placeholder="Confirm password" />
            </label>
            <button type="submit" class="button button--primary button--full">Create account</button>
          </form>
          <p class="auth-switch">Already have an account? <a href="${getAuthFlowHref("/login")}">Sign in</a></p>
        </div>
      </div>
    </section>
  `;
}

export function renderForgotPasswordPage() {
  const email = ui.passwordReset.email || state.user?.email || "";

  return `
    <section class="container section section--bottom">
      <div class="panel-card panel-card--narrow">
        <div class="panel-card__header">
          ${icon("shield")}
          <div>
            <h2>Reset your password</h2>
            <p>Enter the email linked to your account and we will send a secure reset link.</p>
          </div>
        </div>
        <form data-form="forgot-password-request" class="form-stack">
          <label class="form-field">
            <span>Email address</span>
            <input type="email" name="email" value="${escapeHtml(email)}" required placeholder="you@example.com" />
          </label>
          <div class="button-row">
            <button type="submit" class="button button--primary">Send reset link</button>
            <a href="${getAuthFlowHref("/login")}" class="button button--ghost">Back to sign in</a>
          </div>
        </form>
      </div>
    </section>
  `;
}

export function renderForgotPasswordVerifyPage() {
  const email = ui.passwordReset.email || "";

  return `
    <section class="container section section--bottom">
      <div class="panel-card panel-card--narrow">
        <div class="panel-card__header">
          ${icon("mail")}
          <div>
            <h2>Check your inbox</h2>
            <p>Open the password reset email and click the secure link to continue.</p>
          </div>
        </div>
        <div class="form-stack">
          <p class="shipping-note">
            ${email ? `Reset link sent to <strong>${escapeHtml(email)}</strong>.` : "Use the same device and browser when opening the email link."}
          </p>
          <div class="button-row">
            <button type="button" class="button button--primary" data-action="resend-password-reset-email">Resend reset link</button>
            <a href="${getAuthFlowHref("/login")}" class="button button--ghost">Back to sign in</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderResetPasswordPage() {
  return `
    <section class="container section section--bottom">
      <div class="panel-card panel-card--narrow">
        <div class="panel-card__header">
          ${icon("rotate")}
          <div>
            <h2>Create new password</h2>
            <p>Use at least 8 characters including letters and numbers. This page works only from your email reset link.</p>
          </div>
        </div>
        <form data-form="reset-password" class="form-stack">
          <label class="form-field">
            <span>New password</span>
            <div class="password-field">
              <input id="reset-password" type="password" name="password" minlength="8" required placeholder="Create a new password" />
              <button type="button" class="ghost-button" data-action="toggle-password" data-target="reset-password">Show</button>
            </div>
          </label>
          <label class="form-field">
            <span>Confirm password</span>
            <div class="password-field">
              <input id="reset-confirm-password" type="password" name="confirmPassword" minlength="8" required placeholder="Confirm password" />
              <button type="button" class="ghost-button" data-action="toggle-password" data-target="reset-confirm-password">Show</button>
            </div>
          </label>
          <button type="submit" class="button button--primary">Update password</button>
        </form>
      </div>
    </section>
  `;
}

export function renderResetPasswordSuccessPage() {
  return `
    <section class="container section section--bottom">
      <div class="confirmation-card">
        <div class="confirmation-icon">${icon("check")}</div>
        <p class="section-kicker">Password updated</p>
        <h1>You are ready to sign back in</h1>
        <p>Your password has been updated successfully.</p>
        <div class="button-row">
          <a href="${getAuthFlowHref("/login")}" class="button button--primary">Return to sign in</a>
          <button type="button" class="button button--ghost" data-action="restart-password-reset">Start another reset</button>
        </div>
      </div>
    </section>
  `;
}

export function renderProfilePage() {
  const profileUser = state.user || {
    name: "SwiftBuy Member",
    username: "swiftbuy.member",
    email: "member@swiftbuy.demo",
    phone: "",
  };
  const username = getProfileUsername(profileUser);
  const phone = profileUser.phone || "Phone not added yet";
  const initials = getProfileInitials(profileUser.name || profileUser.email || "SB");
  const roleLabel =
    profileUser.role === "seller" || profileUser.role === "reseller"
      ? "Reseller account"
      : "Buyer account";

  const sellerProfile =
    state.user && state.seller.ownerEmail === state.user.email
      ? state.seller
      : { ownerEmail: "", products: [], ordersReceived: 0, earnings: 0 };

  const showSellerWorkspace =
    profileUser.role === "seller" ||
    profileUser.role === "reseller" ||
    sellerProfile.products.length > 0;
  const totalOrders = Array.isArray(state.orders)
    ? state.orders.filter((order) => Number(order?.backendOrderId) > 0).length
    : 0;
  const wishlistTotal = Array.isArray(state.wishlist) ? state.wishlist.length : 0;
  const sellerOrders = Array.isArray(sellerContent.orders) ? sellerContent.orders.length : 0;

  return `
    <section class="container section section--bottom">
      <div class="profile-shell profile-shell--professional">
        <section class="profile-card profile-card--identity">
          <div class="profile-identity">
            <span class="profile-avatar">${escapeHtml(initials)}</span>
            <div class="profile-identity__copy">
              <h1>${escapeHtml(profileUser.name || "SwiftBuy Member")}</h1>
              <p class="profile-identity__username">@${escapeHtml(username)}</p>
              <div class="profile-identity__badges">
                <span class="profile-tag">${escapeHtml(roleLabel)}</span>
                <span class="profile-chip">Verified member</span>
              </div>
            </div>
          </div>
          <div class="profile-contact-list">
            <p>${icon("mail", "icon tiny-icon")} ${escapeHtml(profileUser.email || "Email not set")}</p>
            <p>${icon("phone", "icon tiny-icon")} ${escapeHtml(phone)}</p>
          </div>
        </section>

        <section class="profile-status-grid">
          <article class="profile-status-card">
            <span class="profile-status-card__icon">${icon("bag")}</span>
            <strong>${totalOrders}</strong>
            <span>Total orders placed</span>
          </article>
          <article class="profile-status-card">
            <span class="profile-status-card__icon">${icon("heart")}</span>
            <strong>${wishlistTotal}</strong>
            <span>Items in wishlist</span>
          </article>
          <article class="profile-status-card">
            <span class="profile-status-card__icon">${icon(showSellerWorkspace ? "package" : "shield")}</span>
            <strong>${showSellerWorkspace ? sellerProfile.products.length : "Active"}</strong>
            <span>${showSellerWorkspace ? `${sellerOrders} seller orders tracked` : "Secure account status"}</span>
          </article>
        </section>

        <section class="profile-card profile-card--edit">
          <div class="profile-section__head">
            <div>
              <h2>Profile details</h2>
              <p>Maintain accurate account information for checkout, communication, and seller tools.</p>
            </div>
          </div>
          <form data-form="account-profile" class="form-grid">
            <label class="form-field">
              <span>Full name</span>
              <input type="text" name="name" value="${escapeHtml(profileUser.name || "")}" minlength="2" required />
            </label>
            <label class="form-field">
              <span>Username</span>
              <input type="text" name="username" value="${escapeHtml(username)}" minlength="2" required />
            </label>
            <label class="form-field">
              <span>Email</span>
              <input type="email" name="email" value="${escapeHtml(profileUser.email || "")}" required />
            </label>
            <label class="form-field">
              <span>Phone</span>
              <input type="tel" name="phone" value="${escapeHtml(profileUser.phone || "")}" placeholder="+233 24 000 0000" />
            </label>
            <div class="button-row">
              <button type="submit" class="button button--primary">Save profile</button>
            </div>
          </form>
        </section>

        ${
          showSellerWorkspace
            ? `
              <section class="profile-card">
                <div class="profile-section__head">
                  <div>
                    <h2>Seller workspace</h2>
                    <p>Manage catalog listings and orders with a cleaner workflow.</p>
                  </div>
                </div>
                <div class="profile-tile-grid profile-tile-grid--two">
                  ${renderProfileTile({
                    href: "/seller-products",
                    iconName: "package",
                    title: "Manage Listings",
                    meta: `${sellerProfile.products.length} active`,
                    description: "Update product details, inventory, and pricing.",
                  })}
                  ${renderProfileTile({
                    href: "/seller-orders",
                    iconName: "bag",
                    title: "Seller Orders",
                    meta: `${sellerOrders} tracked`,
                    description: "Review status, totals, and customer order flow.",
                  })}
                </div>
              </section>
            `
            : `
              <section class="profile-card profile-card--sell">
                <div class="profile-section__head">
                  <div>
                    <h2>Start selling on SwiftBuy</h2>
                    <p>Create your first listing and unlock full seller workspace access.</p>
                  </div>
                </div>
                <div class="button-row">
                  <a href="/add-product" class="button button--primary">Create first listing</a>
                </div>
              </section>
            `
        }

        <section class="profile-card profile-card--danger">
          <div class="profile-section__head">
            <div>
              <h2>Sign out</h2>
              <p>End this session on the current device.</p>
            </div>
          </div>
          <div class="button-row">
            <button type="button" class="button button--danger" data-action="logout">Sign out</button>
          </div>
        </section>
      </div>
    </section>
  `;
}

export function renderAddProductPage() {
  return `
    <section class="container section section--bottom">
      <div class="page-hero">
        <p class="section-kicker">Reseller tools</p>
        <h1>Add a product</h1>
        <p>Create a clean listing and upload product photos from local storage or a phone gallery.</p>
      </div>
      <div class="listing-layout">
        <div class="panel-card listing-card">
          <div class="panel-card__header">
            <div>
              <h2>Product details</h2>
              <p>Complete all details and upload a clear product image before publishing.</p>
            </div>
            <div class="listing-badge">
              ${icon("package")}
              <span>New listing</span>
            </div>
          </div>
          <form data-form="add-product" class="form-grid listing-form">
            <label class="form-field form-field--wide">
              <span>Product name</span>
              <input type="text" name="name" required placeholder="Noise cancelling headphones" />
            </label>
            <label class="form-field">
              <span>Price</span>
              <input type="number" name="price" min="0.01" step="0.01" required placeholder="199.99" />
            </label>
            <label class="form-field">
              <span>Original price</span>
              <input type="number" name="originalPrice" min="0.01" step="0.01" placeholder="249.99" />
            </label>
            <label class="form-field">
              <span>Category</span>
              <select name="category" required>
                <option value="">Select a category</option>
                ${categories
                  .map((category) => `<option value="${escapeHtml(category.name)}">${escapeHtml(category.name)}</option>`)
                  .join("")}
              </select>
            </label>
            <label class="form-field">
              <span>Brand</span>
              <input type="text" name="brand" required placeholder="SwiftAudio" />
            </label>
            <label class="form-field">
              <span>Stock</span>
              <input type="number" name="stock" min="0" step="1" required placeholder="12" />
            </label>
            <label class="form-field">
              <span>Inventory status</span>
              <select name="inventoryStatus">
                <option value="In stock">In stock</option>
                <option value="Low stock">Low stock</option>
                <option value="Out of stock">Out of stock</option>
                <option value="Pre-order">Pre-order</option>
              </select>
            </label>
            <label class="form-field">
              <span>Image URL</span>
              <input type="url" name="imageUrl" placeholder="https://images.unsplash.com/..." />
            </label>
            <label class="form-field">
              <span>Secondary image URL</span>
              <input type="url" name="secondaryImageUrl" placeholder="https://images.unsplash.com/..." />
            </label>
            <label class="form-field form-field--wide">
              <span>Secondary image preview (hover image)</span>
              <div class="listing-upload-preview-shell">
                <img class="listing-upload-preview" data-secondary-url-preview hidden alt="Secondary product preview" />
                <div class="listing-upload-placeholder">
                  <span class="listing-upload-placeholder__icon">${icon("package")}</span>
                  <strong>Hover image preview</strong>
                  <p>This image appears when users hover the product card.</p>
                </div>
              </div>
              <small class="listing-upload-help">Paste a secondary image URL to preview the hover image.</small>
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
                  <img class="listing-upload-preview" data-upload-preview hidden alt="Uploaded product preview" />
                  <div class="listing-upload-placeholder">
                    <span class="listing-upload-placeholder__icon">${icon("package")}</span>
                    <strong>Preview before publishing</strong>
                    <p>Your selected image will appear here before the product is uploaded.</p>
                  </div>
                </div>
              </div>
              <small class="listing-upload-help">Select an image from local storage or phone gallery. Max size 10.0 MB.</small>
            </label>
            <label class="form-field form-field--wide">
              <span>Short description</span>
              <textarea
                name="description"
                rows="6"
                minlength="20"
                required
                placeholder="Describe features, fit, and why customers should buy this product."
              ></textarea>
            </label>
            <div class="button-row">
              <button type="submit" class="button button--primary">Publish product</button>
              <a href="/seller-products" class="button button--ghost">Manage goods</a>
            </div>
          </form>
        </div>
      </div>
    </section>
  `;
}

export function renderAboutPage() {
  return `
    <section class="container section section--tight">
      <div class="page-hero page-hero--center">
        <p class="section-kicker">${escapeHtml(aboutContent.hero?.kicker || "About")}</p>
        <h1>${escapeHtml(aboutContent.hero?.title || "About SwiftBuy")}</h1>
        <p>${escapeHtml(aboutContent.hero?.description || "We connect shoppers with trusted sellers and reliable checkout.")}</p>
      </div>
      <div class="story-grid">
        <div class="story-copy">
          <h2 class="section-title">${escapeHtml(aboutContent.story?.title || "Our story")}</h2>
          <p class="lead-copy">${escapeHtml(aboutContent.story?.lead || "Built for fast and reliable shopping experiences.")}</p>
          <p>${escapeHtml(aboutContent.story?.body || "SwiftBuy helps teams launch and review modern marketplace interfaces quickly.")}</p>
        </div>
        <div class="story-media">
          <img src="${aboutContent.story?.image || ""}" alt="SwiftBuy team" />
        </div>
      </div>
    </section>
  `;
}

export function renderContactPage() {
  const contactName = escapeHtml(String(state.user?.name || "").trim());
  const contactEmail = escapeHtml(String(state.user?.email || "").trim().toLowerCase());

  return `
    <section class="container section section--tight">
      <div class="page-hero page-hero--center">
        <p class="section-kicker">${escapeHtml(contactPageContent.hero?.kicker || "Contact")}</p>
        <h1>${escapeHtml(contactPageContent.hero?.title || "We are here to help")}</h1>
        <p>${escapeHtml(contactPageContent.hero?.description || "Send us your questions and our team will get back to you.")}</p>
      </div>
      <div class="contact-grid">
        ${(contactCards || [])
          .map(
            (card) => `
              <article class="info-card">
                ${icon(card.icon || "mail")}
                <h2>${escapeHtml(card.title || "Contact")}</h2>
                <strong>${escapeHtml(card.info || "")}</strong>
                <p>${escapeHtml(card.detail || "")}</p>
              </article>
            `,
          )
          .join("")}
      </div>
      <div class="panel-card panel-card--narrow">
        <div class="panel-card__header">
          ${icon("send")}
          <div>
            <h2>${escapeHtml(contactPageContent.form?.title || "Send a message")}</h2>
            <p>${escapeHtml(contactPageContent.form?.description || "Our support team usually replies within one business day.")}</p>
          </div>
        </div>
        <form data-form="contact" class="form-grid">
          <label class="form-field">
            <span>Name</span>
            <input type="text" name="name" minlength="2" value="${contactName}" required />
          </label>
          <label class="form-field">
            <span>Email</span>
            <input type="email" name="email" value="${contactEmail}" required />
          </label>
          <label class="form-field form-field--wide">
            <span>Subject</span>
            <input type="text" name="subject" minlength="3" required />
          </label>
          <label class="form-field form-field--wide">
            <span>Message</span>
            <textarea name="message" rows="6" minlength="10" required></textarea>
          </label>
          <button type="submit" class="button button--primary button--full">${escapeHtml(contactPageContent.form?.submitLabel || "Send message")}</button>
        </form>
      </div>
    </section>
  `;
}

export function renderFaqPage() {
  return `
    <section class="container section section--tight">
      <div class="page-hero page-hero--center">
        <p class="section-kicker">${escapeHtml(faqPageContent.hero?.kicker || "FAQ")}</p>
        <h1>${escapeHtml(faqPageContent.hero?.title || "Frequently asked questions")}</h1>
        <p>${escapeHtml(faqPageContent.hero?.description || "Find quick answers to common shipping, payment, and account questions.")}</p>
      </div>
      <div class="faq-list">
        ${(faqItems || [])
          .map(
            (faq) => `
              <details class="faq-item">
                <summary>
                  <span>${escapeHtml(faq.question || "Question")}</span>
                  ${icon("chevronDown", "icon tiny-icon")}
                </summary>
                <p>${escapeHtml(faq.answer || "")}</p>
              </details>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

export function renderOrderConfirmationPage() {
  const order = state.orders.find((item) => item.id === ui.lastOrderId) || state.orders[0];
  const orderItems = order?.items?.length ? order.items : [];
  const itemCount = order?.itemsCount || orderItems.length || 0;

  return `
    <section class="container section section--bottom">
      <div class="confirmation-card">
        <div class="confirmation-icon">${icon("check")}</div>
        <p class="section-kicker">${escapeHtml(orderConfirmationContent.kicker || "Order confirmed")}</p>
        <h1>${escapeHtml(orderConfirmationContent.title || "Thank you for your purchase")}</h1>
        <p>Order #${order ? order.id : "000000"} ${escapeHtml(orderConfirmationContent.description || "has been placed successfully.")}</p>
        ${
          order
            ? `
              <div class="payment-confirmation-card">
                <div>
                  <span>Payment</span>
                  <strong>${escapeHtml(getStoredOrderPaymentSummary(order))}</strong>
                </div>
                <div>
                  <span>Reference</span>
                  <strong>${escapeHtml(order.payment?.id || "Pending")}</strong>
                </div>
                <div>
                  <span>Total charged</span>
                  <strong>${money(order.total || 0)}</strong>
                </div>
              </div>
            `
            : ""
        }
        ${
          order
            ? `
              <div class="confirmation-order-summary">
                <div class="summary-lines">
                  <div><span>Order ID</span><strong>#${escapeHtml(order.id)}</strong></div>
                  <div><span>Items</span><strong>${itemCount}</strong></div>
                </div>
                ${
                  orderItems.length
                    ? `
                      <div class="summary-items">
                        ${orderItems
                          .map(
                            (item) => `
                              <div class="summary-item">
                                <span>${escapeHtml(item.name)} x${item.quantity || 1}</span>
                                <strong>${money(Number(item.price || 0) * Number(item.quantity || 1))}</strong>
                              </div>
                            `,
                          )
                          .join("")}
                      </div>
                    `
                    : ""
                }
              </div>
            `
            : ""
        }
        <div class="button-row">
          <a href="${orderConfirmationContent.primaryHref || "/order-history"}" class="button button--primary">${escapeHtml(orderConfirmationContent.primaryLabel || "View orders")}</a>
          <a href="${orderConfirmationContent.secondaryHref || "/"}" class="button button--ghost">${escapeHtml(orderConfirmationContent.secondaryLabel || "Continue shopping")}</a>
        </div>
      </div>
    </section>
  `;
}

export function renderNotFoundPage() {
  return `
    <section class="container section section--bottom">
      <div class="empty-state">
        <div class="empty-state__icon">${icon("zap")}</div>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist or may have moved.</p>
        <div class="button-row">
          <a href="/" class="button button--primary">Back to home</a>
          <button type="button" class="button button--ghost" data-action="go-back">Go back</button>
        </div>
      </div>
    </section>
  `;
}

function renderAlreadySignedIn(message, href, cta) {
  return `
    <section class="container section section--bottom">
      <div class="empty-state">
        <div class="empty-state__icon">${icon("user")}</div>
        <h1>Account active</h1>
        <p>${escapeHtml(message)}</p>
        <a href="${href}" class="button button--primary">${escapeHtml(cta)}</a>
      </div>
    </section>
  `;
}

function renderProfileTile({ href, action, message = "", iconName, title, meta, description, tone = "default" }) {
  const content = `
    <span class="profile-tile__icon">${icon(iconName)}</span>
    <div class="profile-tile__body">
      <h3>${escapeHtml(title)}</h3>
      <strong>${escapeHtml(meta)}</strong>
      <p>${escapeHtml(description)}</p>
    </div>
  `;

  if (href) {
    return `<a href="${href}" class="profile-tile ${tone === "danger" ? "profile-tile--danger" : ""}">${content}</a>`;
  }

  return `
    <button
      type="button"
      class="profile-tile ${tone === "danger" ? "profile-tile--danger" : ""}"
      ${action ? `data-action="${action}"` : ""}
      ${message ? `data-message="${escapeHtml(message)}"` : ""}
    >
      ${content}
    </button>
  `;
}

function getProfileInitials(name) {
  const words = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (!words.length) {
    return "SB";
  }

  return words.map((word) => word.charAt(0).toUpperCase()).join("");
}

function getProfileUsername(user) {
  if (user.username) {
    return user.username.replace(/^@+/, "");
  }

  if (user.email) {
    return user.email.split("@")[0].toLowerCase();
  }

  return String(user.name || "swiftbuy")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ".");
}
