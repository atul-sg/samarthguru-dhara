/**
 * The Hath Yoga (healthy living) and Karma Yoga (proactive living) programs of the site's lists.
 * Their descriptions come live from the calendar (listedProgram). The texts here, from the
 * organisation's "Programs Description" document (December 2026), show only for a program the
 * calendar does not describe, or when the calendar can't be reached.
 */
import { PATH_LEVELS } from "./content";
import { cleanHtml } from "./sanitize";

export type GuideProgram = {
  name: string;
  /** What it is, in a few words: "Healthy living". */
  en?: string;
  /** Length in days, at an ashram and online. */
  offline?: number;
  online?: number;
  text: string;
  /** The level of the path this program has to be done before (under the age of 65). */
  before?: string;
  /** Other names the calendar uses for it. */
  aliases?: string[];
};

export const HATH_PROGRAMS: GuideProgram[] = [
  {
    name: "Kriya Yoga",
    en: "Total health management",
    offline: 3,
    online: 6,
    text: "A scientific path of spiritual evolution and self-realisation, rooted in the lineage of Mahavatar Babaji, Maharishi Patanjali, Lahiri Mahasaya and Paramahansa Yogananda. In a fast, stressful world it is a life-transforming practice that brings back inner peace, harmony and bliss.",
    before: "Chaitanya Yoga",
  },
  {
    name: "Nature Healing",
    en: "Prakriti Chikitsa",
    offline: 3,
    online: 5,
    text: "The thrill released by lush green trees, flowing streams and chirping birds heals body, mind and soul. Come and experience it.",
    before: "Gyan Yoga",
    aliases: ["Prakriti Chikitsa"],
  },
  {
    name: "Mudra Healing",
    en: "Mudra Chikitsa",
    offline: 3,
    online: 4,
    text: "The secrets of the five elements held in our five fingers, and how to heal most ailments with them.",
    before: "Sahaj Sumiran",
    aliases: ["Mudra Chikitsa", "Mudra Chkitsa"],
  },
  {
    name: "Swasthya Pragya",
    en: "Healthy living",
    offline: 3,
    online: 5,
    text: "Right diet, right exercise and right medication for total health management.",
    before: "Shabda Sumiran",
  },
  {
    name: "Homeo Pragya",
    en: "Learning homeopathy",
    offline: 3,
    online: 7,
    text: "The art and science of homeopathy, so that you can help heal yourself, your friends and your family.",
    before: "Chaitanya Pad",
  },
  {
    name: "Kundalini Siddhi",
    en: "Kundalini awakening",
    offline: 3,
    online: 7,
    text: "A program for Kundalini awakening, leading to Enlightenment with respect to Divine Energy.",
    before: "Ananda Pad",
  },
  {
    name: "Ayurved Pragya",
    en: "Learning Ayurveda",
    offline: 3,
    online: 6,
    text: "An introduction to Ayurveda and its many dimensions: the art and science of it, and how to apply it.",
    before: "Hari Pad",
    aliases: ["Ayurvedic Pragya", "Ayurveda Pragya"],
  },
  {
    name: "Yoga Foundation Course",
    en: "Yoga Course 1",
    offline: 6,
    online: 15,
    text: "The basics of yoga, equivalent to the Yoga Volunteer Certificate. It is the first part of the comprehensive course that leads to the Yoga Instructor course of the AYUSH department, Government of India.",
    aliases: ["Yoga Course-1"],
  },
  {
    name: "Yoga Certificate Course",
    en: "Yoga Course 2",
    online: 60,
    text: "Advanced yoga practices, equivalent to Yoga Protocol Instructor. It is the second part of the course that leads to the Yoga Wellness Instructor course, and is approved by the AYUSH department, Government of India.",
    aliases: ["Yoga Course-2"],
  },
  {
    name: "Yoga Teacher Course",
    en: "Yoga Course 3",
    online: 90,
    text: "Become a yoga teacher. Equivalent to the Yoga Wellness Instructor course of the AYUSH department, Government of India, and approved by it.",
    aliases: ["Yoga Course-3"],
  },
  {
    name: "RYT 200",
    en: "Yoga teacher training, 200 hours",
    text: "A complete foundation in both the practice and the teaching of yoga, in line with the standards of Yoga Alliance. It covers asana, pranayama, meditation, anatomy, philosophy and teaching methodology, with guided teaching practice, so that you can begin to teach with clarity and confidence and go on to advanced training.",
    aliases: ["RYT-200"],
  },
  {
    name: "Mental Health Management",
    en: "For schools and colleges",
    offline: 2,
    text: "Sound mental health for young people through blissful living, joining the Eightfold Path of Lord Buddha with Golden Meditations. Held on their own campus at the request of schools and colleges, and led by our senior Acharyas.",
  },
  {
    name: "Stress Management",
    en: "For companies and departments",
    offline: 2,
    text: "Sound mental health at work for people in companies, government departments, PSUs, police and security forces, through the Eightfold Path of Lord Buddha and Golden Meditations. Held at their own premises on request, and led by our senior Acharyas.",
  },
  {
    name: "Siddha Shakti Yoga",
    en: "Awakening the third eye",
    offline: 3,
    online: 5,
    text: "Awakens the third eye and empowers you to live a hundred years of healthy, wealthy and blissful life. Open to graduates of Nirati Yoga and higher programs.",
    before: "Charaiveti",
    aliases: ["Siddh Shakti Yoga"],
  },
  {
    name: "Yogacharya",
    en: "Teaching Mudra Healing",
    online: 6,
    text: "Teaches graduates of Mudra Healing how to conduct the Mudra Healing program themselves.",
  },
];

