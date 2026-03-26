import { icon } from "../icons.js";
import {
  getCheckoutPaymentSummary,
  getMobileMoneyCountries,
  getMobileMoneyDialCode,
  getMobileMoneyProviderLabel,
  getMobileMoneyProviders,
  getPaymentGatewayLabel,
  getPaymentMethodLabel,
} from "../payments.js";
import { ui } from "../state.js";
import { getCartSubtotal, getDetailedCartItems } from "../store.js";
import { escapeHtml, money } from "../utils.js";
import { renderInputField } from "../components.js";

export function renderCheckoutPage() {
  const paymentMethod = normalizeCheckoutPaymentMethod(ui.checkout.paymentMethod);
  const cartItems = getDetailedCartItems();
  if (!cartItems.length) {
    return `
      <section class="container section section--bottom">
        <div class="empty-state">
          <div class="empty-state__icon">${icon("creditCard")}</div>
          <h1>Your cart is empty</h1>
          <p>Add products before starting checkout.</p>
          <a href="/products" class="button button--primary">Go shopping</a>
        </div>
      </section>
    `;
  }

  const subtotal = getCartSubtotal();
  const shipping = 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  return `
    <section class="container section section--tight">
      <div class="checkout-steps">
        ${renderCheckoutStep(1, "Shipping")}
        ${renderCheckoutStep(2, "Payment")}
        ${renderCheckoutStep(3, "Review")}
      </div>
      <div class="checkout-layout">
        <div class="checkout-main">
          ${
            ui.checkout.step === 1
              ? renderCheckoutShippingStep()
              : ui.checkout.step === 2
                ? renderCheckoutPaymentStep()
                : renderCheckoutReviewStep()
          }
        </div>
        <aside class="summary-card">
          <h2>Order summary</h2>
          <div class="summary-items">
            ${cartItems
              .map(
                (item) => `
                  <div class="summary-item">
                    <img src="${item.product.images[0]}" alt="${escapeHtml(item.product.name)}" />
                    <div>
                      <strong>${escapeHtml(item.product.name)}</strong>
                      <span>Qty ${item.quantity}</span>
                      <span>${money(item.lineTotal)}</span>
                    </div>
                  </div>
                `,
              )
              .join("")}
          </div>
          <div class="summary-lines">
            <div><span>Subtotal</span><strong>${money(subtotal)}</strong></div>
            <div><span>Shipping</span><strong>${money(shipping)}</strong></div>
            <div><span>Tax</span><strong>${money(tax)}</strong></div>
          </div>
          <div class="summary-total">
            <span>Total</span>
            <strong>${money(total)}</strong>
          </div>
          <div class="payment-trust-note">
            <strong>${escapeHtml(getPaymentMethodLabel(paymentMethod))}</strong>
            <p>${escapeHtml(getPaymentGatewayLabel(paymentMethod))}</p>
          </div>
        </aside>
      </div>
    </section>
  `;
}

function renderCheckoutStep(number, label) {
  const active = ui.checkout.step >= number;
  const complete = ui.checkout.step > number;
  return `
    <div class="checkout-step ${active ? "is-active" : ""}">
      <span class="checkout-step__number">${complete ? icon("check", "icon tiny-icon") : number}</span>
      <span>${label}</span>
    </div>
  `;
}

function renderCheckoutShippingStep() {
  const shipping = ui.checkout.shipping;
  return `
    <section class="panel-card">
      <div class="panel-card__header">
        ${icon("truck")}
        <div>
          <h2>Shipping information</h2>
          <p>Enter the delivery details for this order.</p>
        </div>
      </div>
      <form data-form="checkout-shipping" class="form-grid">
        ${renderInputField("Full name", "shipping.fullName", shipping.fullName, true)}
        ${renderInputField("Email", "shipping.email", shipping.email, true, "email")}
        ${renderInputField("Phone", "shipping.phone", shipping.phone, true, "tel")}
        ${renderInputField("Address line 1", "shipping.addressLine1", shipping.addressLine1, true, "text", true)}
        ${renderInputField("Address line 2", "shipping.addressLine2", shipping.addressLine2, false, "text", true)}
        ${renderInputField("City", "shipping.city", shipping.city, true)}
        ${renderInputField("State", "shipping.state", shipping.state, true)}
        ${renderInputField("ZIP code", "shipping.zipCode", shipping.zipCode, true)}
        ${renderInputField("Country", "shipping.country", shipping.country, true)}
        <button type="submit" class="button button--primary button--full">Continue to payment</button>
      </form>
    </section>
  `;
}

