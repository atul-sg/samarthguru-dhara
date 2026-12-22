import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import FamiliesView from "@/components/FamiliesView";

export const metadata: Metadata = pageMeta("/relationship-and-parenting/");
export const revalidate = 900;

export default function Page() {
  return <FamiliesView initial="family" crumb="Relationship & parenting" />;
}
