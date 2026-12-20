/**
 * The text of the four category pages (health & healing, lifestyle & wisdom, relationship &
 * parenting, learning & training), kept from the old site so each page has its own copy and
 * sub-headings rather than sharing the program-family tabs alone.
 */
export type CategoryCopy = {
  intro: string[];
  /** The programs of this family, each under its own heading. */
  programs: { name: string; text: string }[];
  programsTitle: string;
  faq?: [string, string][];
};

const UNDER_65 = "Seekers aged 65 and over may skip this prerequisite.";

export const CATEGORY_COPY: Record<string, CategoryCopy> = {
  health: {
    intro: [
      "True health is the harmony of body, mind and spirit. The Health & Healing programs of Samarthguru Dhara guide you towards holistic well-being, joining ancient wisdom with modern practice.",
      "In a fast-paced world, health takes more than treating symptoms. It means nurturing the mind, balancing the emotions and connecting with your inner self, and these programs offer many ways to do that.",
    ],
    programsTitle: "Health & healing programs",
    programs: [
      {
        name: "Swasthya Pragya",
        text: `3 days (5 days online) on the right diet, right exercise and right medication for total health management. Required before Shabda Sumiran. ${UNDER_65}`,
      },
      {
        name: "Mudra Healing",
        text: `3 days (4 days online) on the secrets of the five elements held in our five fingers, and how to heal most ailments with them. Required before Sahaj Sumiran. ${UNDER_65}`,
      },
      {
        name: "Homeo Pragya",
        text: `3 days (7 days online) on the art and science of homeopathy, so you can treat yourself, your family and friends. Required before Chaitanya Pad. ${UNDER_65}`,
      },
      {
        name: "Kayakalpam (total health management)",
        text: `3 days (7 days online) of total health management, yoga therapy and weight loss, run by a team of experts with a strict diet discipline in a green forest setting. Participants who keep up the practice can expect to lose 2–3 kg a month. Required before Chaitanya Yoga. ${UNDER_65}`,
      },
      {
        name: "Nature Living retreat",
        text: "Always rushing, scrolling and running, but never quite feeling alive? Step into nature at Samarthguru Dham and remember what it is to breathe deeply, think clearly and be present.",
      },
      {
        name: "Synergic Homeopathic Treatment",
        text: "A treatment developed by Samarthguru and given only by the homeopathic doctors of the SHRI Clinic at Samarthguru Dham, Murthal: personalised care and a two-month supply of medicine, collected at the clinic or couriered to your door.",
      },
    ],
    faq: [
      ["Do I need prior experience?", "No. The courses suit beginners as well as those who already know something of the subject."],
      ["Are the online courses as effective as the residential ones?", "Yes. Online courses give the same depth of knowledge and practice as the sessions at the ashrams."],
      ["Are there prerequisites?", "Some advanced courses have them; each program's details list what it needs."],
      ["What should I bring?", "Detailed instructions come when you register. Comfortable clothes and an open mind are usually all you need."],
      ["How do I register?", "Book online on this site, or call Samarthguru Dhara on +91 96714 00193 or +91 96714 00196."],
    ],
  },
  wisdom: {
    intro: [
      "The modern world runs on the intellect. The Lifestyle & Wisdom programs of Samarthguru Dhara guide you towards a harmonious, awakened way of living, joining ancient wisdom with today's understanding.",
      "Each is a short program, three days at an ashram or a few days online, and most are also the companion (Pragya) program of a level of the Sahaj Yoga path.",
    ],
    programsTitle: "Lifestyle & wisdom programs",
    programs: [
      { name: "Umang Pragya (thrillful living)", text: `3 days (4 days online) on living free of anxiety, full of thrill and love, in relaxed awareness. Open to all. Required before Kaivalya Yoga. ${UNDER_65}` },
      {
        name: "Hans Pragya (effective living)",
        text: `3 days (5 days online) built on eight habits of highly effective people and other qualities of greatness, with Mid-Brain Activation techniques for sleep, memory and intelligence. Required before Chaitanya Sumiran. ${UNDER_65}`,
      },
      {
        name: "Mystic Rose",
        text: `3 days (5 days online) of crying, laughing and meditative sessions from Watcher on the Hills and Mystic Rose, with Divine Healing through witnessing. Required before Prem Sumiran. ${UNDER_65}`,
      },
      { name: "Moksha Pragya (bondage-free living)", text: `3 days (4 days online) on the bondages on the path to liberation, how to drop them and attain Moksha. Required before Prabhu Pad. ${UNDER_65}` },
      {
        name: "Mahajeevan Pragya (past-life regression)",
        text: `3 days (5 days online) on past-life regression and life between lives. Sammohan Pragya first is advised. Required before Abhay Pad. ${UNDER_65}`,
      },
      { name: "Sammohan Pragya (hypnosis)", text: `3 days (5 days online) on hypnosis for a healthy, prosperous life, to drop chronic conditioning and unwanted habits. Required before Param Pad. ${UNDER_65}` },
      { name: "Right Mindfulness", text: `3 days (5 days online): a happiness program that decodes the Sammasati of Gautam the Buddha. Required before Divya Yoga. ${UNDER_65}` },
      { name: "Prem Pragya (living in love)", text: `3 days (4 days online) on living in love, outside and within. Required before Amrit Yoga. ${UNDER_65}` },
      { name: "Dharma Drishti (wisdom of religion)", text: `3 days (5 days online) covering the treasure of spirituality from A to Z through Osho's Eightfold Path. Required before Urja Yoga. ${UNDER_65}` },
      { name: "Kundalini Siddhi (Kundalini awakening)", text: "3 days (7 days online) of Kundalini awakening, leading to enlightenment through the divine energy." },
    ],
  },
  family: {
    intro: [
      "Samarthguru Dhara offers courses on parenting and relationships that help families build harmony, understanding and stronger bonds.",
      "In a busy world, conscious parenting and close relationships are the ground of a happy life. These courses share practical guidance and simple techniques to bring love, respect and joy into family life.",
    ],
    programsTitle: "Relationship & parenting programs",
    programs: [
      {
        name: "Dampatya Pragya (happy marital living)",
        text: `3 days (4 days online) on a happy, healthy married life: couples understand the many sides of their relationship and turn marriage into a joyful journey. Open to all. Required before Anand Yoga. ${UNDER_65}`,
      },
      {
        name: "Vatsalya Pragya (parental living)",
        text: `3 days (4 days online) of parenting wisdom: child psychology, parenting styles, parents' own behaviour and common challenges, with practical guidance for children's healthy growth. Required before Prem Yoga. ${UNDER_65}`,
      },
      {
        name: "Balotsav Pragya",
        text: "6 days at an ashram for children aged 8 to 15: the Eightfold Path of the Buddha with love of nature, meditation, craft, painting, aerobics, dance and Mid-Brain Activation.",
      },
      {
        name: "Kishore Pragya",
        text: "9 days online (6 at an ashram) joining Hans Pragya and Maitri Pragya for students and teenagers: life skills, confidence and positive relationships for a successful future.",
      },
    ],
    faq: [
      ["Who can join?", "Anyone who wants better relationships and parenting skills. Balotsav Pragya is for children aged 8 to 15, and Kishore Pragya for teenagers and young people."],
      ["How are the courses held?", "Online over Zoom, with morning and evening slots, or residentially at our ashrams."],
      ["Are there prerequisites?", "Most courses have none. Check each program's details for anything it recommends."],
      ["How do I register?", "Book online, write to booking@oshodhara.org.in, or call +91 96714 00193 or +91 96714 00196."],
    ],
  },
  learning: {
    intro: [
      "The learning programs of Samarthguru Dhara help you expand your knowledge, refine your skills and raise your consciousness, whether you want to become an Acharya, learn energy healing or study astrology.",
      "Guided by Samarthguru Siddharth Aulia and expert teachers, they join ancient wisdom and modern technique for self-development, healing and leadership.",
    ],
    programsTitle: "Acharya training, astrology and Reiki",
    programs: [
      {
        name: "Acharya Pragya: the first step to becoming an Acharya",
        text: "7 days online. For members of the Maitri Sangh who have completed Amrit Yoga. Prepares Acharyas to conduct Anand Pragya and Bal Pragya.",
      },
      {
        name: "Acharyashree: the next level of spiritual leadership",
        text: "7 days online. For Adwait Yoga graduates who have completed Acharya Pragya. Acharyashrees conduct Dhyan Yoga and assist in higher programs under Samarthguru's leadership.",
      },
      { name: "Yogacharya: teaching Mudra Healing", text: "6 days online. For graduates of Mudra Healing, who learn to conduct Mudra Healing courses themselves." },
      {
        name: "KP Astrology (Krishnamurthy Paddhati)",
        text: "7 days online. A Vedic technique that reads the Nakshatras and Sub Lords to predict major life events precisely, and to ease life's struggles. No prior astrology needed.",
      },
      { name: "AstroVastu: the science of space and energy", text: "7 days online. Joins Vastu Shastra with astrology to align the energies of homes, offices and personal spaces for health, happiness and prosperity." },
      { name: "Reiki Pragya (Reiki 1 & 2)", text: "3 days at an ashram or 7 days online: Reiki touch healing (level 1) and distance healing (level 2). The prerequisite for Reiki Master." },
      {
        name: "Reiki Master (Reiki 3)",
        text: "7 days online or at an ashram, after Reiki Pragya: advanced Reiki symbols, clearing negative energies, past-life healing, and the link between the physical, mental, emotional and spiritual bodies. Masters can teach and attune others.",
      },
    ],
    faq: [
      ["Who can join these programs?", "Seekers who want to deepen meditation, people who want to become Acharyas, and healers and wellness practitioners drawn to Reiki and AstroVastu. Each course lists its own prerequisites."],
      ["Can I become an Acharya without meditation experience?", "No. Acharya Pragya needs Amrit Yoga and membership of the Maitri Sangh; the higher levels need Adwait Yoga or Mudra Healing."],
      ["Do I need a background in astrology?", "No. KP Astrology and AstroVastu start from the fundamentals and build up to advanced technique."],
      ["Can I practise Reiki professionally?", "Reiki 1 & 2 let you heal yourself and others. Reiki Master training lets you teach and attune others."],
    ],
  },
};
