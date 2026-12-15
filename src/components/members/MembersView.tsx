"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ClassFilterDropdown from "@/components/members/ClassFilterDropdown";
import ClassSection from "@/components/members/ClassSection";
import CreationHandAscii from "@/components/ui/CreationHandAscii";

export type ClassEntry = {
  slug: string;
  name: string;
  order?: number;
};

export type MemberEntry = {
  slug: string;
  name: string;
  photo?: string;
  major: string;
  classYear: string;
  class: string;
  status: string;
  role?: string;
  // Executive Board only — their original pledge class (e.g. "beta"),
  // since e-board members are grouped under Executive Board rather than
  // their pledge class. Shown as a small Greek-letter badge.
  pledgeClass?: string;
  linkedin?: string;
  email?: string;
  order?: number;
  // Executive Board only: a photo of this officer with their co-officers
  // (the e-board members with the same role). When set, they share one card.
  coPhoto?: string;
  // Filled in by the members page, not the CMS: the other officers sharing
  // this one's card. Present only on the first officer of a shared card.
  coMembers?: MemberEntry[];
};

type MembersViewProps = {
  classes: ClassEntry[];
  membersByClass: Record<string, MemberEntry[]>;
};

export default function MembersView({ classes, membersByClass }: MembersViewProps) {
  // Which class the dropdown last jumped to — its own label and picked row
  // show it, and it's deliberately not tied to `expanded`: collapsing that
  // class by hand doesn't mean you were never there.
  const [selected, setSelected] = useState("");
  // Every class open on arrival — the whole roster is the point of the page,
  // and the headings stay clickable to collapse the ones you're done with.
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(classes.map((c) => [c.slug, true])),
  );
  // A ref parked for the effect below rather than a scroll inside the click
  // handler: the jump has to happen after React commits the expansion, since
  // opening the section moves everything under it.
  const pendingScroll = useRef<string | null>(null);

  function handlePick(slug: string) {
    setSelected(slug);
    setExpanded((prev) => ({ ...prev, [slug]: true }));
    pendingScroll.current = slug;
  }

  // Keyed on `expanded` so it runs on the commit that opened the section.
  // Toggling a heading open by hand leaves the ref empty and scrolls nothing.
  useEffect(() => {
    const slug = pendingScroll.current;
    if (!slug) return;
    pendingScroll.current = null;

    const target = document.getElementById(slug);
    if (!target) return;

    // The fixed navbar would otherwise cover the heading we just jumped to.
    const navH =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;

    // On desktop ScrollSmoother owns scrolling — the wrapper is fixed and the
    // content is transformed, so scrollIntoView/window.scrollTo do nothing
    // there and the jump has to go through the smoother. Below md it never
    // initializes (see SnapScrollContainer) and native scrolling applies.
    const smoother = ScrollSmoother.get();
    if (smoother) {
      // The section just changed height; refresh so the smoother measures the
      // new geometry before resolving the target's offset.
      ScrollTrigger.refresh();
      smoother.scrollTo(target, true, `top ${navH}px`);
      return;
    }
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - navH,
      behavior: "smooth",
    });
  }, [expanded]);

  return (
    <>
      {/* The intro copy lives here rather than in the server page component
          because the mock puts the class filter inside this text column. */}
      {/* pb-44 (not pb-6) reserves room below the row for the class dropdown's
          own opened list (7 rows ≈ 188px) so it doesn't overlap the first
          class section's heading underneath when clicked open. */}
      <div className="relative flex items-start gap-6 px-6 pt-3 pb-44 md:px-[130px] md:pt-[42px]">
        <div className="max-w-[440px]">
          {/* Steps down below sm because the padded parens make this string
              wide enough to force horizontal page overflow at 375px. */}
          <p className="font-sans text-lg leading-none font-bold text-black sm:text-2xl md:text-[30px]">
            (&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;MEET OUR BROTHERS&nbsp;&nbsp;&nbsp;&nbsp;)
          </p>
          <p className="mt-10 font-sans text-base text-black">
            Our members are shaping technology as engineers, designers, product thinkers,
            founders, and operators building at the edge of what&apos;s possible. Kappa Theta
            Pi is a collective of people who don&apos;t wait for opportunity.
          </p>
          <p className="mt-2 font-sans text-base text-black">
            The best way to predict your future is to invent it. Build with us.
          </p>
          <div className="mt-6">
            <ClassFilterDropdown classes={classes} value={selected} onSelect={handlePick} />
          </div>
        </div>
        {/* Decorative art filling the empty right half of the intro, as in the
            mock. lg+ only: below that it collides with the copy.
            Absolute so its height never pushes the class sections down. */}
        <CreationHandAscii
          label=""
          className="pointer-events-none absolute top-[42px] right-[10vw] hidden w-[clamp(220px,22vw,340px)] text-neutral-500 select-none lg:block"
        />
      </div>

      {classes.map((cls, index) => (
        <ClassSection
          key={cls.slug}
          index={index}
          slug={cls.slug}
          name={cls.name}
          members={membersByClass[cls.slug] ?? []}
          expanded={Boolean(expanded[cls.slug])}
          onToggle={() => setExpanded((prev) => ({ ...prev, [cls.slug]: !prev[cls.slug] }))}
        />
      ))}
    </>
  );
}
