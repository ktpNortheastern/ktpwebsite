import type { RushEvent } from "@/components/rush/RushEventCard";

type ClockTime = { hours: number; minutes: number };

const CLOCK = String.raw`(1[0-2]|0?[1-9])(?::([0-5]\d))?\s*([ap])?`;
const TIME = new RegExp(`^${CLOCK}(?:\\s*(?:-|–|—|to)\\s*${CLOCK})?$`);

const toClock = (hour: string, minutes = "0", half: string): ClockTime => ({
  hours: (Number(hour) % 12) + (half === "p" ? 12 : 0),
  minutes: Number(minutes),
});
const inMinutes = (t: ClockTime) => t.hours * 60 + t.minutes;

/**
 * Reads CMS times like "7 - 8:30 PM", "11 AM to 1 PM" or "6:30 PM". Returns
 * null for anything unclear, so nobody gets an event at the wrong time.
 */
export function parseEventTime(time: string): { start: ClockTime; end?: ClockTime } | null {
  const text = time.trim().toLowerCase().replace(/\s*([ap])\.?m\b\.?/g, "$1");
  const match = TIME.exec(text);
  if (!match) return null;
  const [, startHour, startMinutes, startHalf, endHour, endMinutes, endHalf] = match;

  if (!endHour) return startHalf ? { start: toClock(startHour, startMinutes, startHalf) } : null;
  if (!endHalf) return null;

  const end = toClock(endHour, endMinutes, endHalf);
  // "7 - 8:30 PM" starts in the evening and "11 - 1 PM" in the morning, so a
  // start without AM or PM can be either. Over 8 hours is more likely a typo.
  const start = (startHalf ? [startHalf] : [endHalf, "a"])
    .map((half) => toClock(startHour, startMinutes, half))
    .find((t) => inMinutes(t) < inMinutes(end));
  if (!start || (!startHalf && inMinutes(end) - inMinutes(start) > 8 * 60)) return null;
  return { start, end };
}

export const eventPlace = (location: string) => `${location}, Northeastern University`;

const newYorkHour = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  hourCycle: "h23",
});

// New York is 4 hours behind UTC in summer and 5 in winter. The right one is
// whichever gives back the hour we started from.
function toUtc(day: Date, { hours, minutes }: ClockTime) {
  const [summer, winter] = [4, 5].map(
    (behind) =>
      new Date(
        Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hours + behind, minutes),
      ),
  );
  const date = Number(newYorkHour.format(summer)) === hours ? summer : winter;
  return date.toISOString().replace(/[-:]|\.\d+/g, "");
}

type PublicEvent = RushEvent & Required<Pick<RushEvent, "date" | "time" | "location">>;

/** Only events with a public date, time and place show buttons on their card. */
export function hasEventActions(event: RushEvent): event is PublicEvent {
  return Boolean(!event.inviteOnly && event.date && event.time && event.location);
}

/**
 * A link that opens Google Calendar with the event filled in, or null if the
 * event has no clear time or runs over several days, since one time can't say
 * when each day starts and ends.
 */
export function googleCalendarUrl(event: PublicEvent): string | null {
  const { title, description, date, endDate, time, location } = event;
  if (endDate) return null;
  const when = parseEventTime(time);
  // CMS dates are plain days like 2027-01-13, which JavaScript reads as
  // midnight UTC, so the UTC day is the event's day.
  const day = new Date(date);
  if (!when || Number.isNaN(day.getTime())) return null;

  // Google needs an end. Without one the event ends when it starts, instead
  // of a made-up length.
  const dates = `${toUtc(day, when.start)}/${toUtc(day, when.end ?? when.start)}`;
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(`KTP ${title}`)}` +
    `&dates=${dates}` +
    "&ctz=America/New_York" +
    (description ? `&details=${encodeURIComponent(description)}` : "") +
    `&location=${encodeURIComponent(eventPlace(location))}`
  );
}
