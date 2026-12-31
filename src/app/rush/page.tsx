import type { Metadata } from "next";
import { getCollection } from "@/lib/content";
import type { RushEvent } from "@/components/rush/RushEventCard";
import RushTimeline from "@/components/rush/RushTimeline";

export const metadata: Metadata = {
  title: "Rush | KTP Northeastern",
};

export default function RushPage() {
  const events = getCollection<RushEvent>("rush-events");
  return <RushTimeline events={events} />;
}
