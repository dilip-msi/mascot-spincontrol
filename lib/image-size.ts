import { readFileSync } from "node:fs";
import path from "node:path";

export type ImageSize = { width: number; height: number };

/**
 * Reads the pixel size of a JPEG, PNG, GIF or WebP from its header bytes.
 * Returns null for anything unrecognised. Pure, so it can be unit-tested.
 */
export function imageSizeFromBytes(bytes: Uint8Array): ImageSize | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const at = (i: number) => bytes[i];

  // PNG: 8-byte signature, then the IHDR chunk with width/height.
  if (bytes.length >= 24 && at(0) === 0x89 && at(1) === 0x50 && at(2) === 0x4e && at(3) === 0x47) {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  // GIF: "GIF8", little-endian width/height at 6 and 8.
  if (bytes.length >= 10 && at(0) === 0x47 && at(1) === 0x49 && at(2) === 0x46) {
    return { width: view.getUint16(6, true), height: view.getUint16(8, true) };
  }
  // WebP: "RIFF....WEBP" with a VP8 / VP8L / VP8X chunk.
  if (bytes.length >= 30 && at(0) === 0x52 && at(8) === 0x57 && at(9) === 0x45 && at(10) === 0x42 && at(11) === 0x50) {
    const chunk = String.fromCharCode(at(12), at(13), at(14), at(15));
    if (chunk === "VP8 ") return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
    if (chunk === "VP8L") {
      const b = view.getUint32(21, true);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8X") {
      const w = at(24) | (at(25) << 8) | (at(26) << 16);
      const h = at(27) | (at(28) << 8) | (at(29) << 16);
      return { width: w + 1, height: h + 1 };
    }
  }
  // JPEG: walk the segments to the first start-of-frame marker.
  if (bytes.length >= 4 && at(0) === 0xff && at(1) === 0xd8) {
    let i = 2;
    while (i + 9 < bytes.length) {
      if (at(i) !== 0xff) {
        i++;
        continue;
      }
      const marker = at(i + 1);
      const length = view.getUint16(i + 2);
      const isFrame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isFrame) return { width: view.getUint16(i + 7), height: view.getUint16(i + 5) };
      i += 2 + length;
    }
  }
  return null;
}

/**
 * Pixel size of an image under public/ (e.g. "/images/articles/x/image.jpg"),
 * read at build time so <img> tags can reserve their space before loading.
 */
export function getImageSize(publicPath: string | null | undefined): ImageSize | null {
  if (!publicPath || !publicPath.startsWith("/")) return null;
  try {
    const file = path.join(process.cwd(), "public", ...publicPath.split("?")[0].split("/").filter(Boolean));
    return imageSizeFromBytes(new Uint8Array(readFileSync(file)));
  } catch {
    return null;
  }
}
