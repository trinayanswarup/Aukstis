import savedUnits from "@/data/units.json";
import { connectToDatabase } from "./database";
import type { Unit } from "./types";

const LONGEST_WAIT = 2500; // milliseconds

// Reads the units from the database. If that doesn't work, it returns the copy
// in data/units.json with every status set to "unknown", because the copy can't
// tell whether a unit is still free. "unknown" also turns booking off.
export async function getUnits(): Promise<Unit[]> {
  try {
    const { data, error } = await connectToDatabase()
      .from("units")
      .select("*")
      .order("floor")
      .abortSignal(AbortSignal.timeout(LONGEST_WAIT));
    if (error) throw new Error(error.message);
    if (data.length !== savedUnits.length) {
      throw new Error(`expected ${savedUnits.length} units but found ${data.length}`);
    }
    return data;
  } catch (error) {
    console.error("Using the saved copy of the units:", (error as Error).message);
    return savedUnits.map((unit) => ({ ...unit, status: "unknown" }));
  }
}
