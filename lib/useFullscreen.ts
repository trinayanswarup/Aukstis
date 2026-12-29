import { useEffect, useState } from "react";

// Says whether the site fills the whole screen, and switches that on or off.
// "onChange" is also called when the visitor leaves with the Esc key.
export function useFullscreen(onChange: (isFullscreen: boolean) => void) {
  const [isFullscreen, setIsFullscreen] = useState(isFullscreenNow);

  useEffect(() => {
    function update() {
      setIsFullscreen(isFullscreenNow());
      onChange(isFullscreenNow());
    }
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, [onChange]);

  function toggle() {
    const change = isFullscreenNow() ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    change.catch(() => {}); // Some browsers don't allow it. Then nothing changes.
  }
  return { isFullscreen, toggle };
}

export function isFullscreenNow() {
  return typeof document !== "undefined" && document.fullscreenElement !== null;
}
