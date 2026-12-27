import { PHOTOS } from "@/lib/site";

/**
 * Podcasts and interview shows that invited Samarthguru Siddharth Aulia, newest first. The videos stay on the
 * hosts' own YouTube channels. Summaries and moments come from each episode's own description there, so nothing
 * is claimed that the host did not publish; `date` is the day it appeared in India.
 */
export type Podcast = {
  /** YouTube video id */
  id: string;
  show: string;
  episode?: string;
  title: string;
  summary: string;
  date: string;
  /** h:mm:ss or m:ss, as on YouTube */
  length: string;
  /** Our own picture, shown instead of the host's */
  picture?: string;
  /** Some moments of the talk: [time, what it is about] */
  moments?: [string, string][];
};

/** Shown under the heading on the podcast page and the home page. The topics are those in the episodes' titles (owner, 2026-12-27). */
export const PODCASTS_INTRO =
  "Samarthguru Siddharth Aulia on the secrets of meditation, Naam Jap, Kundalini, seeing God, self-knowledge, Osho's Dynamic Meditation and Sanatan Dharma. The conversations are in Hindi.";

export const PODCASTS: Podcast[] = [
  {
    id: "NjMMBrzcYIA",
    show: "Dr. Shikha Podcast",
    episode: "Episode 96",
    title: "Secrets of meditation, Naam Jap and Kundalini",
    summary:
      "Chanting and meditation, love and attachment, karma and consciousness, and how they shape our relationships. Samarthguru also explains Kundalini energy, Moksha and the purpose of human life.",
    date: "2026-09-09",
    length: "1:26:46",
  },
  {
    id: "B-sBK5nEfcs",
    show: "The Chitresh Soni Podcast",
    episode: "Episode 59",
    title: "What few people know about Osho",
    summary: "How to understand Osho's teachings, what his meditation methods are for, what self-knowledge is, and how to recognise the right Guru.",
    date: "2026-08-19",
    length: "1:13:55",
    moments: [
      ["6:02", "The truth about Osho's meditation methods"],
      ["10:17", "Why young people need meditation"],
      ["23:35", "What is self-knowledge?"],
      ["30:52", "Can wealth and meditation go together?"],
      ["52:02", "How to recognise the right Guru"],
    ],
  },
  {
    id: "twgq4AIsXZk",
    show: "The Sarvesh Mishra Show",
    episode: "Episode 13",
    title: "Have we understood Osho's meditation?",
    summary: "The purpose of meditation, inner transformation and self-awareness, and a different way of looking at life.",
    date: "2026-07-22",
    length: "1:21:01",
  },
  {
    id: "OPoQmEOY9nk",
    show: "Naagru Vikaas",
    title: "How to see God, and how self-knowledge happens",
    summary: "Samarthguru speaks of his own spiritual experiences, of Janki Baba and Osho, and of the path to self-knowledge for anyone with a family and a job.",
    date: "2026-07-04",
    length: "1:05:19",
    moments: [
      ["10:18", "Seeing Lord Shiva"],
      ["18:14", "Meditation and the inner sound (Naad)"],
      ["32:35", "Love and attachment"],
      ["42:15", "15 stages of enlightenment"],
      ["50:27", "Work-life balance through spirituality"],
      ["56:30", "The biggest mistakes in meditation"],
    ],
  },
  {
    id: "ZXD6GSkNfEE",
    show: "BSR Podcast",
    title: "The secrets of Osho",
    summary: "A long conversation with Coach BSR about Osho.",
    date: "2026-03-24",
    length: "1:37:12",
  },
  {
    id: "MQ4NsVJ7UIQ",
    show: "Abhishek Kar",
    title: "The truth about Osho's Dynamic Meditation",
    summary: "What enlightenment is, whether the soul exists, why Dynamic Meditation is still debated, and how to live in the world and in the spirit at the same time.",
    date: "2026-01-14",
    length: "1:29:43",
    moments: [
      ["2:43", "What is enlightenment?"],
      ["24:30", "Does the soul exist?"],
      ["33:40", "What is meditation? The secret of Omkar"],
      ["43:40", "Is Dynamic Meditation dangerous?"],
      ["56:48", "Can you have both spirituality and material life?"],
      ["1:21:13", "How Samarthguru met Osho"],
    ],
  },
  {
    id: "JfNK5TrhJk8",
    show: "Deep Cast with Deepak Daiya",
    episode: "Episode 50",
    title: "Osho, energy and enlightenment",
    summary: "How Samarthguru met Osho and chose him as his Guru, the controversy around Osho, the right meditation, and staying happy in good times and bad.",
    date: "2025-12-17",
    length: "58:22",
    picture: PHOTOS.sage, // instead of the host's sensational one (owner, 2026-12-27)
    moments: [
      ["5:12", "Meeting Osho for the first time"],
      ["6:47", "What was Osho's purpose?"],
      ["27:45", "How to master your energy"],
      ["36:24", "What is the right meditation?"],
      ["47:02", "How to stay happy in good times and bad"],
    ],
  },
  {
    id: "qy8qUlmAX58",
    show: "The Awakening Show",
    title: "Osho, the latest promoter of Sanatan Dharma",
    summary: "The full interview on Osho's place in Sanatan Dharma.",
    date: "2022-12-25",
    length: "43:55",
  },
];

/** "1:21:13" → 4873 */
export const seconds = (time: string) => time.split(":").reduce((total, part) => total * 60 + Number(part), 0);

export const watchUrl = (id: string, from?: string) => `https://www.youtube.com/watch?v=${id}${from ? `&t=${seconds(from)}s` : ""}`;

/** "2026-09-09" → "9 Sep 2026" */
export const podcastDay = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).replace("Sept", "Sep");
