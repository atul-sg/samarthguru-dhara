/** What the "Ask Samarthguru" chat (src/components/Assistant.tsx) and its API route share, and the chat's texts. */

import type { Bookable } from "@/lib/booking";
import type { Choice } from "@/lib/whatsapp-send";

/** Comes after the answer; the videos it may refer to follow as JSON. */
export const SOURCES_MARK = "\u001e";
export type VideoSource = { id: string; title: string; start: number };

export type AnswerLanguage = "hi" | "en" | "ta" | "te" | "ja";
type Texts = {
  /** The language's own name, on its button. */
  label: string;
  /** What Claude is told. */
  name: string;
  /** Samarthguru's name in this language, so it is not copied from the Hindi passages. */
  guru: string;
  greeting: string;
  placeholder: string;
  answerIn: string;
  note: string;
  questions: string[];
};

export const ANSWER_LANGUAGES: Record<AnswerLanguage, Texts> = {
  hi: {
    label: "हिन्दी",
    name: "Hindi (Devanagari script)",
    guru: "समर्थगुरु सिद्धार्थ औलिया",
    greeting: "नमस्ते! अध्यात्म, ध्यान या जीवन के बारे में अपना कोई भी प्रश्न पूछें। मैं समर्थगुरु के प्रवचनों से उत्तर और देखने के लिए वीडियो दूँगा। कार्यक्रमों और आश्रमों के बारे में भी पूछ सकते हैं।",
    placeholder: "अपना प्रश्न लिखें…",
    answerIn: "उत्तर की भाषा",
    note: "ये उत्तर AI लिखता है और इनमें गलतियाँ हो सकती हैं। समर्थगुरु के अपने शब्दों के लिए वीडियो देखें।",
    questions: ["ध्यान कैसे करें?", "मन को शांत कैसे करें?", "समाधि क्या है?", "मैं कैसे शुरू करूँ? कौन सा कार्यक्रम पहले आता है?"],
  },
  en: {
    label: "English",
    name: "English",
    guru: "Samarthguru Siddharth Aulia",
    greeting: "Namaste! Ask me any question you have on spirituality, meditation or life. I answer from Samarthguru's discourses and give you the video to watch. You can also ask about programs and ashrams.",
    placeholder: "Type your question…",
    answerIn: "Answer in",
    note: "AI writes these answers and can make mistakes. For Samarthguru's own words, watch the video.",
    questions: ["How do I meditate?", "How can I calm my mind?", "What is samadhi?", "How do I start? Which program comes first?"],
  },
  ta: {
    label: "தமிழ்",
    name: "Tamil (Tamil script)",
    guru: "சமர்த்குரு சித்தார்த் ஔலியா",
    greeting: "வணக்கம்! தியானம், ஆன்மீகம் அல்லது வாழ்க்கை பற்றிக் கேளுங்கள். சமர்த்குருவின் சொற்பொழிவுகளிலிருந்து பதிலும், பார்க்க வேண்டிய வீடியோவும் தருகிறேன்.",
    placeholder: "கேள்வியை எழுதுங்கள்…",
    answerIn: "பதில் மொழி",
    note: "இந்தப் பதில்களை AI எழுதுகிறது; தவறுகள் இருக்கலாம். சமர்த்குருவின் சொந்த வார்த்தைகளுக்கு வீடியோவைப் பாருங்கள்.",
    questions: ["தியானம் செய்வது எப்படி?", "மனதை அமைதிப்படுத்துவது எப்படி?", "கோபத்தைக் கட்டுப்படுத்துவது எப்படி?", "சமாதி என்றால் என்ன?"],
  },
  te: {
    label: "తెలుగు",
    name: "Telugu (Telugu script)",
    guru: "సమర్థగురు సిద్ధార్థ ఔలియా",
    greeting: "నమస్తే! ధ్యానం, ఆధ్యాత్మికత లేదా జీవితం గురించి అడగండి. సమర్థగురు ప్రవచనాల నుండి సమాధానం, చూడవలసిన వీడియో ఇస్తాను.",
    placeholder: "మీ ప్రశ్న రాయండి…",
    answerIn: "సమాధానం భాష",
    note: "ఈ సమాధానాలను AI రాస్తుంది; తప్పులు ఉండవచ్చు. సమర్థగురు సొంత మాటల కోసం వీడియో చూడండి.",
    questions: ["ధ్యానం ఎలా చేయాలి?", "మనసును ప్రశాంతంగా ఎలా ఉంచుకోవాలి?", "కోపాన్ని ఎలా నియంత్రించాలి?", "సమాధి అంటే ఏమిటి?"],
  },
  ja: {
    label: "日本語",
    name: "Japanese",
    guru: "サマルトグル・シッダールト・アウリヤ",
    greeting: "ナマステ！瞑想、スピリチュアリティ、人生について質問してください。サマルトグルの講話をもとに答え、見るべき動画をご案内します。",
    placeholder: "質問を入力…",
    answerIn: "回答の言語",
    note: "回答はAIが作成しており、誤りを含む場合があります。サマルトグル自身の言葉は動画でご覧ください。",
    questions: ["瞑想はどのように行いますか？", "心を静めるにはどうすればよいですか？", "怒りを抑えるにはどうすればよいですか？", "サマーディとは何ですか？"],
  },
};
export const LANGUAGE_CODES = Object.keys(ANSWER_LANGUAGES) as AnswerLanguage[];

