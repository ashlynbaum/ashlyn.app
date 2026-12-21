# ashlyn.app

Personal site for Ashlyn Baum. The homepage is a scroll-driven desk: a top-down keyboard photo, a front view of the monitor and laptop, then the work, about, case studies, lab, and contact.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The static site is written to `out/`. Firebase Hosting is still the deploy target:

```bash
npm run build
firebase deploy
```

## Content and design

- Every word on the site comes from `content/site.json`.
- The build spec is `HANDOFF.md`. Exact layout, type, and timings also live in `reference/design-source/`.
- Photos, the 3D avatar, and work screenshots live in `public/assets/`.
- The original handoff notes are kept in this README's companion files from the design drop; start with `HANDOFF.md`.

Case studies are routes: `/work/freshpaint`, `/work/onesignal`, and `/work/accreditron`.

Share links that preselect a fit role: `/?for=ai`, `growth`, `martech`, `regulated`, or `0to1`. `health` maps to `regulated`.
