"use client";

/**
 * "Ask us" chat bubble on every page. Answers come from /api/assistant, which uses the site summary
 * (/llms.txt). The bubble only appears when the server has the assistant switched on.
 */
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useLocalize } from "@/i18n/client";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What is Samarthguru Sahaj Yoga?",
  "How do I start? Which program comes first?",
  "Where are the ashrams?",
  "Can I join a program online?",
];

const GREETING = "Namaste! I can answer questions about Samarthguru Dhara, its meditation programs, ashrams and books. What would you like to know?";

/** Renders the little Markdown the assistant uses: links, **bold**, and "- " list lines. */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|(https?:\/\/[^\s)]+[^\s).,;:!?])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1]) out.push(<a key={k} href={m[2]} className="font-semibold underline">{m[1]}</a>);
    else if (m[3]) out.push(<strong key={k}>{m[3]}</strong>);
    else out.push(<a key={k} href={m[4]} className="break-all underline">{m[4]}</a>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Rich({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, b) => {
        const lines = block.split("\n").filter((l) => l.trim());
        if (lines.length && lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l)))
          return (
            <ul key={b} className="my-1.5 list-disc space-y-0.5 pl-5">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*([-*•]|\d+\.)\s+/, ""), `${b}-${j}`)}</li>
              ))}
            </ul>
          );
        return (
          <p key={b} className="my-1.5 first:mt-0 last:mb-0">
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l.replace(/^#+\s*/, ""), `${b}-${j}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

export default function Assistant() {
  const L = useLocalize();
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch("/api/assistant/")
      .then((r) => r.json())
      .then((d) => setEnabled(Boolean(d.enabled)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const show = (content: string) => setMsgs([...history, { role: "assistant", content }]);
    try {
      const res = await fetch("/api/assistant/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        show(L(d.error || "Sorry, something went wrong. Please try again."));
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        show(text);
      }
    } catch {
      show(L("Sorry, I couldn't connect. Please check your internet and try again."));
    } finally {
      setBusy(false);
    }
  }

  if (!enabled) return null;

  return L(
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-[84px] right-4 z-50 inline-flex items-center gap-2 rounded-full bg-forest px-4 py-3 font-head text-sm font-bold text-white shadow-soft transition hover:bg-night lg:bottom-6 lg:right-6"
          aria-label="Ask a question"
        >
          <MessageCircle size={20} /> Ask us
        </button>
      )}
      {open && (
        <div
          role="dialog"
          aria-label="Ask Samarthguru Dhara"
          className="fixed inset-x-2 bottom-[76px] top-16 z-50 flex flex-col overflow-hidden rounded-lg border border-line bg-white shadow-soft sm:inset-x-auto sm:right-4 sm:top-auto sm:h-[560px] sm:max-h-[calc(100vh-120px)] sm:w-[380px] lg:bottom-6 lg:right-6"
        >
          <div className="flex items-center justify-between bg-forest px-4 py-3 text-white">
            <div>
              <p className="font-head text-base font-bold leading-tight">Ask Samarthguru Dhara</p>
              <p className="text-xs text-white/80">Answers from our website · may make mistakes</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/15" aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-cream-soft px-3 py-4 text-[0.95rem] leading-relaxed" aria-live="polite">
            <div className="max-w-[88%] rounded-lg rounded-tl-sm bg-white px-3.5 py-2.5 shadow-sm">{GREETING}</div>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(L(s))}
                    className="rounded-full border border-forest/30 bg-white px-3 py-1.5 text-left text-sm text-forest transition hover:bg-forest/5"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} data-no-localize className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-lg rounded-tr-sm bg-forest px-3.5 py-2.5 text-white">
                  {m.content}
                </div>
              ) : (
                <div key={i} data-no-localize className="max-w-[88%] rounded-lg rounded-tl-sm bg-white px-3.5 py-2.5 shadow-sm">
                  {m.content ? <Rich text={m.content} /> : <span className="inline-flex gap-1 text-muted" aria-label="Thinking">• • •</span>}
                </div>
              )
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-end gap-2 border-t border-line bg-white p-2.5"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 1500))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask(input);
                }
              }}
              rows={1}
              placeholder="Type your question…"
              className="max-h-28 min-h-[42px] flex-1 resize-none rounded-md border border-line px-3 py-2 text-[0.95rem] outline-none focus:border-forest"
              aria-label="Your question"
            />
            <button type="submit" disabled={busy || !input.trim()} className="btn btn-forest !min-h-[42px] !px-3" aria-label="Send">
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
