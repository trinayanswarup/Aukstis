import { useEffect, useState } from "react";
import { ImageBitmapLoader, RepeatWrapping, SRGBColorSpace, Texture } from "three";

// Each photo is loaded once and then used again.
const photos = new Map<string, Promise<Texture | null>>();

// Loads a photo of a material from public/images/3d. It is null while loading, and
// stays null when the file can't be loaded, so the plan also works without photos.
//
// "metres" is how much of the real thing the photo shows. It repeats after that.
export function usePhoto(name: string | null, metres: number) {
  const [photo, setPhoto] = useState<Texture | null>(null);

  useEffect(() => {
    if (!name) return;
    let left = false;
    loadPhoto(name, metres).then((loaded) => {
      if (!left) setPhoto(loaded);
    });
    return () => {
      left = true;
    };
  }, [name, metres]);

  return photo;
}

function loadPhoto(name: string, metres: number) {
  const existing = photos.get(name);
  if (existing) return existing;

  // This loader unpacks the photo in the background, so the page doesn't freeze.
  const loader = new ImageBitmapLoader();
  loader.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });
  const photo = loader
    .loadAsync(`/images/3d/${name}.webp`)
    .then((image) => {
      const texture = new Texture(image);
      texture.flipY = false; // Already done by the loader.
      // The "bumps" files hold directions, not colours.
      if (!name.endsWith("-bumps")) texture.colorSpace = SRGBColorSpace;
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.repeat.set(1 / metres, 1 / metres);
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      return texture;
    })
    .catch(() => null);
  photos.set(name, photo);
  return photo;
}
