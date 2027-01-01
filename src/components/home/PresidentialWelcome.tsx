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
  const paragraphs = letter
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="presidential-welcome"
      data-snap-section
      data-snap-through
      className="grid min-h-screen place-content-center justify-items-center gap-8 bg-navy px-6 pt-[100px] pb-16 md:px-16 lg:px-[100px] min-[1200px]:grid-cols-[380px_minmax(0,622px)] xl:gap-16"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo}
        alt={photoAlt}
        style={{ objectPosition: photoPosition || "50% 50%" }}
        className="aspect-5/4 w-full max-w-[480px] object-cover min-[1200px]:aspect-auto min-[1200px]:h-full"
      />
      <div className="w-full max-w-[622px]">
        <ScrambleText
          as="h2"
          text="Presidential Welcome"
          className="font-mono text-2xl font-bold text-white"
        />
        <div className="mt-3 flex flex-col gap-4 font-sans text-base leading-relaxed text-white/80 min-[1200px]:gap-2.5 min-[1200px]:text-[15px] min-[1200px]:leading-[22px]">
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
