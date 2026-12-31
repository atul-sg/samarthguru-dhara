/** Keeps only simple formatting tags from descriptions that come from the calendar API. */
export function cleanHtml(html: string): string {
  return String(html || "")
    .replace(/<\s*(script|style|iframe|object|embed|form)[\s\S]*?<\/\s*\1\s*>/gi, "")
    .replace(/<(?!\/?(p|br|b|strong|i|em|ul|ol|li|h3|h4|span|a)\b)[^>]*>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "");
}

/** The characters behind the entities a description uses, for looking its text up. */
export const plainText = (text: string) =>
  text.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;|&[lr]squo;|’/g, "'").replace(/&quot;|&[lr]dquo;/g, '"').replace(/&[mn]dash;/g, "–");
