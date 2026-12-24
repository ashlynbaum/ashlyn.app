import corners from "../../content/screen-corners.json";

export const VIDEO_W = 1920;
export const VIDEO_H = 1080;
export const FRAME_COUNT = 186;
export const FPS = 24;
export const LAST_FRAME = FRAME_COUNT - 1;

export const MONITOR_W = 1440;
export const MONITOR_H = 804;
export const LAPTOP_W = 860;
export const LAPTOP_H = 560;

export const MCX = corners.mc[0];
export const MCY = corners.mc[1];
export const MONITOR_GLASS_W = corners.mw;
export const MONITOR_GLASS_H = corners.mh;

const MON = corners.mon.split(",").map(Number);
const LAP = corners.lap.split(",").map(Number);

export type StageKind = "desktop" | "tablet" | "phone";

export type CameraLayout = {
  kind: StageKind;
  transform: string;
  mon: string;
  lap: string;
  showLaptop: boolean;
};

export function stageKind(width: number, height: number): StageKind {
  if (width >= 1024 && width > height) return "desktop";
  if (width >= 600) return "tablet";
  return "phone";
}

export function scrollSpan(kind: StageKind) {
  return kind === "desktop" ? 2500 : 1556;
}

export function frameTime(frame: number) {
  const f = Math.max(0, Math.min(LAST_FRAME, frame));
  return (f + 0.5) / FPS;
}

/** Scroll progress to the video frame. Reduced motion holds frame 0, then the last frame. */
export function frameOf(progress: number, reduce: boolean) {
  if (reduce) return progress < 0.3 ? 0 : LAST_FRAME;
  if (progress < 0.05) return 0;
  const t = Math.max(0, Math.min(1, (progress - 0.05) / 0.45));
  return Math.round(t * LAST_FRAME);
}

function smooth(progress: number, start: number, end: number, reduce: boolean) {
  if (reduce) return progress >= (start + end) / 2 ? 1 : 0;
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

type FlatQuad = { f: number; cx: number; cy: number; w: number; h: number };

/** Maps a w×h rectangle onto the four corners stored for one frame. Same maths as quadM in the prototype. */
export function quadM(tab: number[], frame: number, w: number, h: number, flat?: FlatQuad) {
  const o = frame * 8;
  let x0 = tab[o];
  let y0 = tab[o + 1];
  let x1 = tab[o + 2];
  let y1 = tab[o + 3];
  let x2 = tab[o + 4];
  let y2 = tab[o + 5];
  let x3 = tab[o + 6];
  let y3 = tab[o + 7];
  if (flat && flat.f > 0) {
    const left = flat.cx - flat.w / 2;
    const right = flat.cx + flat.w / 2;
    const top = flat.cy - flat.h / 2;
    const bottom = flat.cy + flat.h / 2;
    const mix = (from: number, to: number) => from + (to - from) * flat.f;
    x0 = mix(x0, left);
    y0 = mix(y0, top);
    x1 = mix(x1, right);
    y1 = mix(y1, top);
    x2 = mix(x2, right);
    y2 = mix(y2, bottom);
    x3 = mix(x3, left);
    y3 = mix(y3, bottom);
  }
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(den) < 1e-6) return "scale(0)";
  const g = (sx * dy2 - dx2 * sy) / den;
  const hh = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + hh * x3;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + hh * y3;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, x0, y0, 0, 1]
    .map((value) => +value.toFixed(6))
    .join(",")})`;
}

export function monitorMatrix(frame: number, flatAmount = 0) {
  return quadM(MON, frame, MONITOR_W, MONITOR_H, {
    f: flatAmount,
    cx: MCX,
    cy: MCY,
    w: MONITOR_GLASS_W,
    h: MONITOR_GLASS_W * (MONITOR_H / MONITOR_W),
  });
}

export function laptopMatrix(frame: number) {
  return quadM(LAP, frame, LAPTOP_W, LAPTOP_H);
}

export function cameraLayout(
  width: number,
  height: number,
  progress: number,
  frame: number,
  reduce: boolean,
): CameraLayout {
  const kind = stageKind(width, height);
  const scale = Math.max(width / VIDEO_W, height / VIDEO_H);
  const pushStart = kind === "desktop" ? 0.62 : 0.66;
  const pushEnd = kind === "desktop" ? 0.95 : 0.9;
  const ez = smooth(progress, pushStart, pushEnd, reduce);

  let fx = 0.5;
  if (kind === "phone") fx = 0.28 + (0.325 - 0.28) * ez;
  if (kind === "tablet") fx = 0.3 + (0.325 - 0.3) * ez;

  const x = clamp(width / 2 - fx * VIDEO_W * scale, width - VIDEO_W * scale, 0);
  const y = (height - VIDEO_H * scale) / 2;

  let pzEnd = 1.6;
  const deskMargin = 12;
  if (kind === "desktop") {
    // Fit the settled monitor inside the viewport so the last proof stays on screen.
    pzEnd = Math.min(
      width / (MONITOR_GLASS_W * scale),
      (height - deskMargin * 2) / (MONITOR_GLASS_H * scale),
    );
  }
  if (kind === "tablet") pzEnd = (1.1 * width) / (MONITOR_GLASS_W * scale);
  const pz = 1 + ez * (pzEnd - 1);

  let px = 0;
  let py = 0;
  if (kind === "desktop") {
    px = ez * (width / 2 - (x + MCX * scale));
    const settledHalf = (MONITOR_GLASS_H * scale * pzEnd) / 2;
    const unshiftedCenter = y + MCY * scale;
    const centered = height / 2 - unshiftedCenter;
    // Keep the settled glass, including the Daily proof, inside the stage.
    const minShift = deskMargin + settledHalf - unshiftedCenter;
    const maxShift = height - deskMargin - settledHalf - unshiftedCenter;
    const shift = minShift <= maxShift
      ? clamp(centered + 40, minShift, maxShift)
      : centered;
    py = ez * shift;
  }

  return {
    kind,
    transform: `translate(${(x + px).toFixed(2)}px, ${(y + py).toFixed(2)}px) scale(${scale.toFixed(5)}) translate(${MCX}px, ${MCY}px) scale(${pz.toFixed(4)}) translate(${-MCX}px, ${-MCY}px)`,
    mon: monitorMatrix(frame, smooth(progress, 0.6, 0.88, reduce)),
    lap: laptopMatrix(frame),
    // Laptop stays on for desktop and a narrowed landscape window; phone/portrait hide it.
    showLaptop: kind === "desktop" || (width >= 768 && width > height),
  };
}

export function videoBrightness(progress: number, reduce: boolean) {
  return 0.62 + 0.3 * smooth(progress, 0.2, 0.5, reduce);
}

export function stillOpacity(progress: number, reduce: boolean) {
  if (reduce) return progress < 0.3 ? 0 : 1;
  return progress >= 0.5 ? 1 : 0;
}

export function roomDim(progress: number, reduce: boolean, kind: StageKind) {
  if (kind !== "desktop") return 0;
  return smooth(progress, 0.8, 0.93, reduce);
}
