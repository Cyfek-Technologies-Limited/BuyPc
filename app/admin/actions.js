"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { updateCatalog } from "../catalog-store";
import { checkPassword, clearAdminSession, isAdmin, setAdminSession } from "./session";

const input = (form, key) => String(form.get(key) ?? "").trim();

export async function login(_, form) {
  if (!checkPassword(form.get("password"))) return { error: "Incorrect password." };
  await setAdminSession();
  redirect("/admin");
}

export async function logout() {
  await clearAdminSession();
  redirect("/admin");
}

export async function addBrand(_, form) {
  if (!(await isAdmin())) return { error: "Sign in again to make changes." };
  const name = input(form, "name");
  const key = name.normalize("NFKC").toLowerCase();
  if (name.length < 2 || name.length > 50) return { error: "Enter a brand name between 2 and 50 characters." };
  let duplicate = false;
  await updateCatalog(catalog => {
    duplicate = catalog.brands.some(brand => brand.name.normalize("NFKC").toLowerCase() === key);
    if (!duplicate) catalog.brands.push({ id: randomUUID(), name });
  });
  if (duplicate) return { error: "That brand already exists." };
  revalidatePath("/");
  revalidatePath("/admin");
  return { success: `${name} is now available in the storefront and product form.` };
}

export async function addProduct(_, form) {
  if (!(await isAdmin())) return { error: "Sign in again to make changes." };
  const name = input(form, "name");
  const brandId = input(form, "brandId");
  const specs = input(form, "specs");
  const rawPrice = input(form, "price");
  const price = Number(rawPrice);
  if (name.length < 2 || name.length > 100 || specs.length > 500 ||
      !/^\d{1,9}(?:\.\d{1,2})?$/.test(rawPrice) || price <= 0) return { error: "Enter a laptop model, a valid price, and up to 500 characters of specifications." };

  const imageUrl = input(form, "imageUrl");
  if (imageUrl) {
    try {
      const url = new URL(imageUrl);
      if (url.protocol !== "https:" || url.username || url.password || imageUrl.length > 2048) throw new Error();
    } catch { return { error: "Use a valid HTTPS image URL or leave it blank." }; }
  }

  let validBrand = false;
  await updateCatalog(catalog => {
    validBrand = catalog.brands.some(brand => brand.id === brandId);
    if (validBrand) catalog.products.push({ id: randomUUID(), brandId, name, specs, price, imageUrl });
  });
  if (!validBrand) return { error: "Choose a brand from the list." };
  revalidatePath("/");
  revalidatePath("/admin");
  return { success: `${name} is now listed on BuyPC.` };
}
