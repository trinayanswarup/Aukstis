import { useEffect, useState } from "react";
import { MirroredRepeatWrapping, RepeatWrapping, SRGBColorSpace, type Texture } from "three";
import { loadPicture } from "./loadPicture";

// Each photo is loaded once and then used again.
const photos = new Map<string, Promise<Texture | null>>();

// Loads a photo from public/images/3d. It is null while loading, and stays null
// when the file can't be loaded, so the 3D model also works without photos.
//
// "metres" is how much of the real thing the photo shows. It repeats after that.
// Without it, the photo is mirrored at its edges, which suits a view.
export function usePhoto(name: string | null, metres?: number) {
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

function loadPhoto(name: string, metres?: number) {
  const existing = photos.get(name);
  if (existing) return existing;

  const photo = loadPicture(`/images/3d/${name}.webp`)
    .then((loaded) => {
      // The "bumps" files hold directions, not colours.
      if (!name.endsWith("-bumps")) loaded.colorSpace = SRGBColorSpace;
      loaded.wrapS = loaded.wrapT = metres ? RepeatWrapping : MirroredRepeatWrapping;
      if (metres) loaded.repeat.set(1 / metres, 1 / metres);
      loaded.anisotropy = 8;
      return loaded;
    })
    .catch(() => null);
  photos.set(name, photo);
  return photo;
}
