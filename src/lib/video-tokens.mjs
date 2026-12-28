/**
 * How the video search splits text into words. Used by scripts/build-video-index.mjs and src/lib/video-search.ts,
 * so an index is only right for the version of this file it was built with.
 */
const STOP =
  "a an the is are was were be been being am do does did to of in on at by for with from and or but if then so as it its this that these those i you he she we they me him her us them my your his our their what which who whom how why when where can could will would shall should may might must not no yes there here have has had just very also into about than too up out all any some one get got say said says know like go going come let make " +
  "है हैं था थी थे हो होता होती होते का की के को में से पर ने और या तो भी ही कि यह वह ये वे इस उस जो क्या कैसे क्यों कब कहाँ कहां एक नहीं कर करना करें करते करता रहा रहे रही गया गई गए हुआ हुई हुए अपने अपना अपनी जी मैं हम आप तुम वो इसका उसका लिए साथ बहुत कुछ कोई सब अब जब तब फिर " +
  "kya hai hain kaise kare karen ka ki ke ko mein se par aur kyon kyu ho samarthguru siddharth aulia osho oshodhara समर्थगुरु सिद्धार्थ औलिया";

/** @param {string} s */
const norm = (s) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f\u093c\u200c\u200d]/g, "")
    .replace(/\u0901/g, "\u0902")
    .replace(/[\u2019']/g, "");

const STOP_WORDS = new Set(STOP.split(/\s+/).map(norm));

/** @param {string} w */
const stem = (w) => (!/^[a-z]+$/.test(w) || w.length < 5 ? w : w.replace(/(ations?|ings?|ed|ies|es|s)$/, "").replace(/(.)\1$/, "$1") || w);

/** @param {string} s @returns {string[]} */
export const tokens = (s) => (norm(s).match(/[\p{L}\p{M}\p{N}]+/gu) || []).filter((w) => w.length > 1 && !STOP_WORDS.has(w)).map(stem);

/** Which terms-<n> file holds a word. @param {string} term @param {number} shards @returns {number} */
export function shardOf(term, shards) {
  let h = 2166136261;
  for (const c of term) h = Math.imul(h ^ (c.codePointAt(0) ?? 0), 16777619);
  return (h >>> 0) % shards;
}
