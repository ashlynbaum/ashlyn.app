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
  topShift: number;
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

export function desktopMotion(progress: number, reduce: boolean, steps: string[]): StageMotion {
  const t1 = smoothstep(progress, 0.08, 0.45, reduce);
  const t2 = smoothstep(progress, 0.22, 0.45, reduce);
  const t3 = smoothstep(progress, 0.66, 0.95, reduce);
  const hero = smoothstep(progress, 0.1, 0.22, reduce);
  const workFocus = smoothstep(progress, 0.72, 0.84, reduce);
  return {
    heroOpacity: 1 - hero,
    heroShift: reduce ? 0 : -60 * hero,
    topShift: reduce ? 0 : t1 * 620,
    topScale: reduce ? 1 : 1 + 0.1 * t1,
    topOpacity: 1 - smoothstep(progress, 0.28, 0.45, reduce),
    frontOpacity: t2,
    frontBlur: reduce ? 0 : (1 - t2) * 10,
    frontX: 282.7 * t3,
    frontY: 174.4 * t3 - (reduce ? 0 : 520 * (1 - t2)),
    frontScale: 1 + 1.17 * t3,
    workOpacity: 1,
    workInteractive: workFocus > 0.5,
    dimOpacity: smoothstep(progress, 0.84, 0.95, reduce),
    screenOpacity: 0,
    pipOpacity: smoothstep(progress, 0.9, 0.97, reduce),
    stepLabel: progress < 0.28 ? steps[0] : progress < 0.7 ? steps[1] : steps[2],
  };
}

export function mobileMotion(progress: number, reduce: boolean, steps: string[]): StageMotion {
  const t1 = smoothstep(progress, 0.08, 0.45, reduce);
  const t2 = smoothstep(progress, 0.22, 0.45, reduce);
  const t3 = smoothstep(progress, 0.66, 0.9, reduce);
  const hero = smoothstep(progress, 0.1, 0.22, reduce);
  return {
    heroOpacity: 1 - hero,
    heroShift: reduce ? 0 : -40 * hero,
    topShift: reduce ? 0 : t1 * 560,
    topScale: reduce ? 1 : 1 + 0.1 * t1,
    topOpacity: 1 - smoothstep(progress, 0.28, 0.45, reduce),
    frontOpacity: t2,
    frontBlur: reduce ? 0 : (1 - t2) * 10,
    frontX: -7 * t3,
    frontY: 163.5 * t3 - (reduce ? 0 : 480 * (1 - t2)),
    frontScale: 1 + 0.6 * t3,
    workOpacity: 1,
    workInteractive: false,
    dimOpacity: 0,
    screenOpacity: smoothstep(progress, 0.8, 0.95, reduce),
    pipOpacity: smoothstep(progress, 0.9, 0.98, reduce),
    stepLabel: progress < 0.28 ? steps[0] : progress < 0.7 ? steps[1] : steps[2],
  };
}
