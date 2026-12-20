/**
 * Enquiries, book orders and newsletter sign-ups are handled by the same backend the original
 * site uses. Point FORMS_ENDPOINT at your own service to change where they go.
 */
import "server-only";
import { NextResponse } from "next/server";
import { CONTACT } from "@/lib/site";

const ENDPOINT =
  process.env.FORMS_ENDPOINT || "https://samarthguru-dhara.mitra.personaas.ai/api/hosted/samarthguru-dhara/call";

export async function callBackend(fn: string, parameters: Record<string, unknown>) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ function: fn, parameters }),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    console.error(`[forms] ${fn} failed: HTTP ${res.status}`, json.error ?? "");
    throw new Error(json.error ? "The request could not be completed." : `Backend answered ${res.status}.`);
  }
  let result = json.result;
  if (typeof result === "string") {
    try {
      result = JSON.parse(result);
    } catch {
      /* plain text */
    }
  }
  if (result && result.success === false) {
    console.error(`[forms] ${fn} refused:`, result.error ?? "");
    throw new Error(result.error || "The request could not be completed.");
  }
  return result ?? {};
}

export const clean = (v: unknown, max = 2000) => String(v ?? "").trim().slice(0, max);
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/**
 * The answer when the forms backend fails. It is sent as 200 with success: false, because a 5xx
 * is replaced by Cloudflare's own error page and the visitor would never see this message.
 */
export function formFailure(fn: string, e: unknown) {
  console.error(`[forms] ${fn} error:`, (e as Error)?.message ?? e);
  return NextResponse.json({
    success: false,
    error: `We couldn't send this just now. Please try again in a few minutes, or call or WhatsApp us on ${CONTACT.phone}.`,
  });
}
