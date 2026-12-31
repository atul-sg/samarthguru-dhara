"use client";

import { useContext, useMemo } from "react";
import { usePathname } from "next/navigation";
import { langOf } from "./config";
import { LiveTextsContext } from "./LiveTexts";
import { makeLocalize, type Localize } from "./localize";
import { makeTranslate } from "./translate";
import ui from "./hi/ui.json";

const hindi = makeLocalize(makeTranslate(ui));
const english: Localize = (node) => node;

export const useLang = () => langOf(usePathname());

/**
 * For "use client" components: `const L = useLocalize(); return L(<div>…</div>)`.
 * Their texts come from hi/ui.json, the small dictionary that is sent to the browser, and the live texts of the
 * calendar and the CRM in their props from LiveTexts, which hindiPage adds.
 */
export function useLocalize(): Localize {
  const isHindi = useLang() === "hi";
  const texts = useContext(LiveTextsContext);
  return useMemo(() => (!isHindi ? english : texts ? makeLocalize(makeTranslate(ui, texts)) : hindi), [isHindi, texts]);
}

/** Texts to search in, as they are and as the page shows them, so that a search in Hindi finds them too. */
export const bothWays = (L: Localize, texts: (string | null | undefined)[]) =>
  texts.flatMap((s) => (s ? [s, L(s)] : [])).join("\n").toLowerCase();
