import { describe, expect, it } from "vitest";
import { getImageSize, imageSizeFromBytes } from "@/lib/image-size";

/** Minimal PNG header: signature + IHDR chunk with the given size. */
function png(width: number, height: number) {
  const b = new Uint8Array(24);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  new DataView(b.buffer).setUint32(16, width);
  new DataView(b.buffer).setUint32(20, height);
  return b;
}

/** Minimal JPEG: SOI, an APP0 segment to skip, then a SOF0 frame header. */
function jpeg(width: number, height: number) {
  const app0 = [0xff, 0xe0, 0x00, 0x04, 0x00, 0x00];
  const sof = [0xff, 0xc0, 0x00, 0x11, 0x08, height >> 8, height & 0xff, width >> 8, width & 0xff, 0x03];
  return new Uint8Array([0xff, 0xd8, ...app0, ...sof, 0, 0, 0, 0]);
}

describe("imageSizeFromBytes", () => {
  it("reads PNG dimensions", () => {
    expect(imageSizeFromBytes(png(616, 616))).toEqual({ width: 616, height: 616 });
  });

  it("reads JPEG dimensions after skipping other segments", () => {
    expect(imageSizeFromBytes(jpeg(1200, 600))).toEqual({ width: 1200, height: 600 });
  });

  it("reads GIF dimensions", () => {
    const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x40, 0x01, 0xf0, 0x00]);
    expect(imageSizeFromBytes(gif)).toEqual({ width: 320, height: 240 });
  });

  it("returns null for unknown or truncated data", () => {
    expect(imageSizeFromBytes(new Uint8Array([1, 2, 3]))).toBeNull();
    expect(imageSizeFromBytes(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });
});

describe("getImageSize (real files in public/)", () => {
  it("reads a blog image", () => {
    expect(getImageSize("/images/articles/beyond-beauty-unmasking-the-science-of-effective-skincare/image.jpg")).toEqual({
      width: 1200,
      height: 600,
    });
  });

  it("returns null for missing files and non-paths", () => {
    expect(getImageSize("/images/does-not-exist.jpg")).toBeNull();
    expect(getImageSize(null)).toBeNull();
    expect(getImageSize("https://example.com/x.jpg")).toBeNull();
  });
});
