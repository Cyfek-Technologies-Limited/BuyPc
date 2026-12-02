import { readCatalog } from "../catalog-store";
import { LoginForm, CatalogForms, DeleteProductForm } from "./forms";
import { logout } from "./actions";
import { isAdmin } from "./session";

export const metadata = { title: "BuyPC Admin", robots: { index: false, follow: false } };

export default async function Admin() {
  const signedIn = await isAdmin();
  const { brands, products } = signedIn ? await readCatalog() : { brands: [], products: [] };
  return <main id="buypc-admin" className={`tw:mx-auto tw:px-5 tw:py-10 ${signedIn ? "tw:max-w-5xl" : "tw:max-w-md"}`}>
    <div className="tw:mb-5 tw:flex tw:items-center tw:justify-between tw:gap-4">
      <a href="/" className="tw:text-sm tw:font-semibold tw:text-brand">BuyPC storefront</a>
      {signedIn && <form action={logout}><button className="tw:text-sm tw:font-semibold tw:text-brand">Sign out</button></form>}
    </div>
    <h1 className="tw:mb-6 tw:text-3xl tw:font-bold">BuyPC Admin</h1>
    {signedIn ? <>
      <CatalogForms brands={brands} />
      <h2 className="tw:mt-8 tw:text-xl tw:font-bold">Listed laptops ({products.length})</h2>
      {products.length ? <ul className="tw:mt-3 tw:divide-y tw:divide-slate-200">
        {products.map(p => <li className="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:py-3" key={p.id}><span>{brands.find(b => b.id === p.brandId)?.name} {p.name}</span><DeleteProductForm id={p.id} name={p.name} /></li>)}
      </ul> : <p className="tw:mt-2 tw:text-sm tw:text-slate-600">No laptops listed yet.</p>}
    </> : <LoginForm />}
  </main>;
}
