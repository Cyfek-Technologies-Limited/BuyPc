import { readCatalog } from "../catalog-store";
import { LoginForm, CatalogForms } from "./forms";
import { logout } from "./actions";
import { isAdmin } from "./session";

export const metadata = { title: "BuyPC Admin", robots: { index: false, follow: false } };

export default async function Admin() {
  const signedIn = await isAdmin();
  const { brands, products } = signedIn ? await readCatalog() : { brands: [], products: [] };
  return <main className={`mx-auto px-5 py-10 ${signedIn ? "max-w-5xl" : "max-w-md"}`}>
    <div className="mb-5 flex items-center justify-between gap-4">
      <a href="/" className="text-sm font-semibold text-brand">BuyPC storefront</a>
      {signedIn && <form action={logout}><button className="text-sm font-semibold text-brand">Sign out</button></form>}
    </div>
    <h1 className="mb-6 text-3xl font-bold">BuyPC Admin</h1>
    {signedIn ? <>
      <CatalogForms brands={brands} />
      <h2 className="mt-8 text-xl font-bold">Listed laptops ({products.length})</h2>
      {products.length ? <ul className="mt-3 divide-y divide-slate-200">
        {products.map(p => <li className="py-3" key={p.id}>{brands.find(b => b.id === p.brandId)?.name} {p.name}</li>)}
      </ul> : <p className="mt-2 text-sm text-slate-600">No laptops listed yet.</p>}
    </> : <LoginForm />}
  </main>;
}
