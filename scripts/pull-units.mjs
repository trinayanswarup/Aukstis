// Updates data/units.json from the database, so the backup copy stays correct.
// Run it after you change prices or descriptions: npm run units:pull
import { writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = process.env;
const { data, error } = await createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  .from("units")
  .select("floor, bedrooms, bathrooms, area_m2, terrace_m2, price_eur, status, description")
  .order("floor");

if (error) throw new Error(error.message);
if (data.length !== 12) throw new Error(`Expected 12 units but found ${data.length}`);

const lines = data.map((unit) => `  ${JSON.stringify(unit)}`);
writeFileSync("data/units.json", `[\n${lines.join(",\n")}\n]\n`);
console.log("Updated data/units.json");
