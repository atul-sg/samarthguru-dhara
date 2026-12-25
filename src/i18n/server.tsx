import "server-only";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cleanHtml, plainText } from "@/lib/sanitize";
import { SITE_URL } from "@/lib/seo";
import { makeLocalize } from "./localize";
import LiveTexts from "./LiveTexts";
import { liveReady, liveTextsIn, translate as t } from "./live";

const localize = makeLocalize(t, {
  siteUrl: SITE_URL,
  ready: liveReady,
  forBrowser: (el) => {
    const texts = liveTextsIn({ ...el.props, children: null });
    return texts ? <LiveTexts key={el.key} texts={texts}>{el}</LiveTexts> : el;
  },
});

/** The Hindi version of a page of this site; see src/app/hi. */
export function hindiPage<P extends object>(Page: (props: P) => ReactNode | Promise<ReactNode>) {
  return async function HindiPage(props: P) {
    const page = await Page(props);
    await liveReady();
    return localize(page);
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

/** A formatted text of the calendar as plain Hindi, or null while a part of it is still in English. */
export async function hindiPlain(html: string): Promise<string | null> {
  await liveReady();
  const parts = cleanHtml(html).split(/<[^>]*>/).map((s) => plainText(s).trim()).filter(Boolean);
  const out = parts.map(t);
  return out.length && out.every((s, i) => s !== parts[i] || !/[A-Za-z]/.test(s)) ? out.join(" ") : null;
}
