/** The organisation's own picture for each program, keyed by the program's base name. */
import { media } from "./site";

const IMG: Record<string, string> = {
  "abhay pad": "prog-abhay-pad-749dfa279e.jpg",
  "adwait yoga": "prog-adwait-yoga-9bd0dd51e4.jpg",
  "ajapa shivir": "prog-ajapa-shivir-1a2449d050.jpg",
  "anand pad": "prog-anand-pad-2f476a182f.jpg",
  "anand sumiran": "prog-anand-sumiran-d0039e8644.jpg",
  "brahma pad": "prog-brahma-pad-c98746610a.jpg",
  "chaitanya pad": "prog-chaitanya-pad-7ebcfdcfb6.jpg",
  "chaitanya sumiran": "prog-chaitanya-sumiran-b6bc511d46.jpg",
  charaiveti: "prog-charaiveti-7f44c456d7.jpg",
  "hari pad": "prog-hari-pad-2e7e5ca9dd.jpg",
  "param pad": "prog-param-pad-84f734e288.jpg",
  "prabhu pad": "prog-prabhu-pad-6a8e20ab7f.jpg",
  "prem pad": "prog-prem-pad-ec6280f132.jpg",
  "acharya pragya": "prog-acharya-pragya-1676d795b5.jpg",
  "amrit yoga": "prog-amrit-yoga-57fdf615ed.jpg",
  "anand yoga": "prog-anand-yoga-7e147aae67.jpg",
  "aulia diwas": "prog-aulia-diwas-ea735b45ae.jpg",
  "balotsav pragya": "prog-balotsav-pragya-9ef7d97646.jpg",
  balotsav: "prog-balotsav-pragya-9ef7d97646.jpg",
  "chaitanya yoga": "prog-chaitanya-yoga-287f0a0353.jpg",
  "divya yoga": "prog-divya-yoga-653a418d20.jpg",
  "gyan yoga": "prog-gyan-yoga-e019847ffa.jpg",
  "kaivalya yoga": "prog-kaivalya-yoga-479e709838.jpg",
  "kriya yoga": "prog-kriya-yoga-5684cca7bd.jpg",
  "nirati yoga": "prog-nirati-yoga-7b7257b43c.jpg",
  "nirvaan yoga": "prog-nirvaan-yoga-a6d2146e33.jpg",
  "nirvan yoga": "prog-nirvaan-yoga-a6d2146e33.jpg",
  "prem sumiran": "prog-prem-sumiran-830a83c645.jpg",
  "prem yoga": "prog-prem-yoga-bc9d09ca0f.jpg",
  "sahaj sumiran": "prog-sahaj-sumiran-e181abcb3c.jpg",
  "shabda sumiran": "prog-shabda-sumiran-1fc4b0a6f5.jpg",
  "shabd sumiran": "prog-shabda-sumiran-1fc4b0a6f5.jpg",
  "shabda yoga": "prog-shabda-yoga-c1137e2b1a.jpg",
  "shabd yoga": "prog-shabda-yoga-c1137e2b1a.jpg",
  "ajapasiddha yog": "prog-ajapasiddha-yog-cb7e46c97a.jpg",
  "ajapasiddha yoga": "prog-ajapasiddha-yog-cb7e46c97a.jpg",
  "ajapa siddha yoga": "prog-ajapasiddha-yog-cb7e46c97a.jpg",
  "ayurved pragya": "prog-ayurved-pragya-64cd76d60a.jpg",
  "ayurveda pragya": "prog-ayurved-pragya-64cd76d60a.jpg",
  "ayurvedic pragya": "prog-ayurved-pragya-64cd76d60a.jpg",
  "dampatya pragya": "prog-dampatya-pragya-987258ca84.jpg",
  "gayan pragya": "prog-gayan-pragya-85a24514dd.jpg",
  "hans pragya": "prog-hans-pragya-cfec29fafc.jpg",
  "homeo pragya": "prog-homeo-pragya-c620d9e050.jpg",
  "jeevan pragya": "prog-jeevan-pragya-ff46bfbbfc.jpg",
  "mahajeevan pragya": "prog-mahajeevan-pragya-4422a41487.jpg",
  "mahajeewan pragya": "prog-mahajeevan-pragya-4422a41487.jpg",
  "maitri pragya": "prog-maitri-pragya-c3bcbb8185.jpg",
  "mangal pragya": "prog-mangal-pragya-891b2594e6.jpg",
  "moksha pragya": "prog-moksha-pragya-a0a9a12d81.jpg",
  "prem pragya": "prog-prem-pragya-0b69884940.jpg",
  "sammohan pragya": "prog-sammohan-pragya-43bfc114fe.jpg",
  "siddha shakti yoga": "prog-siddha-shakti-yoga-2e990957b6.jpg",
  "siddharth dhyan yoga": "prog-siddharth-dhyan-yoga-250e0f52df.jpg",
  "siddarth dhyan yoga": "prog-siddharth-dhyan-yoga-250e0f52df.jpg",
  "surati yoga": "prog-surati-yoga-8a8f7791e9.jpg",
  "urja yoga": "prog-urja-yoga-2c48c540de.jpg",
  "yoga course": "prog-yoga-course-380e620902.jpg",
  "samriddhi pragya": "prog-samriddhi-pragya-0c0d2de428.jpg",
  "swasthya pragya": "prog-swasthya-pragya-5d19db7ecf.jpg",
  "umang pragya": "prog-umang-pragya-52c20253f8.jpg",
  "vairagya pragya": "prog-vairagya-pragya-fc4ddcf949.jpg",
  "vanprasth pragya": "prog-vanprasth-pragya-535ffd8fe2.jpg",
  "vatsalya pragya": "prog-vatsalya-pragya-134c81cf80.jpg",
  "kishore pragya": "prog-kishore-pragya-28a1389691.jpg",
  "reiki pragya": "prog-reiki-pragya-ae55ae2cad.jpg",
  reiki: "prog-reiki-pragya-ae55ae2cad.jpg",
  "ananda pad": "prog-anand-pad-2f476a182f.jpg",
  "ananda sumiran": "prog-anand-sumiran-d0039e8644.jpg",
  "ananda yoga": "prog-anand-yoga-7e147aae67.jpg",
};

