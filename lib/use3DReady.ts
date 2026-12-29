import { useEffect, useState } from "react";
import { show3D } from "./images";
import { isWideScreen } from "./screen";

// Loads the 3D code after the page is showing, and says when it is ready. It stays
// false on phones, in browsers that can't show 3D, and when 3D is off in lib/images.ts.
export function use3DReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!show3D || !isWideScreen() || !browserHas3D()) return;
    let left = false;
    import("@/components/plan3d/Apartment3D")
      .then(() => {
        if (!left) setReady(true);
      })
      .catch(() => {}); // Keep the flat images.

    return () => {
      left = true;
      setReady(false); // Free the graphics card when the visitor leaves the page.
    };
  }, []);

  return ready;
}

function browserHas3D() {
  return document.createElement("canvas").getContext("webgl2") !== null;
}
