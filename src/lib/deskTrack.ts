export type Point = [number, number];
export type Quad = [Point, Point, Point, Point];

export const VIDEO_W = 640;
export const VIDEO_H = 360;
/** End of the shipped clip. Scroll scrubs the whole camera move, including the push into the monitor. */
export const PAN_END = 20;
/** Settled front view, used as the reduced-motion still. Both screens are visible. */
export const STILL_TIME = 9;

export const MONITOR_W = 720;
export const MONITOR_H = 402;
export const LAPTOP_W = 430;
export const LAPTOP_H = 280;

type ScreenKey = {
  t: number;
  monitor: Quad | null;
  laptop: Quad | null;
};

// Corners are video pixels, order TL, TR, BR, BL. Quads sit slightly outside the glass so screen content cannot leak.
const KEYS: ScreenKey[] = [
  { t: 0, monitor: null, laptop: [[446, -6], [642, -6], [634, 58], [428, 66]] },
  { t: 0.5, monitor: null, laptop: [[430, -6], [642, -6], [632, 68], [412, 76]] },
  { t: 1, monitor: null, laptop: [[416, -6], [642, -6], [630, 74], [398, 82]] },
  { t: 1.5, monitor: [[-4, -4], [70, -4], [62, 28], [-4, 32]], laptop: [[408, -6], [642, -6], [628, 82], [390, 90]] },
  { t: 2, monitor: [[-4, -4], [208, -4], [192, 54], [-4, 58]], laptop: [[396, -6], [642, -6], [630, 90], [380, 98]] },
  { t: 2.5, monitor: [[-4, -4], [310, -4], [294, 86], [-4, 92]], laptop: [[400, -6], [642, -6], [626, 112], [382, 120]] },
  { t: 3, monitor: [[-4, -4], [384, -4], [370, 120], [-4, 126]], laptop: [[404, -6], [642, -6], [624, 132], [390, 140]] },
  { t: 3.5, monitor: [[0, -4], [386, -4], [372, 142], [4, 148]], laptop: [[410, 4], [632, 0], [614, 150], [398, 156]] },
  { t: 4, monitor: [[2, -2], [380, -2], [368, 164], [8, 170]], laptop: [[414, 16], [610, 12], [588, 170], [404, 176]] },
  { t: 4.5, monitor: [[16, -2], [374, -2], [364, 180], [20, 186]], laptop: [[410, 42], [592, 36], [572, 182], [402, 188]] },
  { t: 5, monitor: [[26, -2], [370, -2], [362, 192], [30, 196]], laptop: [[406, 64], [580, 60], [568, 194], [398, 198]] },
  { t: 5.5, monitor: [[32, 4], [366, 2], [360, 196], [34, 200]], laptop: [[404, 74], [574, 70], [562, 196], [398, 200]] },
  { t: 6, monitor: [[36, 8], [364, 6], [358, 198], [38, 202]], laptop: [[402, 80], [572, 76], [560, 198], [396, 202]] },
  { t: 7, monitor: [[40, 14], [362, 12], [358, 202], [42, 206]], laptop: [[402, 86], [570, 82], [558, 200], [396, 204]] },
  { t: 8, monitor: [[40, 16], [362, 14], [358, 204], [42, 208]], laptop: [[402, 86], [570, 82], [558, 200], [396, 204]] },
  { t: 11, monitor: [[40, 16], [362, 14], [358, 204], [42, 208]], laptop: [[402, 86], [570, 82], [558, 200], [396, 204]] },
  { t: 11.5, monitor: [[34, 12], [370, 10], [364, 210], [34, 214]], laptop: [[400, 84], [578, 80], [566, 206], [394, 210]] },
  { t: 12, monitor: [[28, 8], [378, 6], [372, 214], [24, 218]], laptop: [[406, 82], [590, 78], [580, 210], [400, 214]] },
  { t: 12.5, monitor: [[16, 2], [390, 0], [384, 224], [12, 228]], laptop: [[414, 80], [610, 76], [600, 214], [408, 218]] },
  { t: 13, monitor: [[4, -2], [404, -2], [396, 232], [2, 236]], laptop: [[424, 78], [644, 74], [644, 220], [418, 224]] },
  { t: 13.5, monitor: [[-2, -4], [428, -4], [420, 244], [-2, 248]], laptop: [[442, 78], [644, 74], [644, 228], [436, 232]] },
  { t: 14, monitor: [[-4, -4], [450, -4], [442, 256], [-4, 260]], laptop: [[468, 80], [644, 76], [644, 240], [462, 244]] },
  { t: 14.5, monitor: [[-4, -4], [478, -4], [470, 270], [-4, 274]], laptop: [[496, 84], [644, 80], [644, 255], [490, 260]] },
  { t: 15, monitor: [[-4, -4], [508, -4], [500, 282], [-4, 288]], laptop: [[528, 88], [644, 84], [644, 270], [522, 274]] },
  { t: 15.5, monitor: [[-4, -4], [534, -4], [526, 298], [-4, 304]], laptop: [[556, 92], [644, 88], [644, 280], [550, 284]] },
  { t: 16, monitor: [[-4, -4], [560, -4], [552, 310], [-4, 316]], laptop: [[588, 96], [644, 92], [644, 290], [582, 294]] },
  { t: 16.5, monitor: [[-4, -4], [586, -4], [580, 324], [-4, 330]], laptop: [[618, 148], [644, 144], [644, 268], [614, 272]] },
  { t: 17, monitor: [[-4, -4], [612, -4], [606, 336], [-4, 342]], laptop: null },
  { t: 18, monitor: [[-6, -6], [646, -6], [646, 366], [-6, 366]], laptop: null },
  { t: 20, monitor: [[-6, -6], [646, -6], [646, 366], [-6, 366]], laptop: null },
];