/** The language an answer is written in, by its letters: for the subtitles of its videos when no language is chosen. */
export function languageOfAnswer(text: string): AnswerLanguage {
  const letters: [AnswerLanguage, RegExp][] = [["en", /\p{Script=Latin}/gu], ["hi", /\p{Script=Devanagari}/gu], ["ta", /\p{Script=Tamil}/gu], ["te", /\p{Script=Telugu}/gu], ["ja", /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/gu]];
  const counts = letters.map(([code, script]) => [text.match(script)?.length ?? 0, code] as const);
  return counts.reduce((most, next) => (next[0] > most[0] ? next : most))[1];
}

export type Reply = { text: string; videos: VideoSource[]; followUps: string[] };

/** Splits what the API sent so far; numbers the videos the answer refers to 1, 2, 3 in the order they come up. */
export function readReply(raw: string): Reply {
  const [written, json] = raw.split(SOURCES_MARK);
  const [answer, questions = ""] = written.split(/^\s*###\s*$/m);
  let sources: VideoSource[] = [];
  try {
    if (json) sources = JSON.parse(json);
  } catch {
    // The rest of the list has not arrived yet.
  }
  const videos: VideoSource[] = [];
  const text = answer.replace(/ ?\[\s*(\d+(?:\s*[,、]\s*\d+)*)\s*\]/g, (_, list: string) => {
    const numbers = new Set<number>();
    for (const n of list.split(/[,、]/)) {
      const source = sources[Number(n) - 1];
      if (!source) continue;
      let at = videos.findIndex((v) => v.id === source.id);
      if (at < 0) at = videos.push({ ...source }) - 1;
      else if (videos[at].start < 0) videos[at].start = source.start;
      numbers.add(at + 1);
    }
    return numbers.size ? ` [${[...numbers].sort((a, b) => a - b).join(", ")}]` : "";
  });
  const followUps = questions
    .split("\n")
    .map((q) => q.replace(/^[\s\-*•\d.)]+/, "").trim())
    .filter((q) => q && q.length < 160)
    .slice(0, 3);
  return { text: text.replace(/\n\s*#{1,3}\s*$/, "").trim(), videos, followUps };
}

/** What the person can choose: "short label | the message it sends" after the ### of an answer (src/lib/ask.ts). */
export function readChoices(raw: string): Choice[] {
  const after = raw.split(SOURCES_MARK)[0].split(/^\s*###\s*$/m)[1] ?? "";
  return after
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*•]|\d{1,2}[.)])\s+/, "").split("|").map((x) => x.replace(/[*_`]/g, "").trim()))
    .map(([title, ...rest]) => ({ title, message: rest.join(" ").trim() || title }))
    .filter((c) => c.title && c.message.length <= 200)
    .slice(0, 10)
    .map(({ title, message }) => ({ id: message, title, ...(message === title ? {} : { description: message }) }));
}

/** The services of the chat on the site (src/lib/site-chat.ts), in one language: what is shown before the first question and under each answer. */
export type Services = { heading: string; menu: string; book: string; choices: Choice[] };
/** An answer that Claude did not write: one of the chat's own lists or cards. `program` has a Book button. */
export type MenuReply = { text: string; choices: Choice[]; picture?: string; program?: Bookable; book: string };

/** Starts a few seconds early, so the sentence is not cut. */
export const playFrom = (start = 0) => (start > 5 ? start - 3 : 0);
/** The video on YouTube, from `start` on. */
export const videoUrl = ({ id, start }: { id: string; start?: number }) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}${playFrom(start) ? `&t=${playFrom(start)}s` : ""}`;

export function clock(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}
