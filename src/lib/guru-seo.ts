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
