import { connection } from "next/server";
import { Suspense } from "react";
import BuildingView from "@/components/BuildingView";
import PhoneBuilding from "@/components/phone/PhoneBuilding";
import Scene from "@/components/Scene";
import ScreenSwitch from "@/components/ScreenSwitch";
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
  const units = await getUnits();
  return (
    <ScreenSwitch phone={<PhoneBuilding units={units} />}>
      <BuildingView units={units} />
    </ScreenSwitch>
  );
}
