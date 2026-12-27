import type { Side } from "three";
import { usePhoto } from "./usePhoto";

type Material = {
  photo: string;
  // A second photo with the small bumps that catch the light.
  bumps?: string;
  metres: number;
  // The colour until the photo has loaded.
  plain?: string;
  roughness: number;
};

// Photos of real materials. Linen and wood are grey photos, so that any colour
// can go on top of them.
const materials = {
  woodFloor: { photo: "wood-floor", metres: 1.7, plain: "#a88b6b", roughness: 0.65 },
  stoneFloor: { photo: "stone-floor", metres: 1.5, plain: "#b8ae9e", roughness: 0.55 },
  tiles: { photo: "wall-tiles", bumps: "wall-tiles-bumps", metres: 1.27, plain: "#dcd8d0", roughness: 0.35 },
  linen: { photo: "linen", bumps: "linen-bumps", metres: 0.4, roughness: 1 },
  wood: { photo: "wood-grain", metres: 1, roughness: 0.65 },
} satisfies Record<string, Material>;

export type MaterialName = keyof typeof materials;

type Props = { name: MaterialName; color?: string; side?: Side };

// The surface of a mesh, as a photo of a real material. It only fits meshes with
// a geometry from geometry.ts, because those are measured in metres.
export default function Surface({ name, color, side }: Props) {
  const { photo, bumps, metres, plain, roughness }: Material = materials[name];
  const map = usePhoto(photo, metres);
  const normalMap = usePhoto(bumps ?? null, metres);

  return (
    <meshStandardMaterial
      // A new material when a photo arrives, because three.js can't add one later.
      key={`${map !== null} ${normalMap !== null}`}
      map={map}
      normalMap={normalMap}
      color={color ?? (map ? "#ffffff" : plain)}
      roughness={roughness}
      side={side}
    />
  );
}
