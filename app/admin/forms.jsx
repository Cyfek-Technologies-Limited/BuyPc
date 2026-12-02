"use client";

import { useActionState } from "react";
import { addBrand, addProduct, login } from "./actions";

function Feedback({ state }) {
  if (state?.error) return <p role="alert" className="text-sm text-red-700">{state.error}</p>;
  return state?.success ? <p role="status" className="text-sm text-green-800">{state.success}</p> : null;
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return <form action={action} className="card grid gap-4">
    <label className="field">Admin password<input type="password" name="password" required autoComplete="current-password" /></label>
    <Feedback state={state} /><button className="action" disabled={pending}>Sign in</button>
  </form>;
}

export function CatalogForms({ brands }) {
  const [brandState, brandAction, savingBrand] = useActionState(addBrand, null);
  const [productState, productAction, savingProduct] = useActionState(addProduct, null);
  return <div className="grid items-start gap-5 md:grid-cols-2">
    <form action={brandAction} className="card grid gap-4">
      <h2 className="text-xl font-bold">Add a brand</h2>
      <label className="field">Brand name<input name="name" required minLength={2} maxLength={50} placeholder="Framework" /></label>
      <Feedback state={brandState} /><button className="action" disabled={savingBrand}>Add brand</button>
    </form>
    <form action={productAction} className="card grid gap-4">
      <h2 className="text-xl font-bold">List a laptop</h2>
      <label className="field">Brand<select name="brandId" defaultValue="" required><option value="" disabled>Select a brand</option>{brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <label className="field">Laptop model<input name="name" required minLength={2} maxLength={100} /></label>
      <label className="field">Price (₦)<input name="price" type="number" min="0.01" max="999999999.99" step="0.01" required /></label>
      <label className="field">Specifications<textarea name="specs" rows={3} maxLength={500} placeholder="Processor, RAM, storage, condition" /></label>
      <label className="field">Image URL (optional)<input name="imageUrl" type="url" placeholder="https://" maxLength={2048} /></label>
      <Feedback state={productState} /><button className="action" disabled={savingProduct}>List laptop</button>
    </form>
  </div>;
}
