import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils } from "three";

const DEGREES = Math.PI / 180;
const HIGHEST = 28 * DEGREES;
const LOWEST = -35 * DEGREES;
// Dragging from the top to the bottom of the window turns you this far.
const DRAG = 85 * DEGREES;
const KEY_STEP = 15 * DEGREES;

const keys: Record<string, [number, number]> = {
  ArrowLeft: [KEY_STEP, 0],
  ArrowRight: [-KEY_STEP, 0],
  ArrowUp: [0, KEY_STEP],
  ArrowDown: [0, -KEY_STEP],
};

// Turns the camera when visitors drag or use the arrow keys. The camera follows
// softly. "onTurn" is called with the direction every time it changes.
export function useLookAround(onTurn: (turn: number) => void) {
  const canvas = useThree((state) => state.gl.domElement);
  const get = useThree((state) => state.get);
  const goal = useRef({ turn: 0, tilt: 0 });
  const held = useRef(false);

  const look = useMemo(
    () => ({
      current: () => get().camera.rotation.y,
      // Turns softly to a direction.
      turnTo(turn: number, tilt = goal.current.tilt) {
        goal.current = { turn, tilt: MathUtils.clamp(tilt, LOWEST, HIGHEST) };
        get().invalidate();
      },
      // During a walk, the walk decides where you look.
      hold(isHeld: boolean) {
        held.current = isHeld;
        if (!isHeld) goal.current = { turn: get().camera.rotation.y, tilt: get().camera.rotation.x };
      },
      // Turns the camera at once, without the soft movement.
      jumpBy(turn: number) {
        get().camera.rotation.y += turn;
      },
    }),
    [get],
  );

  useEffect(() => {
    // The viewer around the canvas gets the keyboard focus.
    const area = canvas.closest<HTMLElement>("[tabindex]") ?? canvas;
    let last: PointerEvent | null = null;

    function start(event: PointerEvent) {
      last = event;
      canvas.setPointerCapture(event.pointerId);
    }
    function move(event: PointerEvent) {
      if (!last || event.pointerId !== last.pointerId) return;
      const perPixel = DRAG / canvas.clientHeight;
      const { turn, tilt } = goal.current;
      look.turnTo(
        turn + (event.clientX - last.clientX) * perPixel,
        tilt + (event.clientY - last.clientY) * perPixel,
      );
      last = event;
    }
    function stop() {
      last = null;
    }
    function press(event: KeyboardEvent) {
      const step = keys[event.key];
      if (!step) return;
      event.preventDefault();
      look.turnTo(goal.current.turn + step[0], goal.current.tilt + step[1]);
    }

    canvas.addEventListener("pointerdown", start);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", stop);
    canvas.addEventListener("pointercancel", stop);
    area.addEventListener("keydown", press);
    return () => {
      canvas.removeEventListener("pointerdown", start);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", stop);
      canvas.removeEventListener("pointercancel", stop);
      area.removeEventListener("keydown", press);
    };
  }, [canvas, look]);

  const reported = useRef<number | null>(null);
  useFrame(({ camera, invalidate }, seconds) => {
    if (reported.current !== camera.rotation.y) {
      reported.current = camera.rotation.y;
      onTurn(camera.rotation.y);
    }

    if (held.current) return;
    const { turn, tilt } = goal.current;
    const { x, y } = camera.rotation;
    if (x === tilt && y === turn) return;
    const time = Math.min(seconds, 0.05);
    const isClose = Math.abs(x - tilt) + Math.abs(y - turn) < 0.0005;
    camera.rotation.set(
      isClose ? tilt : MathUtils.damp(x, tilt, 9, time),
      isClose ? turn : MathUtils.damp(y, turn, 9, time),
      0,
      "YXZ", // First turn, then tilt, so that the horizon stays level.
    );
    invalidate();
  });

  return look;
}