const KEYS = Object.keys(IMG).sort((a, b) => b.length - a.length);

/** A program with no picture of its own borrows one from its family. */
const FAMILIES: Record<string, string[]> = {
  pad: ["abhay pad", "anand pad", "prem pad", "hari pad", "param pad", "chaitanya pad", "brahma pad", "prabhu pad"],
  sumiran: ["anand sumiran", "chaitanya sumiran", "ajapa shivir", "charaiveti"],
  yoga: ["adwait yoga", "prabhu pad"],
  other: ["anand pad", "brahma pad", "chaitanya sumiran"],
};
const FAMILY_WORDS: [string, string[]][] = [
  ["pad", ["pad"]],
  ["sumiran", ["sumiran", "ajapa", "charaiveti", "sumiraan", "mantra", "bhakti", "satsang", "darbar"]],
  ["yoga", ["yoga", "ryt", "dhyan", "meditation", "samadhi", "surati", "nirati", "adwait"]],
];

export function programBaseName(title: string): string {
  return String(title || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z]+/g, " ")
    .replace(/\b(spl|special|e|eng|english|hindi|online|residential|shivir|camp)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Deterministic: the same program always gets the same picture on every page. */
export function programImage(title: string, programId?: number | string): string {
  const name = programBaseName(title);
  if (IMG[name]) return media(IMG[name]);
  const padded = ` ${name} `;
  const inside = KEYS.find((k) => padded.includes(` ${k} `));
  if (inside) return media(IMG[inside]);
  let family = "other";
  for (const [fam, words] of FAMILY_WORDS) {
    if (words.some((w) => new RegExp(`\\b${w}`).test(name))) {
      family = fam;
      break;
    }
  }
  const list = FAMILIES[family];
  const seed = String(programId ?? name).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return media(IMG[list[seed % list.length]]);
}
