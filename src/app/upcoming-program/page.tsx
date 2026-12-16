import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import ProgramsView from "@/components/programs/ProgramsView";

export const metadata: Metadata = pageMeta("/upcoming-program/");
export const revalidate = 900;

export default function Page() {
  return <ProgramsView />;
}
