import { ImageBitmapLoader, Texture } from "three";

// Loads a picture for the 3D model. The browser unpacks it in the background, so
// the page doesn't freeze when a big picture arrives.
export async function loadPicture(url: string) {
  const loader = new ImageBitmapLoader();
  loader.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });
  const picture = await loader.loadAsync(url);

  const texture = new Texture(picture);
  texture.flipY = false; // Already done above.
  texture.needsUpdate = true;
  return texture;
}
