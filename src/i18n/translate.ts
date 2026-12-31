import { plainDays } from "@/lib/format";

/**
 * Looks up the Hindi for an English text of the site. The English text itself is the key, so
 * editing a page's English shows that sentence in English on the Hindi page until its line in
 * src/i18n/hi/*.json is updated (npm run i18n:check lists those).
 */
export type Translate = (text: string) => string;

/** The dictionaries keep the calendar's own "3-days"; the pages show "3 days". */
export const normal = (s: string) => plainDays(s).replace(/\s+/g, " ").replace(/’/g, "'").trim().toLowerCase();

const MONTHS: Record<string, string> = {
  jan: "जनवरी", feb: "फ़रवरी", mar: "मार्च", apr: "अप्रैल", may: "मई", jun: "जून",
  jul: "जुलाई", aug: "अगस्त", sep: "सितंबर", oct: "अक्टूबर", nov: "नवंबर", dec: "दिसंबर",
};
/** "17 - 19 Dec 2026", "Dec 2026", "28 Dec 2026 - 2 Jan 2027" */
const DATE =
  /^(?=.*[A-Z][a-z]{2})(?:\d{1,4}|[-–\s]|Jan(uary)?|Feb(ruary)?|Mar(ch)?|Apr(il)?|May|June?|July?|Aug(ust)?|Sept?(ember)?|Oct(ober)?|Nov(ember)?|Dec(ember)?)+$/;

/** "6.00-7.15 pm", "11 am-12.30 pm", "07:15 AM TO 08:30 AM": the calendar's session times, written by hand. */
const HOURS = /^(\d{1,2})(?:[:;.](\d\d))?\s*([ap]m)?\s*(?:-|to)\s*(\d{1,2})(?:[:;.](\d\d))?\s*([ap]m)$/i;
const partOfDay = (hour: number, half: string) => (half === "am" ? "सुबह" : hour === 12 || hour < 4 ? "दोपहर" : hour < 8 ? "शाम" : "रात");
function hours(m: RegExpExecArray): string {
  const [h1, h2] = [Number(m[1]), Number(m[4])];
  const end = m[6].toLowerCase();
  // "11.00 -12.30 pm" starts in the morning.
  const start = m[3]?.toLowerCase() ?? (end === "pm" && h2 === 12 && h1 < 12 ? "am" : end);
  const [a, b] = [partOfDay(h1, start), partOfDay(h2, end)];
  const time = (h: number, min = "00") => `${h}:${min}`;
  return start === end ? `${a} ${time(h1, m[2])}-${time(h2, m[5])}` : `${a} ${time(h1, m[2])} - ${b} ${time(h2, m[5])}`;
}

/** "Rs 7,000/- or $90/-", "Rs 5000/- $60/-", "Rs 200/- / $5/-" */
const AMOUNTS = /^Rs\.?\s*([\d,]+)(?:\/-?)?(?:\s*(?:or|\/)?\s*\$\s*([\d,]+)(?:\/-?)?)?$/i;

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
  [/^(.+?) \(([TV])\)$/, (t, x, mark) => `${t(x)} (${mark})`],
];

/** `dictionaries`: English to Hindi, or a function that looks a normal() text up in a list that grows. */
export function makeTranslate(...dictionaries: (Record<string, string> | ((key: string) => string | undefined))[]): Translate {
  const dict = new Map<string, string>();
  const growing: ((key: string) => string | undefined)[] = [];
  for (const d of dictionaries)
    if (typeof d === "function") growing.push(d);
    else for (const [en, hi] of Object.entries(d)) dict.set(normal(en), hi);
  const lookUp = (key: string) => {
    let hi = dict.get(key);
    for (let i = 0; hi === undefined && i < growing.length; i++) hi = growing[i](key);
    return hi;
  };

  /** Several sentences whose Hindi is known in parts: only when every part is known, never half a text. */
  const inParts = (text: string): string | undefined => {
    const starts = [0, ...[...text.matchAll(/[.!?] (?=[A-Z])/g)].map((m) => m.index + 2)];
    if (starts.length === 1) return;
    // From the last sentence back: the Hindi from each start to the end, when there is one, with the longest first part.
    const rest: (string | undefined)[] = Array(starts.length).fill(undefined).concat("");
    for (let a = starts.length - 1; a >= 0; a--)
      for (let b = starts.length; b > a && rest[a] === undefined; b--) {
        if (rest[b] === undefined) continue;
        const part = text.slice(starts[a], starts[b]).trim();
        const hi = whole(part);
        if (hi !== part) rest[a] = `${hi} ${rest[b]}`.trim();
      }
    return rest[0];
  };

  const core: Translate = (text) => {
    const hi = whole(text);
    return hi === text ? (inParts(text) ?? text) : hi;
  };

  /** The text as one piece. */
  const whole: Translate = (text) => {
    const found = lookUp(normal(text));
    if (found !== undefined) return found;
    const time = HOURS.exec(text);
    if (time) return hours(time);
    const amount = AMOUNTS.exec(text);
    if (amount) return `रु. ${amount[1]}/-${amount[2] ? ` या $${amount[2]}/-` : ""}`;
    if (DATE.test(text)) return text.replace(/[A-Z][a-z]+/g, (m) => MONTHS[m.slice(0, 3).toLowerCase()] ?? m);
    for (const [re, make] of PATTERNS) {
      const m = re.exec(text);
      if (m) return make(core, ...m.slice(1));
    }
    if (text.includes("\n")) {
      // A post on X: line by line, when every line is known.
      const lines = text.split("\n");
      const out = lines.map(core);
      return out.some((x, i) => x === lines[i] && /[A-Za-z]/.test(x)) ? text : out.join("\n");
    }
    if (text.includes(" · ")) return text.split(" · ").map(core).join(" · ");
    if (text.includes(", ")) {
      // "Program, 17 - 19 Dec 2026": only when every part is known, never half a sentence.
      const parts = text.split(", ");
      const out = parts.map(core);
      if (out.every((x, i) => x !== parts[i])) return out.join(", ");
    }
    return text;
  };

  return (text) => {
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
    return /[A-Za-z]/.test(m[2]) ? m[1] + core(m[2]) + m[3] : text;
  };
}
