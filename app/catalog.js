import filters from "./catalog-filters.json";

const aliases = {
  "air-conditioners": ["air-conditioners", "split-ac", "floor-standing-ac"],
  "chest-freezers": ["chest-freezers", "chest-freezer"],
  "cookers": ["cookers", "gas-cookers"],
  "dishwasher": ["dishwasher", "dish-washer"],
  "dryers": ["dryers", "dryer"],
  "fans": ["fans", "industrial-fan", "standing-fans", "mist-fan"],
  "front-loader-washing-machines": ["front-loader-washing-machines", "front-loader"],
  "power-solutions": ["power-solutions", "generators", "inverters", "stabilizers", "solar-charge-controller"],
  "refrigeration": ["refrigeration", "refrigerators", "refrigerators-fridges", "chest-freezer", "chest-freezers"],
  "refrigerators-fridges": ["refrigerators-fridges", "refrigerators"],
  "sound-and-vision": ["sound-and-vision", "tv-audio", "televisions", "sound-bar", "soundbars", "home-theaters"],
  "top-loader-washing-machines": ["top-loader-washing-machines", "top-loader"],
  "washing-machines": ["washing-machines", "front-loader-washing-machines", "top-loader", "twin-tub"],
};

function matches(card, filter) {
  const categories = new Set();
  const tags = new Set();
  for (const name of card.classList) {
    if (name.startsWith("product_cat-")) categories.add(name.slice("product_cat-".length));
    if (name.startsWith("product_tag-")) tags.add(name.slice("product_tag-".length));
  }
  const { kind, slug } = filter;
  if (kind !== "tag") return categories.has(slug) || tags.has(slug);
  return (aliases[slug] ?? [slug]).some((term) =>
    categories.has(term) || tags.has(term) || [...categories].some((category) => category.endsWith(`-${term}`))
  );
}

export function initializeCatalog() {
  const content = document.querySelector("#site-content");
  const homepage = content?.querySelector(".elementor-6069");
  if (!homepage) return;
  const cards = new Map();
  for (const card of document.querySelectorAll("li.product.type-product")) {
    const identifier = [...card.classList].find((name) => /^post-\d+$/.test(name));
    if (identifier && !cards.has(identifier)) cards.set(identifier, card);
  }

  const results = document.createElement("section");
  results.id = "buypc-catalog";
  results.className = "em-container buypc-catalog woocommerce";
  results.hidden = true;
  content.prepend(results);

  const back = document.createElement("a");
  back.href = "#site-content";
  back.textContent = "Back to storefront";
  const title = document.createElement("h1");
  title.tabIndex = -1;
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  const grid = document.createElement("ul");
  grid.className = "products product-card-layout-1 product-card-mobile-show-atc buypc-catalog-grid";
  results.append(back, title, status, grid);

  function render() {
    const key = location.hash.startsWith("#catalog/") ? location.hash.slice("#catalog/".length) : "";
    const filter = Object.hasOwn(filters, key) ? filters[key] : null;
    homepage.hidden = Boolean(filter);
    results.hidden = !filter;
    if (!filter) return;

    const matching = [...cards.values()].filter((card) => matches(card, filter));
    title.textContent = filter.label;
    status.textContent = matching.length
      ? `${matching.length} ${matching.length === 1 ? "product" : "products"}`
      : "No products in this category are currently listed on BuyPC.";
    grid.replaceChildren(...matching.map((card) => {
      const clone = card.cloneNode(true);
      clone.removeAttribute("style");
      clone.removeAttribute("aria-label");
      clone.removeAttribute("data-swiper-slide-index");
      for (const name of [...clone.classList]) {
        if (name.startsWith("swiper-")) clone.classList.remove(name);
      }
      return clone;
    }));
    title.focus({ preventScroll: true });
    results.scrollIntoView({ block: "start" });
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.('a[href^="#catalog/"]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    link.closest(".offscreen-panel--open")?.querySelector(".panel__button-close")?.click();
    if (link.hash === location.hash) render();
    else location.hash = link.hash;
  }, true);
  window.addEventListener("hashchange", render);
  render();
}
