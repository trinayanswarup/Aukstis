import { createClient } from "@supabase/supabase-js";

// Connects as a website visitor, so the rules in supabase/schema.sql apply.
// Only used on the server: the key never reaches the visitor's browser.
export function connectToDatabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is not set");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
