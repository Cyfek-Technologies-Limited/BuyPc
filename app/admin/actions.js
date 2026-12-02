"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { updateCatalog } from "../catalog-store";
import { parsePhoto, removePhoto, savePhoto } from "../laptop-photos";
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

  const photo = await parsePhoto(form.get("photo"));
  if (photo?.error) return { error: photo.error };

  let validBrand = false;
  let savedPhoto = false;
  try {
    await updateCatalog(async catalog => {
      validBrand = catalog.brands.some(brand => brand.id === brandId);
      if (!validBrand) return;
      if (photo) {
        await savePhoto(photo);
        savedPhoto = true;
      }
      catalog.products.push({
        id: randomUUID(), brandId, name, specs, price,
        imageUrl: photo ? `/laptop-media/${photo.name}` : "",
      });
    });
  } catch (error) {
    if (savedPhoto) await removePhoto(photo).catch(() => {});
    throw error;
  }
  if (!validBrand) return { error: "Choose a brand from the list." };
  revalidatePath("/");
  revalidatePath("/admin");
  return { success: `${name} is now listed on BuyPC.` };
}

export async function deleteProduct(_, form) {
  if (!(await isAdmin())) return { error: "Sign in again to make changes." };
  const id = input(form, "productId");
  let deleted = false;
  await updateCatalog(catalog => {
    const index = catalog.products.findIndex(product => product.id === id);
    if (index === -1) return;
    catalog.products.splice(index, 1);
    deleted = true;
  });
  if (!deleted) return { error: "This laptop is no longer listed." };
  revalidatePath("/");
  revalidatePath("/admin");
  return { success: "Laptop removed from BuyPC." };
}
