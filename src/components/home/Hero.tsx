"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import photo from "../../../public/images/homepage.png";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCursor } from "@/components/motion/CustomCursor";
import HeroPhotoGrid from "@/components/home/HeroPhotoGrid";
import { scramble } from "@/components/motion/ScrambleText";
import { useIsomorphicLayoutEffect } from "@/lib/useIsomorphicLayoutEffect";

export default function Hero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const photoImgRef = useRef<HTMLImageElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLParagraphElement>(null);
  const { setState } = useCursor();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom top",
      onEnter: () => setState("small"),
      onLeaveBack: () => setState("default"),
      onLeave: () => setState("default"),
    });

    return () => trigger.kill();
  }, [setState]);

  // Load-in sequence: the tagline lines settle first, then the scroll
  // hint — this is the "home page text" half of the requested "hero
  // text first, then NavBar" ordering. NavBar's own wordmark/header
  // intro (in NavBar.tsx) runs on a fixed delay tuned to start after
  // this timeline is done, since the two components don't share state.
  //
  // The hint isn't a hover affordance — it's a self-playing idle
  // indicator (like most "scroll to explore" cues), bobbing continuously
  // once it's settled in, and fading away as soon as the user actually
  // starts scrolling (reversing if they scroll back up to the very top).
  useIsomorphicLayoutEffect(() => {
    const tagline = taglineRef.current;
    const hint = scrollHintRef.current;
    const section = sectionRef.current;
    if (!tagline || !hint || !section) return;

    const lines = Array.from(tagline.children);
    let bobTween: gsap.core.Tween | undefined;

    const tl = gsap.timeline({ delay: 0.15 });
    tl.set(lines, { autoAlpha: 0, y: 16 })
      .set(hint, { autoAlpha: 0 })
      .to(lines, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.15 })
      // Scramble-decodes each tagline line right after its own fade/slide-up
      // settles — on top of, not instead of, that reveal. Each line keeps
      // its own real text as the scramble's target string.
      .call(() => {
        lines.forEach((line) => scramble(line as HTMLElement, line.textContent ?? ""));
      })
      .to(hint, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, "+=0.1")
      .call(() => scramble(hint, hint.textContent ?? ""))
      .call(() => {
        // Started only once the reveal tween above is done with `y` on
        // this element — running both at once would have them fighting
        // over the same transform property.
        bobTween = gsap.to(hint, { y: -6, duration: 1, ease: "sine.inOut", repeat: -1, yoyo: true });
      });

    // onEnterBack, not onLeaveBack: this trigger starts at "top top" —
    // the very top of the page — so leaving it backward would require
    // scrolling to a negative scroll position, which never happens.
    // onEnterBack (scrolling back up into this 80px zone from below) is
    // the reachable equivalent of "back near the top" here.
    const fadeTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "+=80",
      onEnter: () => {
        bobTween?.pause();
        gsap.to(hint, { autoAlpha: 0, duration: 0.3, ease: "power1.out" });
      },
      onEnterBack: () => {
        gsap.to(hint, { autoAlpha: 1, duration: 0.3, ease: "power1.out" });
        bobTween?.resume();
      },
    });

    return () => {
      tl.kill();
      bobTween?.kill();
      fadeTrigger.kill();
    };
  }, []);

  return (
    // svh on upright phones: h-screen runs behind the browser's bottom bar, which
    // hid the scroll hint. Sideways there is too little height to spare.
    <section
      ref={sectionRef}
      data-snap-section
      className="relative flex h-screen max-md:portrait:h-svh flex-col overflow-hidden bg-navy pt-[var(--nav-h)]"
    >
      {/* No spacer here — the photo starts immediately below the header,
          and NavBar's fixed wordmark overlay sits directly on top of it
          (no reserved navy region in between). data-hero-photo: NavBar
          reads this element's live rect to know whether the wordmark is
          still actually over the photo right now, rather than guessing
          from a fixed scroll-timeline fraction. */}
      <div
        data-hero-photo
        ref={photoRef}
        className="relative flex flex-1 flex-col overflow-hidden lg:pt-[calc(var(--wordmark-fs)+1rem)] after:h-32 after:min-h-14 md:after:h-40 max-lg:landscape:after:h-14 lg:after:h-[clamp(3.5rem,25vh-4rem,10rem)]"
      >
        {/* A 3:2 photo covering the area below the 68px navbar needs
            at least 1.5 times that area's height in source width. */}
        <Image
          ref={photoImgRef}
          src={photo}
          alt=""
          fill
          sizes="(max-width: 767px) and (orientation: portrait) max(100vw, 150svh - 102px), max(100vw, 150vh - 102px)"
          priority
          className="object-cover object-[50%_45%] max-md:portrait:object-[54%_50%] max-lg:landscape:object-[50%_75%]"
        />
        <HeroPhotoGrid containerRef={photoRef} imgRef={photoImgRef} />
        <div className="absolute inset-0 bg-linear-to-b from-black/50 via-black/15 to-black/60" />

        {/* Reserve room for the desktop wordmark. The space below can
            shrink down to the height needed for the scroll hint. */}
        <div
          ref={taglineRef}
          className="relative mt-auto flex shrink-0 flex-col gap-0.5 px-6 font-mono text-base leading-none font-bold text-white md:px-[60px] md:text-[30px]"
        >
          <p>omega chapter @ northeastern university</p>
          <p>the premier technology fraternity in the nation</p>
        </div>

        <p
          ref={scrollHintRef}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap will-change-transform font-mono text-sm font-bold text-white"
        >
          vv scroll down to learn more vv
        </p>
      </div>
    </section>
  );
}
