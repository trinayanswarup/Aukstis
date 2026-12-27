type Props = { at: [number, number, number]; size: [number, number, number] };

// A pane of glass, placed by its corner like a Box.
export default function Glass({ at, size }: Props) {
  return (
    <mesh position={[at[0] + size[0] / 2, at[1] + size[1] / 2, at[2] + size[2] / 2]}>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#9fd0d6" transparent opacity={0.2} roughness={0.1} depthWrite={false} />
    </mesh>
  );
}
