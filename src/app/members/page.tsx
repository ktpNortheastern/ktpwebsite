import type { Metadata } from "next";
import { getCollection } from "@/lib/content";
import MembersView, { type ClassEntry, type MemberEntry } from "@/components/members/MembersView";

export const metadata: Metadata = {
  title: "Members | KTP Northeastern",
};

// Executive Board keeps a manually-curated order (its own `order` field,
// set per member in the CMS) — every other class sorts by last name
// automatically instead, so editors never have to hand-order a pledge
// class.
const MANUAL_ORDER_SLUG = "executive-board";

// "Jr"/"III" etc. aren't last names — strip a trailing generational suffix
// before taking the final word as the sort key. Doesn't attempt to handle
// multi-word surnames/particles (e.g. "de Verbigier", "Von Kirchbach") any
// more precisely than "last word" — good enough for alphabetizing a roster,
// not a general name-parsing library.
const NAME_SUFFIXES = new Set(["jr", "jr.", "sr", "sr.", "ii", "iii", "iv", "v"]);

function lastNameKey(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length > 1 && NAME_SUFFIXES.has(parts[parts.length - 1].toLowerCase())) {
    parts.pop();
  }
  return (parts[parts.length - 1] ?? fullName).toLowerCase();
}

// Co-officers share one Executive Board card when they have a photo
// together: e-board members with the same role (ignoring case and spaces)
// collapse into the first of them in `order`, which carries the rest in
// `coMembers`. Without a co-officer photo they keep separate cards, since a
// shared card would have no photo that shows both of them.
function groupCoOfficers(bucket: MemberEntry[]): MemberEntry[] {
  const groups = new Map<string, MemberEntry[]>();
  for (const member of bucket) {
    const key = member.role?.trim().toLowerCase();
    if (key) groups.set(key, [...(groups.get(key) ?? []), member]);
  }
  const absorbed = new Set<MemberEntry>();
  const result: MemberEntry[] = [];
  for (const member of bucket) {
    if (absorbed.has(member)) continue;
    const key = member.role?.trim().toLowerCase();
    const group = key ? (groups.get(key) ?? []) : [];
    const coPhoto = group.find((m) => m.coPhoto)?.coPhoto;
    if (group.length > 1 && coPhoto) {
      const [, ...rest] = group;
      rest.forEach((m) => absorbed.add(m));
      result.push({ ...member, coPhoto, coMembers: rest });
    } else {
      result.push(member);
    }
  }
  return result;
}

export default function MembersPage() {
  const classes = getCollection<Omit<ClassEntry, "slug">>("classes");
  const members = getCollection<Omit<MemberEntry, "slug">>("members");

  // Alumni is a status, not a class — it doesn't affect where a member is
  // placed. Every member renders under their real, permanent `class`
  // (Gamma, Delta, Executive Board, etc.) regardless of status; there's no
  // separate "Alumni" grouping/section at all.
  const membersByClass: Record<string, MemberEntry[]> = {};
  for (const cls of classes) membersByClass[cls.slug] = [];

  for (const member of members) {
    (membersByClass[member.class] ??= []).push(member);

    // E-board members also appear in their pledge class, so a class shows
    // everyone who pledged with it. There they look like any other member:
    // the copy drops `role` (the e-board title belongs to the Executive Board
    // section) and `pledgeClass` (the section heading already names the class).
    if (member.class === MANUAL_ORDER_SLUG && member.pledgeClass) {
      (membersByClass[member.pledgeClass] ??= []).push({
        ...member,
        role: undefined,
        pledgeClass: undefined,
      });
    }
  }

  for (const [slug, bucket] of Object.entries(membersByClass)) {
    if (slug === MANUAL_ORDER_SLUG) {
      bucket.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
      membersByClass[slug] = groupCoOfficers(bucket);
    } else {
      bucket.sort((a, b) => lastNameKey(a.name).localeCompare(lastNameKey(b.name)));
    }
  }

  return (
    <section className="relative isolate min-h-screen bg-[#fafafa] pt-[var(--nav-h)]">
      <MembersView classes={classes} membersByClass={membersByClass} />
    </section>
  );
}
