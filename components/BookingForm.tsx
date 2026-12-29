"use client";

import { useActionState, useState } from "react";
import { bookUnit, type BookingResult } from "@/app/actions";
import type { Unit } from "@/lib/types";

const START: BookingResult = { outcome: "none", name: "", email: "", message: "" };

const problems: Partial<Record<BookingResult["outcome"], string>> = {
  invalid: "Please check your name and email address.",
  email_used: "This email address already has a booking. Each address can book one floor.",
  failed: "We couldn't save your booking. Please try again in a few minutes.",
};

const inputStyle =
  "mt-1 block w-full rounded-lg border border-line bg-ink px-3 py-2 text-cloud";
const buttonStyle =
  "w-full cursor-pointer rounded-lg bg-amber px-5 py-3.5 text-lg font-medium text-ink transition-colors duration-300 hover:bg-cloud disabled:cursor-wait disabled:opacity-60";

export default function BookingForm({ unit }: { unit: Unit }) {
  const [open, setOpen] = useState(false);
  const [result, submit, sending] = useActionState(bookUnit.bind(null, unit.floor), START);

  if (result.outcome === "booked") {
    return (
      <p role="status" className="rounded-lg bg-ink/70 p-4">
        <strong className="block text-xl">Floor {unit.floor} is reserved for you</strong>
        Thank you, {result.name}. Your booking request is saved.
      </p>
    );
  }
  if (result.outcome === "taken") {
    return (
      <p role="alert" className="rounded-lg bg-ink/70 p-4">
        <strong className="block text-xl">Someone else booked this floor first</strong>
        Your details were not saved. Please choose another floor.
      </p>
    );
  }
  if (unit.status === "unknown") {
    return (
      <p className="rounded-lg bg-ink/70 p-4">
        Booking is off right now because we can&apos;t reach our database. Please try again later.
      </p>
    );
  }
  if (unit.status === "reserved") {
    return <p className="rounded-lg bg-ink/70 p-4">This floor is already reserved.</p>;
  }
  if (!open) {
    return (
      <button type="button" className={buttonStyle} onClick={() => setOpen(true)}>
        Book floor {unit.floor}
      </button>
    );
  }

  return (
    <form
      action={submit}
      // Keeps the send button and any problem in view on low screens.
      ref={(form) => form?.scrollIntoView({ block: "end" })}
      className="space-y-4 pb-2"
    >
      <label className="block">
        Name
        <input name="name" required maxLength={100} autoComplete="name" autoFocus defaultValue={result.name} className={inputStyle} />
      </label>
      <label className="block">
        Email
        <input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={result.email} className={inputStyle} />
      </label>
      <label className="block">
        Message (optional)
        <textarea name="message" rows={3} maxLength={2000} defaultValue={result.message} className={inputStyle} />
      </label>
      {problems[result.outcome] && (
        <p role="alert" className="text-rust">{problems[result.outcome]}</p>
      )}
      <button type="submit" disabled={sending} className={buttonStyle}>
        {sending ? "Sending…" : "Send booking request"}
      </button>
      <p className="text-sm text-soft">
        One booking per email address. The building is fictional, so nobody will contact you. Your details are
        saved in this demo&apos;s database and other visitors can&apos;t see them.
      </p>
    </form>
  );
}
