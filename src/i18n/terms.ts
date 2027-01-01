/**
 * The site's own words: how each must read in Hindi, most of them chosen by the owner (2026-12-25). Claude gets
 * them as a glossary, its Hindi is checked for them, and a text where one is missing is asked for again with that word already in Hindi.
 */
export const TERMS: [RegExp, string][] = [
  [/\bCosmic Bliss Retreat\b/g, "ब्रह्मांडीय आनंद शिविर"],
  [/\b[Dd]ivine [Ss]ound\b/g, "दिव्य नाद"],
  [/\b[Ss]elf[- ][Rr]eali[sz]ation\b/g, "आत्मज्ञान"],
  [/\b(?:[Mm]indfulness|[Aa]wareness)\b/g, "सजगता"],
  [/\b[Aa]wakening\b/g, "जागरण"],
  [/\b(?:[Ww]isdom|[Pp]ragya)\b/g, "प्रज्ञा"],
  [/\b(?:Sadguru|Satguru)\b/g, "सद्गुरु"],
  [/\bSamarthguru\b/g, "समर्थगुरु"],
  [/\bOshodhara\b/g, "ओशोधारा"],
  [/\bGlobal Spiritual Revolution\b/g, "विश्व आत्म क्रांति"],
  [/\bDhyan Kendras?\b/g, "ध्यान केंद्र"],
  [/\b[Ee]nlightenment\b/g, "संबोधि"],
  [/\bEnlightened Master\b/g, "संबुद्ध सद्गुरु"],
  [/\bSumiran\b/g, "सुमिरन"],
  [/\b(?:[Ss]adh?ana|[Ss]adhna)\b/g, "साधना"],
  [/\b[Rr]etreats?\b/g, "शिविर"],
  [/\b[Ll]evels?\b/g, "तल"],
  [/\b(?:[Cc]ontributions?(?= (?:is|for|amount|depends|of|receipt|when)\b)|(?<=[Tt]he |[Yy]our |[Ss]uggested )contribution)\b/g, "सहयोग राशि"],
];

/** Other spellings and synonyms of those words, which need no second asking. */
export const SPELLINGS: [RegExp, RegExp, string][] = [
  [/Oshodhara/, /ओशोधरा|शोधधारा|ओशोध(?![\u0900-\u097F])/g, "ओशोधारा"],
  [/Samarthguru/i, /समर्थ गुरु/g, "समर्थगुरु"],
  [/Guru Dhara/i, /गुरु ?धरा/g, "गुरु धारा"],
  [/mindfulness|awareness/i, /जागरूकता/g, "सजगता"],
  [/awakening/i, /जागृति/g, "जागरण"],
  [/Sumiran/, /सुमीरण/g, "सुमिरन"],
  [/\bSp(?:l|ecial)?\b/, /स्पेशल/g, "विशेष"],
];

/** Short forms in the program names and addresses, which would otherwise be spelled out letter by letter. */
export const SHORT_FORMS: [RegExp, string][] = [
  [/\bSpl?\b\.?/g, "Special"],
  [/\bWE\b/g, "Women Empowerment"],
  [/\bYE\b/g, "Youth Empowerment"],
  [/\bEmp\b/g, "Empowerment"],
  [/\bBD\b/g, "Birthday"],
  [/\bMed\b/g, "Meditation"],
  [/\bAct\b/g, "Activation"],
  [/\bQuant\b/g, "Quantum"],
  [/\bAwak\b/g, "Awakening"],
  [/\bSamm\b/g, "Sammohan"],
  [/\bAust\b/g, "Australia"],
  [/\bRt\b/g, "Right"],
  [/\bCorp\b/g, "Corporate"],
  // Addresses
  [/\bopp\b\.?/gi, "opposite"],
  [/\bnr\b\.?/gi, "near"],
  [/\bsama?rth ?guru ?dh?ara\b/gi, "Samarthguru Dhara"],
  [/\bguru dh?ara\b/gi, "Guru Dhara"],
];
