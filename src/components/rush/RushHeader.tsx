import { RUSH_FORM_URL } from "@/lib/rush";
import RushForm, { RushFormLabel, rushButtonClass } from "./RushForm";

// Plain and static. RushTimeline now pins its WHOLE section (both this
// header and the schedule beside it) as one block for the scrub-driven
// reveal — see RushScheduleTrack — so this doesn't need its own
// ScrollTrigger pin the way it did when the schedule was a tall
// free-scrolling column next to it: once the section is pinned, this
// column is already staying in place for free, along with everything
// else in it.
export default function RushHeader({ formReady }: { formReady: boolean }) {
  return (
    <div className="flex w-fit flex-col gap-2 text-black">
      <h1 className="font-sans text-[min(1.5rem,4.8vw)] font-bold md:text-[30px] lg:text-[min(2.2vw,30px)]">
        (&nbsp;&nbsp;&nbsp;&nbsp;SPRING 2027 RUSH SCHEDULE&nbsp;&nbsp;&nbsp;&nbsp;)
      </h1>
      <p className="max-w-sm font-sans text-base font-medium text-balance">
        Application details, event times, and locations coming soon.
      </p>
      {formReady ? (
        <RushForm />
      ) : (
        <a href={RUSH_FORM_URL} target="_blank" rel="noopener noreferrer" className={rushButtonClass}>
          <RushFormLabel />
        </a>
      )}
    </div>
  );
}
