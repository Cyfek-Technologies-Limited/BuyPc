const storageKey = "buypc-laptop-cart";
const currency = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" });

function readCart() {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey));
    if (items && typeof items === "object" && !Array.isArray(items)) {
      return Object.fromEntries(Object.entries(items).filter(([id, count]) =>
        /^[a-f0-9-]{36}$/i.test(id) && Number.isInteger(count) && count > 0 && count <= 99
      ));
    }
  } catch {}
  return {};
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function productLink(product, label = product.name) {
  const link = node("a", "", label);
  link.href = "#quick-view-modal";
  link.dataset.id = product.id;
  link.classList.add("ecomus-quickview-button");
  return link;
}

export function initializeStorefront() {
  const products = new Map();
  for (const card of document.querySelectorAll("li.product.type-product")) {
    const link = card.querySelector(".woocommerce-loop-product__title a");
    const image = card.querySelector(".product-thumbnail img");
    const price = card.querySelector(".price ins bdi, .price > .amount bdi");
    const add = card.querySelector(".add_to_cart_button[data-product_id]");
    const id = add?.dataset.product_id ?? card.querySelector(".ecomus-quickview-button")?.dataset.id;
    if (id && link && image && !products.has(id)) {
      products.set(id, {
        id, name: link.textContent.trim(), specs: add?.dataset.specs, brand: add?.dataset.brand, image: image.getAttribute("src"),
        price: Number(price?.textContent.replace(/[^\d.]/g, "") || 0), add,
      });
    }
  }

  const cart = readCart();
  const cartPanel = document.querySelector("#cart-panel");
  const cartContent = cartPanel.querySelector(".widget_shopping_cart_content");
  const emptyCart = Array.from(cartContent.childNodes, (element) => element.cloneNode(true));

  function renderCart() {
    const selected = Array.from(products.values()).filter(({ id }) => cart[id]);
    const count = selected.reduce((sum, { id }) => sum + cart[id], 0);
    for (const badge of document.querySelectorAll(".header-cart__counter")) {
      badge.textContent = count;
      badge.classList.toggle("empty-counter", !count);
    }

    if (selected.length === 0) {
      cartContent.replaceChildren(...emptyCart.map((element) => element.cloneNode(true)));
      return;
    }

    const list = node("ul", "woocommerce-mini-cart cart_list product_list_widget");
    let subtotal = 0;
    for (const product of selected) {
      const item = node("li", "woocommerce-mini-cart-item mini_cart_item");
      const imageLink = productLink(product, "");
      const image = node("img");
      image.src = product.image;
      image.alt = "";
      imageLink.append(image);
      item.append(imageLink, productLink(product));
      const controls = node("div", "tw:flex tw:flex-wrap tw:items-center tw:gap-2");
      const quantity = cart[product.id];
      const change = (step, label, text) => {
        const button = node("button", "em-button em-button-outline", text);
        button.type = "button";
        button.setAttribute("aria-label", `${label} ${product.name}`);
        button.onclick = () => updateCart(product.id, step);
        return button;
      };
      controls.append(change(-1, "Decrease quantity of", "−"), node("span", "quantity", String(quantity)),
        change(1, "Increase quantity of", "+"), change(-quantity, "Remove", "Remove"));
      item.append(controls, node("span", "quantity", currency.format(product.price * quantity)));
      subtotal += product.price * quantity;
      list.append(item);
    }
    const inquiry = node("a", "em-button", "Ask about these laptops on WhatsApp");
    inquiry.href = "https://wa.me/2347082471978?text=" + encodeURIComponent(
      "Hi BuyPC, I would like to ask about:\n" + selected.map(p => `${cart[p.id]} × ${p.brand} ${p.name}`).join("\n")
    );
    cartContent.replaceChildren(list, node("p", "woocommerce-mini-cart__total total", `Subtotal: ${currency.format(subtotal)}`),
      node("p", "tw:mb-3", "Items are saved in this browser."), inquiry);
  }

  function updateCart(id, step) {
    const count = Math.max(0, Math.min(99, (cart[id] ?? 0) + step));
    if (count) cart[id] = count;
    else delete cart[id];
    try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch {}
    renderCart();
  }

  function showQuickView(product) {
    const panel = document.querySelector("#quick-view-modal .product-quickview");
    const image = node("img", "tw:w-full tw:object-contain");
    image.src = product.image;
    image.alt = product.name;
    const info = node("div", "tw:flex tw:flex-col tw:items-start tw:justify-center tw:gap-4");
    info.append(node("h2", "product_title", product.name));
    if (product.specs) info.append(node("p", "", product.specs));
    if (product.price) info.append(node("p", "price", currency.format(product.price)));
    if (product.add) {
      const add = product.add.cloneNode(true);
      info.append(add);
    }
    const details = node("div", "tw:grid tw:grid-cols-1 tw:gap-5 tw:p-5 tw:sm:grid-cols-2");
    details.append(image, info);
    panel.replaceChildren(details);
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("a");
    if (!button) return;

    const id = button.dataset.product_id;
    if (button.matches(".ajax_add_to_cart") && products.has(id)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      updateCart(id, Number(button.dataset.quantity) || 1);
      if (!cartPanel.classList.contains("offscreen-panel--open")) {
        document.querySelector('[data-target="cart-panel"]')?.click();
      }
      return;
    }

    const quickView = button.matches('.ecomus-quickview-button, a[href="#quick-view-modal"]');
    const card = button.closest("li.product");
    const productId = button.dataset.id ?? card?.querySelector(".ecomus-quickview-button")?.dataset.id
      ?? card?.querySelector(".add_to_cart_button")?.dataset.product_id;
    const product = products.get(productId);
    if (quickView && product) {
      event.preventDefault();
      event.stopImmediatePropagation();
      showQuickView(product);
      const trigger = node("a");
      trigger.href = "#";
      trigger.dataset.toggle = "modal";
      trigger.dataset.target = "quick-view-modal";
      document.body.append(trigger);
      trigger.click();
      trigger.remove();
    }
  }, true);

  document.addEventListener("input", (event) => {
    const field = event.target;
    if (!field.matches?.(".em-instant-search__field")) return;
    event.stopImmediatePropagation();
    const form = field.form;
    let results = form.querySelector("[data-local-search]");
    if (!results) {
      results = node("ul", "tw:absolute tw:inset-x-0 tw:top-full tw:z-50 tw:max-h-72 tw:overflow-auto tw:rounded tw:bg-white tw:p-3 tw:shadow-lg");
      results.dataset.localSearch = "";
      form.classList.add("tw:relative");
      form.append(results);
    }
    const terms = field.value.toLowerCase().trim().split(/\s+/);
    results.hidden = !terms[0];
    results.replaceChildren();
    if (!terms[0]) return;
    const matches = Array.from(products.values()).filter(({ name }) => terms.every((term) => name.toLowerCase().includes(term))).slice(0, 5);
    for (const product of matches) {
      const item = node("li", "tw:py-2");
      item.append(productLink(product));
      results.append(item);
    }
    if (!matches.length) results.append(node("li", "tw:py-2", "No matches in the saved catalog."));
  }, true);

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!form.matches(".em-instant-search__form, .woocommerce-form-login, #wpforms-form-39471")) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    if (form.matches(".em-instant-search__form")) {
      const query = form.querySelector(".em-instant-search__field")?.value.trim() ?? "";
      window.location.assign("/?s=" + encodeURIComponent(query) + "#laptop-catalog");
      return;
    }

    let status = form.querySelector("[data-local-form-status]");
    if (!status) {
      status = node("p", "tw:mt-3");
      status.dataset.localFormStatus = "";
      status.setAttribute("role", "status");
      form.append(status);
    }
    status.textContent = form.matches(".woocommerce-form-login")
      ? "Account sign-in is unavailable."
      : "Newsletter sign-up is unavailable.";
  }, true);

  renderCart();
}
