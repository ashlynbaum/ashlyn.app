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
  laptopInteractive: boolean;
  screenOpacity: number;
  pipOpacity: number;
  stepLabel: string;
};

function stepLabel(progress: number, steps: string[]) {
  return progress < 0.28 ? steps[0] : progress < 0.7 ? steps[1] : steps[2];
}

export function desktopMotion(progress: number, reduce: boolean, steps: string[]): StageMotion {
  const hero = smoothstep(progress, 0.1, 0.22, reduce);
  // The fit section stays on the monitor for the whole stage, so its buttons
  // stay clickable while that page is readable. Laptop call controls lock once
  // the push has carried the laptop off the clickable area.
  const settled = smoothstep(progress, 0.72, 0.84, reduce);
  return {
    heroOpacity: 1 - hero,
    heroShift: reduce ? 0 : -60 * hero,
    workOpacity: 1,
    workInteractive: true,
    laptopInteractive: settled <= 0.5,
    screenOpacity: 0,
    pipOpacity: smoothstep(progress, 0.9, 0.97, reduce),
    stepLabel: stepLabel(progress, steps),
  };
}

export function mobileMotion(progress: number, reduce: boolean, steps: string[]): StageMotion {
  const hero = smoothstep(progress, 0.1, 0.22, reduce);
  const screen = smoothstep(progress, 0.9, 0.98, reduce);
  return {
    heroOpacity: 1 - hero,
    heroShift: reduce ? 0 : -40 * hero,
    // Phone keeps the monitor dark; the native fit screen takes over after the push.
    workOpacity: 0,
    workInteractive: false,
    laptopInteractive: false,
    screenOpacity: screen,
    pipOpacity: smoothstep(progress, 0.97, 1, reduce),
    stepLabel: stepLabel(progress, steps),
  };
}

/** Tablet keeps the live fit page on the monitor during the camera move.
 *  The full-view sheet still fades in at the end so the question fills a narrow view. */
export function tabletMotion(progress: number, reduce: boolean, steps: string[]): StageMotion {
  const hero = smoothstep(progress, 0.1, 0.22, reduce);
  const screen = smoothstep(progress, 0.9, 0.98, reduce);
  const settled = smoothstep(progress, 0.72, 0.84, reduce);
  return {
    heroOpacity: 1 - hero,
    heroShift: reduce ? 0 : -40 * hero,
    workOpacity: 1,
    workInteractive: true,
    laptopInteractive: settled <= 0.5,
    screenOpacity: screen,
    pipOpacity: smoothstep(progress, 0.97, 1, reduce),
    stepLabel: stepLabel(progress, steps),
  };
}