function renderCheckoutPaymentStep() {
  const paymentMethod = normalizeCheckoutPaymentMethod(ui.checkout.paymentMethod);
  const mobileMoney = ui.checkout.mobileMoney || { country: "GH", provider: "mtn-momo", phoneNumber: "" };
  const countries = getMobileMoneyCountries();
  const selectedCountry = countries.some((country) => country.code === mobileMoney.country)
    ? mobileMoney.country
    : "GH";
  const providers = getMobileMoneyProviders(selectedCountry);
  const selectedProvider = providers.some((provider) => provider.value === mobileMoney.provider)
    ? mobileMoney.provider
    : providers[0]?.value || "";
  const dialCode = getMobileMoneyDialCode(selectedCountry);

  return `
    <section class="panel-card">
      <div class="panel-card__header">
        ${icon("creditCard")}
        <div>
          <h2>Payment method</h2>
          <p>Choose a method and complete the required billing details.</p>
        </div>
      </div>
      <form data-form="checkout-payment" class="form-grid">
        <div class="checkout-payment-methods form-field--wide">
          ${renderPaymentMethodOption("card", "Card payment", icon("creditCard", "icon tiny-icon"), ["Visa", "Mastercard"], paymentMethod)}
          ${renderPaymentMethodOption("mobileMoney", "Mobile Money", icon("phone", "icon tiny-icon"), ["MoMo", "Cash"], paymentMethod)}
        </div>
        <div class="payment-gateway-card form-field--wide">
          <span class="payment-gateway-card__chip">${escapeHtml(getPaymentGatewayLabel(paymentMethod))}</span>
          <p>
            Card payments use Stripe Checkout and Mobile Money uses Paystack hosted checkout.
          </p>
        </div>
        ${
          paymentMethod === "card"
            ? `
              <div class="payment-gateway-card form-field--wide">
                <span class="payment-gateway-card__chip">Stripe hosted checkout</span>
                <p>Click <strong>Review order</strong>, then <strong>Pay</strong> to continue to Stripe and enter your card details securely.</p>
              </div>
            `
            : paymentMethod === "mobileMoney"
              ? `
                <div class="payment-gateway-card form-field--wide">
                  <span class="payment-gateway-card__chip">Paystack hosted checkout</span>
                  <p>Click <strong>Review order</strong>, then <strong>Pay</strong> to continue to Paystack and approve your Mobile Money payment.</p>
                </div>
                <label class="form-field">
                  <span>Country *</span>
                  <select name="mobileMoneyCountry" data-checkout-field="mobileMoney.country" required>
                    ${countries
                      .map(
                        (country) => `
                          <option value="${country.code}" ${country.code === selectedCountry ? "selected" : ""}>
                            ${escapeHtml(country.name)} (${escapeHtml(country.dialCode)})
                          </option>
                        `,
                      )
                      .join("")}
                  </select>
                </label>
                <label class="form-field">
                  <span>Provider *</span>
                  <select name="mobileMoneyProvider" data-checkout-field="mobileMoney.provider" required>
                    ${providers
                      .map(
                        (provider) => `
                          <option value="${provider.value}" ${provider.value === selectedProvider ? "selected" : ""}>
                            ${escapeHtml(provider.label)}
                          </option>
                        `,
                      )
                      .join("")}
                  </select>
                </label>
                <label class="form-field form-field--wide">
                  <span>Mobile number *</span>
                  <div class="input-prefix-wrap">
                    <span class="input-prefix-wrap__prefix">${escapeHtml(dialCode)}</span>
                    <input
                      type="tel"
                      name="mobileMoneyPhone"
                      value="${escapeHtml(mobileMoney.phoneNumber || "")}"
                      inputmode="numeric"
                      placeholder="24 123 4567"
                      data-checkout-field="mobileMoney.phoneNumber"
                      required
                    />
                  </div>
                </label>
                <div class="payment-brand-strip form-field--wide" aria-label="Mobile money providers">
                  <span class="payment-brand payment-brand--momo">MoMo</span>
                  <span class="payment-brand payment-brand--cash">Cash</span>
                  <span class="payment-brand payment-brand--provider">${escapeHtml(getMobileMoneyProviderLabel(selectedCountry, selectedProvider))}</span>
                </div>
              `
              : ""
        }
        <div class="button-row button-row--split">
          <button type="button" class="button button--ghost" data-action="checkout-back">Back</button>
          <button type="submit" class="button button--primary">Review order</button>
        </div>
      </form>
    </section>
  `;
}

