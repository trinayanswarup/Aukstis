import type { Furniture } from "@/lib/planLayouts";
import Box from "./Box";
import { CEILING, CUT } from "./heights";
import Painting from "./Painting";
import { CLOSET, CLOSET_COLOR, Fronts, ShowerGlass } from "./FurniturePiece";

// The high parts of the furniture. You only see them from inside a room.
export default function FurnitureTop({ item }: { item: Furniture }) {
  const { x, z } = item;

  switch (item.kind) {
    case "closet":
      return (
        <>
          <Box at={[x, CLOSET, z]} size={[item.width, 2.25 - CLOSET, item.depth]} color={CLOSET_COLOR} material="wood" />
          <Fronts {...item} from={CLOSET} to={2.25} />
        </>
      );

    case "counter": {
      if (!item.wallCabinets) return null;
      const cabinets = { x, z: z + item.depth - 0.3, width: item.width, depth: 0.35 };
      return (
        <>
          <Box
            at={[cabinets.x, 1.5, cabinets.z]}
            size={[cabinets.width, 0.75, cabinets.depth]}
            color="#e9dcc6"
          />
          <Fronts {...cabinets} from={1.5} to={2.25} />
          <Glow at={[x + item.width / 2, 1.49, z + item.depth - 0.1]} size={[item.width - 0.2, 0.02, 0.05]} />
        </>
      );
    }

    case "vanity":
      return (
        <>
          <Box at={[x - 0.005, 1.1, z + 0.08]} size={[0.02, 0.95, item.depth - 0.16]} color="#b8ccd0" />
          <Glow at={[x + 0.05, 2.12, z + item.depth / 2]} size={[0.06, 0.05, item.depth - 0.3]} />
        </>
      );

    case "painting":
      return <Painting {...item} />;

    case "shower":
      return (
        <>
          <ShowerGlass {...item} from={CUT} to={2} />
          {/* The pipe on the wall, the arm and the round shower head. */}
          <Box at={[x + 0.02, 1.4, z + 0.5]} size={[0.025, 0.72, 0.025]} color="#b9b4ac" />
          <Box at={[x + 0.02, 2.1, z + 0.5]} size={[0.4, 0.025, 0.025]} color="#b9b4ac" />
          <mesh position={[x + 0.42, 2.09, z + 0.51]} castShadow>
            <cylinderGeometry args={[0.13, 0.13, 0.02, 32]} />
            <meshStandardMaterial color="#b9b4ac" />
          </mesh>
        </>
      );

    case "table": {
      const middle: [number, number, number] = [x + item.width / 2, 0, z + item.depth / 2];
      return (
        <group position={middle}>
          <mesh position-y={(CEILING + 1.95) / 2}>
            <cylinderGeometry args={[0.008, 0.008, CEILING - 1.95]} />
            <meshStandardMaterial color="#2c2420" />
          </mesh>
          <mesh position-y={1.85}>
            <cylinderGeometry args={[0.08, 0.26, 0.22, 32, 1, true]} />
            <meshStandardMaterial color="#c9713f" side={2} emissive="#7a3410" emissiveIntensity={0.5} />
          </mesh>
          <mesh position-y={1.8}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshBasicMaterial color="#ffe6b8" />
          </mesh>
        </group>
      );
    }

    default:
      return null;
  }
}

// A strip of light, placed by its middle.
function Glow({ at, size }: { at: [number, number, number]; size: [number, number, number] }) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshBasicMaterial color="#ffe3b0" />
    </mesh>
  );
}
