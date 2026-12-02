import { readCatalog } from "./catalog-store";
import LaptopShop from "./laptop-shop";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { brands, products } = await readCatalog();
  return <LaptopShop brands={brands} products={products} />;
}
