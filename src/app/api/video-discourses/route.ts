import { discoursesAsked, getDiscourses } from "@/lib/discourses";

export const runtime = "nodejs";

/** GET /api/video-discourses/?list=&lang=&group=&topic=&q=&offset=: more videos for the page of video discourses. */
export async function GET(req: Request) {
  const found = await getDiscourses(discoursesAsked(req.url));
  return found
    ? Response.json(found, { headers: { "Cache-Control": "public, max-age=300" } })
    : Response.json({ error: "The videos could not be loaded." }, { status: 502, headers: { "Cache-Control": "no-store" } });
}
