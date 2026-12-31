import type { Metadata } from "next";
import RushTimeline from "@/components/rush/RushTimeline";

export const metadata: Metadata = {
  title: "Rush | KTP Northeastern",
};

export default function RushPage() {
  // Keep the schedule unpublished until the rush chairs confirm the events.
  return <RushTimeline events={[]} />;
}
