/**
 * Search-engine settings for every page. Titles and descriptions of pages that existed on the old
 * samarthgurudhara.org are kept word for word, so rankings and search snippets carry over.
 */
import type { Metadata } from "next";
import { PHOTOS } from "@/lib/site";
import { languageAlternates } from "@/i18n/config";
import { MEDITATION_GUIDES, guidePath } from "@/lib/meditation-guides";

/**
 * Set NOINDEX=1 when building for a preview or staging address (e.g. ab.samarthgurudhara.org), so
 * search engines don't index a second copy of the site next to samarthgurudhara.org.
 */
export const NOINDEX = process.env.NOINDEX === "1" || process.env.NOINDEX === "true";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://samarthgurudhara.org").replace(/\/$/, "");

type Seo = { title: string; description: string; image?: string; imageAlt?: string; /** Day of the last change, for articles. */ updated?: string };

/**
 * Titles are kept under ~60 characters and descriptions between 120 and 160, so Google shows
 * them whole. Each keeps the main search phrase of the old page's title (e.g. "Dhyan Yoga",
 * "Formerly Oshodhara", "Positive Parenting") so the page stays relevant for what it ranked for.
 */
export const SEO: Record<string, Seo> = {
  "/": {
    title: "Samarthguru Dhara: The Science of Spiritual Awakening",
    description:
      "Meditation retreats, online Dhyan Yoga and the 28-level Sahaj Yoga path with Samarthguru Siddharth Aulia, a living Enlightened Master. Formerly Oshodhara.",
    image: PHOTOS.hero,
    imageAlt: "Seekers meditating at a Samarthguru Dhara ashram",
  },
  "/about-us/": {
    title: "About Samarthguru Dhara (Formerly Oshodhara)",
    description:
      "Samarthguru Dhara, formerly Oshodhara, offers meditation programs, spiritual retreats and guidance for inner transformation and higher consciousness.",
    image: PHOTOS.sangha,
    imageAlt: "The Samarthguru Dhara sangha together",
  },
  "/samarthguru-siddharth-aulia/": {
    title: "Samarthguru Siddharth Aulia – A Living Enlightened Master",
    description:
      "Meet Samarthguru Siddharth Aulia, a living Enlightened Master guiding seekers toward self-realization, inner peace and spiritual awakening through Sahaj Yoga.",
    image: PHOTOS.sage,
    imageAlt: "Samarthguru Siddharth Aulia",
  },
  "/samarthguru-sahaj-yoga/": {
    title: "Samarthguru Sahaj Yoga: 28 Levels of Gyan & Bhakti Yoga",
    description:
      "Sahaj Yoga is a 28-level path to the True Self: 14 levels of Gyan Yoga and 14 of Bhakti Yoga, with Hath and Karma Yoga programs for healthy, proactive living.",
    image: PHOTOS.sahajVideo,
  },
  "/sadhna-path/": {
    title: "Sadhna Path: The Seeker's Journey to Param Pad",
    description:
      "See how a seeker grows level by level in Sahaj Yoga, from Siddharth Dhyan Yoga through five stages of awareness to the summit, Param Pad, and beyond.",
    image: PHOTOS.steps,
  },
  "/siddharth-dhyan-yoga/": {
    title: "Dhyan Yoga: Guided Meditation for Inner Peace & Clarity",
    description:
      "Learn meditation that reduces stress and brings clarity in Siddharth Dhyan Yoga, the first step of the path, residential or online at Samarthguru Dhara.",
    image: PHOTOS.lakeMeditation,
    imageAlt: "Dhyan Yoga by the lake",
  },
  "/siddharth-yogapeeth/": {
    title: "Siddharth Yogapeeth: Certified Yoga Teacher Training",
    description:
      "Yoga Alliance teacher training at Siddharth Yogapeeth, at the ashram or online: upcoming batches, fees by room, faculty and AYUSH yoga courses.",
    image: PHOTOS.yogaAsana,
  },
  "/upcoming-program/": {
    title: "Upcoming Meditation Programs & Retreats | Samarthguru Dhara",
    description:
      "Dates, venues and registration for every upcoming Samarthguru Dhara program (formerly Oshodhara): residential retreats at the ashrams and online meditation.",
    image: PHOTOS.hall,
  },
  "/offline-programs/": {
    title: "Meditation Retreats in India | Samarthguru Dhara Ashrams",
    description:
      "In-person meditation retreats with Samarthguru Siddharth at the Murthal, Madhopur and Karma ashrams: deep meditation, spiritual awakening and lasting peace.",
    image: PHOTOS.murthal,
  },
  "/online-meditation-programs/": {
    title: "Online Meditation Programs | Samarthguru Dhara",
    description:
      "Learn meditation, mindfulness and self-realization online with Samarthguru Siddharth. Live programs on Zoom, so you can begin your spiritual journey from home.",
    image: PHOTOS.candle,
  },
  "/health-healing/": {
    title: "Health & Healing for Holistic Wellness | Samarthguru Dhara",
    description:
      "Physical, mental and spiritual healing through meditation, nature living and ancient health practices, guided by Samarthguru Siddharth at Samarthguru Dhara.",
    image: PHOTOS.healthGarden,
  },
  "/lifestyle-wisdom/": {
    title: "Lifestyle Wisdom: Mindfulness & Kundalini Awakening",
    description:
      "Programs for personal growth, mindful living, kundalini awakening and past-life wisdom, guided by Samarthguru Siddharth at Samarthguru Dhara.",
    image: PHOTOS.wellness,
  },
  "/relationship-and-parenting/": {
    title: "Positive Parenting & Family Relationships Guide",
    description:
      "Learn positive parenting, build strong family bonds and heal relationships through meditation-based programs guided by Samarthguru Siddharth Aulia.",
    image: PHOTOS.motherChild,
  },
  "/learning-training/": {
    title: "Learning & Training: Spiritual Education | Samarthguru Dhara",
    description:
      "Spiritual learning and training at Samarthguru Dhara: deepen your understanding of yoga, meditation and conscious living, and train to guide others.",
    image: PHOTOS.river,
  },
  "/program-families/": {
    title: "Program Families: Health, Wisdom, Family & Training",
    description:
      "Hath Yoga and Karma Yoga programs in four families: health & healing, lifestyle & wisdom, relationship & parenting, and learning & training.",
    image: PHOTOS.dhyanOutdoor,
  },
  "/ashrams/": {
    title: "Ashrams & Meditation Retreat Centres | Samarthguru Dhara",
    description:
      "Stay at a Samarthguru Dhara ashram near Delhi, in the Himalayan foothills or in Bihar for meditation retreats and immersive spiritual experiences in nature.",
    image: PHOTOS.murthal,
    imageAlt: "Samarthguru Dham, Murthal",
  },
  "/contact/": {
    title: "Contact Samarthguru Dhara | Programs & Spiritual Guidance",
    description:
      "Contact Samarthguru Dhara by phone, WhatsApp or email for program dates, ashram stays, retreats and personal guidance on your spiritual journey.",
    image: PHOTOS.gate,
  },
  "/samarthguru-video-discourses/": {
    title: "Samarthguru Video Discourses on Meditation & Life",
    description:
      "Watch video discourses by Samarthguru Siddharth Aulia on meditation, Samadhi, karma, relationships and the saints. Search the videos or choose a topic.",
    image: PHOTOS.guru,
    imageAlt: "Samarthguru Siddharth Aulia",
  },
  "/podcasts/": {
    title: "Podcasts with Samarthguru Siddharth Aulia",
    description:
      "Watch Samarthguru Siddharth Aulia on Hindi podcasts: the secrets of meditation, Naam Jap, Kundalini, seeing God, Osho's Meditations and Sanatan Dharma.",
    image: PHOTOS.sage,
    imageAlt: "Samarthguru Siddharth Aulia",
  },
  "/gallery/": {
    title: "Gallery: Ashrams, Retreats & Satsang | Samarthguru Dhara",
    description:
      "Photos and videos of the Samarthguru Dhara ashrams, meditation halls, gardens and celebrations, and seekers' own stories in their own words.",
    image: PHOTOS.celebrate,
  },
  "/frequently-asked-questions/": {
    title: "FAQ: Meditation Programs & Ashrams | Samarthguru Dhara",
    description:
      "Answers about Samarthguru Dhara (formerly Oshodhara): Samarthguru Siddharth Aulia, the Sahaj Yoga path, registering for programs and staying at the ashrams.",
  },
  "/books-catalog/": {
    title: "Books by Samarthguru Siddharth | Samarthguru Dhara",
    description:
      "Books by Samarthguru Siddharth on spirituality, yoga, meditation and wellbeing. Order online; each book is a step towards deeper wisdom and inner peace.",
  },
  "/forest-wellness-resort-near-delhi/": {
    title: "Forest Wellness Resort Near Delhi | Samarthguru Dham",
    description:
      "A forest meditation and wellness resort in Murthal, 50 km from Delhi: yoga, meditation, detox, sattvic meals and weekend retreats at Samarthguru Dham.",
    image: PHOTOS.murthal,
    imageAlt: "Samarthguru Dham, Murthal",
  },
  "/samarthguru-anand-dham-madhopur/": {
    title: "Samarthguru Anand Dham, Madhopur | Himalayan Ashram",
    description:
      "A meditation ashram on the River Ravi near Pathankot, Punjab, facing the Himalaya: meditation camps, yoga courses and retreats with Samarthguru.",
    image: PHOTOS.mountain,
    imageAlt: "Anand Dham, Madhopur, below the Himalaya",
  },
  "/synergic-homeopathy/": {
    title: "Synergic Homeopathy at SHRI Clinic | Samarthguru Dhara",
    description:
      "Synergic Homeopathy, developed by Samarthguru: personalised treatment by SHRI Clinic doctors at Samarthguru Dham, Murthal, couriered across India.",
    image: PHOTOS.healthGarden,
    imageAlt: "The garden pavilion at Samarthguru Dham",
  },
  "/volunteer/": {
    title: "Volunteer With Samarthguru Dhara | Seva for Seekers",
    description:
      "Volunteer with Samarthguru Dhara: help at retreats and satsangs, at the ashrams in Murthal, Madhopur and Karma, or remotely with outreach and content.",
    image: PHOTOS.sangha,
    imageAlt: "Volunteers and seekers together at the Dham",
  },
  "/donate/": {
    title: "Donate to Samarthguru Dhara | Support the Mission",
    description:
      "Support Samarthguru Dhara's meditation programs, community seva and spiritual publications. Give by bank transfer, UPI, card or from abroad.",
    image: PHOTOS.candle,
    imageAlt: "A lamp lit at the Dham",
  },
  "/global-spiritual-revolution-mission/": {
    title: "Global Spiritual Revolution Mission (GSRM)",
    description:
      "A joint initiative of Samarthguru Dhara and IIYM: Sahaj Yoga, mental health for youth, stress management at work and Pragyacharya for teachers.",
    image: PHOTOS.dhyanHall,
    imageAlt: "Seekers meditating together in the hall",
  },
  "/privacy-policy/": {
    title: "Privacy Policy | Samarthguru Dhara",
    description: "How Samarthguru Dhara collects, uses and protects the information you give when you use this website, register for a program or order a book.",
  },
  "/terms-conditions/": {
    title: "Terms & Conditions | Samarthguru Dhara",
    description: "The terms and conditions for using the Samarthguru Dhara website, registering for programs and retreats, and ordering books.",
  },
  "/calendar/": {
    title: "Meditation Program Calendar | Samarthguru Dhara",
    description:
      "Every residential retreat and online meditation program of Samarthguru Dhara on its dates, month by month, with venue, contribution and registration.",
    image: PHOTOS.steps,
  },
  "/centres/": {
    title: "Dhyan Kendras: Meditation Centres Near You",
    description:
      "Find a Samarthguru Dhara Dhyan Kendra near you for Dhyan Yoga sittings, satsang and group meditation, across India, Nepal and abroad.",
  },
  "/spiritual-guide/": {
    title: "Spiritual Guide: 1-to-1 Consultation with an Acharya",
    description:
      "Book a one-hour Zoom consultation with a senior Acharya chosen by Samarthguru, for guidance on your practice and the programs you have attended.",
    image: PHOTOS.candle,
    imageAlt: "A seeker in meditation",
  },
  "/meditation/": {
    title: "Meditation Guides and Free Guided Meditation",
    description:
      "Learn how to meditate, practise with free guided meditations on video, and read about sleep, stress, Samadhi and karma, from Samarthguru Siddharth.",
    image: PHOTOS.guidesHub,
    imageAlt: "Seekers meditating together in a park",
  },
  ...Object.fromEntries(
    MEDITATION_GUIDES.map((g) => [guidePath(g), { title: g.title, description: g.description, image: PHOTOS[g.photo], imageAlt: g.photoAlt, updated: g.updated }]),
  ),
  "/wisdom/": {
    title: "Wisdom: Articles, Festivals & Saints | Samarthguru Dhara",
    description:
      "Writings from the path: articles on meditation and living, the meaning behind festivals, and the saints whose words still guide seekers.",
    image: PHOTOS.flame,
  },
};

/** Share image used when a page has none of its own. */
export const DEFAULT_IMAGE = { url: PHOTOS.hero, alt: "Samarthguru Dhara" };

/** Metadata for a page: its title, description, canonical URL and social cards. */
export function pageMeta(path: string, override?: Partial<Seo>): Metadata {
  const seo = { ...(SEO[path] || { title: "Samarthguru Dhara", description: "" }), ...override };
  const images = [{ url: seo.image || DEFAULT_IMAGE.url, alt: seo.imageAlt || seo.title }];
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: path, ...languageAlternates(path) },
    openGraph: {
      title: seo.title, description: seo.description, url: path, siteName: "Samarthguru Dhara", locale: "en_IN", images,
      ...(seo.updated ? { type: "article" as const, publishedTime: seo.updated, modifiedTime: seo.updated } : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: images.map((i) => i.url) },
  };
}

/** Cuts text to a search-snippet length at a word boundary, with an ellipsis when cut. */
export function snippet(text: string | undefined | null, max = 155): string {
  const t = (text || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const at = cut.lastIndexOf(" ");
  return (at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,;:.–-]+$/, "") + "…";
}

/** A JSON-LD script tag. */
export const ldJson = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
