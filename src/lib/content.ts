/** Static content of the site: the Sahaj Yoga ladder, program families, FAQ, stories, books, ashrams. */
import { media, PHOTOS } from "./site";

export type PathLevel = { n: number; name: string; en?: string; pragya?: string; href?: string };

export const PATH_LEVELS: PathLevel[] = [
  { n: 1, name: "Siddharth Dhyan Yoga", href: "/siddharth-dhyan-yoga/" },
  { n: 2, name: "Surati Yoga", en: "Divine Sound" },
  { n: 3, name: "Nirati Yoga", en: "Divine Light" },
  { n: 4, name: "Amrit Yoga", en: "Divine Elixir", pragya: "Prem Pragya" },
  { n: 5, name: "Shabda Yoga", en: "Divine Word", pragya: "Mangal Pragya" },
  { n: 6, name: "Urja Yoga", en: "Divine Energy", pragya: "Dharma Drishti" },
  { n: 7, name: "Divya Yoga", en: "Divine Wellness", pragya: "Right Mindfulness" },
  { n: 8, name: "Chaitanya Yoga", en: "Divine Consciousness", pragya: "Kayakalpam" },
  { n: 9, name: "Gyan Yoga", en: "Divine Realisation", pragya: "Prakriti Chikitsa" },
  { n: 10, name: "Ananda Yoga", en: "Divine Bliss", pragya: "Dampatya Pragya" },
  { n: 11, name: "Prem Yoga", en: "Divine Love", pragya: "Vatsalya Pragya" },
  { n: 12, name: "Adwait Yoga", pragya: "Gayan Pragya" },
  { n: 13, name: "Kaivalya Yoga", pragya: "Umang Pragya" },
  { n: 14, name: "Nirvaan Yoga", pragya: "Women Empowerment" },
  { n: 15, name: "Sahaj Sumiran", pragya: "Mudra Chikitsa" },
  { n: 16, name: "Shabda Sumiran", pragya: "Swasthya Pragya" },
  { n: 17, name: "Chaitanya Sumiran", pragya: "Hans Pragya" },
  { n: 18, name: "Ananda Sumiran", pragya: "Maitri Pragya" },
  { n: 19, name: "Prem Sumiran", pragya: "Mystic Rose" },
  { n: 20, name: "Chaitanya Pad", pragya: "Homeo Pragya" },
  { n: 21, name: "Ananda Pad", pragya: "Kundalini Siddhi" },
  { n: 22, name: "Prem Pad", pragya: "Jeevan Pragya" },
  { n: 23, name: "Prabhu Pad", pragya: "Moksha Pragya" },
  { n: 24, name: "Hari Pad", pragya: "Ayurvedic Pragya" },
  { n: 25, name: "Brahma Pad", pragya: "Yoga Course-1" },
  { n: 26, name: "Param Pad", pragya: "Sammohan Pragya" },
  { n: 27, name: "Abhay Pad", pragya: "Mahajeevan Pragya" },
  { n: 28, name: "Charaiveti", en: "Eternal Celebration", pragya: "Successful Living" },
];

export type Family = {
  key: string;
  label: string;
  intro: string;
  items: { name: string; meta: string; text: string; href?: string }[];
};

