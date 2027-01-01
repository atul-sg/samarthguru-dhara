"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import FormThanks from "@/components/FormThanks";
import { SUBJECTS } from "@/lib/content";
import { postForm } from "@/lib/client-api";
import { trackLead } from "@/lib/track";
import { useLocalize } from "@/i18n/client";

/** `subject` preselects the subject, e.g. "Volunteering" on the volunteer page. */
export default function EnquiryForm({ subject }: { subject?: string } = {}) {
  const L = useLocalize();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await postForm("/api/enquiry", data);
    if (res.ok) {
      trackLead();
      setMsg(res.message || "Thank you — we will reply soon.");
      setState("done");
    } else {
      setError(res.error);
      setState("idle");
    }
  }

  if (state === "done")
    return L(
      <FormThanks message={msg} />
    );

  return L(
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="eq-name">Name *</label>
          <input id="eq-name" name="name" required className="input" autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="eq-email">Email *</label>
          <input id="eq-email" name="email" type="email" required className="input" autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="eq-phone">Phone</label>
          <input id="eq-phone" name="phone" type="tel" className="input" autoComplete="tel" />
        </div>
        <div className="field">
          <label htmlFor="eq-subject">Subject</label>
          <select id="eq-subject" name="subject" className="input" defaultValue={subject}>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="eq-message">Message *</label>
        <textarea id="eq-message" name="message" rows={5} required className="input" />
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button type="submit" className="btn btn-leaf w-fit" disabled={state === "busy"}>
        <Send size={17} /> {state === "busy" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
