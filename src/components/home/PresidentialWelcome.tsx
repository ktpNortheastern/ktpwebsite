import ScrambleText from "@/components/motion/ScrambleText";

// Edited in the CMS under Home Page > Presidential Welcome.
export type PresidentialWelcomeContent = {
  photo: string;
  photoAlt: string;
  photoPosition?: string;
  letter: string;
};

export default function PresidentialWelcome({
  photo,
  photoAlt,
  photoPosition,
  letter,
}: PresidentialWelcomeContent) {
  // Each blank line in the letter starts a new paragraph. Rendering them as
  // separate <p>s with a tight gap, instead of one pre-line block with blank
  // lines, keeps the full letter within one screen.
  const paragraphs = letter
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="presidential-welcome"
      data-snap-section
      className="flex min-h-screen flex-col items-center justify-center gap-10 overflow-hidden bg-navy px-6 py-16 pt-[100px] md:h-screen md:flex-row md:items-stretch md:gap-16 md:px-[100px] md:py-10 md:pt-[100px]"
    >
      {/* items-stretch on the row makes the photo match the letter's
          rendered height. text-sm and leading-snug keep the letter within a
          1080p screen. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo}
        alt={photoAlt}
        style={{ objectPosition: photoPosition || "50% 50%" }}
        className="h-[260px] w-full shrink-0 object-cover md:h-auto md:w-[380px]"
      />
      <div className="md:max-w-[622px]">
        <ScrambleText
          as="h2"
          text="Presidential Welcome"
          className="font-mono text-2xl font-bold text-white"
        />
        <div className="mt-3 flex flex-col gap-2 font-sans text-sm leading-snug text-white/80">
          {paragraphs.map((paragraph, i) => (
            // pre-line keeps single line breaks, like the sign-off's.
            <p key={i} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