function renderCheckoutReviewStep() {
  const normalizedCheckout = {
    ...ui.checkout,
    paymentMethod: normalizeCheckoutPaymentMethod(ui.checkout.paymentMethod),
  };
  const shipping = ui.checkout.shipping;
  const subtotal = getCartSubtotal();
  const shippingCost = 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shippingCost + tax;
  return `
    <section class="panel-card">
      <div class="panel-card__header">
        ${icon("check")}
        <div>
          <h2>Review your order</h2>
          <p>Confirm the shipping details and payment method before placing the order.</p>
        </div>
      </div>
      <div class="review-grid">
        <section>
          <h3>Shipping address</h3>
          <p>${escapeHtml(shipping.fullName)}</p>
          <p>${escapeHtml(shipping.addressLine1)}</p>
          ${shipping.addressLine2 ? `<p>${escapeHtml(shipping.addressLine2)}</p>` : ""}
          <p>${escapeHtml(`${shipping.city}, ${shipping.state} ${shipping.zipCode}`)}</p>
          <p>${escapeHtml(shipping.country)}</p>
          <p>${escapeHtml(shipping.phone)}</p>
          <p>${escapeHtml(shipping.email)}</p>
        </section>
        <section>
          <h3>Payment</h3>
          <p>${escapeHtml(getCheckoutPaymentSummary(normalizedCheckout))}</p>
          <p>${escapeHtml(getPaymentGatewayLabel(normalizedCheckout.paymentMethod))}</p>
        </section>
      </div>
      ${
        ui.checkout.paymentError
          ? `
            <div class="payment-error-note">
              <strong>Payment issue</strong>
              <p>${escapeHtml(ui.checkout.paymentError)}</p>
            </div>
          `
          : ""
      }
      <div class="payment-review-card">
        <strong>Amount to authorize</strong>
        <p>${money(total)}</p>
      </div>
      <div class="button-row button-row--split">
        <button type="button" class="button button--ghost" data-action="checkout-back">Back</button>
        <button
          type="button"
          class="button button--success"
          data-action="place-order"
          ${ui.checkout.paymentProcessing ? "disabled aria-disabled=\"true\"" : ""}
        >
          ${ui.checkout.paymentProcessing ? `${icon("clock", "icon tiny-icon")} Processing payment...` : `Pay ${money(total)}`}
        </button>
      </div>
    </section>
  `;
}

function renderPaymentMethodOption(value, label, iconMarkup, brands = [], selectedMethod = "card") {
  return `
    <label class="radio-card radio-card--payment">
      <input type="radio" name="paymentMethod" value="${value}" ${selectedMethod === value ? "checked" : ""} data-checkout-field="paymentMethod" />
      <span class="radio-card__copy">
        <span class="radio-card__title">${iconMarkup} ${escapeHtml(label)}</span>
        ${
          brands.length
            ? `<span class="radio-card__brands">${brands
                .map((brand) => `<span>${escapeHtml(brand)}</span>`)
                .join("")}</span>`
            : ""
        }
      </span>
    </label>
  `;
}

function normalizeCheckoutPaymentMethod(method) {
  return method === "mobileMoney" || method === "card" ? method : "card";
}
