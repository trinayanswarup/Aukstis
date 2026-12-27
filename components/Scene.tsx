import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { towerImage } from "@/lib/images";

type Props = {
  // Drawn on top of the image, using the same 16:9 space.
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

// The full-screen picture of the tower.
export default function Scene({ children, className = "", style }: Props) {
  return (
    <div className="scene relative overflow-hidden">
      <div
        className={`stage absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${className}`}
        style={style}
      >
        <Image
          src={towerImage}
          alt="The Aukštis tower at dusk, with the Vilnius Old Town across the river"
          fill
          preload
          sizes="100vw"
        />
        {children}
      </div>
    </div>
  );
}
