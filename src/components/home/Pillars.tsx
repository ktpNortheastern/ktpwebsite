import ScrambleText from "@/components/motion/ScrambleText";

const PILLARS = [
  {
    title: "Academic Support",
    body:
      "Kappa Theta Pi brothers strive to foster academic growth and excellence for each other. We provide a supportive network filled with some of the brightest tech minds at the university that members can always rely on for help in classes and extracurricular activities.",
    image: "/images/uploads/gallery-33-zoom.jpg",
  },
  {
    title: "Alumni Connections",
    body:
      "Our alumni are spread out across the world and work on cutting-edge technologies. They work at a plethora of companies — from tech companies like Microsoft, Amazon, Facebook, Apple, and Google, to startups, consulting firms, financial technology firms, and more!",
    image: "/images/uploads/img-96.jpg",
  },
  {
    title: "Professional Development",
    body:
      "Through events like interview training, resume building, one-on-one mentorship, private company recruiting, and more, KTP aims to prepare members for success in any technology-related career. We take pride in developing the tech leaders of the future.",
    image: "/images/uploads/gallery-05.jpg",
  },
  {
    title: "Technical Advancement",
    body:
      "We provide members numerous opportunities to enhance their current technical skills, as well as learn new ones. Whether it be participation in one of our various project teams or attending a technical workshop, we make it easy for our members to expand their expertise.",
    image: "/images/uploads/gallery-19.jpg",
  },
  {
    title: "Social Growth",
    body:
      "The people you meet in Kappa Theta Pi will go on to be some of your closest friends throughout college and beyond. We host a variety of exclusive social events throughout the semester through which our members can bond, some of which include formal, retreat, and apple picking.",
    image: "/images/uploads/gallery-51.jpg",
  },
];

export default function Pillars() {
  return (
    <section
      id="pillars"
      data-snap-section
      className="flex min-h-screen flex-col justify-center bg-navy px-6 py-16 md:px-16 lg:pr-[100px] lg:pl-[160px]"
    >
      <div className="mx-auto w-full max-w-[1120px]">
        <ScrambleText as="h2" text="Our Pillars" className="font-mono text-4xl font-bold text-white" />
        <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-10">
          {PILLARS.map((pillar, i) => (
            <div
              key={pillar.title}
              className="w-full border-t border-white/20 pt-6 md:w-[calc((100%-2rem)/2)] xl:w-[calc((100%-4rem)/3)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pillar.image} alt="" className="aspect-3/2 w-full object-cover" />
              <p className="mt-6 font-mono text-sm text-white/60">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-sans text-lg font-medium text-white">{pillar.title}</h3>
              <p className="mt-3 font-mono text-sm leading-relaxed text-white/75">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
