"use client";

import { useState } from "react";
import { postForm } from "@/lib/client-api";
import FormThanks from "@/components/FormThanks";
import { useLocalize } from "@/i18n/client";

export default function NewsletterForm() {
  const L = useLocalize();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    const res = await postForm("/api/newsletter", { email: email.trim() });
    if (res.ok) {
      setState("done");
      setMsg(res.message || "Thank you for subscribing.");
    } else {
      setState("error");
      setMsg(res.error);
    }
  }

  if (state === "done") return L(<FormThanks message={msg} light />);

  return L(
    <form onSubmit={submit} className="flex flex-col gap-2.5 sm:flex-row">
      <label htmlFor="news-email" className="sr-only">
        Email
      </label>
      <input
        id="news-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email"
        className="min-h-[46px] flex-1 rounded-sm border border-white/20 bg-white/10 px-4 text-white placeholder:text-white/60 outline-none focus:border-sun"
      />
      <button type="submit" className="btn btn-sun" disabled={state === "busy"}>
        {state === "busy" ? "Saving…" : "Subscribe"}
      </button>
      {state === "error" && <p className="text-sm text-sun sm:basis-full">{msg}</p>}
    </form>
  );
}
