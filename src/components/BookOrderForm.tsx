"use client";

import { useState } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import type { Book } from "@/lib/content";
import { rupees } from "@/lib/format";
import { waLink } from "@/lib/site";
import { useLocalize } from "@/i18n/client";

/**
 * Book orders go to the team on WhatsApp, as on the WordPress site ("Hi, I need to buy book = …"):
 * the form fills in the message and opens WhatsApp, where the seeker presses Send.
 */

export default function BookOrderForm({ book }: { book: Book }) {
  const L = useLocalize();
  const [qty, setQty] = useState(1);
  const [link, setLink] = useState("");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const text = [
      `Hi, I need to buy book = ${book.title} (${book.code})`,
      `Quantity: ${qty}`,
      book.price ? `Total: ${rupees(book.price * qty)}` : "",
      `Name: ${get("name")}`,
      `Phone: ${get("phone")}`,
      `Delivery address: ${get("address")}`,
    ]
      .filter(Boolean)
      .join("\n");
    const url = waLink(text);
    setLink(url);
    window.open(url, "_blank", "noopener");
  }

  if (link)
    return L(
      <div className="flex items-start gap-3 rounded-lg bg-leaf/10 p-5 text-forest">
        <CheckCircle2 className="shrink-0" />
        <div>
          <p className="mb-3">
            Your order for <b>{book.title}</b> is ready in WhatsApp. Press <b>Send</b> there and the team will confirm the price and
            delivery.
          </p>
          <a href={link} target="_blank" rel="noopener" className="btn btn-leaf btn-sm">
            <MessageCircle size={16} /> Open WhatsApp again
          </a>
        </div>
      </div>
    );

  return L(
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
      <button type="submit" className="btn btn-leaf">
        <MessageCircle size={17} /> Place order on WhatsApp
      </button>
    </form>
  );
}
