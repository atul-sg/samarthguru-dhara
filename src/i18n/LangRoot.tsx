"use client";

import { useEffect, type ReactNode } from "react";
import { useLang } from "./client";

/** Marks everything on a Hindi page as Hindi, for fonts, screen readers and search engines. */
export default function LangRoot({ children }: { children: ReactNode }) {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return <div lang={lang}>{children}</div>;
}
