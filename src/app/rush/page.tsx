import type { Metadata } from "next";
import { getCollection } from "@/lib/content";
import type { RushEvent } from "@/components/rush/RushEventCard";
import RushTimeline from "@/components/rush/RushTimeline";

export const metadata: Metadata = {
  title: "Rush | KTP Northeastern",
};

export default function RushPage() {
  const events = getCollection<RushEvent>("rush-events");
  // Read at build time. Without a sheet, the button opens the Google Form.
  const formReady = Boolean(process.env.RUSH_SCRIPT_URL && process.env.RUSH_SCRIPT_SECRET);

  return <RushTimeline events={events} formReady={formReady} />;
}
