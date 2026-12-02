import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import demoCatalog from "../data/demo-laptops.json";

export const catalogDirectory = process.env.BUYPC_CATALOG_DIR ?? path.join(process.cwd(), "data");
const filename = path.join(catalogDirectory, "laptops.json");

export async function readCatalog() {
  try { return JSON.parse(await readFile(filename, "utf8")); }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    return structuredClone(demoCatalog);
  }
}

let pending = Promise.resolve();
export function updateCatalog(update) {
  const task = pending.then(async () => {
    const catalog = await readCatalog();
    await update(catalog);
    await mkdir(catalogDirectory, { recursive: true });
    const temporary = path.join(catalogDirectory, `laptops-${randomUUID()}.tmp`);
    await writeFile(temporary, JSON.stringify(catalog, null, 2) + "\n");
    await rename(temporary, filename);
  });
  pending = task.catch(() => {});
  return task;
}