export const PROGRAM_FAMILIES: Family[] = [
  {
    key: "health",
    label: "Health & healing",
    intro:
      "Programs that treat the body as part of the practice: diet, movement, breath, mudra and natural medicine, taught by acharyas and doctors.",
    items: [
      { name: "Swasthya Pragya", meta: "3 days offline · 5 days online", text: "Health through the three keys: right diet, right exercise and right medication — a complete plan you take home." },
      { name: "Mudra Healing", meta: "3 days offline · 4 days online", text: "Healing with the hands: mudras for specific ailments and for daily balance of the body's five elements." },
      { name: "Homeo Pragya", meta: "3 days offline · 7 days online", text: "Practical homeopathy for the family — remedies, dosage and case taking for everyday complaints." },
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
      { name: "Umang Pragya", meta: "Wisdom program", text: "Thrillful living — turning ordinary days into celebration instead of waiting for something to celebrate." },
      { name: "Hans Pragya", meta: "Wisdom program", text: "Effective living, with Mid-Brain Activation: clarity, memory and decisions that hold." },
      { name: "Mystic Rose", meta: "Wisdom program", text: "Laughter, tears and silence — the old catharsis that empties what years have stored." },
      { name: "Moksha Pragya", meta: "Wisdom program", text: "Meeting death without fear, and so living without clinging." },
      { name: "Mahajeewan Pragya", meta: "Wisdom program", text: "Past life regression: seeing where a pattern began, and finishing it." },
      { name: "Sammohan Pragya", meta: "Wisdom program", text: "Hypnosis and self-hypnosis as tools for healing, habit and focus." },
      { name: "Right Mindfulness", meta: "Wisdom program", text: "Awareness in action — eating, walking, speaking and working as practice." },
      { name: "Prem Pragya", meta: "Wisdom program", text: "The science of love: how to love without demand and be loved without fear." },
      { name: "Dharma Drishti", meta: "Wisdom program", text: "A clear eye on religion, dharma and what is actually worth believing." },
      { name: "Kundalini Siddhi", meta: "Wisdom program", text: "Working with the body's energy centres safely and under guidance." },
    ],
  },
  {
    key: "family",
    label: "Relationship & parenting",
    intro: "For couples, parents, children and teenagers — meditation brought into the home, where it is hardest and matters most.",
    items: [
      { name: "Dampatya Pragya", meta: "For couples", text: "The art of being two: intimacy, conflict and friendship inside a marriage." },
      { name: "Vatsalya Pragya", meta: "For parents", text: "Parenting with awareness — raising a child without making them a project." },
      { name: "Balotsav Pragya", meta: "6 days · ages 8–15", text: "A festival of a camp for children: games, meditation, confidence and good habits." },
      { name: "Kishore Pragya", meta: "For teenagers", text: "For teens finding their feet: study, emotion, friendship and self-respect." },
    ],
  },
  {
    key: "learning",
    label: "Learning & training",
    intro: "Training for those who want to teach, heal or go deeper into the sciences around the path.",
    items: [
      { name: "Acharya Pragya", meta: "Teacher training", text: "The first training for those who will guide meditation in their own centre or city." },
      { name: "Acharyashree", meta: "Advanced training", text: "The senior teaching qualification for experienced acharyas." },
      { name: "Yogacharya", meta: "Yoga teaching", text: "Teaching yoga — asana, pranayama and practice design — in the Samarthguru Dhara way." },
      { name: "KP Astrology", meta: "Course", text: "Krishnamurti Paddhati astrology, taught from first principles to chart reading." },
      { name: "AstroVastu", meta: "Course", text: "Astrology and vastu together: place, time and the way a home is lived in." },
      { name: "Reiki Pragya", meta: "Levels 1–2", text: "Reiki for self-healing and for others, with attunement." },
      { name: "Reiki Master", meta: "Master level", text: "The master level: attuning others and teaching Reiki." },
    ],
  },
];

export const FAQ_GENERAL: [string, string][] = [
  ["What is Samarthguru Dhara?", "Samarthguru Dhara is the spiritual organisation founded by Samarthguru Siddharth Aulia, known until recently as Oshodhara. It teaches Scientific Spirituality: meditation taught step by step, verified in your own experience, and carried into daily life. Today it reaches 70,000+ seekers through its Dhyan Kendras in India and abroad and three residential ashrams."],
  ["Who is Samarthguru Siddharth Aulia?", "Born Virendra Kumar Singh in Karma, Bihar in 1942, he holds an M.Sc. and a Ph.D. from IIT-ISM Dhanbad and was a General Manager at Coal India until 2002. Initiated by Osho in 1980, he attained Enlightenment on 5 March 1997 — now marked as Samarthguru Dhara Day — and has guided seekers ever since as a Spiritual Scientist."],
  ["Which is the official website?", "samarthgurudhara.org is the official website. samarthgurusiddharth.org redirects to it, and \"Samarthgurudhara\" is simply Samarthguru Dhara written as one word."],
  ["Is Samarthgurudhara the same as Samarthguru Dhara?", "Yes. Both names refer to the same spiritual organisation founded by Samarthguru Siddharth Aulia, offering meditation programs, wisdom courses and spiritual retreats for seekers worldwide."],
  ["What is the vision of Samarthguru Dhara?", "To make Enlightenment accessible to everyone. Samarthguru Dhara gives seekers tools rooted in Spiritual Science to live with peace, clarity, productivity and bliss in everyday life."],
  ["How are these programs different?", "Most paths ask you to choose between knowledge, devotion and action. Sahaj Yoga joins all three — Gyan, Bhakti and Karma Yoga — in one graded path, so meditation, love and everyday work grow together rather than apart."],
  ["Who guides the programs?", "Trained Acharyas of Samarthguru Dhara lead the programs, and Samarthguru Siddharth Aulia himself guides some of them."],
  ["What programs are offered?", "28 spiritual levels of the Sahaj Yoga path, 34 wisdom programs, Dhyan Yoga meditation programs, holistic health programs (Ayurveda, nature healing, mudra healing), and corporate wellness and relationship programs — online and at the ashrams."],
  ["Where do the offline programs run?", "At the three Dhams: Samarthguru Dham, Murthal (Haryana); Sahajanand Dham, Karma (Bihar); and Anand Dham, Madhopur (Punjab)."],
];

