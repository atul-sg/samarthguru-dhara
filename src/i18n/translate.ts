/**
 * Looks up the Hindi for an English text of the site. The English text itself is the key, so
 * editing a page's English shows that sentence in English on the Hindi page until its line in
 * src/i18n/hi/*.json is updated (npm run i18n:check lists those).
 */
export type Translate = (text: string) => string;

const normal = (s: string) => s.replace(/\s+/g, " ").replace(/’/g, "'").trim().toLowerCase();

const MONTHS: Record<string, string> = {
  jan: "जनवरी", feb: "फ़रवरी", mar: "मार्च", apr: "अप्रैल", may: "मई", jun: "जून",
  jul: "जुलाई", aug: "अगस्त", sep: "सितंबर", oct: "अक्टूबर", nov: "नवंबर", dec: "दिसंबर",
};
/** "17 - 19 Dec 2026", "Dec 2026", "28 Dec 2026 - 2 Jan 2027" */
const DATE =
  /^(?=.*[A-Z][a-z]{2})(?:\d{1,4}|[-–\s]|Jan(uary)?|Feb(ruary)?|Mar(ch)?|Apr(il)?|May|June?|July?|Aug(ust)?|Sept?(ember)?|Oct(ober)?|Nov(ember)?|Dec(ember)?)+$/;

