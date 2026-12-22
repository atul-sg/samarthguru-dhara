/** The program families of /program-families/ and the category pages. Programs of the guide take their name and length from it. */
import { guide, guideDays } from "./program-guide";

export type FamilyItem = { name: string; meta: string; text: string; href?: string };
export type Family = { key: string; label: string; intro: string; items: FamilyItem[] };

/** A program of the guide, with a line of its own or the guide's text. */
const item = (name: string, text?: string): FamilyItem => {
  const g = guide(name);
  return { name, meta: guideDays(g) || g.en || "", text: text || g.text };
};

export const PROGRAM_FAMILIES: Family[] = [
  {
    key: "health",
    label: "Health & healing",
    intro:
      "Programs that treat the body as part of the practice: diet, movement, breath, mudra and natural medicine, taught by acharyas and doctors.",
    items: [
      item("Swasthya Pragya", "Health through the three keys: right diet, right exercise and right medication — a complete plan you take home."),
      item("Mudra Healing", "Healing with the hands: mudras for specific ailments and for daily balance of the body's five elements."),
      item("Kriya Yoga"),
      item("Nature Healing"),
      item("Homeo Pragya", "Practical homeopathy for the family — remedies, dosage and case taking for everyday complaints."),
      item("Ayurved Pragya"),
      item("Siddha Shakti Yoga"),
      { name: "Kayakalpam", meta: "Residential", text: "Total health management: yoga therapy, weight loss and a reset of eating and sleeping, under guidance." },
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
      item("Umang Pragya", "Thrillful living — turning ordinary days into celebration instead of waiting for something to celebrate."),
      item("Hans Pragya", "Effective living, with Mid-Brain Activation: clarity, memory and decisions that hold."),
      item("Mystic Rose", "Laughter, tears and silence — the old catharsis that empties what years have stored."),
      item("Moksha Pragya", "Meeting death without fear, and so living without clinging."),
      item("Mahajeevan Pragya", "Past life regression: seeing where a pattern began, and finishing it."),
      item("Sammohan Pragya", "Hypnosis and self-hypnosis as tools for healing, habit and focus."),
      item("Right Mindfulness", "Awareness in action — eating, walking, speaking and working as practice."),
      item("Prem Pragya", "The science of love: how to love without demand and be loved without fear."),
      item("Dharma Drishti", "A clear eye on religion, dharma and what is actually worth believing."),
      item("Kundalini Siddhi", "Working with the body's energy centres safely and under guidance."),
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
      item("Dampatya Pragya", "The art of being two: intimacy, conflict and friendship inside a marriage."),
      item("Vatsalya Pragya", "Parenting with awareness — raising a child without making them a project."),
      item("Balotsav Pragya", "A festival of a camp for children: games, meditation, confidence and good habits."),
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
      item("Acharya Pragya", "The first training for those who will guide meditation in their own centre or city."),
      item("Acharyashree", "The senior teaching qualification for experienced acharyas."),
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