export const FAQ_ASHRAMS: [string, string][] = [
  ["What is special about Samarthguru Dhara ashrams?", "They are sacred spaces for seekers rather than holiday retreats: meditation halls, simple accommodation and natural surroundings where body, mind and soul come into balance."],
  ["Where is Samarthguru Dham, Murthal, and what does it offer?", "The headquarters, on N.H.1 near Sonipat in Haryana — about 50 km from Delhi. A meditative forest campus with halls, gardens and guest rooms, where most offline programs are held."],
  ["What is Sahajanand Dham, Karma known for?", "It is Samarthguru's birthplace in Bihar, 7 km from Bikramganj, and serves seekers from eastern India with yoga and meditation courses, satsang and discourses. It also houses Trivir Public School, which joins spirituality with education."],
  ["What makes Anand Dham, Madhopur unique?", "On the bank of the River Ravi near Pathankot in Punjab, with views of the Himalayan foothills — the quietest of the three, and home to the yoga teacher training."],
  ["Can newcomers visit an ashram?", "Yes. Newcomers are welcome to visit, sit in satsang and see the Dham before joining any program. Call +91 96714 00196 so the team can keep a time for you."],
  ["Are stay and meals included in residential programs?", "Yes. Residential programs include your stay at the Dham and sattvic vegetarian meals for the days of the program."],
];

export const DHYAN_FAQ: [string, string][] = [
  ["What is Siddharth Dhyan Yoga?", "A meditation program designed by Samarthguru Siddharth Aulia for mental clarity, emotional balance and spiritual growth. It blends the Buddha's Eightfold path with practical techniques for modern life."],
  ["Do I need any experience of meditation?", "None at all. Siddharth Dhyan Yoga is the first level and assumes you have never meditated before. Everything is taught from the beginning."],
  ["Do I have to belong to a religion?", "No. The program is secular. People of every faith, and of none, sit in the same hall and are taught the same techniques. Nothing is asked of your beliefs."],
  ["How is the online program conducted?", "Six days of live Zoom sessions, two a day of 75 minutes each, guided by an acharya, so you can ask questions as you learn."],
  ["What should I expect from the offline program?", "Three days at an ashram, practising meditation, mindfulness and self-reflection under direct guidance, with stay and sattvic meals arranged for you."],
  ["What if I miss a session?", "Recordings of the sessions are shared, so you can catch up on anything you miss and still complete the program with your group."],
  ["How soon will I see the benefits?", "Many participants notice calmer thinking, lower stress and better emotional balance within the first few sessions. The more you practise, the deeper it goes."],
  ["How do I register?", "Pick a date under Upcoming Dhyan Yoga dates on this page and press Register, or send us an enquiry and we will share the next batch."],
  ["What comes next after this?", "Level 2, Surati Yoga (Divine Sound), and AjapaSiddha Yoga practice alongside it. From there the Sahaj Yoga path continues, level by level, up to 28."],
];

export type Story = { photo: string; name: string; role: string; video: string; quote: string; summary: string };

