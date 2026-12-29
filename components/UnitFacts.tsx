import type { Unit } from "@/lib/types";

export default function UnitFacts({ unit }: { unit: Unit }) {
  const facts = [
    ["Bedrooms", unit.bedrooms],
    ["Bathrooms", unit.bathrooms],
    ["Living area", `${unit.area_m2} m²`],
    ["Terrace", `${unit.terrace_m2} m²`],
  ];

  return (
    <dl className="mt-6">
      {facts.map(([name, value]) => (
        <div key={name} className="flex justify-between border-t border-line/70 py-2.5">
          <dt className="text-soft">{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
