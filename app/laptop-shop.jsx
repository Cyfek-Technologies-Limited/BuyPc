"use client";

import { useEffect, useState } from "react";

const money = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" });
const cartKey = "buypc-laptop-cart";

export default function LaptopShop({ brands, products }) {
  const [brandId, setBrandId] = useState("");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState({});
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(cartKey));
      if (saved && typeof saved === "object" && !Array.isArray(saved)) {
        setCart(Object.fromEntries(Object.entries(saved).filter(([, n]) => Number.isInteger(n) && n > 0 && n <= 99)));
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(cartKey, JSON.stringify(cart));
  }, [ready, cart]);

  const names = new Map(brands.map(brand => [brand.id, brand.name]));
  const terms = search.trim().toLowerCase().split(/\s+/);
  const matches = products.filter(p => (!brandId || p.brandId === brandId) &&
    terms.every(term => `${names.get(p.brandId)} ${p.name} ${p.specs}`.toLowerCase().includes(term)));
  const selected = products.filter(p => cart[p.id]);
  const count = selected.reduce((total, p) => total + cart[p.id], 0);
  const subtotal = selected.reduce((total, p) => total + cart[p.id] * p.price, 0);
  const cartMessage = encodeURIComponent(`Hi BuyPC, I'd like to ask about these laptops:\n${selected.map(p => `${cart[p.id]} × ${names.get(p.brandId)} ${p.name}`).join("\n")}`);
  function changeQuantity(id, difference) {
    setCart(previous => {
      const next = { ...previous };
      const quantity = Math.max(0, Math.min(99, (next[id] ?? 0) + difference));
      if (quantity) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }

  return <>
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <a href="/" aria-label="BuyPC home"><img src="/buypc-logo.svg" alt="BuyPC" width="155" height="30" /></a>
        <input type="search" aria-label="Search laptops" placeholder="Search laptops" className="input order-3 sm:order-0 sm:max-w-sm" value={search} onChange={event => setSearch(event.target.value)} />
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <a className="text-brand" href="tel:07082471978">Support Center · 07082471978</a>
          <button className="action" aria-expanded={cartOpen} aria-controls="laptop-cart" onClick={() => setCartOpen(!cartOpen)}>Cart ({count})</button>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <section className="rounded-2xl bg-blue-950 px-6 py-9 text-white sm:px-10 sm:py-12">
        <h1 className="text-4xl font-bold sm:text-5xl">Shop laptops by brand</h1>
      </section>
      <section className="mt-8" aria-label="Laptop brands">
        <div className="flex flex-wrap gap-2">
          {[{ id: "", name: "All laptops" }, ...brands].map(brand => <button key={brand.id}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${brandId === brand.id ? "border-brand bg-brand text-white" : "border-slate-300 bg-white hover:border-brand"}`}
            aria-pressed={brandId === brand.id} onClick={() => setBrandId(brand.id)}>{brand.name}</button>)}
        </div>
      </section>
      {cartOpen && <section id="laptop-cart" className="card mt-6" aria-label="Shopping cart">
        <h2 className="text-xl font-bold">Your cart</h2>
        {selected.length ? <>
          <ul className="divide-y divide-slate-200">
            {selected.map(p => <li className="flex flex-wrap items-center gap-3 py-3" key={p.id}>
              <span className="grow font-semibold">{names.get(p.brandId)} {p.name}</span>
              <button className="rounded border px-3 py-1" aria-label={`Decrease quantity of ${p.name}`} onClick={() => changeQuantity(p.id, -1)}>−</button>
              <span>{cart[p.id]}</span>
              <button className="rounded border px-3 py-1" aria-label={`Increase quantity of ${p.name}`} onClick={() => changeQuantity(p.id, 1)}>+</button>
            </li>)}
          </ul>
          <p className="my-3 font-semibold">Subtotal {money.format(subtotal)}</p>
          <a className="action" href={`https://wa.me/2347082471978?text=${cartMessage}`}>Ask about these laptops on WhatsApp</a>
        </> : <p className="mt-2">Your cart is empty.</p>}
      </section>}
      <section className="mt-8" aria-label="Laptop listings">
        <h2 className="rounded-lg bg-brand px-5 py-3 text-xl font-semibold text-white">{names.get(brandId) ?? "All laptops"}</h2>
        <p className="my-4 text-sm text-slate-600" role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? "laptop" : "laptops"}` : "No laptops are listed for this selection yet."}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {matches.map(p => <article className="card flex flex-col gap-3" key={p.id}>
            {p.imageUrl && <img className="aspect-video w-full object-contain" src={p.imageUrl} alt={p.name} loading="lazy" referrerPolicy="no-referrer" />}
            <p className="text-sm text-slate-600">{names.get(p.brandId)}</p>
            <h3 className="text-lg font-bold">{p.name}</h3>
            {p.specs && <p className="whitespace-pre-line text-sm">{p.specs}</p>}
            <p className="mt-auto font-bold text-brand">{money.format(p.price)}</p>
            <button className="action" disabled={!ready || cart[p.id] >= 99} onClick={() => changeQuantity(p.id, 1)}>Add to cart</button>
          </article>)}
        </div>
      </section>
    </main>
    <footer className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 border-t border-slate-200 px-5 py-6 text-sm sm:px-8">
      <span>© {new Date().getFullYear()} BuyPC</span>
      <a href="https://wa.me/2347082471978" className="font-semibold text-brand">WhatsApp BuyPC</a>
    </footer>
  </>;
}
