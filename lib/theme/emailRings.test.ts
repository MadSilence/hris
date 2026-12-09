import { inflateSync } from "node:zlib";

import { parseRingFile, ringColors, ringRowPng } from "./emailRings";

/** The pixel at (x, y) of an RGBA PNG this module wrote: one IDAT, filter 0 on every line. */
function pixel(png: Buffer, x: number, y: number): number[] {
  const width = png.readUInt32BE(16);
  const idat = png.indexOf("IDAT");
  const raw = inflateSync(png.subarray(idat + 4, idat + 4 + png.readUInt32BE(idat - 4)));
  const p = y * (1 + width * 4) + 1 + x * 4;
  return Array.from(raw.subarray(p, p + 4));
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

describe("email ring rows in a company's own colour", () => {
  it("reads its own addresses and nothing else", () => {
    expect(parseRingFile("band-1a7f5c.png")).toEqual({ kind: "band", hex: "#1A7F5C", light: false });
    expect(parseRingFile("slim-1a7f5c-light.png")).toEqual({ kind: "slim", hex: "#1A7F5C", light: true });
    expect(parseRingFile("band-1A7F5C.png")).toBeNull();
    expect(parseRingFile("band-wine.png")).toBeNull();
    expect(parseRingFile("band-1a7f5c.png/../x")).toBeNull();
  });

  it("is a PNG three times the row's size", () => {
    const png = ringRowPng({ kind: "band", hex: "#1A7F5C", light: false });
    expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1800, 108]);
    const slim = ringRowPng({ kind: "slim", hex: "#1A7F5C", light: false });
    expect([slim.readUInt32BE(16), slim.readUInt32BE(20)]).toEqual([597, 108]);
  });

  it("draws the rings in the colour's tints, the second one lighter, and leaves the rest clear", () => {
    const { ring, hot } = ringColors("#1A7F5C", false);
    const png = ringRowPng({ kind: "band", hex: "#1A7F5C", light: false });
    // On the stroke of the first ring (centre 23,23, r 20) and of the second (133.8,23), at 3×.
    expect(pixel(png, 69, 9)).toEqual([...rgb(ring), 255]);
    expect(pixel(png, 401, 9)).toEqual([...rgb(hot), 255]);
    // The first ring's centre is empty.
    expect(pixel(png, 69, 69)[3]).toBe(0);
  });

  it("on Light draws grey rings with the colour itself nodding", () => {
    expect(ringColors("#1A7F5C", true)).toEqual({ ring: "#DADADF", hot: "#1A7F5C" });
  });
});