/** Sentences with a changing part (a number, a name, a program). */
const PATTERNS: [RegExp, (t: Translate, ...parts: string[]) => string][] = [
  [/^A discourse by Samarthguru Siddharth Aulia: (.+)$/, (t, x) => `समर्थगुरु सिद्धार्थ औलिया का प्रवचन: ${t(x)}`],
  [/^Play: (.+)$/, (t, x) => `चलाएँ: ${t(x)}`],
  [/^(\d+) Dhyan Kendras$/, (_, n) => `${n} ध्यान केंद्र`],
  [/^Dhyan Kendras in (\d+) countries$/, (_, n) => `${n} देशों में ध्यान केंद्र`],
  [/^· (.+)$/, (t, x) => `· ${t(x)}`],
  [/^(.+) ·$/, (t, x) => `${t(x)} ·`],
  [/^(\d+:\d\d [AP]M) India time$/, (_, time) => `${time} भारतीय समय`],
  [/^Consultation with (.+)$/, (t, x) => `${t(x)} के साथ परामर्श`],
  [/^Book with (.+)$/, (t, x) => `${t(x)} के साथ बुक करें`],
  [/^Dhyan Kendra, (.+)$/, (t, x) => `ध्यान केंद्र, ${t(x)}`],
  [/^(.+) \((Online|Residential)\)$/, (t, x, mode) => `${t(x)} (${t(mode)})`],
  [/^(\d+) (online|residential)$/, (t, n, mode) => `${n} ${t(mode)}`],
  [/^([\d,]+) views$/, (_, n) => `${n} बार देखा गया`],
  [/^([\d,]+) videos?$/, (_, n) => `${n} वीडियो`],
  [/^(\d+) books?$/, (_, n) => `${n} पुस्तकें`],
  [/^(\d)-bedded$/, (_, n) => `${n}-बेड`],
  [/^(₹[\d,]+) or (\$[\d,]+)$/, (_, inr, usd) => `${inr} या ${usd}`],
  [/^(\d+) days$/, (_, n) => `${n} दिन`],
  [/^From (₹[\d,]+)$/, (_, n) => `${n} से`],
  [/^and (\d+) more$/, (_, n) => `और ${n} अन्य`],
  [/^in ([A-Z][a-z]{2} \d{4})$/, (t, m) => `${t(m)} में`],
  [/^(.+) · (\d+) days?$/, (t, x, n) => `${t(x)} · ${n} दिन`],
  [/^(\d+) days? (offline|online)$/, (_, n, mode) => `${n} दिन ${mode === "online" ? "ऑनलाइन" : "ऑफलाइन"}`],
  [/^Next programs at (.+)$/, (t, x) => `${t(x)} के अगले कार्यक्रम`],
  [/^Meditation centre in (.+)$/, (t, x) => `${t(x)} में ध्यान केंद्र`],
  [/^Meditation Centre in (.+) \| Samarthguru Dhara$/, (t, x) => `${t(x)} में ध्यान केंद्र | समर्थगुरु धारा`],
  [/^More centres in (.+)$/, (t, x) => `${t(x)} के अन्य केंद्र`],
  [/^Dhyan Kendra of Samarthguru Dhara in (.+), ([^,]+): address, phone and directions for Dhyan Yoga sittings, satsang and group meditation near you\.$/, (t, city, region) =>
    `${t(city)}, ${t(region)} में समर्थगुरु धारा का ध्यान केंद्र: ध्यान योग सत्र, सत्संग और सामूहिक ध्यान के लिए पता, फ़ोन और रास्ता।`],
  [/^Books in (.+)$/, (t, x) => `${t(x)} पुस्तकें`],
  [/^(.+): Book by Samarthguru Siddharth(?: Aulia)?$/, (t, x) => `${t(x)}: समर्थगुरु सिद्धार्थ की पुस्तक`],
  [/^(.+) \| Samarthguru Dhara Books$/, (t, x) => `${t(x)} | समर्थगुरु धारा पुस्तकें`],
  [/^Read Samarthguru's latest post on X, (.+)$/, (t, d) => `X पर समर्थगुरु का नवीनतम संदेश पढ़ें, ${t(d)}`],
  [/^Send the filled form to our reception team on WhatsApp at (.+) or (.+)\.$/, (_, a, b) => `भरा हुआ फ़ॉर्म WhatsApp पर हमारी रिसेप्शन टीम को ${a} या ${b} पर भेजें।`],
  [/^It is mandatory to do (.+?) before (.+?) for all participants below 65 years\.$/, (t, a, b) =>
    `65 वर्ष से कम आयु के सभी प्रतिभागियों के लिए ${t(b)} से पहले ${t(a)} करना अनिवार्य है।`],
  [/^It is essential to do (?:this|(.+?))(?: program)? (?:for all participants below 65 years )?before (?:joining |attending )?([A-Z]\w+(?: [A-Z]\w+)?)( for all participants below 65 years)?\.$/, (t, a, b) =>
    `65 वर्ष से कम आयु के सभी प्रतिभागियों के लिए ${t(b)} से पहले ${a ? t(a) : "यह कार्यक्रम"} करना आवश्यक है।`],
  [/^You're subscribed\. News from Samarthguru Dhara will come to (.+)\.$/, (_, e) => `आप जुड़ गए हैं। समर्थगुरु धारा के समाचार ${e} पर आएँगे।`],
  [/^We have your message, (.+), and will reply to (.+) soon\.$/, (_, n, e) => `${n}, आपका संदेश मिल गया है। हम शीघ्र ही ${e} पर उत्तर देंगे।`],
  [/^We couldn't send this just now\. Please try again in a few minutes, or call or WhatsApp us on (.+)\.$/, (_, tel) =>
    `अभी यह नहीं भेजा जा सका। कृपया कुछ मिनट बाद फिर प्रयास करें, या ${tel} पर फ़ोन या WhatsApp करें।`],
  // Program titles as the calendar writes them: "Spl Hans Pragya", "Kirtan M (Eng)", "Sid Dhyan Yoga-E"
  [/^(?:Spl|Special) (.+)$/i, (t, x) => (t(x) === x ? `Spl ${x}` : `विशेष ${t(x)}`)],
  [/^(.+?) ?\((?:E|Eng|English)\)$/, (t, x) => `${t(x)} (अंग्रेज़ी)`],
  [/^(.+?) ?-E$/, (t, x) => `${t(x)} (अंग्रेज़ी)`],
  [/^(.+?) \(Hindi\)$/, (t, x) => `${t(x)} (हिंदी)`],
  [/^(.+?) \(T\)$/, (t, x) => `${t(x)} (T)`],
];

export function makeTranslate(...dictionaries: Record<string, string>[]): Translate {
  const dict = new Map<string, string>();
  for (const d of dictionaries) for (const [en, hi] of Object.entries(d)) dict.set(normal(en), hi);

  /** Several sentences whose Hindi is known in parts: only when every part is known, never half a text. */
  const inParts = (text: string): string | undefined => {
    const ends = [...text.matchAll(/[.!?] (?=[A-Z])/g)].map((m) => m.index + 1);
    for (const end of ends.reverse()) {
      const [first, rest] = [text.slice(0, end), text.slice(end + 1)];
      const a = core(first);
      if (a === first) continue;
      const b = core(rest);
      if (b !== rest) return `${a} ${b}`;
    }
  };

  const core: Translate = (text) => {
    const found = dict.get(normal(text));
    if (found !== undefined) return found;
    if (DATE.test(text)) return text.replace(/[A-Z][a-z]+/g, (m) => MONTHS[m.slice(0, 3).toLowerCase()] ?? m);
    for (const [re, make] of PATTERNS) {
      const m = re.exec(text);
      if (m) return make(core, ...m.slice(1));
    }
    if (text.includes(" · ")) return text.split(" · ").map(core).join(" · ");
    if (text.includes(", ")) {
      // "Program, 17 - 19 Dec 2026": only when every part is known, never half a sentence.
      const parts = text.split(", ");
      const out = parts.map(core);
      if (out.every((x, i) => x !== parts[i])) return out.join(", ");
    }
    return inParts(text) ?? text;
  };

  return (text) => {
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
    return /[A-Za-z]/.test(m[2]) ? m[1] + core(m[2]) + m[3] : text;
  };
}
