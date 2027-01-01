"use client";

/**
 * "Ask Samarthguru", the chat bubble on every page. Answers come from /api/assistant: from Samarthguru's video
 * discourses, with the videos to watch, and from the site summary (/llms.txt). Questions come first; the services of the
 * WhatsApp bot (programs and booking, ashrams, centres, Spiritual Guides) are in a menu, src/lib/site-chat.ts. The bubble
 * only appears when the server has the assistant switched on.
 */
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronRight, Menu, Play, RotateCcw, Send, X } from "lucide-react";
import { useLang, useLocalize } from "@/i18n/client";
import { hindiHref } from "@/i18n/config";
import BookButton from "@/components/BookButton";
import YouTube from "@/components/YouTube";
import { ANSWER_LANGUAGES, LANGUAGE_CODES, clock, languageOfAnswer, readChoices, readReply, type AnswerLanguage, type MenuReply, type Services, type VideoSource } from "@/lib/assistant";
import type { Choice } from "@/lib/whatsapp-send";

/** `content` of an answer is what the API sent; readReply takes it apart. */
type Msg = {
  role: "user" | "assistant";
  content: string;
  /** Of a question: what is shown when a tap sends a code (a program in a list). */
  shown?: string;
  /** Of an answer: the list or card it is, when Claude did not write it. */
  menu?: MenuReply;
};
/** What Claude is told of an earlier message. */
const said = ({ role, content, shown, menu }: Msg) =>
  role === "user" ? (shown ?? content) : menu ? [menu.text, ...menu.choices.map((c) => `- ${c.title}${c.description ? `: ${c.description}` : ""}`)].join("\n") : readReply(content).text;

const NAME = "Ask Samarthguru";
const ABOUT = "Knowledge base built out of Samarthguru discourses";
const CHOICE_KEY = "assistant-language";
/** Screens the chat fills completely: phones, upright or on their side. The same as in the panel's classes. */
const SMALL_SCREEN = "(max-width: 639px), (max-height: 519px)";

