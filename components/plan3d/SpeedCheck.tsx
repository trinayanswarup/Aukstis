import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

// A picture that takes longer than this many seconds makes movement look jerky.
const SLOW = 0.03;
const PAUSE = 1;

// Calls "onSlow" when this computer can't keep up while the view is moving.
export default function SpeedCheck({ onSlow }: { onSlow: () => void }) {
  const slowPictures = useRef(0);

  useFrame((_, seconds) => {
    // Nothing is drawn while the view stands still, so a long gap is only a pause.
    if (seconds > PAUSE) return;
    slowPictures.current = seconds > SLOW ? slowPictures.current + 1 : Math.max(slowPictures.current - 1, 0);
    if (slowPictures.current < 8) return;
    slowPictures.current = 0;
    onSlow();
  });
  return null;
}
