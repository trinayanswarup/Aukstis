import type { Room } from "@/lib/planLayouts";

type Props = {
  room: Room;
  active: boolean;
  onPoint: (name: string | null) => void;
  onOpenRoom: (image: string) => void;
};

// The name of a room, shown on top of the model. It is a real button, so it also
// works with the keyboard. LabelPositions keeps it in the right place.
export default function RoomLabel({ room, active, onPoint, onOpenRoom }: Props) {
  const { name, image } = room;
  const look = "absolute top-0 left-0 rounded px-2 py-0.5 text-sm whitespace-nowrap";

  if (!image) {
    return (
      <span data-room={name} className={`${look} pointer-events-none bg-ink/60`}>
        {name}
      </span>
    );
  }
  return (
    <button
      type="button"
      data-room={name}
      aria-label={`Look inside: ${name}`}
      onClick={() => onOpenRoom(image)}
      onFocus={() => onPoint(name)}
      onBlur={() => onPoint(null)}
      onPointerEnter={() => onPoint(name)}
      onPointerLeave={() => onPoint(null)}
      className={`${look} cursor-pointer ${active ? "bg-amber text-ink" : "bg-ink/85"}`}
    >
      {name}
    </button>
  );
}
