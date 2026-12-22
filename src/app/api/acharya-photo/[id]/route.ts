import { CAL_BASE, calKey } from "@/lib/cal";

export const runtime = "nodejs";

/**
 * GET /api/acharya-photo/<id>/?v=<version>: an acharya's photo, small and square, for the program pages.
 * Read from the calendar's keyed GET /api/v1/acharyas/<id>/photo (owner, 2026-12-19) and kept in memory by
 * acharya and version, so the calendar is asked once per photo. 404 when there is none: the page then shows the icon.
 */
const SIZE = 96;
const kept = new Map<string, { type: string; bytes: Uint8Array }>();

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const key = calKey();
  if (!/^\d{1,9}$/.test(id) || !key) return new Response(null, { status: 404 });
  // Only as a picture in this site's own pages, as on the calendar: not opened by its address or shown by another site (browsers say which).
  const use = req.headers.get("sec-fetch-dest");
  const from = req.headers.get("sec-fetch-site");
  if ((use && use !== "image") || (from && from !== "same-origin")) return new Response(null, { status: 403, headers: { "Cache-Control": "no-store" } });
  const version = (new URL(req.url).searchParams.get("v") || "").slice(0, 40);
  const cacheKey = `${id}:${version}`;
  let photo = kept.get(cacheKey);
  if (!photo) {
    let res: Response;
    try {
      res = await fetch(`${CAL_BASE}/api/v1/acharyas/${id}/photo`, {
        headers: { "X-Auth-Id": key.authId, Authorization: `Bearer ${key.token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      return new Response(null, { status: 502 });
    }
    const type = res.headers.get("content-type") || "";
    if (!res.ok || !type.startsWith("image/")) return new Response(null, { status: res.status === 404 ? 404 : 502 });
    let bytes: Uint8Array = new Uint8Array(await res.arrayBuffer());
    let outType = type;
    try {
      const sharp = (await import("sharp")).default;
      bytes = new Uint8Array(await sharp(bytes).rotate().resize(SIZE, SIZE, { fit: "cover", position: "attention" }).webp({ quality: 80 }).toBuffer());
      outType = "image/webp";
    } catch {
      // No resizing available: send the photo as it came.
    }
    photo = { type: outType, bytes };
    if (kept.size > 500) kept.clear();
    kept.set(cacheKey, photo);
  }
  return new Response(photo.bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": version ? "private, max-age=2592000, immutable" : "private, max-age=86400",
      Vary: "Sec-Fetch-Dest, Sec-Fetch-Site",
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
