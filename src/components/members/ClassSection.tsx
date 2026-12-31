import MemberCard from "@/components/members/MemberCard";
import type { MemberEntry } from "@/components/members/MembersView";

type ClassSectionProps = {
  index: number;
  slug: string;
  name: string;
  members: MemberEntry[];
  expanded: boolean;
  onToggle: () => void;
};

// Only the empty cells that finish the last row depend on the column count.
const fillers = [
  { cols: 2, visibility: "sm:hidden" },
  { cols: 3, visibility: "hidden sm:block lg:hidden" },
  { cols: 4, visibility: "hidden lg:block xl:hidden" },
  { cols: 5, visibility: "hidden xl:block" },
];
export default function ClassSection({
  index,
  slug,
  name,
  members,
  expanded,
  onToggle,
}: ClassSectionProps) {
  return (
    <section id={slug} className="relative mb-9 px-4 md:px-16">
      {/* The container edge is its own masked layer rather than a border on
          the section: the linear-gradient mask leaves the top rule and its
          rounded corners at full strength and dissolves the side rules on the
          way down, so there's no bottom edge to close the box off. Same
          mask-image idiom the dot-grid overlays use (gallery/page.tsx).
          The fade runs a fixed 140px rather than a percentage so a collapsed
          class and an expanded one dissolve over the same distance instead of
          in proportion to their very different heights. The white/60 fill
          shares that same mask, so the card's tint dissolves at the same
          edge as its border instead of ending in a hard rectangle. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-2 inset-y-0 rounded-t-[32px] border border-black/15 bg-white/60 [mask-image:linear-gradient(to_bottom,black,transparent_140px)] md:inset-x-4"
      />
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        // Without the "+" the mock leaves nothing to mark the row as
        // clickable, and the custom cursor rules out a pointer shape — so the
        // whole row dims slightly on hover.
        className={`flex w-full items-baseline gap-8 py-10 text-left font-mono font-bold text-black transition-opacity duration-200 hover:opacity-60 md:pt-[76px] ${
          expanded ? "md:pb-10" : "md:pb-[76px]"
        }`}
      >
        <span>{String(index).padStart(2, "0")}.</span>
        <span className="text-xl">{name}</span>
      </button>

      {expanded &&
        (members.length === 0 ? (
          <p className="pb-6 font-mono text-sm text-black/40">
            No members listed yet — check back soon.
          </p>
        ) : (
          <div className="mb-6 grid grid-cols-2 border-t border-l border-black/20 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {members.map((member, i) => (
              <MemberCard
                key={member.slug}
                index={i}
                name={member.name}
                photo={member.photo}
                major={member.major}
                classYear={member.classYear}
                role={member.role}
                pledgeClass={member.pledgeClass}
                linkedin={member.linkedin}
                email={member.email}
              />
            ))}
            {fillers.map(({ cols, visibility }) => {
              const remainder = members.length % cols;
              if (!remainder) return null;
              return Array.from({ length: cols - remainder }, (_, i) => (
                <div
                  key={`${cols}-${i}`}
                  aria-hidden
                  className={`aspect-[232/303] border-r border-b border-black/20 ${visibility}`}
                />
              ));
            })}
          </div>
        ))}
    </section>
  );
}
