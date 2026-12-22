"use client";

import { usePathname } from "next/navigation";
import { langOf } from "./config";
import { makeLocalize, type Localize } from "./localize";
import { makeTranslate } from "./translate";
import ui from "./hi/ui.json";

const hindi = makeLocalize(makeTranslate(ui));
const english: Localize = (node) => node;

export const useLang = () => langOf(usePathname());

/**
 * For "use client" components: `const L = useLocalize(); return L(<div>…</div>)`.
 * Their texts come from hi/ui.json, the small dictionary that is sent to the browser.
 */
export const useLocalize = (): Localize => (useLang() === "hi" ? hindi : english);
