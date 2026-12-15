/**
 * The e-board title above a card's photo. It wraps onto as many lines as it
 * needs instead of cutting off with "…", and always reserves two lines of
 * height, so short and two-line titles in a row start their photos at the
 * same place.
 */
export default function RoleTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[2lh] shrink-0 items-center justify-center font-sans text-sm leading-tight font-medium uppercase text-black sm:text-base">
      <p className="text-center">{children}</p>
    </div>
  );
}

/**
 * The title for officers sharing a role: "President" becomes "Co-Presidents"
 * and "VP Technical Development" becomes "Co-VPs of Technical Development".
 * Only the first word is made plural, since that's the title itself; the rest
 * says what it's for.
 */
export function sharedRoleTitle(role: string): string {
  const [first, ...rest] = role.trim().split(/\s+/);
  const plural = /s$/i.test(first) ? first : `${first}s`;
  if (rest.length === 0) return `Co-${plural}`;
  const remainder = rest.join(" ");
  return /^of\b/i.test(remainder) ? `Co-${plural} ${remainder}` : `Co-${plural} of ${remainder}`;
}
