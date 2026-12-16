"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { Book } from "@/lib/content";
import { postForm } from "@/lib/client-api";
import { rupees } from "@/lib/format";

export default function BookOrderForm({ book }: { book: Book }) {
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await postForm("/api/order", { ...data, book_code: book.code, qty });
    if (res.ok) setState("done");
    else {
      setError(res.error);
      setState("idle");
    }
  }

  if (state === "done")
    return (
      <div className="flex items-start gap-3 rounded-lg bg-leaf/10 p-5 text-forest">
        <CheckCircle2 className="shrink-0" />
        <p>
          Your order for <b>{book.title}</b> is placed. We will call you to confirm delivery.
        </p>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-3.5">
      <div className="field">
        <label htmlFor="b-name">Name *</label>
        <input id="b-name" name="name" required className="input" autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="b-phone">Phone *</label>
        <input id="b-phone" name="phone" type="tel" required className="input" autoComplete="tel" />
      </div>
      <div className="field">
        <label htmlFor="b-address">Delivery address *</label>
        <textarea id="b-address" name="address" rows={3} required className="input" autoComplete="street-address" />
      </div>
      <div className="field">
        <label htmlFor="b-qty">Quantity</label>
        <select id="b-qty" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="input">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </div>
      {book.price ? (
        <p>
          Total: <b className="font-head text-lg">{rupees(book.price * qty)}</b>
        </p>
      ) : (
        <p className="text-sm text-muted">We will confirm the price when we call you.</p>
      )}
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button type="submit" className="btn btn-leaf" disabled={state === "busy"}>
        {state === "busy" ? "Placing order…" : "Place order"}
      </button>
    </form>
  );
}
