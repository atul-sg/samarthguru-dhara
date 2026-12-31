import { MEMBER_APP } from "@/lib/discourses";

export const runtime = "nodejs";

/**
 * GET /api/video-discourses/<video id>/subtitles/ (which languages there are) and …/subtitles/<language>/ (the WebVTT file):
 * the subtitles of a video that plays from our own storage, from the members' app. They pass through here because a
 * browser only takes subtitles from the page's own address.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; lang?: string[] }> }) {
  const { id, lang = [] } = await params;
  if (!/^[\w-]{11}$/.test(id) || lang.length > 1 || (lang[0] && !/^[a-z]{2}$/.test(lang[0]))) return new Response("Not found.", { status: 404 });
  try {
    const res = await fetch(`${MEMBER_APP}/api/website/videos/${id}/subtitles${lang[0] ? `/${lang[0]}` : ""}`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return new Response("Not found.", { status: res.status === 404 ? 404 : 502, headers: { "Cache-Control": "no-store" } });
    return new Response(await res.text(), {
      headers: { "Content-Type": res.headers.get("content-type") ?? "text/plain", "Cache-Control": `public, max-age=${lang[0] ? 86400 : 300}` },
    });
  } catch {
    return new Response("The subtitles could not be loaded.", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
