"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { isWideScreen, watchScreen } from "@/lib/screen";

type Props = {
  phone: ReactNode;
  // The full site, for computers and tablets.
  children: ReactNode;
};

// Shows the light version on phones and the full site everywhere else. The server
// doesn't know the size of the screen, so it sends both, and the styles hide one.
// Then the hidden one is removed.
export default function ScreenSwitch({ phone, children }: Props) {
  const isWide = useSyncExternalStore(watchScreen, isWideScreen, () => null);
  return (
    <>
      {isWide !== true && <div className="wide:hidden">{phone}</div>}
      {isWide !== false && <div className="hidden wide:block">{children}</div>}
    </>
  );
}
