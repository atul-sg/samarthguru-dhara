"use client";

import { createContext, type ReactNode } from "react";

/** The Hindi of texts from the calendar and the CRM for the "use client" components inside, which only have hi/ui.json. */
export const LiveTextsContext = createContext<Record<string, string> | null>(null);

export default function LiveTexts({ texts, children }: { texts: Record<string, string>; children: ReactNode }) {
  return <LiveTextsContext.Provider value={texts}>{children}</LiveTextsContext.Provider>;
}
