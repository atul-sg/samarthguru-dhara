import { DISCOURSE_PARAMS, getDiscourses } from "@/lib/discourses";

export const runtime = "nodejs";

/** GET /api/video-discourses/?list=&lang=&group=&topic=&q=&offset=: more videos for the page of video discourses. */
export async function GET(req: Request) {
  const asked = new URL(req.url).searchParams;
  const found = await getDiscourses(Object.fromEntries(DISCOURSE_PARAMS.map((name) => [name, asked.get(name)?.trim() ?? ""])));
  return found
    ? Response.json(found, { headers: { "Cache-Control": "public, max-age=300" } })
    : Response.json({ error: "The videos could not be loaded." }, { status: 502, headers: { "Cache-Control": "no-store" } });
}
