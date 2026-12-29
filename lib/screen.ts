// Computers and tablets. Everything smaller, also a phone on its side, gets the light
// version. The same as "wide" in app/globals.css.
const WIDE = "(min-width: 900px) and (min-height: 480px)";

export function isWideScreen() {
  return matchMedia(WIDE).matches;
}

// Calls "onChange" when a window becomes wide or narrow. Returns a function to stop.
export function watchScreen(onChange: () => void) {
  const screen = matchMedia(WIDE);
  screen.addEventListener("change", onChange);
  return () => screen.removeEventListener("change", onChange);
}