export const SEEKER_STORIES: Story[] = [
  { photo: media("story-rishabh-gupta-8b42ba9211.jpg"), name: "Rishabh Gupta", role: "CEO, Mass Defi · works from the Murthal ashram", video: "WNwVdZ3Y8rQ", quote: "That was a changing moment for me.", summary: "Rishabh had never meditated before Dhyan Yoga. Two years on, an hour of morning meditation is the most productive hour of his day. He works as hard as ever, but without getting attached to results." },
  { photo: media("story-komal-ballyan-edbd22384b.jpg"), name: "Komal Ballyan", role: "Management consultant · New Delhi", video: "dNIdV7OLcic", quote: "I had been looking for a master for a long time.", summary: "After two years of emotional turmoil and a block at work, Komal came to Dhyan Yoga. The first three days were emotional; then a quiet peace opened up, and she found the master she had been searching for." },
  { photo: media("story-tarek-hassoun-c7a8e84371.jpg"), name: "Tarek Hassoun", role: "CFO, IBC Group · Beirut, Lebanon", video: "OmLW8_Pq9CQ", quote: "A once-in-a-lifetime experience.", summary: "Tarek left calmer and slower to react, taking his time before decisions. At work it has taken away stress and anger: he learned to watch himself from outside instead of being carried by emotions." },
  { photo: media("story-mario-nawfal-bc169b0e50.jpg"), name: "Mario Nawfal", role: "Founder, IBC Group and The Roundtable", video: "oy0LeILCXdw", quote: "The only time I remember completely switching off.", summary: "Mario hosts a daily show and almost did not come. He ran his show from the ashram office without a glitch, meditated for the first time, and says he will definitely do it again." },
];

export const STORY_VIDEOS: [string, string][] = [
  ["WNwVdZ3Y8rQ", "A seeker's story"],
  ["dNIdV7OLcic", "What Dhyan Yoga changed"],
  ["OmLW8_Pq9CQ", "Three days at the Dham"],
  ["scFGZ18Se2M", "Finding stillness"],
  ["UQGAVcm90u0", "From stress to silence"],
  ["vzWeQ4rIvrA", "Why I kept coming back"],
  ["UD-3rJurczs", "Meditation in daily life"],
  ["oy0LeILCXdw", "In Samarthguru's presence"],
];

export const GALLERY_PHOTOS: [string, string][] = [
  [media("sg2-whatsapp-image-2025-03-29-at-12-39-1-919f05d63a.jpg"), "The gate of Samarthguru Dham, Murthal"],
  [media("sg2-whatsapp-image-2025-07-17-at-16-33-3-995a7d52a4.jpg"), "Monsoon celebration at the Dham"],
  [media("sg2-whatsapp-image-2025-07-17-at-16-33-3-86c6814cac.jpg"), "Seekers dancing in the rain"],
  [media("sg2-whatsapp-image-2025-07-17-at-16-33-3-2d144f2e9a.jpg"), "Showers and laughter in the garden"],
  [media("sg2-whatsapp-image-2025-07-17-at-16-33-3-d7200ed632.jpg"), "Under the water fountain together"],
  [media("sg-3x1a7953-11zon-scaled-960f544cb3.jpg"), "The meditation hall during a program"],
  [media("sg-madhopur-80f97e484b.jpg"), "Anand Dham, Madhopur, by the River Ravi"],
  [media("sg-karma-1280x720-2-b9aa297735.jpg"), "Sahajanand Dham, Karma"],
  [media("sg-about-osd-1200x720-1-765fc124d8.jpg"), "Gardens and walkways at Murthal"],
  [media("sg-3x1a7939-768x512-a51e5203aa.jpg"), "Satsang with Samarthguru"],
  [media("sg-img-3856-11zon-scaled-e1743220749741-187efa3266.jpg"), "Sadhaks in Dhyan Yoga"],
  [media("sg-img-2670-11zon-scaled-17d49c5dbc.jpg"), "Morning by the water"],
  [media("sg2-img-3499-11zon-1-scaled-aeab55cd1a.jpg"), "The sangha together at Murthal Mahotsav"],
];

/** Blog posts are written on WordPress and shown here at their old URL (see src/lib/blog.ts). */
export const articleUrl = (slug: string) => `/${slug}/`;