function lerp(a: number, b: number, u: number) {
  return a + (b - a) * u;
}

function lerpQuad(a: Quad, b: Quad, u: number): Quad {
  return a.map((point, i) => [lerp(point[0], b[i][0], u), lerp(point[1], b[i][1], u)]) as Quad;
}

function blendQuad(a: Quad | null, b: Quad | null, u: number): Quad | null {
  if (a && b) return lerpQuad(a, b, u);
  return u < 0.5 ? a : b;
}

export function screensAt(time: number): { monitor: Quad | null; laptop: Quad | null } {
  const t = Math.max(0, Math.min(PAN_END, time));
  if (t <= KEYS[0].t) return { monitor: KEYS[0].monitor, laptop: KEYS[0].laptop };
  const last = KEYS[KEYS.length - 1];
  if (t >= last.t) return { monitor: last.monitor, laptop: last.laptop };
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i];
    const b = KEYS[i + 1];
    if (t < a.t || t > b.t) continue;
    const u = (t - a.t) / (b.t - a.t);
    return { monitor: blendQuad(a.monitor, b.monitor, u), laptop: blendQuad(a.laptop, b.laptop, u) };
  }
  return { monitor: last.monitor, laptop: last.laptop };
}

/**
 * Scroll follows the clip's own timing.
 * 0–.40 tilts from overhead to the front view (0–7.3s).
 * .40–.48 holds that view briefly (7.3–10.4s).
 * .48–.94 pushes into the monitor (10.4–20s).
 * The last 6% of the stage holds the close-up.
 */
export function panTime(progress: number, reduce: boolean, duration = PAN_END) {
  if (reduce) return Math.min(STILL_TIME, duration);
  const end = Math.min(PAN_END, duration);
  const p = Math.max(0, Math.min(1, progress));
  const tiltEnd = Math.min(7.3, end);
  const holdEnd = Math.min(10.4, end);
  if (p <= 0.4) return (p / 0.4) * tiltEnd;
  if (p <= 0.48) return tiltEnd + ((p - 0.4) / 0.08) * (holdEnd - tiltEnd);
  if (p <= 0.94) return holdEnd + ((p - 0.48) / 0.46) * (end - holdEnd);
  return end;
}

export type VideoBox = { left: number; top: number; width: number; height: number };

export function desktopVideoBox(): VideoBox {
  return { left: -80, top: 0, width: 1600, height: 900 };
}

export function mobileVideoBox(): VideoBox {
  const width = 390;
  const height = (390 * VIDEO_H) / VIDEO_W;
  return { left: 0, top: (844 - height) / 2, width, height };
}

export function mapQuad(quad: Quad, box: VideoBox): Quad {
  const sx = box.width / VIDEO_W;
  const sy = box.height / VIDEO_H;
  return quad.map(([x, y]) => [box.left + x * sx, box.top + y * sy]) as Quad;
}

/** CSS matrix3d that maps the overlay rectangle onto a screen quad. */
export function matrixForQuad(width: number, height: number, quad: Quad) {
  const src: Quad = [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height],
  ];
  const h = homography(src, quad);
  return `matrix3d(${h[0]}, ${h[3]}, 0, ${h[6]}, ${h[1]}, ${h[4]}, 0, ${h[7]}, 0, 0, 1, 0, ${h[2]}, ${h[5]}, 0, ${h[8]})`;
}

function homography(src: Quad, dst: Quad) {
  const a: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [u, v] = dst[i];
    a.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    a.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const h = solve(a, b);
  return [...h, 1];
}

function solve(matrix: number[][], rhs: number[]) {
  const n = rhs.length;
  const m = matrix.map((row, i) => [...row, rhs[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
    }
    [m[col], m[pivot]] = [m[pivot], m[col]];
    const div = m[col][col] || 1e-12;
    for (let j = col; j <= n; j++) m[col][j] /= div;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = m[row][col];
      for (let j = col; j <= n; j++) m[row][j] -= factor * m[col][j];
    }
  }
  return m.map((row) => row[n]);
}
