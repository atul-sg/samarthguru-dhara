"use client";

/** A button that opens the GSRM inquiry form in a popup, with the program already chosen. Sent as an enquiry e-mail. */
import { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";
import FormThanks from "@/components/FormThanks";
import { postForm } from "@/lib/client-api";
import { trackLead } from "@/lib/track";
import { GSRM_GENERAL, GSRM_TOPICS, gsrmSubject } from "@/lib/gsrm";
import { useLocalize } from "@/i18n/client";

export default function InquiryButton({
  topic = GSRM_GENERAL,
  className = "btn btn-leaf",
  children,
}: {
  topic?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const L = useLocalize();
  const [open, setOpen] = useState(false);
  return L(
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && <InquiryDialog topic={topic} onClose={() => setOpen(false)} />}
    </>
  );
}

function InquiryDialog({ topic, onClose }: { topic: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    ref.current?.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await postForm("/api/enquiry", { ...data, subject: gsrmSubject(String(data.topic)) });
    if (res.ok) {
      trackLead();
      setMsg(res.message || "Thank you — we will reply soon.");
      setState("done");
    } else {
      setError(res.error);
      setState("idle");
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="gsrm-form-title"
      className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-lg bg-white p-0 text-left text-ink shadow-soft backdrop:bg-ink/60 backdrop:backdrop-blur-[2px]"
    >
      <header className="flex items-start gap-3 border-b border-gold bg-cream px-5 py-4 sm:px-7">
        <div className="min-w-0 flex-1">
          <p className="font-head text-xs font-bold uppercase tracking-wide text-forest">Get involved</p>
          <h2 id="gsrm-form-title" className="text-2xl">Connect with GSRM</h2>
        </div>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-ink shadow-sm hover:bg-mist"
          aria-label="Close"
        >
          <X size={20} />
        </button>
      </header>
      <div className="px-5 py-6 sm:px-7">
        {state === "done" ? (
          <FormThanks message={msg} />
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <p className="text-muted">
              Share your details below and our coordination team will reach out with upcoming session details or customized program options.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="field">
                <label htmlFor="gsrm-name">Full name *</label>
                <input id="gsrm-name" name="name" required className="input" autoComplete="name" />
              </div>
              <div className="field">
                <label htmlFor="gsrm-email">Email *</label>
                <input id="gsrm-email" name="email" type="email" required className="input" autoComplete="email" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="gsrm-org">Organization / institution (optional)</label>
              <input
                id="gsrm-org"
                name="organization"
                className="input"
                autoComplete="organization"
                placeholder="Company, ministry, university, or school"
              />
            </div>
            <div className="field">
              <label htmlFor="gsrm-topic">Program of interest</label>
              <select id="gsrm-topic" name="topic" className="input" defaultValue={topic}>
                {GSRM_TOPICS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="gsrm-message">Message *</label>
              <textarea
                id="gsrm-message"
                name="message"
                rows={4}
                required
                className="input"
                placeholder="Tell us how you would like to participate or host a session..."
              />
            </div>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button type="submit" className="btn btn-leaf w-fit" disabled={state === "busy"}>
              <Send size={17} /> {state === "busy" ? "Sending…" : "Submit inquiry"}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
