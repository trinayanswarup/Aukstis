import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import type { BufferGeometry } from "three";
import { houseMaterial, invisibleMaterial } from "./houseMaterial";
import type { Stop } from "./stops";

type Props = {
  shape: BufferGeometry;
  // The pictures of the rooms you walk through.
  stops: Stop[];
  // Small pictures of other rooms, for what you see through open doors.
  others: Stop[];
};

// The apartment with the realistic pictures wrapped around its walls and furniture.
// So visitors can walk from one picture to the next and still see real rooms. At the
// spot where a picture was taken, you see exactly that picture.
export default function PictureHouse({ shape, stops, others }: Props) {
  const invalidate = useThree((state) => state.invalidate);
  const pictures = useMemo(() => houseMaterial(stops, others), [stops, others]);
  const invisible = useMemo(() => invisibleMaterial(), []);

  useEffect(() => {
    invalidate();
    return () => pictures.dispose();
  }, [pictures, invalidate]);
  useEffect(() => () => invisible.dispose(), [invisible]);

  // The invisible one goes first. Then the graphics card only has to find the
  // colours of what you really see, and not of what is behind it.
  return (
    <>
      <mesh geometry={shape} material={invisible} frustumCulled={false} renderOrder={0} />
      <mesh geometry={shape} material={pictures} frustumCulled={false} renderOrder={1} />
    </>
  );
}
