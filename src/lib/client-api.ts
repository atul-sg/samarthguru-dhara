/** Posts a form to one of this app's API routes and returns a friendly result. */
export async function postForm(
  url: string,
  body: Record<string, unknown>,
): Promise<{ ok: true; message?: string; data?: Record<string, unknown> } | { ok: false; error: string }> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.success === false) return { ok: false, error: json.error || "Something went wrong. Please try again." };
    return { ok: true, message: json.message, data: json };
  } catch {
    return { ok: false, error: "We couldn't reach the server. Check your connection and try again." };
  }
}
