import "server-only";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/seo";
import { makeLocalize } from "./localize";
import { makeTranslate } from "./translate";
import content from "./hi/content.json";
import ui from "./hi/ui.json";

const t = makeTranslate(ui, content);
const localize = makeLocalize(t, SITE_URL);

/** The Hindi version of a page of this site; see src/app/hi. */
export function hindiPage<P extends object>(Page: (props: P) => ReactNode | Promise<ReactNode>) {
  return async function HindiPage(props: P) {
    return localize(await Page(props));
  };
}

/** The page's title, description and share card in Hindi, with its own canonical address. */
export function hindiMeta(meta: Metadata): Metadata {
  const path = typeof meta.alternates?.canonical === "string" ? meta.alternates.canonical : null;
  if (!path) return meta;
  const title = t(typeof meta.title === "string" ? meta.title : ((meta.title as { absolute?: string })?.absolute ?? ""));
  const description = t(meta.description ?? "");
  const images = [meta.openGraph?.images ?? []].flat().map((i) => (typeof i === "object" && "alt" in i && i.alt ? { ...i, alt: t(i.alt) } : i));
  return {
    ...meta,
    title: { absolute: title },
    description,
    alternates: { ...meta.alternates, canonical: `/hi${path}` },
    openGraph: { ...meta.openGraph, title, description, url: `/hi${path}`, locale: "hi_IN", images },
    twitter: { ...meta.twitter, title, description },
  };
}
