import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import ProgramsView from "@/components/programs/ProgramsView";

export const metadata: Metadata = pageMeta("/offline-programs/");
export const revalidate = 900;

export default function Page() {
  return (
    <ProgramsView
      mode="Residential"
      eyebrow="Retreats at the ashrams"
      title="Meditation retreats at our ashrams"
      lead="Residential retreats at Samarthguru Dham, Murthal, Anand Dham, Madhopur, Sahajanand Dham, Karma and centres across India: three days away from your routine, with sessions, satsang, sattvic food and silence."
    />
  );
}
