import type { Furniture } from "@/lib/planLayouts";
import Box from "./Box";

const WOOD = "#8a6245";
const DARK_WOOD = "#5c4030";
const FABRIC = "#cbbcab";
const RUST = "#c9713f";
const WHITE = "#fbf5ea";

// Draws one piece of furniture out of a few boxes.
export default function FurniturePiece({ item }: { item: Furniture }) {
  const { x, z } = item;

  switch (item.kind) {
    case "rug":
      return <Box at={[x, 0, z]} size={[item.width, 0.02, item.depth]} color={item.color} />;

    case "counter":
      return (
        <>
          <Box at={[x, 0, z]} size={[item.width, 0.86, item.depth]} color={DARK_WOOD} />
          <Box
            at={[x - 0.02, 0.86, z - 0.02]}
            size={[item.width + 0.04, 0.05, item.depth + 0.04]}
            color="#efe5d6"
          />
        </>
      );

    case "closet":
      return <Box at={[x, 0, z]} size={[item.width, 1.15, item.depth]} color="#75533d" round={0.02} />;

    case "table":
      return <Table x={x} z={z} width={item.width} depth={item.depth} />;

    case "bed":
      return <Bed {...item} />;

    case "sofa":
      return (
        <>
          <Box at={[x, 0.08, z]} size={[2.6, 0.7, 0.35]} color={FABRIC} round={0.08} />
          <Box at={[x, 0.08, z + 0.3]} size={[2.6, 0.34, 0.75]} color={FABRIC} round={0.07} />
          <Box at={[x, 0.08, z + 0.95]} size={[0.9, 0.34, 0.95]} color={FABRIC} round={0.07} />
          <Box at={[x + 1.9, 0.38, z + 0.35]} size={[0.45, 0.36, 0.16]} color={RUST} round={0.07} />
          <Box at={[x + 0.15, 0.38, z + 0.35]} size={[0.45, 0.36, 0.16]} color="#4f6f66" round={0.07} />
        </>
      );

    case "chair":
      return (
        <>
          <Box at={[x, 0.08, z]} size={[0.75, 0.34, 0.75]} color={RUST} round={0.07} />
          <Box at={[x + 0.57, 0.08, z]} size={[0.18, 0.68, 0.75]} color={RUST} round={0.07} />
        </>
      );

    case "coffeeTable":
      return (
        <>
          <Box at={[x, 0.3, z]} size={[0.9, 0.06, 0.6]} color={DARK_WOOD} round={0.02} />
          <Box at={[x + 0.15, 0, z + 0.12]} size={[0.6, 0.3, 0.36]} color={DARK_WOOD} />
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

    case "toilet":
      return <Box at={[x, 0, z]} size={[0.42, 0.42, 0.6]} color={WHITE} round={0.1} />;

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

type AreaProps = { x: number; z: number; width: number; depth: number };

// A table with chairs along both long sides.
function Table({ x, z, width, depth }: AreaProps) {
  const chairsPerSide = Math.floor(depth / 0.75);
  const chairs = Array.from({ length: chairsPerSide }, (_, i) => z + 0.15 + i * 0.75);

  return (
    <>
      <Box at={[x, 0.68, z]} size={[width, 0.05, depth]} color={WOOD} round={0.02} />
      <Box at={[x + width / 2 - 0.1, 0, z + 0.3]} size={[0.2, 0.68, depth - 0.6]} color={DARK_WOOD} />
      {chairs.map((chairZ) => (
        <group key={chairZ}>
          <Box at={[x - 0.42, 0.38, chairZ]} size={[0.42, 0.07, 0.45]} color="#a57a58" round={0.03} />
          <Box at={[x - 0.42, 0, chairZ]} size={[0.06, 0.85, 0.45]} color={WOOD} round={0.02} />
          <Box at={[x + width, 0.38, chairZ]} size={[0.42, 0.07, 0.45]} color="#a57a58" round={0.03} />
          <Box at={[x + width + 0.36, 0, chairZ]} size={[0.06, 0.85, 0.45]} color={WOOD} round={0.02} />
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
        round={0.06}
      />
      <Box
        at={[x - 0.05, 0, pillowsAtBack ? z - 0.08 : z + 2]}
        size={[width + 0.1, 0.9, 0.08]}
        color={DARK_WOOD}
        round={0.02}
      />
      {[x + 0.1, x + width / 2 + 0.05].map((pillowX) => (
        <Box
          key={pillowX}
          at={[pillowX, 0.42, pillowZ]}
          size={[pillowWidth, 0.15, 0.45]}
          color="#fffaf0"
          round={0.07}
        />
      ))}
      {[x - 0.5, x + width + 0.1].map((tableX) => (
        <Box
          key={tableX}
          at={[tableX, 0, pillowsAtBack ? z + 0.05 : z + 1.5]}
          size={[0.4, 0.42, 0.4]}
          color={WOOD}
          round={0.02}
        />
      ))}
    </>
  );
}
