import type { Area, Furniture } from "@/lib/planLayouts";
import Box from "./Box";
import Glass from "./Glass";
import { CUT } from "./heights";

const WOOD = "#8a6245";
const DARK_WOOD = "#5c4030";
const FABRIC = "#cbbcab";
const RUST = "#c9713f";
const WHITE = "#fbf5ea";
const METAL = "#b9b4ac";

export const CLOSET = 1.15; // The height of a closet on the plan.
export const CLOSET_COLOR = "#75533d";

// Draws one piece of furniture out of a few boxes.
export default function FurniturePiece({ item }: { item: Furniture }) {
  const { x, z } = item;

  switch (item.kind) {
    case "rug":
      return <Box at={[x, 0, z]} size={[item.width, 0.02, item.depth]} color={item.color} material="linen" />;

    case "counter":
    case "vanity":
      return (
        <>
          <Box at={[x, 0, z]} size={[item.width, 0.86, item.depth]} color={DARK_WOOD} material="wood" />
          <Fronts {...item} from={0.08} to={0.86} />
          {item.kind === "vanity" && <Basin {...item} />}
          {item.kind === "counter" && item.wallCabinets && <HobAndSink {...item} />}
          <Box
            at={[x - 0.02, 0.86, z - 0.02]}
            size={[item.width + 0.04, 0.05, item.depth + 0.04]}
            color="#efe5d6"
          />
        </>
      );

    case "closet":
      return (
        <>
          <Box at={[x, 0, z]} size={[item.width, CLOSET, item.depth]} color={CLOSET_COLOR} material="wood" />
          <Fronts {...item} from={0.05} to={CLOSET} />
        </>
      );

    case "table":
      return <Table x={x} z={z} width={item.width} depth={item.depth} />;

    case "bed":
      return <Bed {...item} />;

    case "sofa":
      return (
        <>
          <Box at={[x, 0.08, z]} size={[2.6, 0.7, 0.35]} color={FABRIC} material="linen" round={0.08} />
          <Box at={[x, 0.08, z + 0.3]} size={[2.6, 0.34, 0.75]} color={FABRIC} material="linen" round={0.07} />
          <Box at={[x, 0.08, z + 0.95]} size={[0.9, 0.34, 0.95]} color={FABRIC} material="linen" round={0.07} />
          <Box at={[x + 1.9, 0.38, z + 0.35]} size={[0.45, 0.36, 0.16]} color={RUST} material="linen" round={0.07} />
          <Box at={[x + 0.15, 0.38, z + 0.35]} size={[0.45, 0.36, 0.16]} color="#4f6f66" material="linen" round={0.07} />
        </>
      );

    case "chair":
      return (
        <>
          <Box at={[x, 0.08, z]} size={[0.75, 0.34, 0.75]} color={RUST} material="linen" round={0.07} />
          <Box
            at={[item.faces === "right" ? x : x + 0.57, 0.08, z]}
            size={[0.18, 0.68, 0.75]}
            color={RUST}
            material="linen"
            round={0.07}
          />
        </>
      );

    case "coffeeTable":
      return (
        <>
          <Box at={[x, 0.3, z]} size={[0.9, 0.06, 0.6]} color={DARK_WOOD} material="wood" round={0.02} />
          <Box at={[x + 0.15, 0, z + 0.12]} size={[0.6, 0.3, 0.36]} color={DARK_WOOD} material="wood" />
        </>
      );

    case "bath":
      return (
        <>
          <Box at={[x, 0, z]} size={[item.width, 0.55, item.depth]} color={WHITE} round={0.06} />
          <Box
            at={[x + 0.1, 0.545, z + 0.1]}
            size={[item.width - 0.2, 0.01, item.depth - 0.2]}
            color="#8fb0b0"
          />
        </>
      );

    case "shower":
      return (
        <>
          <Box at={[x, 0, z]} size={[item.width, 0.08, item.depth]} color={WHITE} round={0.02} />
          <ShowerGlass {...item} from={0.08} to={CUT} />
        </>
      );

    case "painting":
      return null; // Too high for the plan. See FurnitureTop.

    case "toilet":
      return (
        <>
          <Box at={[x, 0, z]} size={[0.42, 0.42, 0.6]} color={WHITE} round={0.1} />
          <Box at={[x + 0.02, 0.4, z + 0.02]} size={[0.38, 0.05, 0.56]} color="#efe7da" round={0.02} />
        </>
      );

    case "plant":
      return (
        <>
          <mesh position={[x, 0.2, z]} castShadow>
            <cylinderGeometry args={[0.2, 0.15, 0.4, 20]} />
            <meshStandardMaterial color="#9a7a62" />
          </mesh>
          {LEAVES.map(([leafX, leafY, leafZ, size, color]) => (
            <mesh key={leafY} position={[x + leafX, leafY, z + leafZ]} castShadow>
              <icosahedronGeometry args={[size, 1]} />
              <meshStandardMaterial color={color} flatShading />
            </mesh>
          ))}
        </>
      );
  }
}

const LEAVES: [number, number, number, number, string][] = [
  [0, 0.62, 0, 0.27, "#3e6350"],
  [0.17, 0.78, 0.08, 0.2, "#547560"],
  [-0.15, 0.84, -0.08, 0.21, "#48705a"],
  [0.03, 1, 0.02, 0.17, "#5d8069"],
];

