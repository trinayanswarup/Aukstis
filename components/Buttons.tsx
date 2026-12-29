import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icon";

// A bar with buttons on top of the pictures.
export function ButtonBar({ children }: { children: ReactNode }) {
  return <div className="glass pointer-events-auto flex rounded-lg p-1 whitespace-nowrap">{children}</div>;
}

type ChoiceProps = { selected: boolean; onClick: () => void; children: ReactNode };

// One of several choices in a bar.
export function Choice({ selected, onClick, children }: ChoiceProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="cursor-pointer rounded-md px-4 py-2 transition-colors duration-300 hover:bg-cloud/10 aria-pressed:bg-cloud aria-pressed:text-ink"
    >
      {children}
    </button>
  );
}

type IconButtonProps = { icon: IconName; label: string; onClick: () => void };

export function IconButton({ icon, label, onClick }: IconButtonProps) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={iconButtonStyle}>
      <Icon name={icon} />
    </button>
  );
}

export const iconButtonStyle =
  "grid size-10 cursor-pointer place-items-center rounded-md transition-colors duration-300 hover:bg-cloud/10 hover:text-amber";
