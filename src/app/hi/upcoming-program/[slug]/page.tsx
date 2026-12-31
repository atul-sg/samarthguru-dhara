import type { Metadata } from "next";
import Page, { generateMetadata as english } from "@/app/upcoming-program/[slug]/page";
import { hindiMeta, hindiPage, hindiPlain } from "@/i18n/server";
import { getProgramByCode } from "@/lib/cal";
import { codeFromSlug } from "@/lib/format";
import { snippet } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 900;

export async function generateMetadata(props: Props): Promise<Metadata> {
  // The English description is cut to length, so its Hindi is made from the whole text.
  const [found, data] = await Promise.all([english(props), getProgramByCode(codeFromSlug((await props.params).slug))]);
  const text = await hindiPlain(data?.info?.description?.html || "");
  const meta = hindiMeta(found);
  if (!text) return meta;
  const description = snippet(text);
  return { ...meta, description, openGraph: { ...meta.openGraph, description }, twitter: { ...meta.twitter, description } };
}

export default hindiPage(Page);
