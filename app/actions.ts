"use server";

import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/database";

export type BookingResult = {
  outcome: "none" | "booked" | "taken" | "email_used" | "invalid" | "failed";
  // What the visitor typed, so the form can show it again after a problem.
  name: string;
  email: string;
  message: string;
};

// Runs on the server when the visitor sends the booking form.
export async function bookUnit(
  floor: number,
  _previous: BookingResult,
  form: FormData,
): Promise<BookingResult> {
  const details = {
    name: String(form.get("name") ?? "").trim(),
    email: String(form.get("email") ?? "").trim(),
    message: String(form.get("message") ?? "").trim(),
  };

  try {
    // The database decides who gets the unit. See book_unit in supabase/schema.sql.
    const { data, error } = await connectToDatabase()
      .rpc("book_unit", {
        p_floor: floor,
        p_name: details.name,
        p_email: details.email,
        p_message: details.message,
      })
      .abortSignal(AbortSignal.timeout(8000));

    // 23514 is Postgres for "a value breaks one of the table's checks".
    if (error?.code === "23514") return { outcome: "invalid", ...details };
    if (error) throw error;

    revalidatePath("/", "layout"); // Show the new availability on every page.
    return { outcome: data as "booked" | "taken" | "email_used", ...details };
  } catch (error) {
    // Log only the error code. The full error could contain the visitor's details.
    console.error("Booking failed. Code:", (error as { code?: string }).code || "no answer");
    return { outcome: "failed", ...details };
  }
}
