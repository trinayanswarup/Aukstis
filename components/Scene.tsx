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
        className={`stage absolute ${className}`}
        style={style}
      >
        <Image
          src={towerImage}
          alt="The Aukštis tower at dusk, with the Vilnius Old Town across the river"
          fill
          preload
          // Phones have very sharp screens, and don't need the largest file.
          sizes="(max-width: 899px) and (min-resolution: 2dppx) 75vh, max(100vw, 178vh)"
        />
        {children}
      </div>
    </div>
  );
}
