"use client";

import { useRef, useState, type FormEvent } from "react";
import { createPortal, flushSync } from "react-dom";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { phonePattern, RUSH_FORM_URL, years } from "@/lib/rush";

type Status = "idle" | "sending" | "retrying" | "failed" | "invalid" | "saved";

export const rushButtonClass = "group relative mt-2 w-fit overflow-hidden bg-navy px-3 py-3 font-mono text-base text-white";

export function RushFormLabel() {
  return (
    <>
      <span className="block transition-transform duration-300 group-hover:-translate-y-[200%]">Rush Interest Form</span>
      <span aria-hidden className="absolute inset-0 flex translate-y-full items-center justify-center transition-transform duration-300 group-hover:translate-y-0">Rush Interest Form</span>
    </>
  );
}

const inputClass = "mt-1 block w-full border border-navy/50 bg-white p-3 font-normal focus:outline-[#2e5b99]";

export default function RushForm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const submissionId = useRef("");
  const [opened, setOpened] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [other, setOther] = useState(false);
  const busy = status === "sending" || status === "retrying";

  function open() {
    flushSync(() => setOpened(true));
    dialog.current?.showModal();
    ScrollSmoother.get()?.paused(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const { yearOther, ...fields } = Object.fromEntries(new FormData(event.currentTarget));
    if (fields.year === "Other") fields.year = yearOther;
    submissionId.current ||= crypto.randomUUID();
    const id = submissionId.current;
    const body = JSON.stringify({ ...fields, id });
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
      } catch (error) {
        console.warn("Rush form submission was not confirmed", error);
        if (attempt === 1) return setStatus("failed");
        setStatus("retrying");
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={open} className={rushButtonClass}>
        <RushFormLabel />
      </button>
      {/* Outside the page: a resize re-pins the Rush section, which moves its
          children in the DOM and would drop an open dialog behind the cards. */}
      {opened && createPortal(
        <dialog
          ref={dialog}
          aria-labelledby="rush-title"
          onClose={() => ScrollSmoother.get()?.paused(false)}
          className="cursor-auto! m-auto max-h-[90dvh] w-[min(520px,92vw)] overflow-y-auto overscroll-contain border border-navy bg-[#fafafa] p-6 text-navy backdrop:bg-navy/60 sm:p-10 [&_*]:cursor-auto! [&_button]:cursor-pointer! [&_input]:cursor-text! [&_input[type=radio]]:cursor-pointer! [&_a]:cursor-pointer!"
        >
          <div className="flex items-start justify-between gap-4 border-b border-navy/25 pb-4">
            <h2 id="rush-title" className="text-2xl font-bold sm:text-3xl">Kappa Theta Pi Spring &#39;27 Rush Interest Form</h2>
            <button type="button" aria-label="Close form" className="-mt-2 -mr-2 min-h-11 min-w-11 text-2xl leading-none" onClick={() => dialog.current?.close()}>×</button>
          </div>
          {status === "saved" ? (
            <p role="status" className="mt-4">Thank you for your interest! We have received your response.</p>
          ) : (
            <form onSubmit={submit} onChange={() => {
              submissionId.current = "";
              setStatus("idle");
            }}>
              <div className="mt-4 space-y-3 text-sm">
                <p>Welcome to KTP Spring Rush! Fill out this form to receive updates on our upcoming rush cycle.</p>
                <p className="font-bold">NOTE: emails might be sent to your junk/spam folder, PLEASE check those folders as well as your inbox!</p>
                <p>This form is <strong>not</strong> an official declaration to rush. Please text Gabby Montalvo (516-458-3751) with any questions!</p>
              </div>
              <fieldset disabled={busy} className="mt-4 space-y-3">
                <label className="block font-medium">
                  Name (First &amp; last)
                  <input name="name" autoComplete="name" required maxLength={100} pattern=".*\S.*" className={inputClass} />
                </label>
                <label className="block font-medium">
                  Northeastern email
                  <input name="email" type="email" autoComplete="email" required maxLength={254} pattern=".+@.+\..+" className={inputClass} />
                </label>
                <label className="block font-medium">
                  Phone Number
                  <input name="phone" type="tel" autoComplete="tel" required maxLength={30} pattern={phonePattern}
                    title="Enter 7 to 15 digits, including the country code if needed." className={inputClass} />
                </label>
                <label className="block font-medium">
                  Major
                  <input name="major" required maxLength={120} pattern=".*\S.*" className={inputClass} />
                </label>
                <fieldset>
                  <legend className="font-medium">Current Year at Northeastern</legend>
                  {[...years, "Other"].map((year) => (
                    <label key={year} className="flex min-h-11 items-center gap-3">
                      <input type="radio" name="year" value={year} required onChange={() => setOther(year === "Other")} />
                      {year}
                    </label>
                  ))}
                  {other && (
                    <input name="yearOther" aria-label="Other year" required maxLength={100} pattern=".*\S.*" className={inputClass} />
                  )}
                </fieldset>
                <input hidden name="website" tabIndex={-1} autoComplete="off" />
                <button className="flex w-full items-center justify-between bg-navy px-4 py-3 font-mono text-white hover:bg-[#2e5b99] disabled:opacity-70">
                  {busy ? "Submitting…" : "Submit"} <span aria-hidden>→</span>
                </button>
              </fieldset>
              <div role="status" className="mt-4 text-sm text-red-800">
                {status === "invalid" && "Check the required fields and try again."}
                {status === "retrying" && "We couldn’t confirm your response. Retrying once…"}
                {status === "failed" && "We couldn’t confirm your response. Your answers are still here. Try again or use the Google Form."}
              </div>
              <a href={RUSH_FORM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
                Open the Google Form instead ↗
              </a>
            </form>
          )}
        </dialog>,
        document.body,
      )}
    </>
  );
}
