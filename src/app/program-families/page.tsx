import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import FamiliesView from "@/components/FamiliesView";

export const metadata: Metadata = pageMeta("/program-families/");

export default function FamiliesPage() {
  return <FamiliesView />;
}
