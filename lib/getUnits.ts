import { connectToDatabase } from "./database";
import type { Unit } from "./types";

export async function getUnits(): Promise<Unit[]> {
  const { data, error } = await connectToDatabase()
    .from("units")
    .select("*")
    .order("floor");
  if (error) throw error;
  return data;
}
