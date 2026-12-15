"use client";

import { useCallback, useState } from "react";
import { GREEK_LETTERS } from "@/components/members/MemberCard";
import type { MemberEntry } from "@/components/members/MembersView";
import PlaceholderImage from "@/components/ui/PlaceholderImage";

type CoOfficerCardProps = {
  index: number;
  role?: string;
  photo: string;
  people: MemberEntry[];
};

/**
 * One Executive Board card for officers who share a role, using their photo
 * together. Same frame as MemberCard (role on top, photo, names over a navy
 * gradient), but it only names the officers. Their majors, years and links
 * stay on their own cards in their pledge class sections.
 */
export default function CoOfficerCard({ index, role, photo, people }: CoOfficerCardProps) {
  const [photoFailed, setPhotoFailed] = useState(false);
  // Same pre-hydration check as MemberCard: onError alone misses a photo
  // that failed before React attached the handler.
  const checkAlreadyFailed = useCallback((img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth === 0) setPhotoFailed(true);
  }, []);
  const names = people.map((p) => p.name.trim());

  return (
    <figure className="relative flex aspect-[232/303] flex-col gap-3 border-r border-b border-black/20 p-3 transition-colors duration-200 hover:border-black">
      {/* "Co-" marks the shared role, e.g. Co-President, Co-VP Technical
          Development. The CMS keeps the plain role on each officer, since
          matching roles is what groups them onto this card. */}
      {role && (
        <p className="line-clamp-2 shrink-0 text-center font-sans text-sm leading-tight font-medium uppercase text-black sm:truncate sm:text-base">
          Co-{role.trim()}
        </p>
      )}

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {photoFailed ? (
          <PlaceholderImage n={index + 1} className="absolute inset-0 h-full w-full max-sm:items-start max-sm:pt-6" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={checkAlreadyFailed}
            src={photo}
            alt={names.join(" and ")}
            onError={() => setPhotoFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-navy/0 to-navy/20" />
      </div>

      <div className="absolute inset-x-3 bottom-2 flex flex-col bg-gradient-to-t from-navy from-30% to-transparent px-2 pt-10 pb-2">
        <figcaption className="flex flex-col gap-0.5 font-sans text-base leading-tight font-medium text-white">
          {people.map((p) => {
            const greek = p.pledgeClass ? GREEK_LETTERS[p.pledgeClass] : undefined;
            return (
              <span key={p.slug} className="line-clamp-2 sm:truncate">
                {p.name.trim()}
                {greek ? ` ${greek}` : ""}
              </span>
            );
          })}
        </figcaption>
      </div>
    </figure>
  );
}
