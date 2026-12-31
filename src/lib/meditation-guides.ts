import type { PHOTOS } from "@/lib/site";

/**
 * The guides (/meditation/… and, for questions of life, /wisdom/…): the questions people type into a search engine about meditation, answered
 * from Samarthguru Siddharth Aulia's own video discourses. Each guide lists the discourses it is drawn from; when a
 * text changes, check it against them (their transcripts are in content/videos). Hindi: src/i18n/hi/content.json.
 */
export type GuideVideo = { id: string; title: string; uploaded: string; /** Second the relevant part starts at. */ start?: number };
/** A meditation Samarthguru leads in a video. */
export type GuidePractice = { h: string; length: string; p: string; steps: string[]; video: GuideVideo };
/** The look of a list. A list whose items all read "Name: text" becomes cards by itself; the others are ticked. */
export type GuideLook = "avoid" | "chakras" | "times";
export type GuideSection = { h: string; look?: GuideLook; p?: string[]; steps?: string[]; list?: string[]; after?: string };
export type Guide = {
  slug: string;
  /** Where the page is: /meditation/ unless set. */
  section?: "wisdom";
  /** Under ~60 characters; the phrase people search for comes first. */
  title: string;
  /** 120 to 160 characters. */
  description: string;
  h1: string;
  /** The short answer, shown first. Search engines and AI assistants quote it. */
  answer: string;
  card: string;
  /** A name in PHOTOS. */
  photo: `guide${string}` & keyof typeof PHOTOS;
  photoAlt: string;
  /** One line of the teaching, taken from the text of the guide. */
  thought: string;
  practices?: GuidePractice[];
  sections: GuideSection[];
  faq: [string, string][];
  videos: GuideVideo[];
  /** Shown above the call to action, for guides that touch on health. */
  caution?: string;
  /** The three guides to read next. */
  related: string[];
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
    photo: "guideHowTo",
    photoAlt: "Seekers sitting in meditation during a program",
    thought: "Meditation is meeting yourself.",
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
        look: "avoid",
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
    related: ["guided-meditation", "best-time-to-meditate", "benefits-of-meditation"],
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
    photo: "guideSamadhi",
    photoAlt: "A person sitting in stillness as the sky grows dark",
    thought: "In Samadhi the knower and the known disappear, and only knowing remains.",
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
        look: "avoid",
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
    related: ["what-is-kundalini-awakening", "how-to-meditate", "what-happens-after-death"],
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
    photo: "guideKundalini",
    photoAlt: "A person with open arms under the Milky Way",
    thought: "Love and joy raise the energy. Anger and fear pull it down.",
    sections: [
      {
        h: "The energy behind it",
        p: [
          "Science speaks of electrical, heat, magnetic, gravitational and sound energy. The energy that Kundalini is about is another one: the life energy, or vital force. We receive it from food, conserve it in sleep and spend it all day in moving and thinking.",
        ],
      },
      {
        h: "The seven chakras and their energies",
        look: "chakras",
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
        look: "avoid",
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
    related: ["what-is-samadhi", "how-to-meditate", "what-is-karma"],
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
    photo: "guideOverthinking",
    photoAlt: "A man sitting outdoors with his eyes closed",
    thought: "Peace is a mind that has come to rest.",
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
    related: ["meditation-for-stress", "guided-meditation", "meditation-for-sleep"],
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
    photo: "guideStress",
    photoAlt: "Young people breathing calmly with their eyes closed",
    thought: "Stress lives in indecision and eases once a decision is made.",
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
    related: ["how-to-stop-overthinking", "meditation-for-sleep", "guided-meditation"],
    updated: UPDATED,
  },
  {
    slug: "guided-meditation",
    title: "Free Guided Meditation: 4 Practices with Video",
    description:
      "Four free guided meditations led by Samarthguru Siddharth Aulia on video: peace from the trees, deep breathing and joy, from four to twelve minutes each.",
    h1: "Free guided meditation",
    answer:
      "Choose a practice, press play and follow along. Samarthguru Siddharth Aulia leads each one himself, in Hindi with English subtitles. If you prefer to close your eyes, simply listen: his voice guides you from beginning to end.",
    card: "Four practices led by Samarthguru on video, from four to twelve minutes.",
    photo: "guideGuided",
    photoAlt: "Morning light falling through a forest",
    thought: "There is nothing to achieve here. Simply enjoy the breath.",
    practices: [
      {
        h: "Peace from the trees",
        length: "About 12 minutes, with open eyes",
        p: "Sit where you can see a tree or some greenery. If there is none near you, picture a forest you have seen. Learn it first when you are fairly calm; later it will also help you when you are restless.",
        steps: [
          "Keep your eyes open and look at the tree.",
          "Breathe deeply through both nostrils. The belly rises as you breathe in and falls as you breathe out.",
          "As you breathe in, feel the peace that is in the tree.",
          "As you breathe out, feel the level of peace rising within you.",
          "At the end, let the technique go and rest in the silence within.",
        ],
        video: { id: "Qwr9pdco1JA", title: "Shanti Upnishad 1: What is peace?", uploaded: "2026-03-29T01:30:00.000Z", start: 2283 },
      },
      {
        h: "Deep, natural breathing",
        length: "About 5 minutes, with closed eyes",
        p: "A good practice to begin with, and a preparation for any other meditation. There is nothing to achieve here. Samarthguru asks you only to enjoy the breath.",
        steps: [
          "Sit cross-legged or in any comfortable position, and close your eyes.",
          "Breathe in slowly and feel the air touch both nostrils.",
          "Let each breath become as long and deep as it likes, without hurry.",
          "Breathe out just as slowly, and enjoy it.",
          "Rub your palms together, pass them over your face and open your eyes.",
        ],
        video: { id: "8rpi8o0Lrao", title: "Saundarya Upanishad 3: How do we become beautiful?", uploaded: "2025-10-19T03:30:11.000Z", start: 1490 },
      },
      {
        h: "Joy with the breath (Anand Sati Yoga)",
        length: "About 5 minutes, with closed eyes",
        p: "Joy that needs no reason is already present within, says Samarthguru. This practice helps you to notice it.",
        steps: [
          "Close your eyes, take long, deep breaths and look into the inner sky.",
          "Breathe in and feel: joy is here.",
          "Breathe out and feel: joy is here.",
          "See that it neither grows nor shrinks as the breath comes and goes. It is complete.",
        ],
        video: { id: "OCOfNCNl9y0", title: "Nirvana Upanishad 4: What is Atma Bhav?", uploaded: "2024-10-17T14:04:44.000Z", start: 1375 },
      },
      {
        h: "Radiating joy",
        length: "About 4 minutes, with closed eyes",
        p: "Here you let that joy flow outward, as rays leave the sun or fragrance leaves a flower.",
        steps: [
          "Sit with your back straight and attend to the breath.",
          "As you breathe in, feel a joyful awareness streaming out from every pore.",
          "As you breathe out, return to the source of that joy within you.",
          "Later you can practise it anywhere: sitting, lying down or walking in a garden.",
        ],
        video: { id: "FoTTc0RnEPQ", title: "Anand Upanishad 3: What is happiness?", uploaded: "2025-12-01T14:07:48.000Z", start: 1850 },
      },
    ],
    sections: [
      {
        h: "How to use these practices",
        list: [
          "Choose one and stay with it for some days before you try another.",
          "Sit upright. Lying down easily turns into sleep.",
          "Each video is part of a longer discourse and starts where the practice begins. When it ends, pause the video and sit on in silence.",
          "Once you know the steps, practise without the video.",
        ],
      },
    ],
    faq: [
      ["Are these guided meditations free?", "Yes. All four can be played on this page without payment or registration."],
      ["Which one should a beginner choose?", "Start with deep, natural breathing. It is short and prepares you for the others."],
      ["Are the practices in English?", "Samarthguru speaks in Hindi. English subtitles are shown, and the steps are written out beside each video."],
      ["Can I practise by listening only?", "Yes. The breathing and joy practices are done with closed eyes, so his voice is enough."],
    ],
    caution: "Breathe gently and do not hold or force the breath. Stop if you feel dizzy or unwell, and ask your doctor first if you have a heart or lung condition.",
    videos: [],
    related: ["how-to-meditate", "best-time-to-meditate", "meditation-for-stress"],
    updated: UPDATED,
  },
  {
    slug: "benefits-of-meditation",
    title: "Benefits of Meditation: 14 Gifts of Daily Practice",
    description:
      "What does meditation give you? Samarthguru Siddharth Aulia names its benefits, from freedom from stress to peace, courage, skill in work and lasting joy.",
    h1: "Benefits of meditation",
    answer:
      "Meditation frees the mind from stress and unwanted thoughts, gives rest and peace, and awakens understanding, courage and joy. Its greatest gift, says Samarthguru Siddharth Aulia, is self-knowledge: the experience that you are the soul.",
    card: "Fourteen benefits Samarthguru describes, from less stress to self-knowledge.",
    photo: "guideBenefits",
    photoAlt: "A woman sitting with open arms beside a lake",
    thought: "Meditation is a bath for the soul.",
    sections: [
      {
        h: "First, what counts as meditation",
        p: [
          "Samarthguru smiles that the mind is a trader: it does nothing until it sees a profit. Before he counts the profits, he makes clear what meditation is. Close your eyes and you see no shape and no form. To look into that formless space, relaxed, with love and without a break, is meditation (Dhyan).",
          "Staring at a flame, hypnosis and concentration on one point are other things. Meditation is relaxation, not concentration.",
        ],
      },
      {
        h: "For the mind",
        list: [
          "Freedom from stress: you get up from meditation lighter than you sat down.",
          "A quieter mind: freedom from uninvited thoughts, which trouble so many people.",
          "Rest: he calls it a bath for the soul that washes away mental tiredness.",
          "Peace: it takes the place of inner agitation. What is done with a peaceful mind bears good fruit, he says with the Buddha.",
        ],
      },
      {
        h: "For daily life",
        list: [
          "Wisdom (Pragya): an inner sense of what is right.",
          "Gratitude in place of complaint.",
          "Fearlessness, towards outer and inner fears.",
          "Acceptance of what is pleasant and of what is not.",
          "Inner strength and trust in yourself.",
          "Contentment, because your eyes turn from what is missing to what is there.",
        ],
        after: "In a second discourse he adds enthusiasm, growing love and skill in work. Whoever meditates brings the whole of themselves to a task, and not the body and mind alone.",
      },
      {
        h: "For the inner journey",
        list: [
          "Self-knowledge: the experience that you are not only the body and mind, but the soul.",
          "Witnessing (Sakshi): to live and act while remembering who you are.",
          "Liberation (Mukti): freedom from the pull of the senses.",
          "Joy (Anand): it does not depend on any reason.",
        ],
      },
      {
        h: "Does everyone need meditation?",
        p: [
          "Human needs rise step by step: food and shelter, safety, love, belonging, recognition and the flowering of one's talent. Indian sages saw one step more, liberation. Meditation is indispensable for whoever seeks that last step, says Samarthguru. The calm it brings on the way helps everyone.",
        ],
      },
      {
        h: "How to receive these benefits",
        steps: [
          "Sit every day, even if only for a few minutes at first.",
          "Close your eyes and look gently into the formless space within.",
          "Extend the time step by step, up to an hour.",
          "Carry the calm into your day, and do your work with it.",
        ],
      },
    ],
    faq: [
      ["How soon do the benefits come?", "Many people feel lighter after a single sitting. Deeper changes, such as fearlessness and acceptance, grow with regular practice."],
      ["What is the greatest benefit of meditation?", "Self-knowledge. Samarthguru quotes Osho: unless meditation becomes enlightenment, you have simply wasted your time."],
      ["Does meditation help the body too?", "A troubled mind also affects the body, and a glad mind supports it, he says. Meditation does not replace medical treatment."],
      ["Is concentration the same as meditation?", "No. Concentration narrows the attention to one point. Meditation is a relaxed awareness of the whole inner space."],
    ],
    caution: "This guide describes a spiritual teaching and is not medical advice. Please continue any treatment your doctor has prescribed.",
    videos: [
      { id: "DkQ1jWQh8NA", title: "What are the benefits of meditation?", uploaded: "2022-08-06T07:30:02.000Z" },
      { id: "P7EW1YVCw_Q", title: "What are the benefits of meditation in worldly life?", uploaded: "2022-07-09T07:30:08.000Z" },
      { id: "yPbnWm8inFU", title: "Why should we meditate?", uploaded: "2020-08-17T12:55:00.000Z" },
    ],
    related: ["how-to-meditate", "guided-meditation", "meditation-for-stress"],
    updated: UPDATED,
  },
  {
    slug: "best-time-to-meditate",
    title: "Best Time to Meditate: What Is Brahma Muhurta?",
    description:
      "Brahma muhurta begins about an hour and a half before sunrise. How to work out its time, why sages value it, and how to fit meditation into a full day.",
    h1: "The best time to meditate",
    answer:
      "The best time to meditate is brahma muhurta, the 48 minutes that begin about an hour and a half before sunrise. If the sun rises at 6:00, that is 4:24 to 5:12 in the morning. If you miss it, sit before sunrise, or whenever you can sit every day.",
    card: "When brahma muhurta is, why it is valued, and what to do if you have no time.",
    photo: "guideBestTime",
    photoAlt: "A person meditating before sunrise",
    thought: "What you begin with a peaceful mind bears good fruit.",
    sections: [
      {
        h: "What brahma muhurta is",
        look: "times",
        p: [
          "The sages divided the 24 hours of a day into 30 muhurtas, so one muhurta lasts 48 minutes. Two of them lie between the end of the night and sunrise. The first is brahma muhurta, the second is known as Vishnu muhurta.",
          "Sunrise changes with the season and the place, so brahma muhurta changes too. Take the local sunrise and count back.",
        ],
        list: [
          "Sunrise at 5:30: brahma muhurta from 3:54 to 4:42.",
          "Sunrise at 6:00: brahma muhurta from 4:24 to 5:12.",
          "Sunrise at 6:30: brahma muhurta from 4:54 to 5:42.",
          "Sunrise at 7:00: brahma muhurta from 5:24 to 6:12.",
        ],
        after: "Vishnu muhurta follows and lasts until sunrise. The whole 90 minutes or so before sunrise are precious for practice, says Samarthguru Siddharth Aulia.",
      },
      {
        h: "Why the sages value this time",
        list: [
          "The world is silent, and the mind is quiet by itself.",
          "The mind is fresh. What you begin with a peaceful mind bears good fruit.",
          "Sages, saints and Buddhas agree that it suits meditation, Sumiran, Samadhi and devotion best.",
          "It suits study too. As a schoolboy, Samarthguru was woken by his father at four to learn by lantern light, and he remembers how joyfully it went.",
          "Whoever is up early can also walk and greet the morning sun, which fills the day with enthusiasm.",
        ],
      },
      {
        h: "If you cannot wake so early",
        p: [
          "Then use Vishnu muhurta, the last 48 minutes before sunrise. And if the morning is not possible at all, choose a time that you can keep every day.",
          "The Buddha also advised walking in awareness, for about an hour before sunrise and again before going to bed.",
        ],
      },
      {
        h: "How long to meditate",
        p: [
          "Samarthguru recommends an hour as the measure for beginners. He also knows that it is hard to stay free of thought for even five or ten minutes at first. So sit for as long as you can, and extend the time little by little.",
          "Later no separate time is needed. As in the Sahaj Samadhi of Kabir, walking, eating and working then become meditation.",
        ],
      },
      {
        h: "When there is no time",
        p: ["You need not run away from your duties, says Samarthguru. Join the practice to what you do for your health anyway:"],
        list: [
          "On your walk: breathe in for four steps and out for six, and remember yourself.",
          "During pranayama: keep your awareness within.",
          "After a meal: sit in Vajrasana for up to fifteen minutes, with your attention on the breath.",
          "Before sleep: sit for half an hour in meditation, and lie down only afterwards.",
        ],
      },
    ],
    faq: [
      ["What time is brahma muhurta?", "It begins 96 minutes before sunrise and ends 48 minutes before it. With sunrise at 6:00, it lasts from 4:24 to 5:12."],
      ["Is it wrong to meditate at another time?", "No. Brahma muhurta is the most favourable time, not the only one. Regular practice matters more than the hour."],
      ["Can I meditate at night?", "Yes. Samarthguru suggests half an hour before going to bed. Sit for it, because lying down brings sleep."],
      ["Should I sleep less to wake up early?", "Go to bed earlier instead, so that you still get enough sleep."],
    ],
    videos: [
      { id: "NNrRB-DHfqA", title: "Why is it important to wake up in brahma muhurta?", uploaded: "2021-01-13T08:30:01.000Z" },
      { id: "7sEfbHNnn2g", title: "How long should one meditate?", uploaded: "2026-12-09T02:58:46.000Z" },
      { id: "VCfbfw_BSEI", title: "I have no time to meditate. What should I do?", uploaded: "2020-10-25T01:30:03.000Z" },
    ],
    related: ["how-to-meditate", "guided-meditation", "benefits-of-meditation"],
    updated: UPDATED,
  },
  {
    slug: "meditation-for-sleep",
    title: "Meditation for Sleep: A 5-Minute Bedtime Practice",
    description:
      "A simple bedtime meditation from the Buddha's teaching, how to let go of the day, and how to prepare your room for deep sleep, by Samarthguru Siddharth.",
    h1: "Meditation for sleep",
    answer:
      "Running thoughts are what keep us awake. Lie down comfortably, close your eyes and simply watch: which thought is passing now? When a thought is seen, it fades. Rest in that emptiness. Five minutes are often enough, says Samarthguru Siddharth Aulia.",
    card: "A five-minute practice for bedtime, and how to let go of the day.",
    photo: "guideSleep",
    photoAlt: "A person sitting on a hill under the night sky",
    thought: "When a thought is seen, it fades.",
    sections: [
      {
        h: "Why sleep does not come",
        p: [
          "All day long we think, and when we lie down the thinking goes on. As long as thoughts run, the awareness stays up in the head and sleep cannot come.",
          "Meditators can stay awake too. Whoever has learned to listen to the inner sound (Naad) or to watch the inner light (Noor) may find it hard to let go of them at night.",
        ],
      },
      {
        h: "The bedtime practice, step by step",
        p: ["This is a simple form of the Buddha's meditation on emptiness."],
        steps: [
          "Go to bed and lie on whichever side is comfortable for you.",
          "Close your eyes and step back a little from your mind.",
          "Look: which thought is passing now?",
          "As soon as you look, the thought disappears. Notice that no thought is there.",
          "Stay with this emptiness. When a new thought comes, look again.",
        ],
        after: "Do not look into the inner space as you do in meditation. That awakens you. Here you only notice that there is no thought.",
      },
      {
        h: "If stress keeps you awake",
        p: ["Behind stress Samarthguru sees one cause: something that we have not accepted. Three attitudes set the mind free for sleep:"],
        list: [
          "Accept the past (Tathata): what has happened has happened. Ask only what can be done now.",
          "Accept the present (Sakshi): do what is in your hands, and do not dwell on what others should have done.",
          "Accept the future (Samarpan): do your part and trust that existence means well.",
        ],
        after: "Even one of the three is enough to sleep in peace, he says.",
      },
      {
        h: "Prepare your room",
        list: [
          "Keep it as dark as possible, and avoid blue light above all.",
          "Keep it cool. He suggests about 22 to 23 degrees Celsius for India. Switch the heater off before you sleep.",
          "Do not take demanding mental work to bed.",
        ],
      },
      {
        h: "For those who hear the inner sound",
        p: [
          "Listen to the Naad until it is the only thing left in your mind. Then move away from it, further and further, and let sleep come. In this way, says Samarthguru, the whole night becomes a night of Sumiran.",
        ],
      },
      {
        h: "Sleep and Samadhi",
        p: ["In deep sleep there is no thought, no time and no awareness. In Samadhi there is no thought and no time, but full awareness. That is why he calls sleep the exact opposite of Samadhi."],
      },
    ],
    faq: [
      ["Which meditation is best before sleep?", "Watching your thoughts. Look at which thought is passing, and rest in the gap when it fades."],
      ["Can I meditate lying down?", "For falling asleep, yes. For meditation itself sit up, because lying on your side leads to sleep."],
      ["Is this the same as yoga nidra?", "No. Yoga nidra is a guided relaxation in which you usually remain aware. This practice is meant to let you fall asleep."],
      ["Can meditation replace sleeping pills?", "Do not stop or change a prescribed medicine on your own. You can practise alongside your treatment, and speak with your doctor about the rest."],
    ],
    caution: "This guide is not medical advice. If you sleep badly for several weeks, or feel low or hopeless, please speak with a doctor or a mental health professional.",
    videos: [
      { id: "poOtmYEAA_Q", title: "Which meditation should we do before sleeping at night?", uploaded: "2022-11-30T12:30:27.000Z" },
      { id: "oA1IlV64d7g", title: "What should we do for good sleep?", uploaded: "2020-12-17T13:30:04.000Z" },
      { id: "C8fOHNjQGEA", title: "Stress keeps me awake. What should I do?", uploaded: "2020-11-11T08:30:01.000Z" },
      { id: "utwP5UWpbNI", title: "How to deal with depression and sleeplessness", uploaded: "2020-08-23T18:01:33.000Z" },
    ],
    related: ["how-to-stop-overthinking", "meditation-for-stress", "best-time-to-meditate"],
    updated: UPDATED,
  },
  {
    slug: "what-is-karma",
    section: "wisdom",
    title: "What Is Karma? Meaning, Types and the Way to Freedom",
    description:
      "What karma means, its three types (Sanchit, Prarabdha and Kriyaman), how its fruits reach us and how to become free of it, by Samarthguru Siddharth Aulia.",
    h1: "What is karma?",
    answer:
      "Karma is action together with its result: as you sow, so you reap. Samarthguru Siddharth Aulia explains it as a school and not as a court. What we did returns to us as a situation, so that we may learn from it and grow.",
    card: "The law of karma, its three types, and five steps out of its bonds.",
    photo: "guideKarma",
    photoAlt: "A young plant growing in sunlight",
    thought: "As one match ends the darkness of a thousand years, remembrance of the Divine dissolves old karma.",
    sections: [
      {
        h: "The law of karma",
        p: [
          "The world runs on karma, says Tulsidas: as one acts, so one tastes the fruit. Whoever plants an acacia should not expect mangoes.",
          "The saints see life as a chain of many births. A result may therefore come at once, later in this life or in another one, as a crop is reaped months after sowing.",
        ],
      },
      {
        h: "The three types of karma",
        list: [
          "Sanchit karma: the store of all deeds, good and bad, whose fruit has not yet been received.",
          "Prarabdha karma: the part of that store which is to be lived in this life. People call it destiny.",
          "Kriyaman karma: what you are doing now.",
        ],
        after: "Over the first two you have no power. Over the third you do. This, says Samarthguru, is what Krishna tells Arjuna in the Gita: your right is to action. So the present deed is the most important of all.",
      },
      {
        h: "Good and bad karma",
        p: [
          "Vyasa put eighteen Puranas into one line: to help others is merit (Punya), to hurt others is sin (Paap). Merit brings happiness and ease, sin brings sorrow.",
          "What counts is the intention more than the outward act. To defend one's life or one's country is not the same as to torment someone or to take revenge.",
        ],
      },
      {
        h: "Not punishment, but a lesson",
        p: [
          "Samarthguru often tells the story of a boy who tied stones to a frog and a snake and laughed at their struggle. At night his master tied a stone to the boy's own back. In the morning the boy understood, and ran to set the animals free.",
          "The master did not punish him. He let him feel what he had done. In the same way hardship comes to develop us. If we learn from an event, it need not come again; if we do not, the lesson returns in another form.",
        ],
      },
      {
        h: "Actions that do not bind",
        p: ["An action binds when we claim it: I am the doer. Three kinds of action leave no bond:"],
        list: [
          "Action as a witness (Sakshi): done in remembrance of the soul. This is the way of knowledge.",
          "Action without a doer: the Divine acts, and I am only the instrument. This is the way of devotion.",
          "Action without craving for the fruit (Nishkam karma): done for the joy of doing it. This is the way of the yogi.",
        ],
      },
      {
        h: "How to become free of karmic bonds",
        steps: [
          "Learn from what happens, so that it need not repeat itself.",
          "Repent sincerely when you have done wrong, and do not do it again.",
          "Do not hurt anyone intentionally, and do not laugh at another's pain.",
          "When something hard happens, take it as an old account that has been settled.",
          "Trust that existence means well: what is against you today may turn out to be for you tomorrow.",
        ],
        after: "And practise Sumiran. As one match ends the darkness of a thousand years, says Samarthguru, so remembrance of the Divine dissolves the store of old karma.",
      },
    ],
    faq: [
      ["What are the three types of karma?", "Sanchit, the store of past deeds; Prarabdha, the part to be lived in this life; and Kriyaman, what we do now."],
      ["Is suffering a punishment for bad karma?", "No. Samarthguru prefers to see it as a lesson that helps us to grow. It is never a reason to look down on someone who suffers, but a reason to help."],
      ["Can karma be changed?", "Not what has already been done. But you are free in what you do now, and that shapes what comes."],
      ["What is Nishkam karma?", "Action without craving for its result. You act because the work itself is a joy, and accept whatever comes of it."],
    ],
    videos: [
      { id: "PGni39idQGo", title: "How do we receive the fruits of karma?", uploaded: "2022-03-25T07:30:04.000Z" },
      { id: "OpqXDkMHfow", title: "What do our past actions bring us?", uploaded: "2022-12-03T12:30:09.000Z" },
      { id: "SjMvkkQb95Y", title: "How karmic bonds form, and the way out of them", uploaded: "2021-03-11T01:30:05.000Z" },
    ],
    related: ["what-happens-after-death", "what-is-samadhi", "benefits-of-meditation"],
    updated: UPDATED,
  },
  {
    slug: "what-happens-after-death",
    section: "wisdom",
    title: "What Happens After Death? The Journey of the Soul",
    description:
      "Where does the soul go after death, and when is it born again? Samarthguru Siddharth Aulia on the spirit world, rebirth and how to lose the fear of death.",
    h1: "What happens after death?",
    answer:
      "Death is a pause, not an end. As Samarthguru Siddharth Aulia teaches, the soul leaves the body behind, returns to the spirit world, looks back on the life it has lived and, when the time is right, is born again to go on learning.",
    card: "The soul's journey, rebirth, and how meditation takes away the fear of death.",
    photo: "guideAfterDeath",
    photoAlt: "A seeker meditating beside the Ganga",
    thought: "The sun sets, and yet it has not ended.",
    sections: [
      {
        h: "What death is",
        p: [
          "Death is the final departure of the soul from the physical body. The body is made of earth, water, fire and air, and these four stay here. The soul goes on, clothed in the fifth element, ether. This subtle body is what we call the spirit.",
          "The sun sets, and yet it has not ended. In the same way we existed before birth and we exist after death. Krishna says of the soul in the Gita that weapons cannot cut it and fire cannot burn it.",
        ],
      },
      {
        h: "The first days",
        p: [
          "Many souls stay near their family for a while, says Samarthguru: about thirteen days, or up to forty if the attachment is strong. The rites of the thirteenth day bid the soul farewell on its journey.",
          "The departed can still perceive what is said about them. So speak of them with love, and remember what was good.",
        ],
      },
      {
        h: "In the spirit world",
        list: [
          "A spirit guide accompanies the soul to its place.",
          "The soul meets its elders and sees its whole life again, as in a film.",
          "What it intended to learn is compared with what it did.",
          "Before a new birth, the parents, the circumstances and the lessons of the next life are settled.",
        ],
        after: "Those who have found liberation do not have to return. Their home is Vaikuntha, the abode of the enlightened.",
      },
      {
        h: "When is the soul born again?",
        p: [
          "There is no fixed number of days. It depends on how far the soul has developed and on finding a suitable womb. Some return soon, others wait for a very long time. The soul enters the body of the child about ninety days after conception, he says.",
          "The next life follows from karma. This is not a punishment. What was not learned is offered again as a lesson.",
        ],
      },
      {
        h: "How to lose the fear of death",
        p: [
          "The saints call death a celebration. Kabir says that the death which the world fears fills his heart with joy.",
          "Every meditation is a rehearsal for death, says Samarthguru. In it you let go of the outer world and awaken to the inner sky, which does not die. Whoever has known this in life can leave the body in peace when the time comes, remembering the Master and listening to the inner sound of Omkar.",
          "He also gives practical advice: write down your last wishes in good time, so that no unfinished thought holds you back.",
        ],
      },
      {
        h: "When you are grieving",
        p: ["Let yourself mourn, and let others be with you. Sit in silence for a few minutes each day, remember the one who has gone with love and gratitude, and wish them a good journey."],
      },
    ],
    faq: [
      ["Where does the soul go after death?", "According to Samarthguru, it returns to the spirit world, where it rests, looks back on its life and prepares for the next one."],
      ["How many days after death does the soul take a new body?", "There is no fixed time. Some souls return soon, and others wait for years or much longer."],
      ["Why are rites held on the thirteenth day?", "Many souls are said to stay near the family until then. The rites bid them farewell on their journey."],
      ["Can I learn about my own past lives?", "Samarthguru Dhara offers a guided program for this, Mahajeevan Pragya. Sammohan Pragya comes before it."],
    ],
    caution: "This guide describes a spiritual teaching about death. If you are thinking of ending your life, or grief feels too heavy to carry, please talk to someone now. In India, Tele MANAS answers free of charge, day and night, at 14416.",
    videos: [
      { id: "GXkpDqbjIMQ", title: "What happens to the soul after death? (in English)", uploaded: "2024-08-14T16:38:56.000Z" },
      { id: "fAYF6Dva6Wo", title: "How long until the soul takes a new body?", uploaded: "2026-06-06T08:30:24.000Z" },
      { id: "2rafIu0LkSk", title: "How to leave the body with full awareness", uploaded: "2022-07-05T07:30:01.000Z" },
      { id: "H7xUUvtv0ww", title: "What is the science of rebirth?", uploaded: "2022-10-25T12:30:04.000Z" },
    ],
    related: ["what-is-karma", "what-is-samadhi", "how-to-meditate"],
    updated: UPDATED,
  },
];

/** The guides under /meditation/, and the ones under /wisdom/ that answer questions about life rather than practice. */
export const PRACTICE_GUIDES = MEDITATION_GUIDES.filter((g) => !g.section);
export const WISDOM_GUIDES = MEDITATION_GUIDES.filter((g) => g.section === "wisdom");

export const guidePath = (g: Pick<Guide, "slug" | "section">) => `/${g.section ?? "meditation"}/${g.slug}/`;
/** Every video on the page: the ones he leads a practice in, and the discourses. */
export const guideVideos = (g: Guide): GuideVideo[] => [...(g.practices?.map((p) => p.video) ?? []), ...g.videos];
