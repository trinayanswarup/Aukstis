import { connection } from "next/server";
import { Suspense } from "react";
import BuildingView from "@/components/BuildingView";
import Scene from "@/components/Scene";
import { getUnits } from "@/lib/getUnits";

export default function BuildingPage() {
  // The tower image shows right away, while the units are still loading.
  return (
    <Suspense fallback={<Scene />}>
      <Building />
    </Suspense>
  );
}

async function Building() {
  await connection(); // Load fresh units on every visit.
  return <BuildingView units={await getUnits()} />;
}
