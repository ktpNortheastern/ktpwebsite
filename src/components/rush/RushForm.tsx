"use client";

import { useRef, useState, type FormEvent } from "react";
import { phonePattern, years } from "@/lib/rush";

type Status = "idle" | "sending" | "retrying" | "failed" | "invalid" | "saved";

export default function RushForm({ fallback }: { fallback: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const submissionId = useRef("");
  const [status, setStatus] = useState<Status>("idle");
  const busy = status === "sending" || status === "retrying";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    submissionId.current ||= crypto.randomUUID();
    const id = submissionId.current;
    const body = JSON.stringify({ ...Object.fromEntries(fields), id });
    setStatus("sending");

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch("/api/rush", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          signal: AbortSignal.timeout(12000),
        });
        if (response.status === 400) return setStatus("invalid");
        if (!response.ok) throw new Error("Write failed");
        const result = await response.json();
        if (result.saved !== true || result.id !== id) throw new Error("Unconfirmed write");
        return setStatus("saved");
      } catch {
        if (attempt === 1) return setStatus("failed");
        setStatus("retrying");
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="group relative mt-2 overflow-hidden bg-navy px-3 py-1.5 font-mono text-base text-white"
      >
        <span className="block transition-transform duration-300 group-hover:-translate-y-full">Apply Now</span>
        <span aria-hidden className="absolute inset-0 flex translate-y-full items-center justify-center transition-transform duration-300 group-hover:translate-y-0">Apply Now</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="rush-title"
        className="cursor-auto! m-auto max-h-[90dvh] w-[min(520px,92vw)] overflow-y-auto overscroll-contain border border-navy bg-[#fafafa] p-6 text-navy backdrop:bg-navy/60 sm:p-10 [&_*]:cursor-auto! [&_button]:cursor-pointer! [&_input]:cursor-text! [&_a]:cursor-pointer!"
      >
        <div className="flex items-center justify-between border-b border-navy/25 pb-4">
          <p className="font-mono text-xs tracking-widest uppercase">KΘΠ / Fall 2026</p>
          <button type="button" aria-label="Close form" className="-m-2 p-2 text-2xl leading-none" onClick={() => dialog.current?.close()}>×</button>
        </div>
        <h2 id="rush-title" className="mt-4 text-3xl font-bold">Rush interest form</h2>
        {status === "saved" ? (
          <p role="status" className="mt-4">Thanks! The rush chairs received your response.</p>
        ) : (
          <form onSubmit={submit} onChange={() => {
            submissionId.current = "";
            setStatus("idle");
          }}>
            <p className="mt-2 text-sm">Share your details with the rush chairs.</p>
            <fieldset disabled={busy} className="mt-4 space-y-3">
              <label className="block font-medium">
                Full name
                <input name="name" autoComplete="name" required maxLength={100} pattern=".*\S.*"
                  className="mt-1 block w-full border border-navy/50 bg-white p-3 font-normal focus:outline-[#2e5b99]" />
              </label>
              <label className="block font-medium">
                Email address
                <input name="email" type="email" autoComplete="email" required maxLength={254} pattern=".+@.+\..+"
                  className="mt-1 block w-full border border-navy/50 bg-white p-3 font-normal focus:outline-[#2e5b99]" />
              </label>
              <label className="block font-medium">
                Phone number <span className="text-sm font-normal">(optional)</span>
                <input name="phone" type="tel" autoComplete="tel" maxLength={30}
                  pattern={phonePattern}
                  title="Enter 7 to 15 digits, including the country code if needed."
                  className="mt-1 block w-full border border-navy/50 bg-white p-3 font-normal focus:outline-[#2e5b99]" />
              </label>
              <div className="grid grid-cols-[2fr_3fr] gap-3">
                <label className="font-medium">
                  Year
                  <select name="year" required defaultValue=""
                    className="mt-1 block w-full cursor-pointer! border border-navy/50 bg-white p-3 font-normal focus:outline-[#2e5b99]">
                    <option value="" disabled>Select</option>
                    {years.map((year) => <option key={year}>{year}</option>)}
                  </select>
                </label>
                <label className="min-w-0 font-medium">
                  Major
                  <input name="major" required maxLength={120} pattern=".*\S.*"
                    className="mt-1 block w-full border border-navy/50 bg-white p-3 font-normal focus:outline-[#2e5b99]" />
                </label>
              </div>
              <label className="block font-medium">
                Questions <span className="text-sm font-normal">(optional)</span>
                <textarea name="questions" rows={2} maxLength={500}
                  className="mt-1 block w-full cursor-text! border border-navy/50 bg-white p-3 font-normal focus:outline-[#2e5b99]" />
              </label>
              <input hidden name="website" tabIndex={-1} autoComplete="off" />
              <button className="flex w-full items-center justify-between bg-navy px-4 py-3 font-mono text-white hover:bg-[#2e5b99] disabled:opacity-70">
                {busy ? "Submitting…" : "Submit interest"} <span aria-hidden>→</span>
              </button>
            </fieldset>
            <div role="status" className="mt-4 text-sm text-red-800">
              {status === "invalid" && "Check the required fields and try again."}
              {status === "retrying" && "We couldn’t confirm your response. Retrying once…"}
              {status === "failed" && "We couldn’t confirm your response. Your answers are still here. Try again or use the Google Form."}
            </div>
            <a href={fallback} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4">
              Open the Google Form instead ↗
            </a>
          </form>
        )}
      </dialog>
    </>
  );
}
