import { statusText } from "@/lib/format";
import type { Unit } from "@/lib/types";

const dotColour: Record<Unit["status"], string> = {
  available: "bg-amber",
  reserved: "border border-soft",
  unknown: "bg-line",
};

export default function Status({ status }: { status: Unit["status"] }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`size-2.5 rounded-full ${dotColour[status]}`} />
      {statusText[status]}
    </span>
  );
}
