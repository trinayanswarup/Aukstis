// Writes supabase/seed.sql from data/units.json, so the two always match.
// Run with: npm run units:seed
import { readFileSync, writeFileSync } from "node:fs";

const units = readFileSync("data/units.json", "utf8").trim();

const sql = `-- Made from data/units.json by "npm run units:seed". Don't edit by hand.
-- Floors that already exist are left alone, so running this twice is safe.

insert into public.units
select * from jsonb_populate_recordset(null::public.units, $units$
${units}
$units$)
on conflict (floor) do nothing;
`;

writeFileSync("supabase/seed.sql", sql);
console.log("Wrote supabase/seed.sql");
