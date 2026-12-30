"use client";

import { useEffect, useState, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RushEvent } from "@/components/rush/RushEventCard";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

type SectionRef = RefObject<HTMLElement | null>;
type RowRefs = RefObject<(HTMLElement | null)[]>;

// Desktop only: how far you scroll while a card holds still, then how far
// the next card takes to slide in.
const REST_PX = 300;
const MOVE_PX = 220;

export const scheduleDistance = (count: number) => count * REST_PX + (count - 1) * MOVE_PX;

/** 0 is the first event at rest, 0.5 is halfway to the second, and so on. */
export function schedulePosition(scrolled: number, count: number) {
  // Whole pixels, so the cards and the Next bar can't round a tiny decimal
  // difference to two different events at the exact halfway point.
  const scrolledPx = Math.round(scrolled);
  const index = Math.floor(scrolledPx / (REST_PX + MOVE_PX));
  const intoMove = scrolledPx - index * (REST_PX + MOVE_PX) - REST_PX;
  return Math.min(count - 1, index + gsap.utils.clamp(0, 1, intoMove / MOVE_PX));
}

/** The middle of an event's rest zone, so there is slack either way. */
export const restPx = (index: number) => index * (REST_PX + MOVE_PX) + REST_PX / 2;

// Only desktop pins the section. Phones and tablets have no pin.
const findPin = (section: HTMLElement | null) =>
  ScrollTrigger.getAll().find((t) => t.trigger === section && t.pin);

/** The event on screen and its card's height. Null until measured. */
export function useActiveEvent(sectionRef: SectionRef, rowRefs: RowRefs, count: number) {
  const [active, setActive] = useState<{ index: number; cardHeight: number } | null>(null);

  useEffect(() => {
    if (count === 0) return;

    function measure() {
      const rows = rowRefs.current;
      const pin = findPin(sectionRef.current);
      let index = 0;
      if (pin) {
        index = Math.round(schedulePosition(pin.progress * (pin.end - pin.start), count));
      } else {
        rows.forEach((row, i) => {
          if (row && row.getBoundingClientRect().top < window.innerHeight * 0.45) index = i;
        });
      }
      const cardHeight = rows[index]?.querySelector<HTMLElement>(".group")?.offsetHeight ?? 0;
      setActive((prev) =>
        prev?.index === index && prev.cardHeight === cardHeight ? prev : { index, cardHeight },
      );
    }

    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: measure, onRefresh: measure });
    // Capture, so it runs before ScrollSmoother handles the same event.
    const input = { capture: true, passive: true };
    window.addEventListener("wheel", takeOverScroll, input);
    window.addEventListener("touchstart", takeOverScroll, input);
    return () => {
      st.kill();
      window.removeEventListener("wheel", takeOverScroll, input);
      window.removeEventListener("touchstart", takeOverScroll, input);
    };
  }, [sectionRef, rowRefs, count]);

  return active;
}

// The jump in progress. Kept because GSAP can't find a keyframes animation
// by its target, so killTweensOf() would leave it running.
let jump: gsap.core.Tween | undefined;

/**
 * Hands scrolling back to the user when they start to scroll. After a jump or
 * a snap, ScrollSmoother takes the next scroll for the animation's own and
 * ignores it. Running its own update once uses that up. Don't pause and
 * resume it instead: that drops steps from a quick burst of scrolling.
 */
function takeOverScroll() {
  const smoother = ScrollSmoother.get();
  if (!smoother) return;
  jump?.kill();
  (smoother.scrollTrigger.animation as gsap.core.Tween).vars.onUpdate?.();
}

export function jumpToEvent(sectionRef: SectionRef, rowRefs: RowRefs, index: number) {
  const row = rowRefs.current[index];
  if (!row) return;
  const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smoother = ScrollSmoother.get();
  const pin = findPin(sectionRef.current);
  if (!smoother) {
    row.scrollIntoView({ behavior: animate ? "smooth" : "auto", block: "start" });
    return;
  }

  // Animates scrollTop, not smoother.scrollTo(), which moves the page but
  // leaves the cards behind on a second jump.
  jump?.kill();
  const target = pin ? pin.start + restPx(index) : smoother.offset(row, "top 92px");
  if (!animate) {
    smoother.scrollTop(target);
  } else if (!pin) {
    jump = gsap.to(smoother, { scrollTop: target, duration: 0.6, ease: "power2.inOut" });
  } else {
    // Most of the time goes to the part where the card is seen moving. The
    // rest zones on either side pass quickly, since nothing moves in them.
    const slideEnd = target - REST_PX / 2;
    const from = smoother.scrollTop();
    const resting = Number.isInteger(schedulePosition(from - pin.start, index + 1));
    jump = gsap.to(smoother, {
      keyframes: [
        {
          scrollTop: Math.max(from, slideEnd - MOVE_PX),
          // Longer if a card is still coming in, so a double tap doesn't flash.
          duration: resting ? 0.1 : 0.45,
          ease: "none",
        },
        { scrollTop: slideEnd, duration: 0.88, ease: "sine.inOut" },
        { scrollTop: target, duration: 0.22, ease: "none" },
      ],
    });
  }
}

type RushNextUpProps = {
  events: RushEvent[];
  next: number;
  onJump: (index: number) => void;
  // Set on desktop, where one bar sits under the current card and the next
  // card slides over it. Without it, the bar is part of the phone and tablet
  // list, in the gap after a card.
  top?: number;
};

export default function RushNextUp({ events, next, onJump, top }: RushNextUpProps) {
  const layout =
    top === undefined
      ? "-my-2 flex min-h-12 flex-wrap gap-y-1 border-[#2e5b99]/70 bg-[#fafafa] px-4 py-2 shadow-md sm:flex-nowrap lg:hidden"
      : "absolute inset-x-0 hidden border-dashed border-[#2e5b99]/50 px-9 py-3 transition-colors hover:bg-[#2e5b99]/10 lg:flex";
  return (
    <button
      type="button"
      onClick={() => onJump(next)}
      style={{ top }}
      className={`items-center gap-x-3 border font-mono text-sm uppercase ${layout}`}
    >
      <span className="flex items-center gap-1.5 font-bold text-[#2e5b99]">
        Next
        <span aria-hidden className="h-3.5 w-1.5 bg-[#2e5b99] motion-safe:animate-pulse" />
      </span>
      {/* Phones are too narrow for one line, so the title gets its own. */}
      <span className="order-last w-full text-left font-bold text-navy sm:order-none sm:w-auto sm:min-w-0 sm:flex-1 sm:truncate">
        {String(next + 1).padStart(2, "0")} {events[next].title}
      </span>
      <span className="ml-auto shrink-0 text-navy/70">{events.length - next} more ↓</span>
    </button>
  );
}
