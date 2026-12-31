import type { Metadata } from "next";
import { getCollection } from "@/lib/content";
import RushTimeline from "@/components/rush/RushTimeline";
import type { RushEvent } from "@/components/rush/RushEventCard";

export const metadata: Metadata = {
  title: "Rush | KTP Northeastern",
};

export default function RushPage() {
  // Keep past events as examples without advertising last semester's logistics.
  const events = getCollection<RushEvent>("rush-events").map(
    ({ slug, title, description }) => ({ slug, title, description })
  );

  return <RushTimeline events={events} />;
}
