import { deflateSync } from "node:zlib";

import { mix } from "./accent";

/**
 * The ring rows of a company's emails in a colour of its own. The presets' rows are files drawn by
 * `design/email-images.mjs`; a company's own HEX can be any of sixteen million, so its row is drawn when a mail app
 * first asks for it, with the same geometry and the same tints.
 *
 * The PNG is encoded here because no image library is a dependency of the app, and a row of circles needs none.
 */

export type RingRowKind = "band" | "slim";
export type RingRow = { kind: RingRowKind; hex: string; light: boolean };

const SCALE = 3;
const WHITE = "#FFFFFF";
const GRAY_200 = "#DADADF";

type Circle = { cx: number; cy: number; r: number; width: number; color: string };

const ROWS: Record<RingRowKind, { width: number; height: number; circles: (ring: string, hot: string) => Circle[] }> = {
  band: {
    width: 600,
    height: 36,
    circles: (ring, hot) =>
      [23.0, 133.8, 244.6, 355.4, 466.2, 577.0].map((cx, i) => ({
        cx,
        cy: i === 4 ? 32 : 23,
        r: 20,
        width: 6,
        color: i === 1 || i === 4 ? hot : ring,
      })),
  },
  slim: {
    width: 199,
    height: 36,
    circles: (ring, hot) =>
      [13, 75, 137, 199].map((cx, i) => ({ cx, cy: i === 1 ? 22 : 13, r: 11, width: 4, color: i === 1 ? hot : ring })),
  },
};

const FILE = /^(band|slim)-([0-9a-f]{6})(-light)?\.png$/;

/** The address's file name back into a row; anything else is not one. Lower case only, so one colour has one address. */
export function parseRingFile(file: string): RingRow | null {
  const m = FILE.exec(file);
  return m ? { kind: m[1] as RingRowKind, hex: `#${m[2].toUpperCase()}`, light: Boolean(m[3]) } : null;
}

/** The colours of a row: the accent's tints on the accent's band; Gray 200 with the accent nodding on Light. */
export function ringColors(hex: string, light: boolean): { ring: string; hot: string } {
  return light ? { ring: GRAY_200, hot: hex } : { ring: mix(WHITE, hex, 0.72), hot: mix(WHITE, hex, 0.3) };
}

export function ringRowPng({ kind, hex, light }: RingRow): Buffer {
  const row = ROWS[kind];
  const { ring, hot } = ringColors(hex, light);
  const w = Math.round(row.width * SCALE);
  const h = Math.round(row.height * SCALE);
  const circles = row.circles(ring, hot).map((c) => ({
    cx: c.cx * SCALE,
    cy: c.cy * SCALE,
    r: c.r * SCALE,
    half: (c.width * SCALE) / 2,
    rgb: rgbOf(c.color),
  }));

  // Each scanline starts with its filter byte (0, none); pixels are straight RGBA.
  const raw = Buffer.alloc(h * (1 + w * 4));
  for (let y = 0; y < h; y++) {
    const line = y * (1 + w * 4);
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (const c of circles) {
        const d = Math.hypot(x + 0.5 - c.cx, y + 0.5 - c.cy);
        // Coverage of a pixel by the stroke, a one-pixel ramp at each edge: the anti-aliasing a renderer would do.
        const cover = Math.max(0, Math.min(1, c.half + 0.5 - Math.abs(d - c.r)));
        if (cover === 0) continue;
        const out = cover + a * (1 - cover);
        r = (c.rgb[0] * cover + r * a * (1 - cover)) / out;
        g = (c.rgb[1] * cover + g * a * (1 - cover)) / out;
        b = (c.rgb[2] * cover + b * a * (1 - cover)) / out;
        a = out;
      }
      const p = line + 1 + x * 4;
      raw[p] = Math.round(r);
      raw[p + 1] = Math.round(g);
      raw[p + 2] = Math.round(b);
      raw[p + 3] = Math.round(a * 255);
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(w, 0);
  header.writeUInt32BE(h, 4);
  header[8] = 8; // bits per channel
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const rgbOf = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes: Buffer): number {
  let c = 0xffffffff;
  for (const byte of bytes) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
