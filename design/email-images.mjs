// Draws the images the backend's login emails reference by absolute URL (design/screens/sign-in-emails): the noddo
// wordmarks, the ring rows of the moment band and the slim band, the notice icons and the button arrow. Mail apps do
// not draw SVG and run no CSS colour functions, so every colour is baked into a PNG, three times its shown size.
//
//   node design/email-images.mjs
//
// Writes the folders of public/email/; never edit a file it draws by hand. The backend's names for these files are in
// hris-api `EmailImages` — a renamed file here is a broken image there. The presets are `AccentPreset`'s; a preset
// added there needs a line here. A company's own HEX has its ring rows drawn by the web app when a mail app asks
// (lib/theme/emailRings.ts, the same geometry and tints — change both together); its icons and paper are neutral.
//
// The renderer is `sharp`, which Next.js installs for its image optimiser — no dependency of our own.

import { mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Alert02Icon, BookOpen01Icon, Calendar03Icon, ChartHistogramIcon, ClipboardIcon, FileTextIcon, FileUploadIcon, FlashIcon,
  Megaphone01Icon, Notification01Icon, ShieldCheckIcon, StarIcon, TaskDone01Icon, UserGroupIcon,
} from '@hugeicons/core-free-icons';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'public', 'email');
const SCALE = 3;

const WHITE = '#FFFFFF';
const INK = '#0B0B0C';
const WINE = '#6E1630';
const WINE_500 = '#9E2F4F';
const ROSE = '#F2B8C6';
const GRAPHITE = '#2A2A2E';
const GRAY_200 = '#DADADF';
const MIST = '#F3F3F5';
const SECONDARY = '#45454A';
const PENDING_BG = '#FFF3DF';
const PENDING_ICON = '#985A00';

const PRESETS = {
  wine: '#6E1630',
  cherry: '#BE123C',
  tangerine: '#C7501E',
  sunflower: '#F5C518',
  basil: '#2E7D32',
  indigo: '#4338CA',
  ocean: '#0369A1',
  mulberry: '#5B2A6E',
  black: '#0B0B0C',
  graphite: '#2A2A2E',
};

