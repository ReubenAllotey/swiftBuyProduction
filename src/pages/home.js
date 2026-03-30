import {
  categories,
  homeBenefits,
  homeContent,
  products,
  trustedBrands,
} from "../data.js";
import { getFeaturedProducts, getNewProducts } from "../catalog.js";
import { icon } from "../icons.js";
import { escapeHtml, money } from "../utils.js";
import {
  renderHeroCarousel,
  renderNewsletterPanel,
  renderProductGrid,
  renderSectionHeader,
} from "../components.js";

export function renderHomePage() {
  const featuredProducts = getFeaturedProducts(4);
  const newProducts = getNewProducts(4);
  const flashProducts = products.filter((product) => product.originalPrice).slice(0, 3);
  const brandMarqueeItems = [...trustedBrands, ...trustedBrands]
    .map(
      (brand, index) =>
        `<span class="brand-strip__item"${index >= trustedBrands.length ? ' aria-hidden="true"' : ""}>${escapeHtml(brand)}</span>`,
    )
    .join("");

  return `
    <section class="container section section--tight reveal">
      ${renderHeroCarousel()}
    </section>

    <section class="container section reveal">
      <div class="benefit-grid">
        ${homeBenefits
          .map(
            (item) => `
              <article class="benefit-card">
                <span class="benefit-card__icon">${icon(item.icon)}</span>
                <div>
                  <h3>${escapeHtml(item.title)}</h3>
                  <p>${escapeHtml(item.detail)}</p>
                </div>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>

    <section class="container section reveal">
      <div class="spotlight-panel">
        <div class="section-heading section-heading--spread">
          <div>
            <p class="section-kicker">${icon("zap", "icon tiny-icon")} ${escapeHtml(homeContent.flashSale.kicker)}</p>
            <h2 class="section-title">${escapeHtml(homeContent.flashSale.title)}</h2>
          </div>
          <div class="countdown">
            <span>Ends in</span>
            <div class="countdown__track">
              <strong data-countdown="hours">13</strong>
              <span>:</span>
              <strong data-countdown="minutes">00</strong>
              <span>:</span>
              <strong data-countdown="seconds">00</strong>
            </div>
          </div>
        </div>
        <div class="today-only-grid">
          ${flashProducts
            .map(
              (product) => `
                <a href="/product/${product.id}" class="today-only-card">
                  <div class="today-only-card__media">
                    <img src="${product.images[0]}" alt="${escapeHtml(product.name)}" />
                  </div>
                  <div class="today-only-card__body">
                    <p class="eyebrow">${escapeHtml(product.brand)}</p>
                    <h3>${escapeHtml(product.name)}</h3>
                    <div class="price-row">
                      <strong>${money(product.price)}</strong>
                      <span>${money(product.originalPrice)}</span>
                    </div>
                    <span class="pill pill--danger">Save ${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%</span>
                  </div>
                </a>
              `,
            )
            .join("")}
        </div>
        <div class="spotlight-panel__cta">
          <a href="${homeContent.flashSale.ctaHref}" class="button button--primary">${escapeHtml(homeContent.flashSale.ctaLabel)} ${icon("arrowRight", "icon tiny-icon")}</a>
        </div>
      </div>
    </section>

    <section class="container section reveal">
      ${renderSectionHeader("Explore", "Shop by category", "/products", "All products")}
      <div class="category-grid">
        ${categories
          .map(
            (category) => `
              <a href="/products?category=${category.slug}" class="category-card">
                <img src="${category.image}" alt="${escapeHtml(category.name)}" />
                <span>${escapeHtml(category.name)}</span>
              </a>
            `,
          )
          .join("")}
      </div>
    </section>

    <section class="container section reveal">
      <div class="story-grid">
        <div class="story-media">
          <img
            src="${homeContent.story.image}"
            alt="SwiftBuy storefront"
          />
          <div class="story-stats">
            ${homeContent.story.stats
              .map(
                (item) => `
                  <div><strong>${escapeHtml(item.value)}</strong><span>${escapeHtml(item.label)}</span></div>
                `,
              )
              .join("")}
          </div>
        </div>
        <div class="story-copy">
          <p class="section-kicker">${icon("zap", "icon tiny-icon")} ${escapeHtml(homeContent.story.kicker)}</p>
          <h2 class="section-title">${escapeHtml(homeContent.story.title)}</h2>
          <p class="lead-copy">${escapeHtml(homeContent.story.lead)}</p>
          <ul class="feature-list">
            ${homeContent.story.featureList
              .map((item) => `<li>${icon(item.icon, "icon tiny-icon")} ${escapeHtml(item.text)}</li>`)
              .join("")}
          </ul>
          <a href="${homeContent.story.ctaHref}" class="button button--secondary">${escapeHtml(homeContent.story.ctaLabel)}</a>
        </div>
      </div>
    </section>

    <section class="container section reveal">
      ${renderSectionHeader("Handpicked", "Featured products", "/products", "View all")}
      ${renderProductGrid(featuredProducts)}
    </section>

    <section class="container section reveal">
      <div class="promo-panel promo-panel--image">
        <img
          src="${homeContent.promo.image}"
          alt="Summer collection"
        />
        <div class="promo-panel__content">
          <span class="promo-chip">${escapeHtml(homeContent.promo.chip)}</span>
          <h2>${escapeHtml(homeContent.promo.title)}</h2>
          <p>${escapeHtml(homeContent.promo.description)}</p>
          <a href="${homeContent.promo.ctaHref}" class="button button--light">${escapeHtml(homeContent.promo.ctaLabel)}</a>
        </div>
      </div>
    </section>

    <section class="container section reveal">
      ${renderSectionHeader("Fresh drops", "New arrivals", "/products?sort=newest", "See all")}
      ${renderProductGrid(newProducts)}
    </section>

    <section class="container section reveal">
      ${renderNewsletterPanel()}
    </section>

    <section class="container section reveal">
      <p class="brands-label">${escapeHtml(homeContent.trustedBrandsLabel)}</p>
      <div class="brand-marquee">
        <div class="brand-strip">
          ${brandMarqueeItems}
        </div>
      </div>
    </section>

    <section class="container section section--bottom reveal">
      <div class="eco-banner">
        <div class="eco-banner__icon">${icon("leaf")}</div>
        <div>
          <h3>${escapeHtml(homeContent.ecoBanner.title)}</h3>
          <p>${escapeHtml(homeContent.ecoBanner.description)}</p>
        </div>
        <a href="${homeContent.ecoBanner.ctaHref}">${escapeHtml(homeContent.ecoBanner.ctaLabel)}</a>
      </div>
    </section>
  `;
}