const ARTICLE_IMAGES: Record<string, string> = {
  "transcendental-meditation": media("transcendental-meditation-342x252-8d3073f332.jpg"),
  "family-management-the-art-of-building-happy-healthy-and-harmonious-relationships": media("family-management-342x252-d907dd9a55.jpg"),
  "bhakti-yoga-meaning-benefits-practices": media("bhakti-yoga-342x252-cee033678e.jpg"),
  "sumiran-vs-japa-difference": media("sumiran-vs-japa-342x252-cb972a2ecc.jpg"),
  "wellness-retreats-near-delhi-a-peaceful-weekend-escape-at-samarthguru-dham-murthal": media("wellness-retreats-near-delhi-1-342x252-18bb1911e5.jpg"),
};
export const articleImage = (slug: string) => ARTICLE_IMAGES[slug] || PHOTOS.flame;

export const ARTICLES: [string, string][] = [
  ["transcendental-meditation", "Transcendental meditation: what it is and what it is not"],
  ["bhakti-yoga-meaning-benefits-practices", "Bhakti Yoga: meaning, benefits and practices"],
  ["sumiran-vs-japa-difference", "Sumiran and Japa: what is the difference?"],
  ["family-management-the-art-of-building-happy-healthy-and-harmonious-relationships", "Family management: building happy, healthy, harmonious relationships"],
  ["jnana-yoga-the-path-of-knowledge-and-self-realization", "Jnana Yoga: the path of knowledge and self-realization"],
  ["sq-and-eq-why-emotional-and-spiritual-intelligence-matter-in-modern-life", "SQ and EQ: why emotional and spiritual intelligence matter today"],
  ["wellness-retreats-near-delhi-a-peaceful-weekend-escape-at-samarthguru-dham-murthal", "Wellness retreats near Delhi: a peaceful weekend at Samarthguru Dham, Murthal"],
];

export const JOURNEY_ARTICLES: [string, string, string][] = [
  ["transcendental-meditation", "Transcendental Meditation", "4 December 2026"],
  ["family-management-the-art-of-building-happy-healthy-and-harmonious-relationships", "Family Management: The Art of Building Happy, Healthy and Harmonious Relationships", "25 November 2026"],
  ["bhakti-yoga-meaning-benefits-practices", "Bhakti Yoga: Meaning, Benefits, Practices & How to Start", "28 October 2026"],
  ["sumiran-vs-japa-difference", "Sumiran vs Japa: What's the Difference?", "7 October 2026"],
  ["wellness-retreats-near-delhi-a-peaceful-weekend-escape-at-samarthguru-dham-murthal", "Wellness Retreats Near Delhi: A Peaceful Weekend Escape at Samarthguru Dham, Murthal", "28 September 2026"],
];

export type Book = {
  code: string;
  title: string;
  language: string;
  price: number | null;
  pages: number | null;
  blurb: string;
  author: string;
  cover: string;
};

const book = (code: string, title: string, price: number | null, pages: number | null, cover: string, blurb: string, language = "Hindi"): Book => ({
  code,
  title,
  language,
  price,
  pages,
  blurb,
  author: "Samarthguru Siddharth Aulia",
  // a path starting with "/" is a file in public/ (covers kept from the old WordPress site)
  cover: cover.startsWith("/") ? cover : media(cover),
});

/** Books that were on the old site with a cover only: no price or page count known yet. */
const wpBook = (code: string, title: string, file: string, language = "Hindi") =>
  book(
    code,
    title,
    null,
    null,
    `/wp-content/uploads/2025/08/${file}`,
    `${title}, a ${language} book by Samarthguru Siddharth Aulia. Order a copy here and we will confirm the price when we call you.`,
    language,
  );