export const KARMA_PROGRAMS: GuideProgram[] = [
  {
    name: "Dampatya Pragya",
    en: "Marital living",
    offline: 3,
    online: 4,
    text: "Happy married life in all its dimensions, so that it becomes a joyful experience. Open to everyone.",
    before: "Ananda Yoga",
  },
  {
    name: "Vatsalya Pragya",
    en: "Parental living",
    offline: 3,
    online: 4,
    text: "Parenting wisdom for the healthy growth of children: child psychology, parenting styles, parents' own behaviour and common parenting problems.",
    before: "Prem Yoga",
  },
  {
    name: "Gayan Pragya",
    en: "Learning singing",
    offline: 3,
    online: 5,
    text: "Learn to sing for your own joy and to walk the path of devotion.",
    before: "Adwait Yoga",
  },
  {
    name: "Umang Pragya",
    en: "Thrillful living",
    offline: 3,
    online: 4,
    text: "Live free of anxiety, full of thrill and love, in relaxed awareness. Open to all.",
    before: "Kaivalya Yoga",
  },
  {
    name: "Women Empowerment",
    offline: 3,
    online: 4,
    text: "Helps women feel empowered in every walk of life. Men take part as well, to appreciate the role of women in the family and in society.",
    before: "Nirvaan Yoga",
    aliases: ["Women Emp"],
  },
  {
    name: "Hans Pragya",
    en: "Effective living",
    offline: 3,
    online: 5,
    text: "Built on the 8 habits taught by Stephen R. Covey and other qualities that make a person effective and great. Mid-Brain Activation techniques help activate the third eye and improve sleep, memory and intelligence.",
    before: "Chaitanya Sumiran",
  },
  {
    name: "Maitri Pragya",
    en: "Friendly living",
    offline: 3,
    online: 4,
    text: "How to win friends and enjoy living with your friends and family. It also covers positive conditioning of the child in the womb.",
    before: "Ananda Sumiran",
    aliases: ["Maitry Pragya"],
  },
  {
    name: "Mystic Rose",
    offline: 3,
    online: 5,
    text: "Crying, laughing and meditative sessions from Watcher on the Hills and Mystic Rose, with Divine Healing to restore ultimate health through witnessing. Held in Hindi and in English.",
    before: "Prem Sumiran",
  },
  {
    name: "Jeevan Pragya",
    en: "Art of living",
    offline: 3,
    online: 4,
    text: "How to live a long and healthy life of a hundred years.",
    before: "Prem Pad",
  },
  {
    name: "Moksha Pragya",
    en: "Bondage-free living",
    offline: 3,
    online: 4,
    text: "What the bondages on the path of salvation are, how to get rid of them, and how to attain Moksha or Nirvaan.",
    before: "Prabhu Pad",
  },
  {
    name: "Sammohan Pragya",
    en: "Power of hypnosis",
    offline: 3,
    online: 5,
    text: "Hypnosis for a healthy and prosperous life, to become free of old conditioning and unwanted habits.",
    before: "Param Pad",
  },
  {
    name: "Mahajeevan Pragya",
    en: "Past-life regression",
    offline: 3,
    online: 5,
    text: "Past-life regression and life between lives. Attending Sammohan Pragya first is advised for better results. Held in Hindi and in English.",
    before: "Abhay Pad",
    aliases: ["Mahajeewan Pragya", "Mahajiwan Pragya"],
  },
  {
    name: "Right Mindfulness",
    en: "Blissfulness program",
    offline: 3,
    online: 5,
    text: "Decodes the Sammasati of Gautam the Buddha. Held in Hindi and in English.",
    before: "Divya Yoga",
    aliases: ["Rt Mindfulness"],
  },
  {
    name: "Prem Pragya",
    en: "Power of love",
    offline: 3,
    online: 5,
    text: "Learn to live in love, outside as well as inside. Held in Hindi and in English.",
    before: "Amrit Yoga",
  },
  {
    name: "Dharma Drishti",
    en: "Wisdom of religion",
    offline: 3,
    online: 5,
    text: "The whole treasure of spirituality from A to Z, through the Eightfold Path of Osho.",
    before: "Urja Yoga",
  },
  {
    name: "Mangal Pragya",
    en: "Living in wellness",
    offline: 3,
    online: 4,
    text: "Learn to live in the “All is well” visualisation, for everyone and for yourself.",
    before: "Shabda Yoga",
  },
  {
    name: "Successful Living",
    offline: 3,
    online: 5,
    text: "Develop a success mindset and live the balanced life of Zorba the Buddha: career growth and financial freedom together with great relationships and spiritual growth.",
    before: "Charaiveti",
  },
  {
    name: "Vairagya Pragya",
    en: "Freedom from lust",
    offline: 3,
    online: 5,
    text: "True renunciation while living in the world and enjoying its love and bliss.",
    before: "Brahma Pad",
  },
  {
    name: "Samridhi Pragya",
    en: "Prosperous living",
    offline: 3,
    online: 4,
    text: "Learn to live like Zorba, a life growing in career and wealth.",
    aliases: ["Samriddhi Pragya"],
  },
  {
    name: "Acharya Pragya",
    en: "Becoming an Acharya",
    online: 7,
    text: "Prepares Acharyas to conduct Ananda Pragya and Bal Pragya. Open after Amrit Yoga to members of Oshodhara Maitri Sangh.",
  },
  {
    name: "Acharyashree",
    en: "Senior Acharya training",
    online: 7,
    text: "For Gyan Yoga graduates who have completed Acharya Pragya. An Acharyashree is authorised to conduct Dhyan Yoga and to assist in higher programs under the leadership of Sadguru and the leading Acharyashrees he authorises.",
  },
  {
    name: "Pragyacharya",
    en: "For teachers and professors",
    offline: 3,
    text: "Blissful living through the Eightfold Path of Gautam the Buddha, including right meditation. The program can be sponsored by the central government, state governments and vice-chancellors of universities, at their training centres or premises.",
  },
  {
    name: "Balotsav Pragya",
    en: "For children aged 8 to 15",
    offline: 6,
    text: "The Eightfold Path of Lord Buddha, love of nature, meditation and dance for children, with Mid-Brain Activation.",
  },
  {
    name: "Family Management",
    en: "Resolving family conflicts",
    offline: 3,
    text: "Teaches how to resolve conflicts in the family. Open only to Samarthguru Dhara Acharyas, who can then join our group of experts guiding individuals, couples and families.",
  },
  {
    name: "Vanprasth Pragya",
    en: "For elders aged 50 and over",
    offline: 3,
    online: 6,
    text: "How to enjoy the later part of life in peace, bliss and self-realisation. It is also held as Life Style Management for corporate employees. After it you can enter Surati Yoga directly.",
  },
  {
    name: "Spiritual Retreat",
    en: "One-day meditation camp",
    offline: 1,
    text: "Come with family and friends to Samarthguru Dham in Murthal, Haryana or Madhopur, Punjab, on the second and fourth Sunday of the month, from 9 am to 5 pm. Open to everyone.",
  },
];

