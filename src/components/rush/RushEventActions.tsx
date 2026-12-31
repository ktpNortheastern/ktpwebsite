"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RushEvent } from "@/components/rush/RushEventCard";
import { eventPlace, googleCalendarUrl } from "@/lib/eventCalendar";

gsap.registerPlugin(ScrollTrigger);

const BUTTON =
  "inline-flex min-h-11 items-center rounded-sm border border-[#2e5b99] px-3 font-mono text-xs font-bold tracking-wide whitespace-nowrap uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy lg:min-h-9";

/** Calendar and map links for an event with a public date, time and place. */
export default function RushEventActions({ event }: { event: RushEvent }) {
  const ref = useRef<HTMLDivElement>(null);
  const { title, inviteOnly, date, time, location } = event;
  const show = !inviteOnly && date && time && location;

  // On desktop the cards are stacked, so most of them are out of sight or
  // under another card. `inert` keeps their links from being clicked or
  // reached with Tab. A link is live when its card is in place at the top of
  // the stack and no later card overlaps it.
  useEffect(() => {
    const actions = ref.current;
    const own = actions?.closest("[data-rush-card]");
    const section = actions?.closest("section");
    if (!actions || !own || !section) return;

    function update() {
      const cards = [...section!.querySelectorAll("[data-rush-card]")];
      const top = (el: Element) => el.getBoundingClientRect().top;
      const stacked = window.matchMedia("(min-width: 1024px)").matches;
      const inPlace = Math.abs(top(own!) - top(cards[0])) < 1;
      const bottom = actions!.getBoundingClientRect().bottom;
      const covered = cards.slice(cards.indexOf(own!) + 1).some((card) => top(card) < bottom);
      actions!.inert = stacked && (!inPlace || covered);
      // Cards are see-through, so a covered blue button would smear the text.
      actions!.style.opacity = stacked && covered ? "0" : "";
    }

    // A frame later, once the schedule has moved its cards. A waiting check
    // is kept, not restarted, or it would never run during a long scroll.
    let frame = 0;
    const queue = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: queue, onRefresh: queue });
    queue();
    return () => {
      cancelAnimationFrame(frame);
      st.kill();
    };
  }, []);

  if (!show) return null;

  const calendar = googleCalendarUrl(event);
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(eventPlace(location))}`;
  return (
    <div ref={ref} className="mt-1 flex w-full flex-wrap gap-2 transition-opacity duration-200 motion-reduce:transition-none">
      {/* Left out when the time is unclear, rather than saving a wrong one. */}
      {calendar && (
        <a
          href={calendar}
          target="_blank"
          rel="noopener noreferrer"
          className={`${BUTTON} bg-[#2e5b99] text-white hover:bg-navy`}
        >
          + Add to calendar<span className="sr-only">: {title}, opens in a new tab</span>
        </a>
      )}
      <a
        href={map}
        target="_blank"
        rel="noopener noreferrer"
        className={`${BUTTON} text-[#2e5b99] hover:bg-[#2e5b99]/10`}
      >
        Directions ↗<span className="sr-only"> to {title}, opens in a new tab</span>
      </a>
    </div>
  );
}