export const BOOKS: Book[] = [
  book("BK-201", "Anand Geeta", 300, null, "anand-geeta-jpeg-9471a566e7.jpg", "Samarthguru Siddharth Aulia's Anand Geeta: the song of inner joy, for seekers who want the Geeta in today's language."),
  book("BK-202", "Dhyan Se Nirvan Ki Or", 350, null, "gwudfyqwaaaynq0-jpeg-4695df33dc.jpg", "From meditation to liberation: the whole journey of Dhyan Yoga, step by step, in Samarthguru's own words."),
  book("BK-203", "Gorakh Geeta", 250, 196, "front-1289x2048-jpg-54f5c89153.jpg", "Gorakh Geeta distils the teachings of Samarthguru Siddharth Aulia into clear, practical wisdom. A companion for every seeker on the path of inner joy."),
  book("BK-204", "Mudra Healing", 300, null, "mudra-healing-front-jpeg-7b1eb9e7cd.jpg", "Healing with mudras, explained for everyday life: which mudra, how long, and what it works on."),
  book("BK-205", "Kushal Bharat", 175, null, "gyx5yg5wsae4lo8-jpeg-66f4687dc3.jpg", "Samarthguru's vision of a skilled and awakened India, where inner growth and outer work meet."),
  book("BK-206", "Maitri Pragya", 50, 48, "gxasiovwgaawhmw-jpeg-3555c66e47.jpg", "Maitri Pragya distils the teachings of Samarthguru Siddharth Aulia into clear, practical wisdom. A companion for every seeker on the path of inner joy."),
  book("BK-207", "Brahmasutra evam Isha Vasya Upanishad", 500, null, "brahmasutra-evam-isha-vasya-upanishad-jp-67f9d959ef.jpg", "Samarthguru Siddharth Aulia's commentary on the Brahmasutra and the Isha Vasya Upanishad, in plain Hindi for today's seeker."),
  book("BK-208", "Hai Koi Jane Bhed Hamara", 300, null, "hai-koi-jane-bhed-hamara-front-jpeg-b288a1c691.jpg", "Talks of Samarthguru Siddharth Aulia on the mystery of the self, in the voice of the saints."),
  book("BK-209", "Mudra Chikitsa", 300, null, "mudra-chikitsa-jpeg-03a4c82b8f.jpg", "A practical guide to healing through mudras: which mudra to use, how long to hold it and what it works on."),
  book("BK-210", "Nahi Ram Bin Thanv", 400, null, "nahi-ram-bin-thanv-front-jpeg-17aee53f1c.jpg", "Satsang on devotion and surrender: there is no refuge but Ram, the name within."),
  book("BK-211", "Bin Damin Ujiyar", null, null, "bin-damin-ujiyar-front-jpeg-b25fbe5259.jpg", "Satsang of Samarthguru Siddharth Aulia on the light that dawns within, without lightning or lamp."),
  book("BK-212", "Sanch Sanch So Sanch", null, null, "sanch-sanch-so-sanch-front-jpeg-c765731c4d.jpg", "On truth and truthfulness in the words of the saints, explained for today's seeker."),
  book("BK-213", "Jaag Piyari Ab Ka Sove", null, null, "jaag-piyari-ab-ka-sove-jpeg-cc5abfe5c9.jpg", "A call to wake up to your own being: discourses of Samarthguru Siddharth Aulia on the inner awakening."),
  book("BK-214", "Jaat Hamari Brahma Hai", null, null, "jaat-hamari-brahma-hai-front-jpeg-84b871b479.jpg", "Beyond caste and creed: the seeker's only identity is the Brahman within."),
  book("BK-215", "Balam Basyo Bidesh", null, null, "balam-basyo-bidesh-jpeg-cb23c79b0b.jpg", "Songs of longing for the beloved who seems far away, and the meditation that brings him home."),
  book("BK-216", "Paras Naam Amol Hai", null, null, "paras-naam-amol-hai-front-jpeg-e04a508e4c.jpg", "The priceless touchstone of the Name: satsang on Sumiran and the transformation it brings."),
  wpBook("BK-217", "Aadi Sachu Jugadi Sach", "aadi-sachu-jugadi-sach-front.jpeg"),
  wpBook("BK-218", "Chalu Hansa Wa Desh", "chalu-hansa-wa-desh-front.jpeg"),
  wpBook("BK-219", "Naam Sumir Man Baawre", "naam-sumir-man-baawre-front.jpeg"),
  wpBook("BK-220", "Sampooran Adhyatma", "sampooran-adhyatma-front.jpeg"),
  wpBook("BK-221", "Samarthguru Ke Sansmaran", "Samarthguru-Ke-Sansmaran.jpeg"),
  wpBook("BK-222", "Samarthgeeta", "Samarthgeeta-scaled.jpeg"),
  wpBook("BK-223", "Sadho Sahaj Samadhi Bhali", "GxFx8z5XAAAV6Z0.jpeg"),
  wpBook("BK-224", "Rom Rom Ras Pijiye", "rom-rom-ras-pijiye.jpeg"),
  wpBook("BK-225", "Punjabi Santmat", "punjabi-santmat-34.jpeg", "Punjabi"),
  wpBook("BK-226", "Prem Geeta", "prem-geeta.jpeg"),
  wpBook("BK-227", "Prabhu Ki Khoj", "GxK_DX_aQAAuJUC.jpeg"),
  wpBook("BK-228", "Osho Ki Dharma Drishti", "osho-ki-dharma-drishti-front.jpeg"),
  wpBook("BK-229", "Osho Geeta", "osho-geeta.jpeg"),
  wpBook("BK-230", "Nanak Naam Jahaj Hai", "GwXdqAOWcAEllem.jpeg"),
];

