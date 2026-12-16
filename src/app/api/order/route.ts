import { NextResponse } from "next/server";
import { callBackend, clean } from "@/lib/forms";
import { BOOKS } from "@/lib/content";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const book = BOOKS.find((x) => x.code === clean(b.book_code, 20));
  const qty = Math.min(10, Math.max(1, Number(b.qty) || 1));
  const data = { book_code: book?.code, name: clean(b.name, 120), phone: clean(b.phone, 40), address: clean(b.address, 600), qty };
  if (!book) return NextResponse.json({ success: false, error: "That book could not be found." }, { status: 400 });
  if (!data.name || !data.phone || !data.address)
    return NextResponse.json({ success: false, error: "Please fill in your name, phone and delivery address." }, { status: 400 });
  try {
    const r = await callBackend("order_book", data);
    return NextResponse.json({ success: true, message: "Your order is placed. We will call you to confirm delivery.", order: r.order ?? null });
  } catch (e) {
    return NextResponse.json({ success: false, error: (e as Error).message }, { status: 502 });
  }
}
