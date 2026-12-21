export function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

/** Smoothstep. Reduced motion turns each range into a hard cut at its midpoint. */
export function smoothstep(progress: number, start: number, end: number, reduce: boolean) {
  if (reduce) return progress >= (start + end) / 2 ? 1 : 0;
  const t = clamp((progress - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export type StageMotion = {
  heroOpacity: number;
  heroShift: number;
  topX: number;
  topY: number;
  topScale: number;
  topOpacity: number;
  frontOpacity: number;
  frontBlur: number;
  frontX: number;
  frontY: number;
  frontScale: number;
  workOpacity: number;
  workInteractive: boolean;
  dimOpacity: number;
  screenOpacity: number;
  pipOpacity: number;
  stepLabel: string;
};

function stepLabel(progress: number, steps: string[]) {
  return progress < 0.28 ? steps[0] : progress < 0.7 ? steps[1] : steps[2];
}

export function desktopMotion(progress: number, reduce: boolean, steps: string[]): StageMotion {
  const hero = smoothstep(progress, 0.1, 0.22, reduce);
  const firstPan = smoothstep(progress, 0, 0.44, reduce);
  const handoff = smoothstep(progress, 0.18, 0.5, reduce);
  const lastPan = smoothstep(progress, 0.48, 0.66, reduce);
  const t3 = smoothstep(progress, 0.66, 0.95, reduce);
  const workFocus = smoothstep(progress, 0.72, 0.84, reduce);
  const hold = reduce ? 0 : 1;
  return {
    heroOpacity: 1 - hero,
    heroShift: reduce ? 0 : -60 * hero,
    topX: -78 * firstPan * hold,
    topY: 86 * firstPan * hold,
    topScale: reduce ? 1 : 1 + 0.28 * firstPan,
    topOpacity: 1 - smoothstep(progress, 0.28, 0.48, reduce),
    frontOpacity: handoff,
    frontBlur: reduce ? 0 : (1 - handoff) * 8,
    frontX: (1 - handoff) * 42 * hold + lastPan * (1 - t3) * -28 * hold + 282.7 * t3,
    frontY: (1 - handoff) * -72 * hold + lastPan * (1 - t3) * 18 * hold + 174.4 * t3,
    frontScale: 1 + (1 - handoff) * 0.16 * hold + lastPan * (1 - t3) * 0.1 * hold + 1.17 * t3,
    workOpacity: 1,
    workInteractive: workFocus > 0.5,
    dimOpacity: smoothstep(progress, 0.84, 0.95, reduce),
    screenOpacity: 0,
    pipOpacity: smoothstep(progress, 0.9, 0.97, reduce),
    stepLabel: stepLabel(progress, steps),
  };
}

export function mobileMotion(progress: number, reduce: boolean, steps: string[]): StageMotion {
  const hero = smoothstep(progress, 0.1, 0.22, reduce);
  const firstPan = smoothstep(progress, 0, 0.44, reduce);
  const handoff = smoothstep(progress, 0.18, 0.5, reduce);
  const lastPan = smoothstep(progress, 0.48, 0.66, reduce);
  const t3 = smoothstep(progress, 0.66, 0.9, reduce);
  const hold = reduce ? 0 : 1;
  return {
    heroOpacity: 1 - hero,
    heroShift: reduce ? 0 : -40 * hero,
    topX: -52 * firstPan * hold,
    topY: 70 * firstPan * hold,
    topScale: reduce ? 1 : 1 + 0.24 * firstPan,
    topOpacity: 1 - smoothstep(progress, 0.28, 0.48, reduce),
    frontOpacity: handoff,
    frontBlur: reduce ? 0 : (1 - handoff) * 8,
    frontX: (1 - handoff) * 28 * hold + lastPan * (1 - t3) * -16 * hold + -7 * t3,
    frontY: (1 - handoff) * -58 * hold + lastPan * (1 - t3) * 14 * hold + 163.5 * t3,
    frontScale: 1 + (1 - handoff) * 0.14 * hold + lastPan * (1 - t3) * 0.08 * hold + 0.6 * t3,
    workOpacity: 1,
    workInteractive: false,
    dimOpacity: 0,
    screenOpacity: smoothstep(progress, 0.8, 0.95, reduce),
    pipOpacity: smoothstep(progress, 0.9, 0.98, reduce),
    stepLabel: stepLabel(progress, steps),
  };
}
