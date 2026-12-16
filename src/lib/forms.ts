/**
 * Enquiries, book orders and newsletter sign-ups are handled by the same backend the original
 * site uses. Point FORMS_ENDPOINT at your own service to change where they go.
 */
import "server-only";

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
  if (!res.ok || json.success === false) throw new Error(json.error ? "The request could not be completed." : `Backend answered ${res.status}.`);
  let result = json.result;
  if (typeof result === "string") {
    try {
      result = JSON.parse(result);
    } catch {
      /* plain text */
    }
  }
  if (result && result.success === false) throw new Error(result.error || "The request could not be completed.");
  return result ?? {};
}

export const clean = (v: unknown, max = 2000) => String(v ?? "").trim().slice(0, max);
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