// ── colour, exactly as AccentColors.java and lib/theme/accent.ts derive it ──────────────────────────────────────
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Like CSS `color-mix(in srgb, a, b t)`: `t` is the share of `b`. */
function mix(a, b, t) {
  const x = rgb(a);
  const y = rgb(b);
  return '#' + x.map((v, i) => Math.max(0, Math.min(255, Math.round(v * (1 - t) + y[i] * t))).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function luminance(hex) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function accentText(accent) {
  const backgrounds = [WHITE, mix(WHITE, accent, 0.06), mix(WHITE, accent, 0.15)];
  for (let i = 0; i <= 100; i++) {
    const c = mix(accent, '#000000', i / 100);
    if (backgrounds.every((bg) => contrast(c, bg) >= 4.5)) return c;
  }
  return '#000000';
}

// ── drawing ─────────────────────────────────────────────────────────────────────────────────────────────────────
async function png(name, svg, width, height) {
  await sharp(Buffer.from(svg), { density: 72 * SCALE })
    .resize(Math.round(width * SCALE), Math.round(height * SCALE))
    .png({ compressionLevel: 9 })
    .toFile(join(out, name));
}

// The wordmark's heavy cut (NoddoWordmark.tsx): it is shown 26 px high, under 120 px wide.
const LETTERS =
  'M-1 20H9V22.111A21 21 0 0 1 41 40V60H31V40A11 11 0 0 0 9 40V60H-1ZM47 40A21 21 0 1 1 89 40A21 21 0 1 1 47 40ZM57 40A11 11 0 1 0 79 40A11 11 0 1 0 57 40ZM95 40A21 21 0 1 1 137 40A21 21 0 1 1 95 40ZM105 40A11 11 0 1 0 127 40A11 11 0 1 0 105 40ZM127 0H137V60H127ZM143 40A21 21 0 1 1 185 40A21 21 0 1 1 143 40ZM153 40A11 11 0 1 0 175 40A11 11 0 1 0 153 40ZM175 0H185V60H175Z';
const NOD = 'M191 47A21 21 0 1 1 233 47A21 21 0 1 1 191 47ZM201 47A11 11 0 1 0 223 47A11 11 0 1 0 201 47Z';
const wordmark = (letters, nod) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 0 234 68" width="234" height="68"><path fill="${letters}" d="${LETTERS}"/><path fill="${nod}" d="${NOD}"/></svg>`;

/** The moment band's row: six rings, r 20, the second and fifth light, the fifth dropped 9 px — cut by the band's edge. */
const band = (ring, hot) => {
  const xs = [23.0, 133.8, 244.6, 355.4, 466.2, 577.0];
  const circles = xs
    .map((x, i) => {
      const isHot = i === 1 || i === 4;
      return `<circle cx="${x}" cy="${i === 4 ? 32 : 23}" r="20" fill="none" stroke="${isHot ? hot : ring}" stroke-width="6"/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 36" width="600" height="36">${circles}</svg>`;
};

/** The slim band's row: four rings, r 11, the second light and dropped — the fourth cut in half by the card's edge. */
const slim = (ring, hot) => {
  const xs = [13, 75, 137, 199];
  const circles = xs
    .map((x, i) => `<circle cx="${x}" cy="${i === 1 ? 22 : 13}" r="11" fill="none" stroke="${i === 1 ? hot : ring}" stroke-width="4"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 199 36" width="199" height="36">${circles}</svg>`;
};

const STROKE = 'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none"';
const ICONS = {
  lock: `<path d="M12 14.5V17.5M13 14.5C13 15.0523 12.5523 15.5 12 15.5C11.4477 15.5 11 15.0523 11 14.5C11 13.9477 11.4477 13.5 12 13.5C12.5523 13.5 13 13.9477 13 14.5Z"/><path d="M16.5 9V6.5C16.5 4.01472 14.4853 2 12 2C9.51471 2 7.49999 4.01472 7.49999 6.5V9"/><path d="M4.2678 18.8447C4.49268 20.515 5.87612 21.8235 7.55965 21.9009C8.97627 21.966 10.4153 22 12 22C13.5847 22 15.0237 21.966 16.4403 21.9009C18.1239 21.8235 19.5073 20.515 19.7322 18.8447C19.8789 17.7547 20 16.6376 20 15.5C20 14.3624 19.8789 13.2453 19.7322 12.1553C19.5073 10.485 18.1239 9.17649 16.4403 9.09909C15.0237 9.03397 13.5847 9 12 9C10.4153 9 8.97627 9.03397 7.55965 9.09909C5.87612 9.17649 4.49268 10.485 4.2678 12.1553C4.12104 13.2453 3.99999 14.3624 3.99999 15.5C3.99999 16.6376 4.12104 17.7547 4.2678 18.8447Z"/>`,
  password: `<path d="M4.26781 18.8447C4.49269 20.515 5.87613 21.8235 7.55966 21.9009C8.97627 21.966 10.4153 22 12 22C13.5847 22 15.0237 21.966 16.4403 21.9009C18.1239 21.8235 19.5073 20.515 19.7322 18.8447C19.879 17.7547 20 16.6376 20 15.5C20 14.3624 19.879 13.2453 19.7322 12.1553C19.5073 10.485 18.1239 9.17649 16.4403 9.09909C15.0237 9.03397 13.5847 9 12 9C10.4153 9 8.97627 9.03397 7.55966 9.09909C5.87613 9.17649 4.49269 10.485 4.26781 12.1553C4.12105 13.2453 4 14.3624 4 15.5C4 16.6376 4.12105 17.7547 4.26781 18.8447Z"/><path d="M7.5 9V6.5C7.5 4.01472 9.51472 2 12 2C14.4853 2 16.5 4.01472 16.5 6.5V9"/><path d="M12.125 15.5H12M12.25 15.5C12.25 15.6381 12.1381 15.75 12 15.75C11.8619 15.75 11.75 15.6381 11.75 15.5C11.75 15.3619 11.8619 15.25 12 15.25C12.1381 15.25 12.25 15.3619 12.25 15.5Z"/><path d="M8.125 15.5H8M8.25 15.5C8.25 15.6381 8.13807 15.75 8 15.75C7.86193 15.75 7.75 15.6381 7.75 15.5C7.75 15.3619 7.86193 15.25 8 15.25C8.13807 15.25 8.25 15.3619 8.25 15.5Z"/><path d="M16.125 15.5H16M16.25 15.5C16.25 15.6381 16.1381 15.75 16 15.75C15.8619 15.75 15.75 15.6381 15.75 15.5C15.75 15.3619 15.8619 15.25 16 15.25C16.1381 15.25 16.25 15.3619 16.25 15.5Z"/>`,
  mail: `<path d="M2 6L8.91302 9.91697C11.4616 11.361 12.5384 11.361 15.087 9.91697L22 6"/><path d="M2.01577 13.4756C2.08114 16.5412 2.11383 18.0739 3.24496 19.2094C4.37608 20.3448 5.95033 20.3843 9.09883 20.4634C11.0393 20.5122 12.9607 20.5122 14.9012 20.4634C18.0497 20.3843 19.6239 20.3448 20.7551 19.2094C21.8862 18.0739 21.9189 16.5412 21.9842 13.4756C22.0053 12.4899 22.0053 11.5101 21.9842 10.5244C21.9189 7.45886 21.8862 5.92609 20.7551 4.79066C19.6239 3.65523 18.0497 3.61568 14.9012 3.53657C12.9607 3.48781 11.0393 3.48781 9.09882 3.53656C5.95033 3.61566 4.37608 3.65521 3.24495 4.79065C2.11382 5.92608 2.08114 7.45885 2.01576 10.5244C1.99474 11.5101 1.99475 12.4899 2.01577 13.4756Z"/>`,
  check: `<path d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z"/><path d="M8 12.5L10.5 15L16 9"/>`,
  unlink: `<path d="M16.8463 14.6095L19.4558 12C21.5147 9.94113 21.5147 6.60303 19.4558 4.54416C17.397 2.48528 14.0589 2.48528 12 4.54416L9.39045 7.1537M14.6095 16.8463L12 19.4558C9.94113 21.5147 6.60303 21.5147 4.54416 19.4558C2.48528 17.397 2.48528 14.0589 4.54416 12L7.1537 9.39045"/><path d="M22 17H19.9211M17 22L17 19.9211"/><path d="M2 7H4.07889M7 2L7 4.07889"/>`,
  clock: `<circle cx="12" cy="12" r="10"/><path d="M12 8V12L14 14"/>`,
  alert: `<path d="M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z"/><path d="M12 9V13"/><path d="M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z"/>`,
  globe: `<circle cx="12" cy="12" r="10"/><path d="M8 12C8 18 12 22 12 22C12 22 16 18 16 12C16 6 12 2 12 2C12 2 8 6 8 12Z"/><path d="M21 15H3"/><path d="M21 9H3"/>`,
};
/** Which icons a good-news notice wears (M8 on, M9, M15 connected) — only those get one image per preset. */
const GOOD = ['password', 'check', 'globe'];

/** The 48 px circle with its 24 px icon, the circle baked in so Outlook does not draw a square. */
const icon = (paths, bg, color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="24" fill="${bg}"/><g transform="translate(12 12)" stroke="${color}" ${STROKE}>${paths}</g></svg>`;

/** M18's three steps: noddo's own email, so Wine only — a 44 px accent-subtle tile with a hairline of the accent. */
const STEPS = {
  look: `<path d="M15 2L15.5387 4.39157C15.9957 6.42015 17.5798 8.00431 19.6084 8.46127L22 9L19.6084 9.53873C17.5798 9.99569 15.9957 11.5798 15.5387 13.6084L15 16L14.4613 13.6084C14.0043 11.5798 12.4202 9.99569 10.3916 9.53873L8 9L10.3916 8.46127C12.4201 8.00431 14.0043 6.42015 14.4613 4.39158L15 2Z"/><path d="M7 12L7.38481 13.7083C7.71121 15.1572 8.84275 16.2888 10.2917 16.6152L12 17L10.2917 17.3848C8.84275 17.7112 7.71121 18.8427 7.38481 20.2917L7 22L6.61519 20.2917C6.28879 18.8427 5.15725 17.7112 3.70827 17.3848L2 17L3.70827 16.6152C5.15725 16.2888 6.28879 15.1573 6.61519 13.7083L7 12Z"/>`,
  company: `<path d="M12 2H6C3.518 2 3 2.518 3 5V22H15V5C15 2.518 14.482 2 12 2Z"/><path d="M18 8H15V22H21V11C21 8.518 20.482 8 18 8Z"/><path d="M8 6L10 6M8 9L10 9M8 12L10 12"/><path d="M11.5 22V18C11.5 17.0572 11.5 16.5858 11.2071 16.2929C10.9142 16 10.4428 16 9.5 16H8.5C7.55719 16 7.08579 16 6.79289 16.2929C6.5 16.5858 6.5 17.0572 6.5 18V22"/>`,
  team: `<path d="M18.5 7C18.5 9.20914 16.7091 11 14.5 11C12.2909 11 10.5 9.20914 10.5 7C10.5 4.79086 12.2909 3 14.5 3C16.7091 3 18.5 4.79086 18.5 7Z"/><path d="M8 11C6.34315 11 5 9.65685 5 8C5 6.34315 6.34315 5 8 5"/><path d="M14.5 14C9.8125 14 7 16.5 7 19C7 20.1046 7.83947 21 8.875 21H20.125C21.1605 21 22 20.1046 22 19C22 16.5 19.1875 14 14.5 14Z"/><path d="M4 19.9992H3.5C2.67157 19.9992 2 19.2317 2 18.2849C2 16.673 3.27307 15.0612 5.5 14.3613"/>`,
};
const step = (paths) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="21.25" fill="${mix(WHITE, WINE, 0.06)}" stroke="${mix(WHITE, WINE, 0.22)}" stroke-width="1.5"/><g transform="translate(12 12) scale(0.8333)" stroke="${accentText(WINE)}" ${STROKE}>${paths}</g></svg>`;

/** The warning line's own icon (M4's note), on the pending background. */
const warn = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><g stroke="${PENDING_ICON}" ${STROKE}>${ICONS.alert}</g></svg>`;

const arrow = (color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><g stroke="${color}" ${STROKE}><path d="M18.5 12L4.99997 12"/><path d="M13 18C13 18 19 13.5811 19 12C19 10.4188 13 6 13 6"/></g></svg>`;

/**
 * The Document band's sheet: white, 340 wide, radius 10 at the top, a soft
 * shadow, grey text lines, and at its foot either a dashed "sign here" box in the accent — a pen, no words, so one image
 * serves every language — or a drawn signature beside a green check. Transparent around it, so it stands on any band.
 */
const PAPER_W = 340;
const PAPER_H = 150;
const PAD = 16;
const SIGN_PEN = `<path d="M22 12.6344C18 16.1465 17.4279 10.621 15.3496 11.0165C13 11.4637 11.5 16.4445 13 16.4445C14.5 16.4445 12.5 10.5 10.5 12.5556C8.5 14.6111 7.85936 17.2946 6.23526 15.3025C-1.5 5.81446 4.99998 -1.14994 8.16322 3.45685C10.1653 6.37256 6.5 16.9769 2 22"/><path d="M9 21H19"/>`;
function paper(foot) {
  const w = PAPER_W + PAD * 2;
  const h = PAPER_H + PAD;
  const x = PAD;
  const y = PAD;
  const lines = [
    [28, 24, 0.55, 8, GRAY_200],
    [28, 42, 1, 6, MIST],
    [28, 57, 1, 6, MIST],
    [28, 72, 0.7, 6, MIST],
  ]
    .map(([lx, ly, share, lh, c]) => `<rect x="${x + lx}" y="${y + ly}" width="${(PAPER_W - 56) * share}" height="${lh}" rx="${lh / 2}" fill="${c}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs><filter id="s" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="8"/><feOffset dy="6"/><feComponentTransfer><feFuncA type="linear" slope="0.22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <path filter="url(#s)" d="M${x} ${y + 10}a10 10 0 0 1 10 -10h${PAPER_W - 20}a10 10 0 0 1 10 10v${PAPER_H}h-${PAPER_W}z" fill="${WHITE}"/>
    ${lines}${foot(x, y)}</svg>`;
}
const ask = (accent) =>
  paper((x, y) => {
    const bx = x + 28;
    const by = y + 92;
    const bw = PAPER_W - 56;
    return `<path d="M${bx} ${by + PAPER_H - 92}V${by + 6}a6 6 0 0 1 6 -6h${bw - 12}a6 6 0 0 1 6 6V${by + PAPER_H - 92}" fill="${mix(WHITE, accent, 0.06)}" stroke="${mix(WHITE, accent, 0.22)}" stroke-width="1.5" stroke-dasharray="5 4"/>
      <g transform="translate(${bx + bw / 2 - 12} ${by + 18})" stroke="${accentText(accent)}" ${STROKE}>${SIGN_PEN}</g>`;
  });
const GREEN = '#1E7B45';
const GREEN_BG = '#E6F4EC';
const signed = paper((x, y) => {
  const bx = x + 28;
  const by = y + 98;
  return `<path d="M${bx + 6} ${by + 34}c14 -30 22 -36 26 -22s-10 30 4 18 18 -34 26 -20 -4 26 10 14 16 -20 26 -10 8 12 22 4" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="${bx}" y="${by + 42}" width="${PAPER_W - 56}" height="1" fill="${GRAY_200}"/>
    <rect x="${x + PAPER_W - 28 - 40}" y="${by + 6}" width="40" height="24" rx="12" fill="${GREEN_BG}"/>
    <g transform="translate(${x + PAPER_W - 28 - 40 + 12} ${by + 10}) scale(0.6667)" stroke="${GREEN}" ${STROKE}>${ICONS.check}</g>`;
});

/**
 * The attendance reminder's picture: a white card rising from the band, and across it five days of the Attendance tab —
 * two logged (the accent's tint, a tick), the empty one lifted (dashed in the pending colour, a clock with a plus), two
 * ahead. No words, dates or numbers, so one image serves every language and week start; the tint is drawn per preset,
 * a company's own HEX gets the neutral one. The card runs out of the image at its foot, onto the band's bottom edge.
 */
const PENDING_TEXT = '#7A4800';
const DIVIDER = '#EAEAEC';
const DAYS_W = 376;
const DAYS_H = 166;
const DAYS_PAD = 24;
const TICK = '<path d="M5 14L8.5 17.5L19 6.5"/>';
const CLOCK_ADD =
  '<path d="M12 7V12L15 14"/><path d="M18.995 2V8M22 4.995L16 4.995"/><path d="M21.8 10C21.9311 10.6462 22 11.3151 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C12.6849 2 13.3538 2.06886 14 2.20004"/>';
const missingHours = (accent) => {
  const w = DAYS_W + DAYS_PAD * 2;
  const h = DAYS_H + DAYS_PAD;
  const x = DAYS_PAD;
  const y = DAYS_PAD;
  const round = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const logged = (tx) =>
    `<rect x="${x + tx}" y="${y + 40}" width="74" height="88" rx="14" fill="${mix(WHITE, accent, 0.13)}"/>
     <g transform="translate(${x + tx + 27} ${y + 74}) scale(${20 / 24})" stroke="${mix(WHITE, accent, 0.55)}" stroke-width="${2.4}" ${round}>${TICK}</g>`;
  const ahead = (tx) =>
    `<rect x="${x + tx + 0.5}" y="${y + 40.5}" width="73" height="87" rx="13.5" fill="${WHITE}" stroke="${DIVIDER}" stroke-width="1"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <filter id="card" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="12"/><feOffset dy="8"/><feComponentTransfer><feFuncA type="linear" slope="0.22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="lift" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="11"/><feOffset dy="10"/><feComponentTransfer><feFuncA type="linear" slope="0.13"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <clipPath id="edge"><path d="M${x} ${y + 12}a12 12 0 0 1 12 -12h${DAYS_W - 24}a12 12 0 0 1 12 12v${DAYS_H}h-${DAYS_W}z"/></clipPath>
    </defs>
    <path filter="url(#card)" d="M${x} ${y + 12}a12 12 0 0 1 12 -12h${DAYS_W - 24}a12 12 0 0 1 12 12v${DAYS_H}h-${DAYS_W}z" fill="${WHITE}"/>
    <g clip-path="url(#edge)">
      ${logged(-26)}${logged(60)}
      <rect filter="url(#lift)" x="${x + 146.5}" y="${y + 28.5}" width="83" height="103" rx="15.5" fill="${WHITE}" stroke="${mix(WHITE, PENDING_TEXT, 0.6)}" stroke-width="1" stroke-dasharray="4 3"/>
      <g transform="translate(${x + 174} ${y + 66}) scale(${28 / 24})" stroke="${PENDING_TEXT}" stroke-width="1.5" ${round}>${CLOCK_ADD}</g>
      ${ahead(242)}${ahead(328)}
    </g></svg>`;
};

/**
 * A form's picture: a white sheet rising from the band, an accent strip across its top with the form icon on a white
 * tile over it, a grey title line, and five answer circles, the fourth chosen. The same for every form and language.
 */
const FORM_W = 376;
const FORM_H = 176;
const FORM_PAD = 24;
const TASK =
  '<path d="M14.4961 2.00027H9.49609C8.66767 2.00027 7.99609 2.67185 7.99609 3.50027C7.99609 4.3287 8.66767 5.00027 9.49609 5.00027H14.4961C15.3245 5.00027 15.9961 4.3287 15.9961 3.50027C15.9961 2.67185 15.3245 2.00027 14.4961 2.00027Z"/><path d="M7.99609 15.0003H11.4247M7.99609 11.0003H15.9961"/><path d="M15.9961 3.50027C17.5496 3.54709 18.4761 3.72035 19.1174 4.36164C19.9961 5.24032 19.9961 6.65451 19.9961 9.4829L19.9961 15.9997C19.9961 18.8282 19.9961 20.2424 19.1174 21.1211C18.2387 21.9997 16.8245 21.9997 13.9961 21.9997L9.99609 21.9997C7.16767 21.9997 5.75346 21.9997 4.87478 21.1211C3.9961 20.2424 3.9961 18.8282 3.99609 15.9998L3.99611 9.48296C3.9961 6.65453 3.9961 5.24031 4.87478 4.36163C5.51606 3.72034 6.44261 3.54708 7.99599 3.50027"/>';
const formSheet = (accent) => {
  const w = FORM_W + FORM_PAD * 2;
  const h = FORM_H + FORM_PAD;
  const x = FORM_PAD;
  const y = FORM_PAD;
  const round = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const sheet = `M${x} ${y + 16}a16 16 0 0 1 16 -16h${FORM_W - 32}a16 16 0 0 1 16 16v${FORM_H}h-${FORM_W}z`;
  const cy = y + 128;
  const gap = (FORM_W - 48 - 48) / 4;
  const circles = [0, 1, 2, 3, 4]
    .map((i) => {
      const cx = x + 24 + 24 + gap * i;
      if (i !== 3) return `<circle cx="${cx}" cy="${cy}" r="23.5" fill="${WHITE}" stroke="${GRAY_200}" stroke-width="1"/>`;
      return `<g filter="url(#pick)" transform="translate(${cx} ${cy - 4}) scale(1.12)"><circle r="24" fill="${accent}"/>
        <g transform="translate(-11 -11) scale(${22 / 24})" stroke="${WHITE}" stroke-width="2" ${round}>${TICK}</g></g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <filter id="card" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="12"/><feOffset dy="8"/><feComponentTransfer><feFuncA type="linear" slope="0.22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="tile" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="6"/><feOffset dy="4"/><feComponentTransfer><feFuncA type="linear" slope="0.14"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="pick" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="${accent}" flood-opacity="0.3"/></filter>
      <clipPath id="edge"><path d="${sheet}"/></clipPath>
    </defs>
    <path filter="url(#card)" d="${sheet}" fill="${WHITE}"/>
    <g clip-path="url(#edge)">
      <rect x="${x}" y="${y}" width="${FORM_W}" height="52" fill="${mix(WHITE, accent, 0.12)}"/>
      <rect filter="url(#tile)" x="${x + 24}" y="${y + 24}" width="52" height="52" rx="14" fill="${WHITE}"/>
      <g transform="translate(${x + 24 + 13} ${y + 24 + 13}) scale(${26 / 24})" stroke="${accentText(accent)}" stroke-width="1.75" ${round}>${TASK}</g>
      <rect x="${x + 92}" y="${y + 62}" width="132" height="8" rx="4" fill="${GRAY_200}"/>
      ${circles}
    </g></svg>`;
};

/**
 * The picture of the email asking for a home address: a white sheet rising from the band, on it a pin in a soft circle
 * of the accent and two grey lines. No words, so one image serves every language.
 */
const PIN =
  '<path d="M13.6177 21.367C13.1841 21.773 12.6044 22 12.0011 22C11.3978 22 10.8182 21.773 10.3845 21.367C6.41302 17.626 1.09076 13.4469 3.68627 7.37966C5.08963 4.09916 8.45834 2 12.0011 2C15.5439 2 18.9126 4.09916 20.316 7.37966C22.9082 13.4393 17.599 17.6389 13.6177 21.367Z"/><path d="M15.5 11C15.5 12.933 13.933 14.5 12 14.5C10.067 14.5 8.5 12.933 8.5 11C8.5 9.067 10.067 7.5 12 7.5C13.933 7.5 15.5 9.067 15.5 11Z"/>';
const address = (accent) => signSheet(accent, PIN);
/** A white sheet with one sign in a soft circle of the accent and two grey lines under it. */
const signSheet = (accent, sign) => {
  const w = DAYS_W + DAYS_PAD * 2;
  const h = DAYS_H + DAYS_PAD;
  const x = DAYS_PAD;
  const y = DAYS_PAD;
  const cx = x + DAYS_W / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs><filter id="card" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="12"/><feOffset dy="8"/><feComponentTransfer><feFuncA type="linear" slope="0.22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <path filter="url(#card)" d="M${x} ${y + 12}a12 12 0 0 1 12 -12h${DAYS_W - 24}a12 12 0 0 1 12 12v${DAYS_H}h-${DAYS_W}z" fill="${WHITE}"/>
    <circle cx="${cx}" cy="${y + 58}" r="30" fill="${mix(WHITE, accent, 0.13)}"/>
    <g transform="translate(${cx - 14} ${y + 44}) scale(${28 / 24})" stroke="${accentText(accent)}" ${STROKE}>${sign}</g>
    <rect x="${cx - 95}" y="${y + 100}" width="190" height="10" rx="5" fill="${DIVIDER}"/>
    <rect x="${cx - 60}" y="${y + 122}" width="120" height="10" rx="5" fill="${DIVIDER}"/></svg>`;
};

/** An icon of the kit as bare shapes: its own colour and width give way to the group's. */
const shapes = (icon) =>
  icon
    .map(([tag, attrs]) => {
      const own = Object.entries(attrs)
        .filter(([name]) => !['key', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'fill'].includes(name))
        .map(([name, value]) => `${name}="${value}"`)
        .join(' ');
      return `<${tag} ${own}/>`;
    })
    .join('');

/** What the emails that ask for something carry on that sheet. */
const SIGNS = { upload: FileUploadIcon, review: StarIcon, task: TaskDone01Icon, page: BookOpen01Icon };

/** The daily email's picture: three strips, one behind another — things of one kind that came together. */
const daily = (accent) => {
  const w = DAYS_W + DAYS_PAD * 2;
  const h = DAYS_H + DAYS_PAD;
  const y = DAYS_PAD;
  const strip = (width, top, fill, inside) => {
    const x = (w - width) / 2;
    return `<rect filter="url(#card)" x="${x}" y="${top}" width="${width}" height="68" rx="16" fill="${fill}"/>${inside ? inside(x, top) : ''}`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs><filter id="card" x="-20%" y="-60%" width="140%" height="260%"><feGaussianBlur in="SourceAlpha" stdDeviation="9"/><feOffset dy="7"/><feComponentTransfer><feFuncA type="linear" slope="0.18"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    ${strip(DAYS_W - 72, y + 4, mix(WHITE, accent, 0.16))}
    ${strip(DAYS_W - 36, y + 26, mix(WHITE, accent, 0.07))}
    ${strip(DAYS_W, y + 50, WHITE, (x, top) => `
      <circle cx="${x + 38}" cy="${top + 34}" r="18" fill="${mix(WHITE, accent, 0.13)}"/>
      <g transform="translate(${x + 28} ${top + 24}) scale(${20 / 24})" stroke="${accentText(accent)}" ${STROKE}>${shapes(Notification01Icon)}</g>
      <rect x="${x + 72}" y="${top + 19}" width="190" height="10" rx="5" fill="${GRAY_200}"/>
      <rect x="${x + 72}" y="${top + 39}" width="124" height="8" rx="4" fill="${DIVIDER}"/>`)}</svg>`;
};

/** The daily email's tiles, one per area: `EmailImages.Area` names them. */
const AREAS = {
  'time-off': Calendar03Icon,
  team: UserGroupIcon,
  reviews: StarIcon,
  documents: FileTextIcon,
  news: Megaphone01Icon,
  "needs-action": ClipboardIcon,
  reports: ChartHistogramIcon,
  access: ShieldCheckIcon,
  flows: FlashIcon,
  other: Alert02Icon,
};
const areaTile = (icon) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32"><rect width="32" height="32" rx="10" fill="${MIST}"/><g transform="translate(7 7) scale(0.75)" stroke="${SECONDARY}" ${STROKE}>${shapes(icon)}</g></svg>`;

/**
 * The picture of an answer about time off: a calendar leaf standing free in the band with one sign on it — a clock while it waits, a check in
 * the accent, a grey cross, or a place for a file. No words or numbers. On a light band the leaf has a hairline.
 */
const LEAF_W = 164;
const LEAF_H = 136;
const LEAF_PAD = 40;
const LEAF_TOP = 20;
const LEAF_FOOT = 24;
const FILE_IMPORT =
  '<path d="M20 15.0057V10.6606C20 9.84276 20 9.43383 19.8478 9.06613C19.6955 8.69843 19.4065 8.40927 18.8284 7.83096L14.0919 3.09236C13.593 2.59325 13.3436 2.3437 13.0345 2.19583C12.9702 2.16508 12.9044 2.13778 12.8372 2.11406C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88646C5.26731 3.06554 5.06508 3.26787 4.88607 3.48998C4 4.58943 4 6.21265 4 9.45908V14.0052C4 17.7781 4 19.6645 5.17157 20.8366C6.11466 21.7801 7.52043 21.9641 10 22M13 2.50022V3.00043C13 5.83009 13 7.24492 13.8787 8.12398C14.7574 9.00304 16.1716 9.00304 19 9.00304H19.5"/><path d="M15 22C14.3932 21.4102 12 19.8403 12 19C12 18.1597 14.3932 16.5898 15 16M13 19H20"/>';
const leaf = (accent, light, sign) => {
  const w = LEAF_W + LEAF_PAD * 2;
  const h = LEAF_TOP + LEAF_H + LEAF_FOOT;
  const x = LEAF_PAD;
  const y = LEAF_TOP;
  const ring = (rx) => `<rect x="${x + rx}" y="${y - 8}" width="8" height="22" rx="4" fill="${mix(WHITE, accent, 0.3)}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs><filter id="leaf" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="14"/><feOffset dy="10"/><feComponentTransfer><feFuncA type="linear" slope="${light ? 0.1 : 0.28}"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect filter="url(#leaf)" x="${x}" y="${y}" width="${LEAF_W}" height="${LEAF_H}" rx="23" fill="${WHITE}"/>
    <path d="M${x} ${y + 30}v-7a23 23 0 0 1 23 -23h${LEAF_W - 46}a23 23 0 0 1 23 23v7z" fill="${mix(WHITE, accent, 0.16)}"/>
    ${light ? `<rect x="${x + 0.5}" y="${y + 0.5}" width="${LEAF_W - 1}" height="${LEAF_H - 1}" rx="22.5" fill="none" stroke="${GRAY_200}"/>` : ''}
    ${ring(37)}${ring(119)}
    <g transform="translate(${x + LEAF_W / 2} ${y + 30 + (LEAF_H - 30) / 2})">${sign(accent)}</g></svg>`;
};
const signIcon = (paths, size, color, width) =>
  `<g transform="translate(${-size / 2} ${-size / 2}) scale(${size / 24})" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none">${paths}</g>`;
const LEAVES = {
  'leave-waiting': () =>
    `<circle r="31.25" fill="${PENDING_BG}" stroke="${PENDING_ICON}" stroke-width="1.5" stroke-dasharray="4.5 3"/>${signIcon(ICONS.clock, 30, PENDING_TEXT, 1.75)}`,
  'leave-approved': (accent) =>
    `<circle r="32" fill="${accent}"/>${signIcon(TICK, 32, contrast(accent, WHITE) >= 4.5 ? WHITE : GRAPHITE, 2.4)}`,
  'leave-declined': () =>
    `<circle r="32" fill="${MIST}"/>${signIcon('<path d="M19 19L5 5"/><path d="M19 5L5 19"/>', 30, SECONDARY, 2.4)}`,
  'doctors-note': () =>
    `<rect x="-31.25" y="-31.25" width="62.5" height="62.5" rx="17.25" fill="${PENDING_BG}" stroke="#B27300" stroke-width="1.5" stroke-dasharray="4.5 3"/>${signIcon(FILE_IMPORT, 30, PENDING_TEXT, 1.75)}`,
};

// Only what is drawn here: the folder also holds a wordmark the web app shows itself, and `icons` the four pictures of
// the emails about a person's own details (details, review, approved, declined), which were drawn by hand.
for (const drawn of ['rings', 'paper']) rmSync(join(out, drawn), { recursive: true, force: true });
mkdirSync(join(out, 'rings'), { recursive: true });
mkdirSync(join(out, 'icons'), { recursive: true });
mkdirSync(join(out, 'paper'), { recursive: true });

await png('noddo-white.png', wordmark(WHITE, ROSE), (26 * 234) / 68, 26);
await png('noddo-ink.png', wordmark(INK, WINE), (26 * 234) / 68, 26);
await png('arrow-white.png', arrow(WHITE), 18, 18);
await png('arrow-graphite.png', arrow(GRAPHITE), 18, 18);
await png('icons/warning.png', warn, 18, 18);
for (const [name, paths] of Object.entries(STEPS)) {
  await png(`icons/step-${name}.png`, step(paths), 44, 44);
}

// noddo's own emails (M1, M6, M18): Wine 500 rings, the Rose ones nod.
await png('rings/band-noddo.png', band(WINE_500, ROSE), 600, 36);

for (const [key, accent] of Object.entries(PRESETS)) {
  // A company's colour: the rings are its tints (the login pane's), Light: Gray 200 with the colour nodding.
  await png(`rings/band-${key}.png`, band(mix(WHITE, accent, 0.72), mix(WHITE, accent, 0.3)), 600, 36);
  await png(`rings/band-${key}-light.png`, band(GRAY_200, accent), 600, 36);
  await png(`rings/slim-${key}.png`, slim(mix(WHITE, accent, 0.72), mix(WHITE, accent, 0.3)), 199, 36);
  await png(`rings/slim-${key}-light.png`, slim(GRAY_200, accent), 199, 36);
  for (const name of GOOD) {
    await png(`icons/${name}-${key}.png`, icon(ICONS[name], mix(WHITE, accent, 0.06), accentText(accent)), 48, 48);
  }
}
for (const [name, paths] of Object.entries(ICONS)) {
  await png(`icons/${name}-neutral.png`, icon(paths, MIST, SECONDARY), 48, 48);
  await png(`icons/${name}-pending.png`, icon(paths, PENDING_BG, PENDING_ICON), 48, 48);
}

// The Document band's sheets: asking to sign in each preset (and Wine for noddo's own), a neutral one for a company's
// own HEX, and one signed sheet for all.
await png('paper/ask-wine.png', ask(WINE), PAPER_W + PAD * 2, PAPER_H + PAD);
for (const [key, accent] of Object.entries(PRESETS)) {
  if (key !== 'wine') await png(`paper/ask-${key}.png`, ask(accent), PAPER_W + PAD * 2, PAPER_H + PAD);
}
await png('paper/ask-neutral.png', ask(GRAPHITE), PAPER_W + PAD * 2, PAPER_H + PAD);
await png('paper/signed.png', signed, PAPER_W + PAD * 2, PAPER_H + PAD);
// The attendance reminder's days, in each preset's tint (Wine for noddo's own) and a neutral one for a company's own HEX.
for (const [key, accent] of Object.entries(PRESETS)) {
  await png(`paper/missing-hours-${key}.png`, missingHours(accent), DAYS_W + DAYS_PAD * 2, DAYS_H + DAYS_PAD);
}
await png('paper/missing-hours-neutral.png', missingHours(GRAPHITE), DAYS_W + DAYS_PAD * 2, DAYS_H + DAYS_PAD);

// A form sent or reminded: the chosen circle in each preset's accent, a neutral one for a company's own HEX.
for (const [key, accent] of Object.entries(PRESETS)) {
  await png(`paper/form-${key}.png`, formSheet(accent), FORM_W + FORM_PAD * 2, FORM_H + FORM_PAD);
}
await png('paper/form-neutral.png', formSheet(GRAPHITE), FORM_W + FORM_PAD * 2, FORM_H + FORM_PAD);

// The home address asked for: the pin in each preset's accent, a neutral one for a company's own HEX.
for (const [key, accent] of Object.entries(PRESETS)) {
  await png(`paper/address-${key}.png`, address(accent), DAYS_W + DAYS_PAD * 2, DAYS_H + DAYS_PAD);
}
await png('paper/address-neutral.png', address(GRAPHITE), DAYS_W + DAYS_PAD * 2, DAYS_H + DAYS_PAD);

// What asks to do something, and the daily email: in each preset and a neutral one for a company's own HEX.
for (const [key, accent] of [...Object.entries(PRESETS), ['neutral', GRAPHITE]]) {
  for (const [name, sign] of Object.entries(SIGNS)) {
    await png(`paper/${name}-${key}.png`, signSheet(accent, shapes(sign)), DAYS_W + DAYS_PAD * 2, DAYS_H + DAYS_PAD);
  }
  await png(`paper/daily-${key}.png`, daily(accent), DAYS_W + DAYS_PAD * 2, DAYS_H + DAYS_PAD);
}
for (const [name, sign] of Object.entries(AREAS)) await png(`icons/area-${name}.png`, areaTile(sign), 32, 32);

// The answers about time off, in each preset and a neutral one for a company's own HEX, each for a light band too.
for (const [name, sign] of Object.entries(LEAVES)) {
  for (const [key, accent] of [...Object.entries(PRESETS), ['neutral', GRAPHITE]]) {
    for (const light of [false, true]) {
      await png(`paper/${name}-${key}${light ? '-light' : ''}.png`, leaf(accent, light, sign), LEAF_W + LEAF_PAD * 2, LEAF_TOP + LEAF_H + LEAF_FOOT);
    }
  }
}

console.log(`Wrote ${out}`);
