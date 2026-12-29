import { LinearFilter, SRGBColorSpace, Texture } from "three";

// The picture files that were downloaded already. They are small, unlike the
// unpacked pictures, so we can keep all of them.
const files = new Map<string, Promise<Blob>>();

// Downloads a picture ahead of time, so that the room opens at once later.
export function downloadPicture(url: string) {
  let file = files.get(url);
  if (!file) {
    file = fetch(url).then((answer) => {
      if (!answer.ok) throw new Error(`Could not load ${url}`);
      return answer.blob();
    });
    file.catch(() => files.delete(url)); // Try again next time.
    files.set(url, file);
  }
  return file;
}

// Makes a picture ready to draw. The browser unpacks it in the background, so the
// page doesn't freeze. With a width, it makes the picture smaller.
export async function loadPicture(url: string, width?: number) {
  const picture = await createImageBitmap(await downloadPicture(url), {
    imageOrientation: "flipY",
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
    ...(width && { resizeWidth: width, resizeQuality: "medium" as const }),
  });
  const texture = new Texture(picture);
  texture.flipY = false; // Already done above.
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

// An unpacked picture takes about 65 MB, so remove it when it is no longer shown.
export function removePicture(texture: Texture) {
  texture.dispose();
  (texture.image as ImageBitmap).close();
}
