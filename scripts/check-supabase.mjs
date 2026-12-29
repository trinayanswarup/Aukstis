// Tests your real Supabase project as an ordinary visitor: npm run check:supabase
//
// It books floor 1 for real. Afterwards, delete that row from the "bookings"
// table in the Supabase dashboard, and floor 1 becomes available again.
import { createClient } from "@supabase/supabase-js";

const TEST_FLOOR = 1;
const SECOND_FLOOR = 2;
const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = process.env;
const visitor = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

function report(passed, text) {
  console.log(`${passed ? "PASS" : "FAIL"}  ${text}`);
  if (!passed) process.exitCode = 1;
}

const units = await visitor.from("units").select("*");
report(units.data?.length === 12, "Visitors can read all 12 units");

const change = await visitor.from("units").update({ price_eur: 1 }).eq("floor", TEST_FLOOR);
report(change.error !== null, "Visitors can't change a unit");

const booking = {
  p_floor: TEST_FLOOR,
  p_name: "Test booking",
  p_email: "test@example.com",
  p_message: "Safe to delete",
};
const answers = await Promise.all(
  Array.from({ length: 10 }, () => visitor.rpc("book_unit", booking)),
);
const booked = answers.filter((answer) => answer.data === "booked").length;
const taken = answers.filter((answer) => answer.data === "taken").length;
report(booked === 1 && taken === 9, `10 bookings at once: ${booked} booked, ${taken} refused`);

const second = await visitor.rpc("book_unit", { ...booking, p_floor: SECOND_FLOOR });
report(second.data === "email_used", "The same email address can't book a second floor");
if (second.data === "booked") {
  console.log(`      Floor ${SECOND_FLOOR} is now booked too. Delete that test booking as well, then run`);
  console.log("      supabase/updates/one-booking-per-email.sql in the SQL editor.");
}

const bookings = await visitor.from("bookings").select("*");
report(bookings.error !== null, "Visitors can't read bookings");

console.log(`\nNow delete the test booking for floor ${TEST_FLOOR} in the Supabase dashboard.`);