const GUIDE = [...HATH_PROGRAMS, ...KARMA_PROGRAMS];

/** "Ananda Yoga", "Anand Yoga" and "Siddharth Dhyan yoga" all compare the same. */
export const programKey = (s: string) =>
  String(s || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(spl|special)\b/g, " ")
    .replace(/[^a-z]+/g, "")
    .replace(/ananda/g, "anand")
    .replace(/nirvaan/g, "nirvan")
    .replace(/shabd(a)?/g, "shabd")
    .replace(/yog(a)?$/g, "yoga");

/** Like programKey, but keeps numbers (Yoga Course-1, RYT-200) and drops the "-E" of English batches. */
const guideKey = (s: string) =>
  String(s || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(spl|special)\b/g, " ")
    .replace(/-\s*e\s*$/, "")
    .replace(/[^a-z0-9]+/g, "")
    .replace(/yog$/, "yoga");

const BY_KEY = new Map(GUIDE.flatMap((g) => [g.name, ...(g.aliases || [])].map((n) => [guideKey(n), g] as const)));
const LEVEL_BY_KEY = new Map(PATH_LEVELS.map((lv) => [programKey(lv.name), lv]));

export const guideFor = (name: string) => BY_KEY.get(guideKey(name));

/** Whether two titles name the same program: "Spl Kriya Yoga" is Kriya Yoga. */
export const sameProgram = (a: string, b: string) => guideKey(guideFor(a)?.name ?? a) === guideKey(guideFor(b)?.name ?? b);

