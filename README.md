# ashlyn.app: handoff for Cursor

This folder holds everything from the Claude design prototype ("The Desk" direction, Signal palette) that you need to build the real site.

```
ashlyn-app/
  README.md            ← you are here
  HANDOFF.md           ← the build spec: layout, scroll maths, interactions, open to-dos
  content/site.json    ← every word on the site, as data (roles, work, cases, lab, copy, palette)
  public/assets/       ← scroll video (tilt.webm / tilt.mp4), 4K end still, poster, 3D avatar (.glb), avatar fallback and face, work screenshots
  reference/
    screens/           ← screenshots of the prototype to match
    design-source/     ← the prototype's source files (exact styles and logic, for reference only)
    avatar3d.js        ← the working three.js avatar code from the prototype
```

## Start in Cursor

1. Create the project:
   ```bash
   npx create-next-app@latest ashlyn-app --ts --tailwind --app --eslint
   cd ashlyn-app
   npm i gsap three
   ```
2. Copy `public/assets`, `content`, `reference`, `README.md` and `HANDOFF.md` into the new project.
3. Open it in Cursor and paste this into Agent mode:

> Read HANDOFF.md, content/site.json and the images in reference/screens. Build the ashlyn.app homepage in this Next.js app to match them: a sticky full-screen stage that scrubs public/assets/tilt video with scroll (keyboard → desk), swaps to the 4K still at the end and digitally pushes into the monitor, with the live "Where I fit best" section inside the monitor and the 3D avatar call on the laptop. After the camera move come Where I've worked, About, case studies, The lab and Contact. Build it as typed components driven by content/site.json, never hard-coded copy. Use GSAP ScrollTrigger for the scroll stage and three.js for the avatar (port reference/avatar3d.js). Honour prefers-reduced-motion as HANDOFF.md describes. Build desktop first, then the mobile layout. Treat reference/design-source as the source of truth for exact sizes, colors and timings, but don't copy its template syntax.

4. Work section by section: stage → fit section → work list → case pages → lab and contact → mobile. Check each one against `reference/screens` before moving on.

## Why Next.js

It gives you static export for speed, a real route for each case study (`/work/freshpaint`) that search engines and LinkedIn previews can read, and one-click deploys on Vercel. Vite + React works too if you'd rather keep it lighter; nothing in the spec depends on Next.
