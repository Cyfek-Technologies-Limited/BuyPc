import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";

const directory = process.env.BUYPC_CATALOG_DIR ?? path.join(process.cwd(), "data");
const filename = path.join(directory, "laptops.json");
const initial = { brands: ["Apple", "Dell", "HP", "Lenovo", "ASUS", "Acer", "MSI", "Microsoft"].map(name => ({ id: name.toLowerCase(), name })), products: [] };

export async function readCatalog() {
  try { return JSON.parse(await readFile(filename, "utf8")); }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    return structuredClone(initial);
  }
}

let pending = Promise.resolve();
export function updateCatalog(update) {
  const task = pending.then(async () => {
    const catalog = await readCatalog();
    await update(catalog);
    await mkdir(directory, { recursive: true });
    const temporary = path.join(directory, `laptops-${randomUUID()}.tmp`);
    await writeFile(temporary, JSON.stringify(catalog, null, 2) + "\n");
    await rename(temporary, filename);
  });
  pending = task.catch(() => {});
  return task;
}

