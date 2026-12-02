import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const cookie = "buypc_admin";
const lifetime = 8 * 60 * 60;
const secret = () => process.env.BUYPC_ADMIN_PASSWORD;
const signature = (expires) => createHmac("sha256", secret()).update(`buypc-admin:${expires}`).digest("hex");

export function checkPassword(password) {
  if (!secret() || typeof password !== "string" || password.length > 256) return false;
  const digest = (value) => createHmac("sha256", secret()).update(value).digest();
  return timingSafeEqual(digest(password), digest(secret()));
}

export async function isAdmin() {
  const token = (await cookies()).get(cookie)?.value;
  if (!token || !secret()) return false;
  const [expires, hash] = token.split(".");
  return /^\d+$/.test(expires) && Number(expires) > Math.floor(Date.now() / 1000) && /^[a-f0-9]{64}$/.test(hash ?? "")
    && timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(signature(expires), "hex"));
}

export async function setAdminSession() {
  const expires = String(Math.floor(Date.now() / 1000) + lifetime);
  (await cookies()).set(cookie, `${expires}.${signature(expires)}`, {
    maxAge: lifetime, httpOnly: true, sameSite: "strict", secure: process.env.BUYPC_SECURE_COOKIES === "true", path: "/",
  });
}

export async function clearAdminSession() {
  (await cookies()).delete(cookie);
}
