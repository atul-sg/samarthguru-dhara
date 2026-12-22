/** The program families of /program-families/ and the category pages. The calendar describes the programs. */
import { slugify } from "./format";

/** `text` and `meta` (its length or place) show only while the calendar has no description of the program. */
export type FamilyItem = {
  name: string;
  meta?: string;
  text?: string;
  href?: string;
  /** The text of the link to `href`. */
  cta?: string;
};
export type Family = { key: string; label: string; intro: string; items: FamilyItem[] };

const item = (name: string): FamilyItem => ({ name });

/** A program whose dates are listed on the Health & healing page. */
const dated = (name: string): FamilyItem => ({ name, href: `/health-healing/#${slugify(name)}`, cta: "Dates and booking" });

export const PROGRAM_FAMILIES: Family[] = [
  {
    key: "health",
    label: "Health & healing",
    intro:
      "Programs that treat the body as part of the practice: diet, movement, breath, mudra and natural medicine, taught by acharyas and doctors.",
    items: [
      dated("Swasthya Pragya"),
      dated("Mudra Healing"),
      dated("Kriya Yoga"),
      dated("Nature Healing"),
      dated("Homeo Pragya"),
      dated("Ayurved Pragya"),
      dated("Siddha Shakti Yoga"),
      { name: "Nature Living retreat", meta: "Residential", text: "Living close to nature for a few days — simple food, sun, water, earth and silence doing their own work." },
      { name: "Synergic Homeopathic Treatment", meta: "SHRI Clinic, Murthal", text: "Consultation and treatment at the SHRI Clinic at Samarthguru Dham, Murthal, alongside your practice.", href: "/synergic-homeopathy/" },
    ],
  },
  {
    key: "wisdom",
    label: "Lifestyle & wisdom",
    intro:
      "The wisdom (Pragya) programs: how to live thrillfully, think clearly, work effectively and meet yourself without fear.",
    items: [
      item("Umang Pragya"),
      item("Hans Pragya"),
      item("Mystic Rose"),
      item("Moksha Pragya"),
      item("Mahajeevan Pragya"),
      item("Sammohan Pragya"),
      item("Right Mindfulness"),
      item("Prem Pragya"),
      item("Dharma Drishti"),
      item("Kundalini Siddhi"),
      item("Gayan Pragya"),
      item("Maitri Pragya"),
      item("Jeevan Pragya"),
      item("Mangal Pragya"),
      item("Successful Living"),
      item("Vairagya Pragya"),
      item("Samridhi Pragya"),
      item("Women Empowerment"),
      item("Vanprasth Pragya"),
      item("Spiritual Retreat"),
    ],
  },
  {
    key: "family",
    label: "Relationship & parenting",
    intro:
      "For couples, parents, children and teenagers — meditation brought into the home, where it is hardest and matters most.",
    items: [
      item("Dampatya Pragya"),
      item("Vatsalya Pragya"),
      item("Balotsav Pragya"),
      { name: "Kishore Pragya", meta: "For teenagers", text: "For teens finding their feet: study, emotion, friendship and self-respect." },
      item("Family Management"),
    ],
  },
  {
    key: "learning",
    label: "Learning & training",
    intro:
      "Training for those who want to teach, heal or go deeper into the sciences around the path.",
    items: [
      item("Acharya Pragya"),
      item("Acharyashree"),
      item("Pragyacharya"),
      item("Yogacharya"),
      item("Yoga Foundation Course"),
      item("Yoga Certificate Course"),
      item("Yoga Teacher Course"),
      item("RYT 200"),
      { name: "KP Astrology", meta: "Course", text: "Krishnamurti Paddhati astrology, taught from first principles to chart reading." },
      { name: "AstroVastu", meta: "Course", text: "Astrology and vastu together: place, time and the way a home is lived in." },
      { name: "Reiki Pragya", meta: "Levels 1–2", text: "Reiki for self-healing and for others, with attunement." },
      { name: "Reiki Master", meta: "Master level", text: "The master level: attuning others and teaching Reiki." },
    ],
  },
];
