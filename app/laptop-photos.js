import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { catalogDirectory } from "./catalog-store";

export const maxPhotoSize = 5 * 1024 * 1024;
const directory = path.join(catalogDirectory, "laptop-photos");
const types = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function parsePhoto(file) {
  if (!(file instanceof File) || (!file.name && !file.size)) return null;
  if (!file.size || file.size > maxPhotoSize) return { error: "Choose a photo up to 5 MB." };
  const bytes = Buffer.from(await file.arrayBuffer());
  const format =
    bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" ? "webp" :
    bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "png" :
    bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 ? "jpg" : null;
  if (!format) return { error: "Choose a JPG, PNG, or WebP photo." };
  return { name: `${randomUUID()}.${format}`, bytes };
}

export async function savePhoto(photo) {
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, photo.name), photo.bytes, { flag: "wx" });
}

export async function removePhoto(photo) {
  await unlink(path.join(directory, photo.name));
}

export async function loadPhoto(name) {
  const format = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp)$/.exec(name)?.[1];
  if (!format) return null;
  try {
    return { bytes: await readFile(path.join(directory, name)), type: types[format] };
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}
