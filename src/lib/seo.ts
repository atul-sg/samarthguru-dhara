/**
 * Search-engine settings for every page. Titles and descriptions of pages that existed on the old
 * samarthgurudhara.org are kept word for word, so rankings and search snippets carry over.
 */
import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://samarthgurudhara.org").replace(/\/$/, "");

type Seo = { title: string; description: string };

export const SEO: Record<string, Seo> = {
  "/": {
    title: "Samarthguru Dhara: The Science of Spiritual Awakening",
    description:
      "Experience spiritual growth, meditation retreats, and inner awakening with Samarthguru, a living Enlightened Master – at Samarthguru Dhara.",
  },
  "/about-us/": {
    title: "Samarthguru Dhara (Formerly Oshodhara) | Meditation & Spiritual Growth",
    description:
      "Samarthguru Dhara, formerly Oshodhara, offers meditation programs, spiritual retreats, and guidance for inner transformation, self-discovery, and higher consciousness.",
  },
  "/samarthguru-siddharth-aulia/": {
    title: "Samarthguru Siddharth Aulia – A living Enlightened Master",
    description:
      "Meet Samarthguru Siddharth Aulia – a living Enlightened Master dedicated to spiritual upliftment, inner peace, and guiding seekers toward self-realization - Samarthguru Dhara.",
  },
  "/samarthguru-sahaj-yoga/": {
    title: "SAMARTHGURU SAHAJ YOGA - Samarthgurudhara",
    description:
      "Gyan Yoga is related to discovery of Soul or the True Self and making identity with it instead of our body. It has 14 levels of 3-day offline (6-day online) programs, followed by 14 levels of Bhakti Yoga.",
  },
  "/siddharth-dhyan-yoga/": {
    title: "Dhyan Yoga : Guided Meditation for Inner Peace & Clarity",
    description:
      "Master meditation techniques from Dhyan Yoga to reduce stress and find clarity. Learn with Samarthguru Siddharth at Samarthguru Dhara.",
  },
  "/siddharth-yogapeeth/": {
    title: "Siddharth Yogapeeth Certified Yoga Training in India | Samarthguru Dhara",
    description:
      "Train in authentic yoga, pranayama, and teaching techniques under Samarthguru Siddharth. Enroll in Siddharth Yogapeeth at Samarthguru Dhara.",
  },
  "/upcoming-program/": {
    title: "Upcoming Program - Samarthgurudhara",
    description:
      "Welcome to Samarthguru Dhara’s Online and Offline Programs, formerly known as Oshodhara Programs, where seekers from all walks of life embark on transformative spiritual journeys.",
  },
  "/offline-programs/": {
    title: "Transformative Meditation Retreats with Samarthguru Dhara",
    description:
      "Attend in-person retreats with Samarthguru Siddharth to experience deep meditation, spiritual awakening, and lasting inner peace at Samarthguru Dhara.",
  },
  "/online-meditation-programs/": {
    title: "Online Meditation & Spiritual Growth with Samarthguru Dhara",
    description:
      "Learn online meditation, mindfulness, and self-realization with Samarthguru Siddharth. Begin your spiritual journey from home at Samarthguru Dhara.",
  },
  "/health-healing/": {
    title: "Health & Healing for Holistic Wellness & Inner Peace | Samarthguru Dhara",
    description:
      "Discover physical, mental, and spiritual healing through ancient health practices guided by Samarthguru Siddharth at Samarthguru Dhara.",
  },
  "/lifestyle-wisdom/": {
    title: "Lifestyle Wisdom for Mindfulness, Kundalini & Growth | Samarthguru Dhara",
    description:
      "Explore personal growth, kundalini awakening, and past life wisdom with guided programs by Samarthguru Siddharth at Samarthguru Dhara.",
  },
  "/relationship-and-parenting/": {
    title: "Positive Parenting & Family Relationship Guide | Samarthguru Dhara",
    description:
      "Learn positive parenting skills, build strong family bonds, and improve relationships with expert guidance and child-rearing tips at Samarthguru Dhara.",
  },
  "/learning-training/": {
    title: "Learning & Training | Spiritual Education & Growth at SamarthGuru Dhara",
    description:
      "Engage in spiritual learning & training at SamarthGuru Dhara, deepening your understanding of yoga, meditation, & conscious living.",
  },
  "/program-families/": {
    title: "Program Families: Health, Wisdom, Family & Training | Samarthguru Dhara",
    description:
      "34 wisdom (Pragya) programs in four families — health & healing, lifestyle & wisdom, relationship & parenting, and learning & training — beside the 28 levels of Sahaj Yoga.",
  },
  "/ashrams/": {
    title: "Ashrams | Spiritual Retreats & Meditation Centers at Samarthguru Dhara",
    description:
      "Visit Samarthguru Dhara's ashrams for transformative retreats, meditation programs, & immersive spiritual experiences in serene surroundings.",
  },
  "/contact/": {
    title: "Contact SamarthGuru Dhara | Connect for Programs & Spiritual Guidance",
    description:
      "Reach out to SamarthGuru Dhara for details on meditation, yoga, retreats, & personal guidance on your transformative spiritual journey.",
  },
  "/gallery/": {
    title: "Gallery - Samarthgurudhara",
    description: "Photos of the Dhams, the halls, the gardens and the seekers of Samarthguru Dhara — and seekers' own stories, in their own words.",
  },
  "/frequently-asked-questions/": {
    title: "Frequently Asked Questions - Samarthgurudhara",
    description:
      "Samarthguru Dhara (Samarthgurudhara.org) is founded by Samarthguru Siddharth Aulia — an Enlightened Master, Spiritual Scientist, Sufi Mystic, and Siddha Yogi. Answers about the path, the programs and the three Dhams.",
  },
  "/books-catalog/": {
    title: "Books Catalog - Samarthgurudhara",
    description:
      "Explore our collection of books by Samarthguru Siddharth on spirituality, yoga, wellbeing and meditation. Each book is a step towards deeper wisdom and inner peace.",
  },
  "/privacy-policy/": {
    title: "Privacy Policy - Samarthgurudhara",
    description:
      "This privacy policy sets out how Samarthguru Dhara uses and protects any information that you provide when using this website. Samarthguru Dhara is committed to ensuring that your privacy is protected.",
  },
  "/terms-conditions/": {
    title: "Terms & Conditions - Samarthgurudhara",
    description:
      "Welcome to our website. If you continue to browse and use this website, you agree to comply with and be bound by the following terms and conditions of use.",
  },
  "/calendar/": {
    title: "Program Calendar | Samarthguru Dhara",
    description: "Every residential retreat and online meditation program of Samarthguru Dhara on its dates, month by month.",
  },
  "/centres/": {
    title: "Dhyan Kendras: Meditation Centres Near You | Samarthguru Dhara",
    description: "Find a Samarthguru Dhara Dhyan Kendra near you for Dhyan Yoga sittings, satsang and group meditation, across India, Nepal and abroad.",
  },
  "/wisdom/": {
    title: "Wisdom: Articles, Festivals & Saints | Samarthguru Dhara",
    description: "Writings from the path: articles on meditation and living, the meaning behind festivals, and the saints whose words still guide seekers.",
  },
};

/** Metadata for a page: its title, description, canonical URL and social cards. */
export function pageMeta(path: string, override?: Partial<Seo>): Metadata {
  const seo = { ...(SEO[path] || { title: "Samarthguru Dhara", description: "" }), ...override };
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: path },
    openGraph: { title: seo.title, description: seo.description, url: path, siteName: "Samarthguru Dhara", type: "website", locale: "en_IN" },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
  };
}
