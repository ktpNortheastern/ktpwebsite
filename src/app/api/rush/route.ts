import { phonePattern, years } from "@/lib/rush";

type Entry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  year: string;
  major: string;
  questions: string;
  website: string;
};

function valid(entry: Entry) {
  return entry?.website === "" &&
    years.includes(entry.year) &&
    typeof entry.phone === "string" && entry.phone.length <= 30 &&
    (entry.phone === "" || new RegExp("^" + phonePattern + "$").test(entry.phone)) &&
    typeof entry.major === "string" && entry.major.trim() !== "" && entry.major.length <= 120 &&
    typeof entry.questions === "string" && entry.questions.length <= 500 &&
    typeof entry.id === "string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(entry.id) &&
    typeof entry.name === "string" && entry.name.trim() !== "" && entry.name.length <= 100 &&
    typeof entry.email === "string" && entry.email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email);
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }

  let entry: Entry;
  try {
    entry = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!valid(entry)) return new Response(null, { status: 400 });

  const url = process.env.RUSH_SCRIPT_URL;
  const secret = process.env.RUSH_SCRIPT_SECRET;
  if (!url || !secret) return new Response(null, { status: 503 });

  const { id, name, email, phone, year, major, questions } = entry;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, id, name: name.trim(), email, phone, year, major: major.trim(), questions }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) {
      const result = await response.json();
      if (result?.saved === true && result.id === id) {
        return Response.json({ saved: true, id });
      }
    }
    return new Response(null, { status: 502 });
  } catch (error) {
    // The upstream error can contain the private script URL.
    const timeout = error instanceof Error && error.name === "TimeoutError";
    return new Response(null, { status: timeout ? 504 : 502 });
  }
}
