import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import ProgramsView from "@/components/programs/ProgramsView";

export const metadata: Metadata = pageMeta("/online-meditation-programs/");
export const revalidate = 900;

export default function Page() {
  return (
    <ProgramsView
      mode="Online"
      eyebrow="Learn from home"
      title="Online meditation programs"
      lead="Live online programs over Zoom, guided by acharyas of Samarthguru Dhara: two sessions a day, from wherever you are."
    />
  );
}
