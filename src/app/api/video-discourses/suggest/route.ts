import { discoursesAsked, getSuggestions } from "@/lib/discourses";

export const runtime = "nodejs";

/** GET /api/video-discourses/suggest/?q=&lang=&list=&group=&topic=: titles to pick from under the search box. */
export async function GET(req: Request) {
  return Response.json({ list: await getSuggestions(discoursesAsked(req.url)) }, { headers: { "Cache-Control": "public, max-age=60" } });
}
