/**
 * Sharper search titles for Insight articles whose WordPress (Rank Math) title was too long for
 * Google (~60 characters), had a "- Global"/"- India" tag on the end, or a typo. Each keeps the
 * saint's name first and the phrase people search for (life, teachings, biography).
 */
export const GURU_TITLES: Record<string, string> = {
  "bio-life-and-teachings-of-paramahansa-yogananda": "Paramahansa Yogananda: Life and Teachings",
  "guru-arjun-dev-ji-life-teachingsand-the-legacy-of-sikh-sacrifice": "Guru Arjun Dev Ji: Life, Teachings & Legacy of Sacrifice",
  "ramakrishna-paramahamsa-the-divine-madman-who-redefined-spirituality": "Ramakrishna Paramahamsa: The Divine Madman of Spirituality",
  "saint-bakhna-das-from-passionate-musician-to-devoted-disciple-of-dadu-sahib": "Saint Bakhna Das: Musician to Disciple of Dadu Sahib",
  "saint-malukdas-life-teachings-miracles-and-legacy-of-the-great-bhakti-saint": "Saint Malukdas: Life, Teachings, Miracles & Legacy",
  "saint-rajab-sahib-life-teachings-history-and-legacy-of-dadu-dayals-beloved-disciple": "Saint Rajab Sahib: Life & Teachings of Dadu's Disciple",
  "saint-shah-hussain-the-sufi-mystic-kafi-poet-and-spiritual-guide-of-madho-lal": "Saint Shah Hussain: Sufi Mystic, Kafi Poet & Guide",
  "saint-tulsidas-full-biography-literary-works-devotion-to-lord-ram": "Saint Tulsidas: Biography, Works & Devotion to Lord Ram",
  "sant-dadu-dayal-life-teachings-and-the-path-of-love-and-surti": "Sant Dadu Dayal: Life, Teachings & the Path of Love",
  "sant-sundardas-ji-biography-life-guru-dadu-dayal-spiritual-teachings": "Sant Sundardas Ji: Biography, Guru Dadu Dayal & Teachings",
  "the-life-and-teachings-of-adi-shankaracharya": "Adi Shankaracharya: Life and Teachings",
  "sant-dharamdas-the-eternal-flame-of-devotion-and-spiritual-wisdom": "Sant Dharamdas: The Eternal Flame of Devotion",
  "saint-namdev-life-teachings-and-spiritual-legacy-in-the-bhakti-movement": "Saint Namdev: Life, Teachings and Spiritual Legacy",
};

/**
 * The same for the festival articles: Rank Math titles over ~60 characters, shortened so Google
 * shows them whole, keeping the festival's name first and the year where the article is dated.
 */
export const FESTIVAL_TITLES: Record<string, string> = {
  "ganesh-chaturthi-2026-significance-spiritual-meaning-rituals-and-the-wisdom-of-lord-ganesha": "Ganesh Chaturthi 2026: Significance, Rituals & Meaning",
  "ugadi-2026-date-meaning-rituals-significance-greetings": "Ugadi 2026: Date, Meaning, Rituals & Ugadi Wishes",
  "holi-2026-date-meaning-traditions-celebration-guide": "Holi 2026: Date, Meaning & Why We Celebrate It",
  "maha-shivaratri-the-ultimate-guide-to-the-great-night-of-shiva": "Maha Shivaratri 2026: Date, Significance & Rituals",
  "celebrate-saraswathi-puja-ritualssignificance-and-traditions": "Saraswathi Puja 2026: Date, Rituals & Significance",
  "bhai-dooj-the-festival-celebrating-the-eternal-bond-between-brothers-and-sisters": "Bhai Dooj: Festival of the Brother and Sister Bond",
  "chitragupta-and-the-dwitiya-vrat-story-significance-and-how-to-observe": "Chitragupta & the Dwitiya Vrat: Story, Ritual & Meaning",
  "lord-dhanvantari-jayanti-2025-the-divine-healer-and-the-origin-of-dhanteras": "Dhanvantari Jayanti: The Divine Healer and Dhanteras",
  "anant-chaturdashi-2025-date-puja-muhurat-rituals-vrat-katha": "Anant Chaturdashi: Puja Muhurat, Rituals & Vrat Katha",
  "how-to-celebrate-radha-ashtami-radha-ashtami-vrat-katha": "How to Celebrate Radha Ashtami & the Vrat Katha",
  "rishi-panchami-vrat-katha-stories-of-respect-repentance-and-liberation": "Rishi Panchami Vrat Katha: Respect, Repentance, Liberation",
  "significance-importance-and-few-facts-of-krishna-janmashtami": "Krishna Janmashtami 2026: Significance & Meaning",
  "devshayani-ekadashi-its-significance-story-behind-it-and-how-to-observe-it": "Devshayani Ekadashi: Significance, Story & How to Observe",
  "the-truth-behind-naga-panchami-stories-beliefs-science-and-mysteries-of-nagas": "Naga Panchami: Stories, Beliefs, Science and Mysteries",
  "guru-purnima-why-and-when-it-is-celebrated-across-faiths-and-nations": "Guru Purnima: Why and When It Is Celebrated",
  "vat-savitri-puja-2025-significance-rituals-and-observed-date": "Vat Savitri Puja: Significance, Rituals and Date",
  "akshaya-tritiya-the-eternal-festival-of-prosperity-and-spiritual-abundance": "Akshaya Tritiya: Festival of Prosperity and Abundance",
  "celebrating-ram-navami-devotion-rituals-and-cultural-significance": "Ram Navami: Devotion, Rituals and Cultural Significance",
};

/**
 * Search descriptions for articles whose Rank Math description was too short to be a useful
 * snippet (a lone quote or a greeting). Each says what the article covers in 120-160 characters.
 */
export const ARTICLE_DESCRIPTIONS: Record<string, string> = {
  "saint-tulsidas-full-biography-literary-works-devotion-to-lord-ram":
    "The life of Goswami Tulsidas, author of the Ramcharitmanas: his birth and childhood, his works and his lifelong devotion to Lord Ram.",
  "sharad-purnima-celebration-vrat-and-divine-story":
    "Sharad Purnima (Kojagari Purnima): its date, the vrat and its rituals, the divine story behind it and why the full moon night is so sacred.",
};