// Thin dark lines that divide a long cabinet into doors about 60 cm wide.
export function Fronts({ x, z, width, depth, from, to }: Area & { from: number; to: number }) {
  const alongX = width > depth;
  const long = alongX ? width : depth;
  const doors = Math.max(1, Math.round(long / 0.6));

  return Array.from({ length: doors - 1 }, (_, i) => {
    const offset = ((i + 1) * long) / doors;
    return (
      <Box
        key={i}
        at={alongX ? [x + offset, from, z - 0.003] : [x - 0.003, from, z + offset]}
        size={alongX ? [0.012, to - from, depth + 0.006] : [width + 0.006, to - from, 0.012]}
        color="#2f211a"
      />
    );
  });
}

// A glass pane in front of the shower. It is open on the right side.
export function ShowerGlass({ x, z, width, from, to }: Area & { from: number; to: number }) {
  return (
    <>
      <Glass at={[x, from, z]} size={[width, to - from, 0.015]} />
      <Box at={[x + width, from, z - 0.01]} size={[0.03, to - from, 0.035]} color={METAL} />
    </>
  );
}

function HobAndSink({ x, z, width }: Area) {
  return (
    <>
      <Box at={[x + width * 0.62, 0.905, z + 0.07]} size={[0.6, 0.012, 0.46]} color="#1c1b1a" />
      <Box at={[x + width * 0.2, 0.905, z + 0.1]} size={[0.6, 0.012, 0.4]} color="#8c8983" />
      <Tap at={[x + width * 0.2 + 0.28, 0.91, z + 0.52]} />
    </>
  );
}

function Basin({ x, z, width, depth }: Area) {
  return (
    <>
      <Box
        at={[x + 0.06, 0.9, z + depth / 2 - 0.25]}
        size={[width - 0.08, 0.1, 0.5]}
        color={WHITE}
        round={0.04}
      />
      <Tap at={[x + 0.02, 0.91, z + depth / 2 - 0.015]} />
    </>
  );
}

function Tap({ at }: { at: [number, number, number] }) {
  return <Box at={at} size={[0.03, 0.25, 0.03]} color={METAL} round={0.01} />;
}

// A table with chairs along both long sides.
function Table({ x, z, width, depth }: Area) {
  const chairsPerSide = Math.floor(depth / 0.75);
  const chairs = Array.from({ length: chairsPerSide }, (_, i) => z + 0.15 + i * 0.75);

  return (
    <>
      <Box at={[x, 0.68, z]} size={[width, 0.05, depth]} color={WOOD} material="wood" round={0.02} />
      <Box at={[x + width / 2 - 0.1, 0, z + 0.3]} size={[0.2, 0.68, depth - 0.6]} color={DARK_WOOD} material="wood" />
      {chairs.map((chairZ) => (
        <group key={chairZ}>
          <Box at={[x - 0.42, 0.38, chairZ]} size={[0.42, 0.07, 0.45]} color="#a57a58" material="wood" round={0.03} />
          <Box at={[x - 0.42, 0, chairZ]} size={[0.06, 0.85, 0.45]} color={WOOD} material="wood" round={0.02} />
          <Box at={[x + width, 0.38, chairZ]} size={[0.42, 0.07, 0.45]} color="#a57a58" material="wood" round={0.03} />
          <Box at={[x + width + 0.36, 0, chairZ]} size={[0.06, 0.85, 0.45]} color={WOOD} material="wood" round={0.02} />
        </group>
      ))}
    </>
  );
}

// A bed, 2 metres long, with two pillows and a small table on each side.
function Bed({ x, z, width, pillows, color }: Extract<Furniture, { kind: "bed" }>) {
  const pillowsAtBack = pillows === "back";
  const pillowZ = pillowsAtBack ? z + 0.12 : z + 1.43;
  const pillowWidth = width / 2 - 0.15;

  return (
    <>
      <Box at={[x, 0.05, z]} size={[width, 0.4, 2]} color="#efe5d6" round={0.06} />
      <Box
        at={[x - 0.03, 0.18, pillowsAtBack ? z + 0.75 : z - 0.02]}
        size={[width + 0.06, 0.32, 1.27]}
        color={color}
        material="linen"
        round={0.06}
      />
      <Box
        at={[x - 0.05, 0, pillowsAtBack ? z - 0.08 : z + 2]}
        size={[width + 0.1, 0.9, 0.08]}
        color={DARK_WOOD}
        material="wood"
        round={0.02}
      />
      {[x + 0.1, x + width / 2 + 0.05].map((pillowX) => (
        <Box
          key={pillowX}
          at={[pillowX, 0.42, pillowZ]}
          size={[pillowWidth, 0.15, 0.45]}
          color="#fffaf0"
          material="linen"
          round={0.07}
        />
      ))}
      {[x - 0.5, x + width + 0.1].map((tableX) => (
        <Box
          key={tableX}
          at={[tableX, 0, pillowsAtBack ? z + 0.05 : z + 1.5]}
          size={[0.4, 0.42, 0.4]}
          color={WOOD}
          material="wood"
          round={0.02}
        />
      ))}
    </>
  );
}
