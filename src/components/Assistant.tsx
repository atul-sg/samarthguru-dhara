"use client";

/**
 * "Ask Samarthguru", the chat bubble on every page. Answers come from /api/assistant: from Samarthguru's video
 * discourses, with the videos to watch, and from the site summary (/llms.txt). The bubble only appears when the
 * server has the assistant switched on.
 */
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Play, RotateCcw, Send, X } from "lucide-react";
import { useLang, useLocalize } from "@/i18n/client";
import YouTube from "@/components/YouTube";
import { ANSWER_LANGUAGES, LANGUAGE_CODES, clock, languageOfAnswer, readReply, type AnswerLanguage, type VideoSource } from "@/lib/assistant";

/** `content` of an answer is what the API sent; readReply takes it apart. */
type Msg = { role: "user" | "assistant"; content: string };

const NAME = "Ask Samarthguru";
const ABOUT = "Knowledge base built out of Samarthguru discourses";
const CHOICE_KEY = "assistant-language";
/** Screens the chat fills completely: phones, upright or on their side. The same as in the panel's classes. */
const SMALL_SCREEN = "(max-width: 639px), (max-height: 519px)";

function Avatar({ size }: { size: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- images are not optimised on this site
  return <img src="/photos/samarthguru-avatar.webp" alt="" className={`${size} shrink-0 rounded-full object-cover`} />;
}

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

/** One thing the bot says, with its picture beside it. */
function BotSays({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-end gap-2">
      <Avatar size="size-7" />
      <div className="min-w-0 max-w-[85%] rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 shadow-sm [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}

function Question({ children }: { children: string }) {
  return (
    <div className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-forest px-3.5 py-2.5 text-white [overflow-wrap:anywhere]">{children}</div>
  );
}

function QuickReplies({ questions, ask }: { questions: string[]; ask: (q: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 pl-9">
      {questions.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => ask(q)}
          className="min-h-11 rounded-full border-[1.5px] border-forest bg-white px-4 py-2 text-left text-[0.92rem] leading-snug text-forest transition hover:bg-forest hover:text-white"
        >
          {q}
        </button>
      ))}
    </div>
  );
}

/** A video of an answer, playing in its place in the chat: our own copy (R2), or YouTube's player for the few without one. */
function Playing({ video: v, language, close }: { video: VideoSource; language: AnswerLanguage; close: () => void }) {
  const L = useLocalize();
  const box = useRef<HTMLDivElement>(null);
  // To the top of the list, so the subtitles below the picture are in sight too.
  useEffect(() => {
    const at = box.current;
    at?.closest("[data-list]")?.scrollTo({ top: at.offsetTop - 12 });
  }, []);
  return (
    // Not read out: the subtitles change all the time.
    <div ref={box} aria-live="off" className="-ml-9 overflow-hidden rounded-xl bg-ink text-white">
      <YouTube id={v.id} title={v.title} copy autoPlay start={v.start} chatLanguage={language} className="aspect-video" />
      <div className="flex items-center gap-3 py-1.5 pl-4 pr-1.5">
        <p className="line-clamp-2 min-w-0 flex-1 text-[0.9rem] font-medium leading-snug">{v.title}</p>
        <button type="button" onClick={close} aria-label={L("Close")} title={L("Close")} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-light/15">
          <X size={20} />
        </button>
      </div>
    </div>
  );
}

type AnswerProps = {
  content: string;
  /** The language chosen for the chat; null: that of the question. */
  choice: AnswerLanguage | null;
  /** The video of this answer that is playing. */
  playing: string | null;
  watch: (id: string | null) => void;
};

function Answer({ content, choice, playing, watch }: AnswerProps) {
  const { text, videos } = readReply(content);
  if (!text)
    return (
      <BotSays>
        <span className="inline-flex gap-1 py-2" role="status" aria-label="…">
          {[0, 150, 300].map((delay) => (
            <span key={delay} className="size-2 animate-bounce rounded-full bg-forest/60 motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }} />
          ))}
        </span>
      </BotSays>
    );
  return (
    <>
      <BotSays>
        <Rich text={text} />
      </BotSays>
      {videos.length > 0 && (
        <ul className="space-y-2 pl-9">
          {videos.map((v, i) => (
            <li key={v.id}>
              {playing === v.id ? (
                <Playing video={v} language={choice ?? languageOfAnswer(text)} close={() => watch(null)} />
              ) : (
                <button
                  type="button"
                  onClick={() => watch(v.id)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-sun-soft p-2.5 pr-3 text-left text-ink transition hover:bg-sun"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest text-white">
                    <Play size={18} fill="currentColor" />
                  </span>
                  <span className="min-w-0 text-[0.9rem] font-medium leading-snug">
                    {i + 1}. {v.title}
                    <span className="block text-[0.8rem] font-normal text-muted">{v.start > 5 && clock(v.start)}</span>
                  </span>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function Assistant() {
  const siteLang = useLang();
  const L = useLocalize();
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  /** Questions and answers in turn, always in pairs. */
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  /** Null: answers come in the language of the question. */
  const [choice, setChoice] = useState<AnswerLanguage | null>(null);
  /** The one video that plays: the place of its answer in `msgs`, and its id. */
  const [watching, setWatching] = useState<{ answer: number; id: string } | null>(null);
  const [height, setHeight] = useState<number>();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const request = useRef<AbortController>(null);
  const t = ANSWER_LANGUAGES[choice ?? siteLang];

  useEffect(() => {
    fetch("/api/assistant/")
      .then((r) => r.json())
      .then((d) => setEnabled(Boolean(d.enabled)))
      .catch(() => {});
    try {
      const saved = localStorage.getItem(CHOICE_KEY) as AnswerLanguage;
      if (LANGUAGE_CODES.includes(saved)) setChoice(saved);
    } catch {
      // Storage is off: the choice lasts until the page is left.
    }
  }, []);

  // A new question goes to the top of the list, so its answer is read from the start.
  useEffect(() => {
    const list = listRef.current;
    const asked = list?.querySelector<HTMLElement>("[data-latest]");
    if (list && asked) list.scrollTo({ top: asked.offsetTop - 12 });
  }, [msgs.length, open]);

  // On phones the chat fills the screen, less the keyboard, and the page behind it stays put.
  useEffect(() => {
    if (!open) return;
    const phone = matchMedia(SMALL_SCREEN);
    const view = window.visualViewport;
    const fit = () => setHeight(phone.matches ? view?.height : undefined);
    const lock = () => {
      document.documentElement.style.overflow = phone.matches ? "hidden" : "";
      fit();
    };
    // In full screen, Escape only leaves the full screen.
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.fullscreenElement) return;
      setWatching(null);
      setOpen(false);
    };
    lock();
    if (!phone.matches) inputRef.current?.focus();
    phone.addEventListener("change", lock);
    view?.addEventListener("resize", fit);
    window.addEventListener("keydown", escape);
    return () => {
      document.documentElement.style.overflow = "";
      phone.removeEventListener("change", lock);
      view?.removeEventListener("resize", fit);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);

  function choose(language: AnswerLanguage | null) {
    setChoice(language);
    try {
      if (language) localStorage.setItem(CHOICE_KEY, language);
      else localStorage.removeItem(CHOICE_KEY);
    } catch {
      // See above.
    }
  }

  /** The video stops with the chat, and is not playing when the chat is opened again. */
  function close() {
    setWatching(null);
    setOpen(false);
  }

  function startAgain() {
    request.current?.abort();
    setWatching(null);
    setMsgs([]);
    setBusy(false);
  }

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: q }];
    const mine = new AbortController();
    request.current = mine;
    const show = (content: string) => {
      if (!mine.signal.aborted) setMsgs([...history, { role: "assistant", content }]);
    };
    show("");
    setWatching(null);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/assistant/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: choice, messages: history.map((m) => (m.role === "user" ? m : { ...m, content: readReply(m.content).text })) }),
        signal: mine.signal,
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
      if (!mine.signal.aborted) setBusy(false);
    }
  }

  if (!enabled) return null;

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-[84px] right-4 z-50 inline-flex items-center gap-2.5 rounded-full bg-forest py-1.5 pl-1.5 pr-4 font-head text-sm font-bold text-white shadow-soft transition hover:bg-night lg:bottom-6 lg:right-6"
      >
        <span className="relative">
          <Avatar size="size-11" />
          <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-forest bg-leaf" />
        </span>
        {NAME}
      </button>
    );

  const last = msgs.at(-1);
  const followUps = last && !busy ? readReply(last.content).followUps : [];
  const answer = (i: number) => (
    <Answer
      key={i}
      content={msgs[i].content}
      choice={choice}
      playing={watching?.answer === i ? watching.id : null}
      watch={(id) => setWatching(id ? { answer: i, id } : null)}
    />
  );
  const iconButton = "grid h-11 w-10 place-items-center rounded-full hover:bg-light/15";

  return (
    <div
      role="dialog"
      aria-label={NAME}
      lang={choice ?? siteLang}
      style={{ height }}
      className="assistant-panel fixed inset-x-0 top-0 z-50 flex h-dvh flex-col overflow-hidden bg-cream-soft shadow-soft"
    >
      <div className="flex items-center gap-3 bg-forest py-2 pl-3 pr-1.5 text-white">
        <span className="relative">
          <Avatar size="size-11" />
          <span className="absolute bottom-0 right-0 size-3.5 rounded-full border-2 border-forest bg-leaf" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-head whitespace-nowrap text-[1.05rem] font-bold leading-tight">{NAME}</p>
          <p className="assistant-about text-[0.78rem] leading-snug text-white/90">{ABOUT}</p>
        </div>
        <div className="flex">
          {msgs.length > 0 && (
            <button type="button" onClick={startAgain} className={iconButton} aria-label={L("Start again")} title={L("Start again")}>
              <RotateCcw size={18} />
            </button>
          )}
          <button type="button" onClick={close} className={iconButton} aria-label={L("Close")} title={L("Close")}>
            <X size={22} />
          </button>
        </div>
      </div>

      <div ref={listRef} data-list className="relative flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-4 text-[0.95rem] leading-relaxed" aria-live="polite">
        <BotSays>{t.greeting}</BotSays>
        {msgs.length === 0 && <QuickReplies questions={t.questions} ask={ask} />}
        {msgs.slice(0, -2).map((m, i) => (m.role === "user" ? <Question key={i}>{m.content}</Question> : answer(i)))}
        {last && (
          // As tall as the list, so the newest question can always scroll to the top.
          <div data-latest className="min-h-full space-y-3">
            <Question>{msgs[msgs.length - 2].content}</Question>
            {answer(msgs.length - 1)}
            {followUps.length > 0 && <QuickReplies questions={followUps} ask={ask} />}
          </div>
        )}
      </div>

      <div className="border-t border-line bg-white px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        <div role="group" aria-label={t.answerIn} className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-2 [scrollbar-width:none]">
          {([null, ...LANGUAGE_CODES] as const).map((code) => (
            <button
              key={code ?? "auto"}
              type="button"
              aria-pressed={choice === code}
              title={code ? undefined : L("Same language as the question")}
              onClick={() => choose(code)}
              className={`min-h-9 flex-auto whitespace-nowrap rounded-full px-2.5 text-[0.82rem] font-medium transition ${choice === code ? "bg-forest text-white" : "bg-sun-soft text-ink hover:bg-sun"}`}
            >
              {code ? ANSWER_LANGUAGES[code].label : "Auto"}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex items-center gap-2"
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, 1500))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                ask(input);
              }
            }}
            rows={1}
            placeholder={t.placeholder}
            className="h-12 flex-1 resize-none rounded-full border border-line bg-mist px-4 py-[11px] text-base leading-6 outline-none focus:border-forest"
            aria-label={t.placeholder}
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-forest text-white transition hover:bg-night disabled:opacity-50"
            aria-label={L("Send")}
          >
            <Send size={20} />
          </button>
        </form>
        <p className="pt-1.5 text-center text-[0.75rem] leading-snug text-muted">{t.note}</p>
      </div>
    </div>
  );
}
