/** Global Spiritual Revolution Mission (GSRM), the joint initiative with IIYM: its programs and form subjects. */

export const GSRM_GENERAL = "General Inquiry";

export type GsrmProgram = {
  id: string;
  name: string;
  tagline: string;
  text: string;
  audience: string;
  focus: string[];
  action: string;
  /** For the "Programs at a glance" table. */
  short: { audience: string; change: string };
};

export const GSRM_PROGRAMS: GsrmProgram[] = [
  {
    id: "sahaj-yoga",
    name: "Sahaj Yoga",
    tagline: "A Gentle, Direct Path to Self-Realisation",
    text: "For several years, Sahaj Yoga programs have been actively conducted to help seekers experience inner stillness and attain Self-Realisation effortlessly. Rooted in authentic spiritual science, this program guides participants to look inward, quiet the restless mind, and connect directly with their true nature.",
    audience: "Spiritual seekers from all walks of life, whether beginning meditation or deepening an inner practice.",
    focus: ["Direct Inner Experience", "Witnessing & Presence", "Self-Realisation", "Accessible Practice"],
    action: "Join a Sahaj Yoga Program",
    short: {
      audience: "Spiritual seekers from all walks of life",
      change: "Guiding seekers toward inner stillness and Self-Realisation",
    },
  },
  {
    id: "mental-health",
    name: "Mental Health Management",
    tagline: "Guiding Youth from Emotional Turmoil to Gratitude and Well-Being",
    text: "Conducted actively for youth across India and abroad, this program provides a supportive, practical pathway to help students and young adults shift from a state of emotional turmoil to a grounded journey of gratitude, resilience, and holistic well-being.",
    audience: "Youth across India and abroad, university and school students, and educational campuses.",
    focus: ["Emotional Regulation", "Resilience & Clarity", "Shift to Gratitude", "Campus Harmony"],
    action: "Request a Youth Workshop",
    short: {
      audience: "Youth across India and abroad; students",
      change: "Transitioning from emotional turmoil to gratitude and well-being",
    },
  },
  {
    id: "stress-management",
    name: "Stress Management",
    tagline: "Empowering Professionals to Serve the Nation Stress-Free",
    text: "Designed for executives and employees in corporate and government sectors, this program aims to enable them to serve the nation while remaining stress-free, transforming workplace pressure into poised, effective action.",
    audience: "Corporate executives, public-sector officials, government employees, and high-pressure leadership teams.",
    focus: ["Stress-Free Productivity", "Sharper Decision-Making", "Workplace Harmony", "Purpose-Driven Service"],
    action: "Partner for Corporate & Govt. Programs",
    short: {
      audience: "Corporate & government executives and employees",
      change: "Enabling dedicated, high-impact service while remaining stress-free",
    },
  },
  {
    id: "pragyacharya",
    name: "Pragyacharya",
    tagline: "Awakening the Inner Wisdom of Educators",
    text: "Designed specifically for teachers to awaken their inner wisdom (Pragya) and empower them to provide holistic guidance to the next generation.",
    audience: "School teachers, college and university faculty, academic mentors, and institutional leaders.",
    focus: ["Inner Awakening for Educators", "Holistic Mentorship", "Burnout Prevention", "Values-Led Leadership"],
    action: "Enroll Educators in Pragyacharya",
    short: {
      audience: "Teachers, faculty, and academic leaders",
      change: "Awakening inner wisdom to provide holistic guidance to the next generation",
    },
  },
];

/** What the inquiry form can be about. */
export const GSRM_TOPICS = [...GSRM_PROGRAMS.map((p) => p.name), GSRM_GENERAL];
/** The enquiry e-mail's subject, so the team can tell these from other website enquiries. */
export const gsrmSubject = (topic: string) => `GSRM: ${topic}`;
