/**
 * The meditation guides (/meditation/…): the questions people type into a search engine about meditation, answered
 * from Samarthguru Siddharth Aulia's own video discourses. Each guide lists the discourses it is drawn from; when a
 * text changes, check it against them (their transcripts are in content/videos). Hindi: src/i18n/hi/content.json.
 */
export type GuideVideo = { id: string; title: string; uploaded: string };
export type GuideSection = { h: string; p?: string[]; steps?: string[]; list?: string[]; after?: string };
export type Guide = {
  slug: string;
  /** Under ~60 characters; the phrase people search for comes first. */
  title: string;
  /** 120 to 160 characters. */
  description: string;
  h1: string;
  /** The short answer, shown first. Search engines and AI assistants quote it. */
  answer: string;
  card: string;
  /** A name in PHOTOS. */
  photo: "dhyanSeeker" | "groupSitting" | "lakeMeditation" | "candle" | "dhyanHall";
  photoAlt: string;
  sections: GuideSection[];
  faq: [string, string][];
  videos: GuideVideo[];
  /** Shown above the call to action, for guides that touch on health. */
  caution?: string;
  updated: string;
};

const UPDATED = "2026-12-31";

export const MEDITATION_GUIDES: Guide[] = [
  {
    slug: "how-to-meditate",
    title: "How to Meditate: A Simple Guide for Beginners",
    description:
      "Learn how to meditate at home in five simple steps, how long to sit and what to do when thoughts come, from the discourses of Samarthguru Siddharth.",
    h1: "How to meditate",
    answer:
      "Sit comfortably, close your eyes, and keep looking gently into the formless space within. Look at the whole of it, not at one point, relaxed and with love. When you notice that you have drifted into thought, simply begin to look again.",
    card: "Five steps to begin at home, how long to sit, and what to do when thoughts come.",
    photo: "dhyanSeeker",
    photoAlt: "A seeker sitting in meditation",
    sections: [
      {
        h: "What meditation is",
        p: [
          "Many people think that closing the eyes is meditation. Samarthguru Siddharth Aulia says it is only the beginning. Close your eyes and you see no shape and no form inside. That formless inner space is what the Buddha called emptiness. To be awake to it, and to keep looking at it, is meditation (Dhyan).",
          "In his words, meditation is also meeting yourself. As you go on looking, the inner space turns out to be alive and aware, and you begin to know it as your own being.",
        ],
      },
      {
        h: "How to meditate, step by step",
        steps: [
          "Sit comfortably. Sitting keeps you alert, so it suits meditation better than lying down.",
          "Take a few long, slow, deep breaths and let the body relax.",
          "Close your eyes and look within. You will find a space without any form.",
          "Look at the whole inner space, as you would look at the whole sky and not at a single star. Do not stare or strain.",
          "Keep looking, with love. If the looking stops and thoughts begin, start looking again.",
        ],
      },
      {
        h: "What to do when thoughts come",
        p: [
          "Thoughts return at the moment the looking stops. There is no need to fight them. Samarthguru compares it to watching a candle flame: your eyes blink, and you go on watching. In the same way, notice that you had stopped, and look again.",
          "With practice the looking becomes steadier. Later on the path a seeker comes to know the inner light, and it gives the attention something to rest on.",
        ],
      },
      {
        h: "How long to meditate",
        p: [
          "Begin with as long as you can sit in comfort and add to it little by little. An hour is a good measure to grow towards. At first even five or ten minutes without thought is difficult, and that is natural: a rope that passes over a stone every day leaves its mark on the stone.",
          "In time meditation is no longer something separate. Walking, eating and working become part of it. The saints call this Sahaj Samadhi.",
        ],
      },
      {
        h: "Mistakes to avoid",
        list: [
          "Fixing your attention hard on one point, such as the space between the eyebrows. It creates tension and can disturb your sleep.",
          "Closing your eyes and drifting in thoughts or daydreams.",
          "Taking hypnosis or visualization for meditation. They use the imagination, while meditation is being awake to what has no form.",
          "Going on when it hurts. If you feel strain, a headache or pressure, stop, rest, spend time in nature and ask a teacher.",
        ],
      },
      {
        h: "Meditating in a busy life",
        p: [
          "People say they cannot meditate because life is a rush. Samarthguru turns it around: life is a rush because we do not meditate. One who has learned to rest within does the same work without the hurry.",
        ],
      },
    ],
    faq: [
      ["Is it better to meditate sitting or lying down?", "Sitting is better for meditation because you stay alert. Lying down relaxes the body more, but you may fall asleep. A reclining chair gives you some of both."],
      ["How long should a beginner meditate?", "As long as you can sit in comfort. Increase the time little by little towards an hour a day."],
      ["Is watching the breath meditation?", "Watching the breath is a preparation. In Samarthguru's teaching it becomes meditation when your awareness is joined to the formless space within."],
      ["Do I need a teacher to learn meditation?", "You can begin on your own with the steps above. A teacher helps you to know whether you are looking in the right way and guides you when something feels wrong."],
    ],
    videos: [
      { id: "5kNzuosatZ0", title: "What is meditation and how do you do it?", uploaded: "2022-10-03T12:30:02.000Z" },
      { id: "rYUGakyOuL0", title: "What to do when thoughts come in meditation?", uploaded: "2020-08-31T22:39:16.000Z" },
      { id: "YTvSFQbEowQ", title: "How long should you meditate?", uploaded: "2020-08-23T17:45:01.000Z" },
      { id: "7UMPfBGDyM0", title: "Meditating sitting or lying down", uploaded: "2021-09-04T01:30:01.000Z" },
      { id: "Y0mBKV00Be0", title: "How to meditate without strain", uploaded: "2020-08-23T17:52:18.000Z" },
      { id: "SOnDlsF0OZ8", title: "How to meditate in a busy life?", uploaded: "2022-11-25T12:30:23.000Z" },
    ],
    updated: UPDATED,
  },
  {
    slug: "what-is-samadhi",
    title: "What Is Samadhi? Meaning, Types and Five Steps",
    description:
      "What Samadhi means, how it differs from meditation and sleep, Savikalpa and Nirvikalpa Samadhi, and its five steps, explained by Samarthguru Siddharth.",
    h1: "What is Samadhi?",
    answer:
      "Samadhi is pure awareness. In meditation you are aware of the formless space within. In Samadhi even that \"of\" falls away: there is no thought and no sense of time, only awareness, dissolved in the inner sky as salt dissolves in water.",
    card: "Its meaning, how it differs from meditation and sleep, its types and its five steps.",
    photo: "lakeMeditation",
    photoAlt: "Meditation beside a lake",
    sections: [
      {
        h: "The five states of consciousness",
        p: ["Samarthguru Siddharth Aulia explains Samadhi through the states we pass through:"],
        list: [
          "Waking: awareness, with thoughts and a sense of time.",
          "Dream: no awareness, but thoughts and a time of their own.",
          "Deep sleep: no awareness, no thoughts and no time.",
          "Turiya, the fourth state: being awake within. Witnessing, meditation, Savikalpa Samadhi and Sumiran belong here.",
          "Beyond Turiya (Turiyatit): Nirvikalpa Samadhi, where awareness alone remains.",
        ],
      },
      {
        h: "Samadhi and sleep",
        p: ["Deep sleep and Samadhi look alike, because both are without thought and without time. The difference is awareness. In sleep you are unconscious; in Samadhi you are fully aware."],
      },
      {
        h: "Meditation, Sumiran and Samadhi",
        list: [
          "In meditation (Dhyan) you come to know the knower: who you are.",
          "In Sumiran you lovingly remember what you have found within, such as the inner sound and light.",
          "In Samadhi both the knower and the known disappear, and only knowing remains.",
        ],
      },
      {
        h: "Savikalpa and Nirvikalpa Samadhi",
        p: [
          "In Savikalpa Samadhi you are awake to a quality of the soul, such as its sound (Naad) or its light (Noor), and rest in it. In Nirvikalpa Samadhi you are awake to the soul itself and are absorbed in it, without thought or time.",
          "Beyond both, he points to Sahaj Samadhi, the natural Samadhi of Kabir, which stays with you in everyday life.",
        ],
      },
      {
        h: "What Samadhi is not",
        list: [
          "Being buried or motionless for days (Jada Samadhi). He compares it to the hibernation of animals.",
          "Being so lost in thought that you forget the time. That is concentration.",
          "A devotional trance (Bhava Samadhi). This too is a form of concentration.",
        ],
      },
      {
        h: "The five steps to Samadhi",
        steps: [
          "Sit in Gyan Mudra and let the body go loose.",
          "Take long, slow, deep breaths and come to rest.",
          "Look at the formless space within, its depth and its colour.",
          "Look at the whole of it, not at a single point.",
          "Go on looking with love, and wait. Samadhi happens; it is not done.",
        ],
        after: "Samarthguru asks seekers not to attempt Samadhi only from hearing or reading about it. It is learned under the guidance of a living Master, in a Samadhi program.",
      },
    ],
    faq: [
      ["What is the difference between meditation and Samadhi?", "In meditation you are aware of the formless space within. In Samadhi the object of awareness is gone and awareness alone remains."],
      ["Is Samadhi the same as deep sleep?", "No. Both are free of thought and time, but in deep sleep you are unconscious, and in Samadhi you are aware."],
      ["What is Sahaj Samadhi?", "It is the natural state in which Samadhi continues through ordinary life, while you walk, eat and work."],
      ["Can I learn Samadhi on my own?", "Samarthguru advises against it. Begin with meditation, and learn Samadhi in a program under guidance."],
    ],
    videos: [
      { id: "yqYm3BWjewg", title: "What is Samadhi and how is it practised?", uploaded: "2020-12-02T18:35:18.000Z" },
      { id: "n7TsWfNwo54", title: "The difference between Savikalpa and Nirvikalpa Samadhi", uploaded: "2020-12-03T16:14:45.000Z" },
      { id: "w90ihaEzmpk", title: "The difference between meditation, Sumiran and Samadhi", uploaded: "2021-07-04T01:30:15.000Z" },
    ],
    updated: UPDATED,
  },
  {
    slug: "what-is-kundalini-awakening",
    title: "What Is Kundalini Awakening? Meaning and Chakras",
    description:
      "What Kundalini awakening is, the energy of each of the seven chakras, what raises or lowers it and why a guide matters, by Samarthguru Siddharth Aulia.",
    h1: "What is Kundalini awakening?",
    answer:
      "Kundalini awakening is the rising of our life energy to the crown chakra (Sahasrar) and its staying there. Samarthguru Siddharth Aulia speaks of awakening when it remains for at least seven days; it may last up to ninety.",
    card: "The life energy, the seven chakras, and what raises or lowers it.",
    photo: "candle",
    photoAlt: "A lamp burning in the meditation hall",
    sections: [
      {
        h: "The energy behind it",
        p: [
          "Science speaks of electrical, heat, magnetic, gravitational and sound energy. The energy that Kundalini is about is another one: the life energy, or vital force. We receive it from food, conserve it in sleep and spend it all day in moving and thinking.",
        ],
      },
      {
        h: "The seven chakras and their energies",
        p: ["As sunlight divides into seven colours, one life energy expresses itself in seven ways through the chakras. With closed eyes, the colour you see shows where the energy is."],
        list: [
          "Muladhar (root): physical energy, red.",
          "Swadhisthan (sacral): sexual energy, orange.",
          "Manipur (navel): vital energy, golden yellow.",
          "Anahat (heart): the energy of love, green.",
          "Vishuddha (throat): the energy of thought, blue.",
          "Agya (third eye): the energy of will, indigo.",
          "Sahasrar (crown): spiritual, divine energy, violet.",
        ],
      },
      {
        h: "What raises the energy",
        list: [
          "Meditation and Samadhi, above all.",
          "Yoga and pranayama.",
          "Time in nature: mountains, forests and rivers.",
          "Love and joy.",
        ],
      },
      {
        h: "What pulls it down",
        list: [
          "Anger, greed, jealousy, grief and fear.",
          "Tension.",
          "Onion and garlic, which is why many devotees avoid them.",
        ],
      },
      {
        h: "Is it the same as enlightenment?",
        p: [
          "Not by itself. To feel an energy is an experience. It becomes self-knowledge when your sense of who you are changes: when you no longer take yourself to be the body or the mind, and know yourself as the soul.",
          "He also describes how easily the state is lost. His own awakening of 11 December 1988 was broken weeks later by a single moment of anger. This is one reason why he recommends the company of a living Master.",
        ],
      },
    ],
    faq: [
      ["What are the seven chakras?", "Muladhar, Swadhisthan, Manipur, Anahat, Vishuddha, Agya and Sahasrar, from the base of the spine to the crown of the head."],
      ["How long does Kundalini awakening last?", "According to Samarthguru, the energy stays at the crown for between seven and ninety days and then comes down. After that it rises easily when you turn your attention to the crown."],
      ["Is Kundalini awakening taught at Samarthguru Dhara?", "Yes. It is practised under guidance in the Kundalini Siddhi program. Seekers new to meditation begin with Siddharth Dhyan Yoga."],
    ],
    caution: "Strong sensations, sleeplessness or distress during a practice are a reason to stop and speak with your teacher and, if they continue, with a doctor.",
    videos: [{ id: "G6pBXc7Xj1U", title: "What is Kundalini Yoga and why does it matter?", uploaded: "2021-06-22T01:30:02.000Z" }],
    updated: UPDATED,
  },
  {
    slug: "how-to-stop-overthinking",
    title: "How to Stop Overthinking: Meditation for a Calm Mind",
    description:
      "Why the mind worries and repeats itself, a deep breathing practice for anxious moments, and how to stay calm among thoughts, by Samarthguru Siddharth.",
    h1: "How to stop overthinking",
    answer:
      "Overthinking is one thought repeated again and again, usually about the future and with a desire behind it. Breathe deeply to break the repetition, settle what can be settled, and learn to rest your attention within through meditation.",
    card: "Where worry comes from, a breathing practice for anxious moments, and lasting calm.",
    photo: "groupSitting",
    photoAlt: "Seekers sitting together in silence",
    sections: [
      {
        h: "Where worry comes from",
        p: ["Samarthguru Siddharth Aulia names four things that are found behind worry:"],
        list: [
          "The future. Worry is not born of the present or the past.",
          "Something unresolved, or solved only halfway.",
          "Repetition. A thought that comes once does no harm; worry is the same thought going round and round.",
          "Desire. Look behind any worry and you find something that you want to happen, or not to happen.",
        ],
      },
      {
        h: "A breathing practice for anxious moments",
        p: ["Yogis call it Amrit Kriya. It works with a point about two inches below the navel, known in Japan as Hara and in India as Amrit Kund."],
        steps: [
          "Sit comfortably and take a deep breath in.",
          "Breathe out slowly and fully, and draw the lower belly in.",
          "Feel the point below the navel. A coolness may be felt there.",
          "Rest your attention in that coolness and go on breathing deeply.",
        ],
        after: "Some people feel the coolness within seconds, others after about two weeks of practice. Leave it out if you are pregnant or have had recent abdominal surgery, and stop if you feel dizzy.",
      },
      {
        h: "Peace is a mind that has come to rest",
        p: [
          "People look for peace in success, in praise, or by leaving everything for the forest. Kabir reminds us that neither the forest nor the town helps while the mind keeps running. Peace is the resting of the mind.",
          "It rests when it finds something deeper than thought. The saints call it Shabd: the sound, the light and the space within.",
        ],
      },
      {
        h: "How to stay calm among thoughts",
        steps: [
          "Meditate every day: close your eyes and look with love into the formless space within.",
          "Remember yourself with the breath: as it comes in and goes out, keep the feeling that you are the soul.",
          "Carry that remembrance into the day. This is witnessing (Sakshi): thoughts come and go, and you remain the one who sees them.",
        ],
      },
    ],
    faq: [
      ["Can meditation stop overthinking?", "Meditation does not stop thoughts by force. It gives the attention a place to rest, so that thoughts lose their pull."],
      ["Why can I not stop my thoughts?", "Because fighting a thought feeds it. Turn your attention to the breath or to the space within instead."],
      ["What helps at once when I am anxious?", "Deep, slow breathing down to the lower belly, as described in the breathing practice above."],
    ],
    caution: "This guide is not medical advice. If worry disturbs your sleep, work or relationships for weeks, please speak with a doctor or a mental health professional.",
    videos: [
      { id: "u4FptkroZqc", title: "How to end anxiety and overthinking", uploaded: "2025-06-19T13:51:51.000Z" },
      { id: "kgNebBeOr6s", title: "How to stay peaceful in the crowd of thoughts", uploaded: "2025-09-22T01:00:46.000Z" },
    ],
    updated: UPDATED,
  },
  {
    slug: "meditation-for-stress",
    title: "Meditation for Stress Relief: Causes and Remedies",
    description:
      "The four causes of stress and practical ways out of it from the Buddha's Eightfold path, with meditation, as taught by Samarthguru Siddharth Aulia.",
    h1: "Meditation for stress relief",
    answer:
      "Stress arises when our state of mind and our situation do not agree. We cannot always change the situation, but we can change how we meet it: by seeing clearly, speaking kindly, deciding firmly and resting every day in meditation.",
    card: "The four causes of stress, and the Buddha's Eightfold path as a way out of it.",
    photo: "dhyanHall",
    photoAlt: "A seeker in meditation during a program",
    sections: [
      {
        h: "What stress is",
        p: ["Samarthguru Siddharth Aulia calls stress a negative feeling, a conflict that agitates the mind. It can arise several times a day. The question is not how to avoid it altogether, but how to become free of it each time."],
      },
      {
        h: "The four causes of stress",
        list: [
          "Physical: illness, injury or a polluted environment.",
          "Mental: worry, guilt, jealousy, ill will and shame.",
          "Social: a rift in the family, or trouble with a manager or a colleague.",
          "Spiritual: having to act against your own values.",
        ],
      },
      {
        h: "Six ways out, from the Buddha's Eightfold path",
        list: [
          "Right view: see the fact, drop the story you add to it, and find the truth it teaches.",
          "Right mindfulness: know your own nature. Some of us insist that we are right, others that everyone else is wrong. Seeing it eases the quarrels that come of it.",
          "Right action: take the first step. When there is a breakdown between two people, do not wait for the one who is at fault.",
          "Right relationship: look for the outcome in which both of you win.",
          "Right speech: listen first, say what you have understood, and only then speak, without hurting.",
          "Right resolve: decide. Stress lives in indecision and eases once a decision is made.",
        ],
      },
      {
        h: "Where meditation comes in",
        p: [
          "These six are easier for a rested mind. In meditation you close your eyes and look, relaxed and with love, into the formless space within. Do it every day, and the calm you find there begins to go with you to work and home again.",
          "Siddharth Dhyan Yoga, the first program of Samarthguru Dhara, teaches meditation together with the Eightfold path, in three days at an ashram or six days online.",
        ],
      },
    ],
    faq: [
      ["Which meditation is best for stress?", "A simple one that you will do every day. Sit, breathe deeply, close your eyes and look gently into the space within. The guide on how to meditate has the steps."],
      ["What is the main cause of stress?", "A mismatch between our state of mind and our situation. The triggers may be physical, mental, social or spiritual."],
      ["Is there a program for stress relief?", "Siddharth Dhyan Yoga is the place to begin. It is held at the ashrams over three days and online over six."],
    ],
    caution: "This guide is not medical advice. If stress is severe or does not ease, please speak with a doctor or a mental health professional.",
    videos: [{ id: "1zLxHfDTLYY", title: "What is stress? A spiritual way of stress management", uploaded: "2025-10-27T01:57:29.000Z" }],
    updated: UPDATED,
  },
];

export const guidePath = (g: Pick<Guide, "slug">) => `/meditation/${g.slug}/`;
