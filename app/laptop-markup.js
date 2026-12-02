const escape = (value) => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
);
const money = new Intl.NumberFormat("en-NG", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const brandLink = (id) => `/?brand=${encodeURIComponent(id)}#laptop-catalog`;
const fallbackImage = "/buypc-logo.svg";

function card(product, brand) {
  const id = escape(product.id);
  const title = escape(product.name);
  return `<li class="product type-product instock product-type-simple buypc-product-card">
    <div class="product-inner">
      <div class="product-thumbnail em-relative"><a href="#quick-view-modal" data-id="${id}">
        <img src="${escape(product.imageUrl || fallbackImage)}" alt="${title}" loading="lazy"></a>
        <div class="product-featured-icons product-featured-icons--primary em-absolute em-flex em-flex-align-center">
          <a href="#quick-view-modal" data-id="${id}" class="ecomus-quickview-button button product-loop-button em-flex em-flex-align-center em-flex-center" aria-label="Quick view ${title}"><svg width="24" height="24" aria-hidden="true"><use href="#eye"></use></svg></a>
        </div>
      </div>
      <div class="product-summary em-flex em-flex-column">
        <a class="buypc-product-brand" href="${brandLink(brand.id)}">${escape(brand.name)}</a>
        <h3 class="woocommerce-loop-product__title em-font-normal"><a href="#quick-view-modal" data-id="${id}">${title}</a></h3>
        <span class="price"><span class="amount"><bdi>&#8358;${money.format(product.price)}</bdi></span></span>
        ${specList(product.specs)}
        <a href="#cart-panel" data-product_id="${id}" data-specs="${escape(product.specs)}" data-brand="${escape(brand.name)}" data-quantity="1" class="button product_type_simple add_to_cart_button ajax_add_to_cart ecomus-button product-loop-button product-loop-button-atc em-flex em-flex-align-center em-flex-center em-button-add-to-cart-mobile em-button-outline-dark" aria-label="Add ${title} to cart">Add to cart</a>
      </div>
    </div></li>`;
}

function specList(specs) {
  const values = String(specs ?? "").split(/[\n·]+/).map(value => value.trim()).filter(value => value && value !== "Sample listing").slice(0, 4);
  if (!values.length) return "";
  return `<ul class="buypc-product-specs" aria-label="Laptop specifications">${values.map(value => `<li>${escape(value)}</li>`).join("")}</ul>`;
}

export function storefrontMarkup({ brands, products }, params) {
  const menuItem = (href, name) => `<li class="menu-item"><a href="${href}">${escape(name)}</a></li>`;
  const brandItems = brands.map(brand => menuItem(brandLink(brand.id), brand.name)).join("");
  const columns = Array.from({ length: Math.ceil(brands.length / 4) }, (_, i) =>
    `<ul class="mega-menu__column" style="flex:1">${brands.slice(i * 4, i * 4 + 4).map(brand => menuItem(brandLink(brand.id), brand.name)).join("")}</ul>`
  ).join("");
  const brandMenu = `<li class="menu-item menu-item-mega menu-item-has-children"><ul class="sub-menu mega-menu mega-menu--grid mega-menu-alignment--center"><li class="mega-menu-container em-container"><div class="mega-menu__row">${columns}</div></li></ul><a href="/#laptop-catalog">Brands</a></li>`;
  const primaryItems = menuItem("/#laptop-catalog", "All laptops") + brandMenu;
  const chosen = brands.find(brand => brand.id === params.brand);
  const query = typeof params.s === "string" ? params.s.trim().slice(0, 100) : "";
  const terms = query.toLowerCase().split(/\s+/);
  const brandsById = new Map(brands.map(brand => [brand.id, brand]));
  const matching = products.filter(product => {
    const brand = brandsById.get(product.brandId);
    return brand && (!chosen || brand === chosen) && terms.every(term =>
      `${brand.name} ${product.name} ${product.specs ?? ""}`.toLowerCase().includes(term));
  });
  const featured = matching.filter(product => ["hp", "dell", "apple", "lenovo"].includes(product.brandId))
    .filter((_, index) => index % 2 === 0).slice(0, 4);
  const latest = matching.slice(-4).reverse();
  function collection(id, title, listings, link = "") {
    return `<section class="buypc-collection" id="${id}">
      <div class="buypc-collection-heading"><h2>${escape(title)}</h2>${link}</div>
      ${listings.length ? `<ul class="products buypc-product-grid">${listings.map(product => card(product, brandsById.get(product.brandId))).join("")}</ul>`
        : '<p class="buypc-empty-brand">No matching laptops.</p>'}
    </section>`;
  }
  const allLink = '<a class="buypc-collection-link" href="#all-laptops">View all laptops <span aria-hidden="true">→</span></a>';
  const allTitle = query ? `Results for “${query}”` : chosen ? `${chosen.name} laptops` : "All laptops";
  const sections = !chosen && !query && matching.length > 4
    ? collection("featured-laptops", "Featured laptops", featured.length ? featured : matching.slice(0, 4), allLink)
      + collection("latest-laptops", "Latest additions", latest, allLink)
    : "";
  const strip = ["HP", "Dell", "Samsung"].map(name => {
    const id = brands.find(brand => brand.name.toLowerCase() === name.toLowerCase())?.id;
    return `<a href="${id ? brandLink(id) : `/?s=${encodeURIComponent(name)}#laptop-catalog`}" class="buypc-featured-brand"><img src="/laptop-brand-logos/${name.toLowerCase()}.svg" alt="${escape(name)}"></a>`;
  }).join("");
  const visible = new Set(matching.map(product => product.id));
  return {
    __PRIMARY_ITEMS__: primaryItems,
    __BRAND_ITEMS__: brandItems,
    __LAPTOP_BRAND_STRIP__: `<nav class="em-container buypc-featured-brands" aria-label="Shop featured laptop brands">${strip}</nav>`,
    __LAPTOP_COLLECTIONS__: `<div id="laptop-catalog" class="em-container woocommerce buypc-landing-catalog">
      ${sections}${collection("all-laptops", allTitle, matching, chosen || query ? '<a class="buypc-collection-link" href="/#all-laptops">All laptops</a>' : "")}
      <div class="buypc-buying-help"><h2>Need help choosing a laptop?</h2><a href="https://wa.me/2347082471978">Chat with BuyPC on WhatsApp</a></div>
    </div>`,
    __CART_PRODUCTS__: products.filter(product => !visible.has(product.id) && brandsById.has(product.brandId))
      .map(product => card(product, brandsById.get(product.brandId))).join(""),
  };
}
