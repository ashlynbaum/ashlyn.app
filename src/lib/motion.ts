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
  workOpacity: number;
  workInteractive: boolean;
  screenOpacity: number;
  pipOpacity: number;
  stepLabel: string;
};

function stepLabel(progress: number, steps: string[]) {
  return progress < 0.28 ? steps[0] : progress < 0.7 ? steps[1] : steps[2];
}

export function desktopMotion(progress: number, reduce: boolean, steps: string[]): StageMotion {
  const hero = smoothstep(progress, 0.08, 0.2, reduce);
  const settled = smoothstep(progress, 0.94, 0.98, reduce);
  return {
    heroOpacity: 1 - hero,
    heroShift: reduce ? 0 : -60 * hero,
    workOpacity: 1,
    workInteractive: settled > 0.5,
    screenOpacity: 0,
    pipOpacity: smoothstep(progress, 0.97, 1, reduce),
    stepLabel: stepLabel(progress, steps),
  };
}

export function mobileMotion(progress: number, reduce: boolean, steps: string[]): StageMotion {
  const hero = smoothstep(progress, 0.08, 0.2, reduce);
  return {
    heroOpacity: 1 - hero,
    heroShift: reduce ? 0 : -40 * hero,
    workOpacity: 1,
    workInteractive: false,
    screenOpacity: smoothstep(progress, 0.94, 0.99, reduce),
    pipOpacity: smoothstep(progress, 0.97, 1, reduce),
    stepLabel: stepLabel(progress, steps),
  };
}