export type Ashram = {
  name: string;
  tag: string;
  quote?: string;
  text: string;
  offers: string[];
  place: string;
  phone: string;
  tel: string;
  map: string;
  photo: string;
  /** Its own page, where it has one. */
  href?: string;
};

export const ASHRAMS: Ashram[] = [
  {
    name: "Samarthguru Dham, Murthal",
    tag: "A haven of peace & spiritual growth",
    quote: "If there is a paradise on earth, it is here, it is here, it is here.",
    text: "Just 50 km from Delhi and 5 km from Sonipat Railway Station, Samarthguru Dham is the main centre of Samarthguru Dhara, a meditative forest resort where seekers join Yoga and Pragya courses under the guidance of Samarthguru and senior Acharyas.",
    offers: [
      "Spacious meditation halls in the lap of nature",
      "Comfortable rooms with modern facilities",
      "A calm, serene environment for inner awakening",
      "Direct guidance from Samarthguru and experienced Acharyas",
    ],
    place: "N.H.1, 50th Milestone, GT Road, Murthal, Sonipat, Haryana 131027",
    phone: "+91 96714 00196 / 3",
    tel: "+919671400196",
    map: "https://maps.google.com/?q=Samarthguru+Dham+Murthal+Sonipat",
    photo: PHOTOS.murthal,
    href: "/forest-wellness-resort-near-delhi/",
  },
  {
    name: "Samarthguru Sahajanand Dham, Karma",
    tag: "The birthplace of Samarthguru",
    text: "In Karma, Bihar, the birthplace of Samarthguru Siddharth Aulia, this ashram serves seekers from Bihar, Jharkhand, Eastern UP, MP, Chhattisgarh, West Bengal and Odisha with courses from Level 1 (Dhyan Yoga) to Level 9 (Gyan Yoga). It is also home to the first Trivir Public School.",
    offers: [
      "Deep yoga and meditation courses in a sacred space",
      "Regular satsangs and talks by Samarthguru",
      "Easy road access from Patna, Banaras and Aarah",
    ],
    place: "7 km from Bikramganj, Bihar",
    phone: "+91 93348 32767",
    tel: "+919334832767",
    map: "https://maps.google.com/?q=Karma+Bikramganj+Bihar",
    photo: PHOTOS.ganga,
  },
  {
    name: "Samarthguru Anand Dham, Madhopur",
    tag: "A tranquil retreat amidst the Himalayas",
    text: "On the banks of the River Ravi, 18 km from Pathankot and Chakki Bank Railway Station, Anand Dham is a clean, silent, pollution-free meditation ashram surrounded by snow-covered peaks.",
    offers: [
      "Silent, pollution-free space for practice",
      "Views of the snow-covered Himalaya",
      "Yoga and meditation courses through the year",
    ],
    place: "Madhopur, near Pathankot, Punjab",
    phone: "+91 96714 00196",
    tel: "+919671400196",
    map: "https://maps.google.com/?q=Madhopur+Pathankot+Punjab",
    photo: PHOTOS.mountain,
    href: "/samarthguru-anand-dham-madhopur/",
  },
];

export const STATS = { seekers: "70,000+", kendras: 74, countries: 2, ashrams: 3 };

export const SUBJECTS = ["Ashram stay", "Programs", "Books", "Corporate session", "Volunteering", "Donation", "Other"];
