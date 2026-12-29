import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import type { PlanLayout } from "@/lib/planLayouts";

// Soft light from everywhere, and evening sun from the terrace side.
export default function Lights({ layout }: { layout: PlanLayout }) {
  // Shadows are a lot of work, and nothing on the plan moves. So draw them once.
  const get = useThree((state) => state.get);
  useEffect(() => {
    const { gl, invalidate } = get();
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [get, layout]);

  return (
    <>
      <hemisphereLight args={["#fff4e2", "#a08f7c", 1.7]} />
      <directionalLight
        position={[-9, 13, layout.depth + 5]}
        intensity={2.4}
        color="#ffdcae"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-far={50}
        shadow-normalBias={0.03}
      />
    </>
  );
}
