/** Keeps only simple formatting tags from descriptions that come from the calendar API. */
export function cleanHtml(html: string): string {
  return String(html || "")
    .replace(/<\s*(script|style|iframe|object|embed|form)[\s\S]*?<\/\s*\1\s*>/gi, "")
    .replace(/<(?!\/?(p|br|b|strong|i|em|ul|ol|li|h3|h4|span|a)\b)[^>]*>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "");
}
