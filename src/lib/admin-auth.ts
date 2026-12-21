import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/** One shared admin password (env ADMIN_PASSWORD); the session cookie is an HMAC of it. */
export const ADMIN_COOKIE = "sg_admin";
const password = () => process.env.ADMIN_PASSWORD || "";
export const adminEnabled = () => password().length > 0;

const token = () => createHmac("sha256", password()).update("sg-admin-v1").digest("hex");

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const checkPassword = (attempt: string) => adminEnabled() && same(attempt, password());
export const adminToken = () => token();

export async function isAdmin(): Promise<boolean> {
  if (!adminEnabled()) return false;
  const c = (await cookies()).get(ADMIN_COOKIE)?.value || "";
  return same(c, token());
}
