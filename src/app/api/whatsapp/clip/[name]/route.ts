/** GET /api/whatsapp/clip/<video>_<second>.mp4: a clip the WhatsApp bot has made (src/lib/whatsapp-clip.ts), which WhatsApp fetches from here. */
import { clipFile } from "@/lib/whatsapp-clip";

export const dynamic = "force-dynamic";

const headers = (size: number) => ({ "Content-Type": "video/mp4", "Content-Length": String(size), "Cache-Control": "public, max-age=86400", "X-Robots-Tag": "noindex" });

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const clip = await clipFile((await params).name);
  return clip ? new Response(clip.body, { headers: headers(clip.size) }) : new Response("Not found", { status: 404 });
}