const count = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
/** "3 days offline · 5 days online" */
export const guideDays = (g: Pick<GuideProgram, "offline" | "online">) =>
  [g.offline && `${count(g.offline)} offline`, g.online && `${count(g.online)} online`].filter(Boolean).join(" · ");

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const plain = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** The line naming what a program or level is, at the start of its description. */
export const TITLE_LINE = /^\s*<p>\s*<em>\s*<strong>([^<]*)<\/strong>\s*<\/em>\s*<\/p>\s*/i;

/** What this module reads of a program of the calendar. */
type Described = {
  name: string;
  requiredPrograms?: ({ id?: number; name?: string } | string)[];
  description?: { html?: string; text?: string } | null;
};

/** Whether the calendar describes the program: many only repeat its name, and some old texts have broken characters. */
const isDescribed = (info: Described) => {
  const text = plain(info.description?.html || "");
  return text.length > 40 && !/â—|â€|Ã./.test(text);
};

/** A program of the calendar as it is, with the guide's description only where the calendar has none. */
export function withGuide<T extends Described>(info: T): T {
  // "Rt Mindfulness" and "SIDDHA SHAKTI YOGA" by the names the rest of the site uses.
  const requiredPrograms = info.requiredPrograms?.map((r) => {
    const name = (typeof r === "string" ? r : r.name) || "";
    return guideFor(name)?.name ?? name;
  });
  const g = isDescribed(info) ? undefined : guideFor(info.name);
  if (!g) return { ...info, requiredPrograms };
  const text = [g.text, g.before && `It is mandatory to do ${g.name} before ${g.before} for all participants below 65 years.`].filter(Boolean) as string[];
  const title = g.en ? `<p><em><strong>${escape(g.en)}</strong></em></p>` : "";
  const html = title + [guideDays(g), ...text].filter(Boolean).map((x) => `<p>${escape(x)}</p>`).join("");
  return { ...info, requiredPrograms, description: { html, text: text.join(" ") } };
}

/** A program as the program lists show it. */
export type ListedProgram = { name: string; en?: string; days?: string; before?: string; html: string };

/** "This is a 3-days (5-days online) program", "a 60-days online program", "It is a One-day Meditation camp" */
const daysIn = (text: string) => {
  const days: { offline?: number; online?: number } = {};
  for (const [, n, online] of text.matchAll(/\b(\d+|one)[- ]days?\b( online)?/gi)) days[online ? "online" : "offline"] ??= Number(n) || 1;
  return guideDays(days);
};

/** The level a program is essential before: "It is essential to do this program before joining Adwait Yoga for all …" */
const BEFORE = /\bessential to do [^.]*?\bbefore (?:joining |attending )?([A-Z][a-z]+(?: (?:Yoga|Sumiran|Pad))?)/;
/** That sentence, which the lists show as a line of its own. It stays in the text where it says more, such as who it applies to. */
const BEFORE_SENTENCE = /\s*\bIt is essential to do [^.<]*\bbefore [^.<]*\./g;
const saysMore = (s: string) => /participants/.test(s) && !/for all participants below 65 years/.test(s);

/**
 * A program with the description the calendar gives it, for the program lists. Where the calendar
 * has none (or can't be reached) the guide's text is used, or `own` for a program not in the guide.
 */
export function listedProgram(name: string, catalogue: Described[], own: { days?: string; text?: string } = {}): ListedProgram {
  const g = guideFor(name);
  const same = catalogue.filter((p) => (g ? guideFor(p.name) === g : guideKey(p.name) === guideKey(name)) && isDescribed(p));
  const html = (same.find((p) => !/^(spl|special)\b/i.test(p.name)) ?? same[0])?.description?.html;
  if (!html) return { name, en: g?.en, days: g ? guideDays(g) : own.days, before: g?.before, html: `<p>${escape(g?.text ?? own.text ?? "")}</p>` };

  const title = TITLE_LINE.exec(html)?.[1].trim();
  const level = BEFORE.exec(plain(html))?.[1];
  return {
    name,
    en: title && guideKey(title) !== guideKey(name) ? title : g?.en,
    days: daysIn(plain(html)),
    before: level && (LEVEL_BY_KEY.get(programKey(level))?.name ?? level),
    html: cleanHtml(
      html
        .replace(TITLE_LINE, "")
        .replace(BEFORE_SENTENCE, (s) => (saysMore(s) ? s : ""))
        .replace(/<p>(\s|&nbsp;)*<\/p>\s*/gi, ""),
    ),
  };
}

/** A listed program's description without its formatting. */
export const listedText = (p: ListedProgram) => plain(p.html).replace(/&amp;/g, "&").replace(/&lt;/g, "<");