function Avatar({ size }: { size: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- images are not optimised on this site
  return <img src="/photos/samarthguru-avatar.webp" alt="" className={`${size} shrink-0 rounded-full object-cover`} />;
}

const OWN_SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://samarthgurudhara.org").replace(/\/$/, "");
/** A link in an answer: pages of this site open where the visitor is, a program's booking page is a button. */
function TextLink({ href, book, children }: { href: string; book: string; children?: string }) {
  const hindi = useLang() === "hi";
  if (/[?&]scheduleid=\d/i.test(href))
    return (
      <a href={href} target="_blank" rel="noopener" className="btn btn-leaf btn-sm my-1">
        {children ?? book}
      </a>
    );
  const path = href.startsWith(`${OWN_SITE}/`) ? href.slice(OWN_SITE.length) : null;
  if (path) return <a href={hindi ? hindiHref(path) : path} className={children ? "font-semibold underline" : "break-all underline"}>{children ?? href.replace(/^https?:\/\//, "")}</a>;
  const outside = href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {};
  return <a href={href} {...outside} className={children ? "font-semibold underline" : "break-all underline"}>{children ?? href}</a>;
}

/** Renders the little Markdown the assistant uses: links, **bold**, and "- " list lines. */
function inline(text: string, key: string, book: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(((?:https?:\/\/|tel:)[^\s)]+)\)|\*\*([^*]+)\*\*|(https?:\/\/[^\s)]+[^\s).,;:!?])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1]) out.push(<TextLink key={k} href={m[2]} book={book}>{m[1]}</TextLink>);
    else if (m[3]) out.push(<strong key={k}>{m[3]}</strong>);
    else out.push(<TextLink key={k} href={m[4]} book={book} />);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Rich({ text, book }: { text: string; book: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, b) => {
        const lines = block.split("\n").filter((l) => l.trim());
        if (lines.length && lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l)))
          return (
            <ul key={b} className="my-1.5 list-disc space-y-0.5 pl-5">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*([-*•]|\d+\.)\s+/, ""), `${b}-${j}`, book)}</li>
              ))}
            </ul>
          );
        return (
          <p key={b} className="my-1.5 first:mt-0 last:mb-0">
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l.replace(/^#+\s*/, ""), `${b}-${j}`, book)}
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

type Ask = (question: string, shown?: string) => void;
const CHIP = "min-h-11 rounded-full border-[1.5px] px-4 py-2 text-left text-[0.92rem] leading-snug transition";

/** What can be tapped: the whole question of each, and `menu` at the end, which opens the services. */
function QuickReplies({ questions, menu, ask }: { questions: string[]; menu?: string; ask: Ask }) {
  return (
    <div className="flex flex-wrap gap-2 pl-9">
      {questions.map((q) => (
        <button key={q} type="button" onClick={() => ask(q)} className={`${CHIP} border-forest bg-white text-forest hover:bg-forest hover:text-white`}>
          {q}
        </button>
      ))}
      {menu && (
        <button type="button" onClick={() => ask(menu)} className={`${CHIP} border-transparent bg-sun-soft text-ink hover:bg-sun`}>
          ☰ {menu}
        </button>
      )}
    </div>
  );
}

/** The choices of a list or card: with a line below them as rows, else as small buttons. */
function Choices({ choices, ask }: { choices: Choice[]; ask: Ask }) {
  const tap = (c: Choice) => ask(c.id, c.id.startsWith("Book ") ? c.title : undefined);
  if (!choices.some((c) => c.description))
    return (
      <div className="flex flex-wrap gap-2 pl-9">
        {choices.map((c) => (
          <button key={c.id} type="button" onClick={() => tap(c)} className={`${CHIP} border-transparent bg-sun-soft text-ink hover:bg-sun`}>
            {c.title}
          </button>
        ))}
      </div>
    );
  return (
    <ul className="ml-9 divide-y divide-line overflow-hidden rounded-xl bg-white shadow-sm">
      {choices.map((c) => (
        <li key={c.id}>
          <button type="button" onClick={() => tap(c)} className="flex min-h-12 w-full items-center gap-2 px-3.5 py-2 text-left leading-snug transition hover:bg-sun-soft">
            <span className="min-w-0 flex-1">
              <span className="block text-[0.92rem] font-semibold text-forest">{c.title}</span>
              {c.description && <span className="block text-[0.82rem] text-muted">{c.description}</span>}
            </span>
            <ChevronRight size={18} className="shrink-0 text-muted" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** One of the chat's own lists or cards. Its choices stay, so that another can be tapped later. */
function MenuCard({ menu: { text, picture, program, book, choices }, ask }: { menu: MenuReply; ask: Ask }) {
  return (
    <>
      <BotSays>
        {/* eslint-disable-next-line @next/next/no-img-element -- images are not optimised on this site */}
        {picture && <img src={picture} alt="" className="mb-2 aspect-video w-full rounded-xl object-cover" />}
        <Rich text={text} book={book} />
        {program && (
          <p className="mt-2.5">
            <BookButton program={program}>{book}</BookButton>
          </p>
        )}
      </BotSays>
      {choices.length > 0 && <Choices choices={choices} ask={ask} />}
    </>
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
  /** "Book", on the button of a booking link. */
  book: string;
};

function Answer({ content, choice, playing, watch, book }: AnswerProps) {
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
        <Rich text={text} book={book} />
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
  const [services, setServices] = useState<Record<AnswerLanguage, Services>>();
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
  const offer = services?.[choice ?? siteLang];

  useEffect(() => {
    fetch("/api/assistant/")
      .then((r) => r.json())
      .then((d) => {
        setServices(d.services);
        setEnabled(Boolean(d.enabled));
      })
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
    // In full screen, Escape only leaves the full screen; with the booking form open, it only closes that.
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.fullscreenElement || document.querySelector("dialog[open]")) return;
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

  async function ask(question: string, shown?: string) {
    const q = question.trim();
    if (!q || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: q, shown }];
    const mine = new AbortController();
    request.current = mine;
    const show = (content: string, menu?: MenuReply) => {
      if (!mine.signal.aborted) setMsgs([...history, { role: "assistant", content, menu }]);
    };
    show("");
    setWatching(null);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/assistant/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ services: true, language: choice, site: siteLang, messages: history.map((m, i) => ({ role: m.role, content: i === history.length - 1 ? q : said(m) })) }),
        signal: mine.signal,
      });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        show(L(d.error || "Sorry, something went wrong. Please try again."));
        return;
      }
      if (res.headers.get("content-type")?.includes("json")) {
        const menu: MenuReply = await res.json();
        show(menu.text, menu);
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
  const followUps = last && !last.menu && !busy ? readChoices(last.content).map((c) => c.id) : [];
  const answer = (i: number) => {
    const { menu } = msgs[i];
    if (menu) return <MenuCard key={i} menu={menu} ask={ask} />;
    return (
      <Answer
        key={i}
        book={offer?.book ?? "Book"}
        content={msgs[i].content}
        choice={choice}
        playing={watching?.answer === i ? watching.id : null}
        watch={(id) => setWatching(id ? { answer: i, id } : null)}
      />
    );
  };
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
          {offer && (
            <button type="button" onClick={() => ask(offer.menu)} className={`${iconButton} max-[359px]:hidden`} aria-label={offer.heading} title={offer.heading}>
              <Menu size={20} />
            </button>
          )}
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
        {msgs.length === 0 && offer && (
          <>
            <p className="pl-9 pt-2 text-[0.85rem] font-semibold text-muted">{offer.heading}</p>
            <Choices choices={offer.choices} ask={ask} />
          </>
        )}
        {msgs.slice(0, -2).map((m, i) => (m.role === "user" ? <Question key={i}>{m.shown ?? m.content}</Question> : answer(i)))}
        {last && (
          // As tall as the list, so the newest question can always scroll to the top.
          <div data-latest className="min-h-full space-y-3">
            <Question>{msgs[msgs.length - 2].shown ?? msgs[msgs.length - 2].content}</Question>
            {answer(msgs.length - 1)}
            {!busy && <QuickReplies questions={followUps} menu={offer?.menu} ask={ask} />}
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
