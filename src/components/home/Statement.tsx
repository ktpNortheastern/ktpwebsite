"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIsomorphicLayoutEffect } from "@/lib/useIsomorphicLayoutEffect";
import GridBackground from "@/components/ui/GridBackground";

gsap.registerPlugin(ScrollTrigger);

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const WORDS = "We are the first professional, co-ed technology fraternity in the country".split(" ");
const DISTANCE_PER_WORD = 90;

function randomWord(length: number): string {
  return Array.from(
    { length },
    () => SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)],
  ).join("");
}

/**
 * A single scroll-scrubbed pass rather than a timed decode followed by a
 * separate highlight pass (the previous version) — that read as two
 * distinct effects back to back. Each word starts as scrambled noise at low
 * opacity; continued scroll both unscrambles it and brightens it, left to
 * right, one word at a time, so decoding and highlighting happen together
 * as the same motion.
 */
export default function Statement() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wordRefs = useRef<HTMLSpanElement[]>([]);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const wordEls = wordRefs.current;
    if (!section || !heading || !wordEls.length) return;

    const showSentence = () =>
      wordEls.forEach((el, i) => {
        el.textContent = WORDS[i];
        el.style.opacity = "1";
      });

    const mm = gsap.matchMedia();

    // Phones and reduced motion: the sentence is readable from the start.
    // A pinned scrub on a phone held the page still for ~1,170px of thumb
    // scrolling while showing random letters, so phones just get a single
    // fade-in the first time the sentence scrolls into view.
    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      showSentence();
      gsap.from(heading, {
        autoAlpha: 0,
        y: 16,
        duration: 0.9,
        ease: "expo.out",
        scrollTrigger: { trigger: section, start: "top 75%", once: true },
      });
    });
    mm.add("(prefers-reduced-motion: reduce)", showSentence);

    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const placeholders = WORDS.map((w) => randomWord(w.length));

      // Every word's state is derived from progress on every update, so a
      // fast flick or a snap jump that skips intermediate progress values
      // can never leave a word stuck scrambled.
      const render = (progress: number) => {
        const activeIndex = progress >= 1 ? wordEls.length : Math.floor(progress * wordEls.length);
        wordEls.forEach((el, i) => {
          if (i < activeIndex) {
            el.textContent = WORDS[i];
            el.style.opacity = "1";
          } else if (i === activeIndex) {
            // Only the word under the scrub flickers; words not yet
            // reached hold one static placeholder instead of all
            // flickering at once.
            el.textContent = randomWord(WORDS[i].length);
            el.style.opacity = "0.6";
          } else {
            el.textContent = placeholders[i];
            el.style.opacity = "0.25";
          }
        });
      };

      render(0);
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${wordEls.length * DISTANCE_PER_WORD}`,
        pin: true,
        scrub: 0.3,
        onUpdate: (self) => render(self.progress),
        onLeave: () => render(1),
      });

      return showSentence;
    });

    return () => mm.revert();
  }, []);

  // Scale the phone heading so the longest word fits between the gutters.
  return (
    <section
      ref={sectionRef}
      id="statement"
      data-snap-section
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-navy px-6 max-md:[--text-5xl:min(3rem,12vw)] md:h-screen md:px-[100px]"
    >
      <GridBackground
        tone="light"
        className="[mask-image:linear-gradient(to_bottom,transparent,black_45%)]"
      />
      {/* The animated word spans are hidden from assistive tech; the
          heading's label always carries the real sentence.
          The section is pinned, so it can't grow past one screen. On short
          screens the type shrinks instead. Below xl the sentence wraps onto
          more lines, so it shrinks sooner there. */}
      <h2
        ref={headingRef}
        aria-label={WORDS.join(" ")}
        className="max-w-5xl text-center font-mono text-5xl font-bold leading-tight text-white md:text-[min(100px,13.1svh)] md:leading-none xl:text-[min(100px,15.4svh)]">
        {WORDS.reduce<ReactNode[]>((acc, word, i) => {
          acc.push(
            <span
              key={i}
              aria-hidden
              ref={(el) => {
                if (el) wordRefs.current[i] = el;
              }}
            >
              {word}
            </span>,
          );
          if (i < WORDS.length - 1) acc.push(" ");
          return acc;
        }, [])}
      </h2>
    </section>
  );
}
