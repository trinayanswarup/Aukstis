import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import type { PlanLayout, Room } from "@/lib/planLayouts";
import type { View } from "@/lib/views";

type Props = { view: View; layout: PlanLayout; room?: Room };

// Soft light from everywhere, evening sun from the terrace side, and a warm
// ceiling lamp in the room the visitor stands in.
export default function Lights({ view, layout, room }: Props) {
  const area = room ? room.width * room.depth : 0;
  // On the plan it is always day. In a room, the light fits the view outside.
  const night = room !== undefined && view.night;

  // Shadows are a lot of work, so they are only drawn again when something changes.
  // See also UpperParts.tsx.
  const get = useThree((state) => state.get);
  useEffect(() => {
    const { gl, invalidate } = get();
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [get, layout, room, view]);

  return (
    <>
      <hemisphereLight args={["#fff4e2", "#a08f7c", room ? 1.1 : 1.7]} />
      <directionalLight
        position={[-9, 13, layout.depth + 5]}
        intensity={night ? 0.4 : 2.4}
        color={night ? "#9db8e6" : "#ffdcae"}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-far={50}
        shadow-normalBias={0.03}
      />
      {/* Always there, but dark on the plan: adding a light later causes a stutter. */}
      <pointLight
        position={room ? [room.x + room.width / 2, 1.95, room.z + room.depth / 2] : [0, 1.95, 0]}
        intensity={room ? 4.5 + area * 0.32 : 0}
        color="#ffe2b8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.03}
        shadow-radius={6}
      />
    </>
  );
}
