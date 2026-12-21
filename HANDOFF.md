# ashlyn.app build spec ("The Desk")

All content lives in `content/site.json`. Exact styles live in `reference/design-source/Desk-Desktop.dc.html` (desktop, 1440×900), `Desk-Mobile.dc.html` (390×844) and `Desk-Case.dc.html` (case pages). In those files, `{{ name }}` placeholders are computed in the `renderVals()` function at the bottom.

## 1. Look and feel

- **Palette (Signal):**
  - Background `#0A0A0A`, surface `#141414`, surface 2 `#222222`.
  - Lines `#262626` / `#404040`.
  - Text `#FAFAFA`, secondary text `#D4D4D4`, muted `#A3A3A3`.
  - Accents: lime `#C6FF3D` (lead, buttons, highlights), coral `#FF5C39`, blue `#3D7BFF`, violet `#B07CFF`, mint `#2EE6C5`.
  - Keycap buttons: `#F5F5F5` with a `#BDBDBD` shadow.
- **Fit role colors:** AI & agents = lime, Growth = coral, Martech & lifecycle = mint, Regulated = violet, 0→1 = blue.
- **Type:**
  - Schibsted Grotesk (700–800, tight tracking -0.035em to -0.045em) for headings.
  - Schibsted Grotesk 400–500 for body.
  - Martian Mono 11–13px for labels and metadata.
  - All three are Google Fonts.
- **Screenshots to match:** `reference/screens/01–05`. File 03 shows the four key scroll moments.

## 2. The scroll stage (all screen sizes)

The camera move has three parts:

1. **Tilt (video):** `tilt.webm` / `tilt.mp4` (1920×1080, 186 frames at 24fps, keyframe every 8 frames so it scrubs smoothly). Scroll sets `video.currentTime = (frame + 0.5) / 24`. Don't call `play()`.
2. **Hold:** at the end of the tilt, `desk-front-4k.jpg` (the exact last frame, in 4K) replaces the video.
3. **Push (digital):** the zoom into the monitor is a CSS transform on that still, so the site on the monitor stays sharp and locked to the glass. A black layer fades the room out around the screen.

**Screens:** both screens are off (plain black) in the video. Your live HTML sits on them, mapped with `matrix3d` onto per-frame corner positions in `content/screen-corners.json`:
- `mon` and `lap` each hold 186 frames × 4 corners (TL, TR, BR, BL), in 1920×1080 video pixels.
- The corners outline the glass: tracked from each screen's outer edge against the lit wall, then inset past the bezel and the monitor's logo strip. A pixel or two of slip just reads as black bezel.
- `mc`, `mw` and `mh` give the monitor's center, width and height on the last frame.
- The matrix maths is `quadM()` in `reference/design-source/Desk-Desktop.dc.html`.

**One layout formula for every viewport (W × H):**
- `S = max(W/1920, H/1080)` covers the viewport with the video.
- `X = clamp(W/2 − FX·1920·S, W − 1920·S, 0)`, `Y = (H − 1080·S)/2`.
- `FX` is the focus point across the frame (0–1).
- Everything (video, still, dim layer, both screen overlays) sits in one 1920×1080 wrapper with `transform-origin: 0 0`.
- The wrapper's transform is `translate(X+PX, Y+PY) scale(S) translate(mc) scale(PZ) translate(−mc)`.
- During the push, `PZ` and `PX/PY` ease from 0 so the monitor ends up centered.

| Viewport | FX (focus) | Push ends at | After the push |
|---|---|---|---|
| Desktop, landscape tablet (≥ 1024 wide, wider than tall) | 0.5 | monitor width = viewport width, center at (W/2, H/2+40) | the fit section is the live page on the monitor |
| Portrait tablet (600–1023 wide) | 0.30 → 0.325 (left keyboard → monitor) | monitor width ≈ 1.1 × W | a native full-screen fit section fades in (as on mobile), because monitor text would be too small |
| Phone (< 600 wide) | 0.28 → 0.325 | zoom 1.6× about the monitor | a native full-screen fit section fades in |

**Timeline** (p = scroll progress, 0–1):

| Range | What happens |
|---|---|
| 0–0.05 | Frame 0 |
| 0.05–0.50 | Frames 0 → 185 |
| 0.50 | 4K still on |
| 0.62–0.95 | Push (desktop) |
| 0.66–0.90 | Push (phone) |
| 0.80–0.93 | Room fades to black (desktop) |
| 0.72–0.84 | Monitor content appears |
| 0.10–0.22 | Hero text fades |

- **Brightness:** `0.62 → 0.92` over 0.2–0.5, so the hero text stays readable.
- **Reduced motion:** jump straight from frame 0 to the still, with no push easing.
- **Laptop overlay:** desktop and landscape tablet only. On narrower screens the laptop is off-frame.
- **Load:** preload the poster and 4K still. Lazy-load the video, serving WebM (4 MB) first and MP4 (6.9 MB) for Safari. Re-encode with a longer GOP (12–16) if load matters more than scrub smoothness.

## 3. Hero (over the top-down photo)

- **Text:** eyebrow, headline and accent word (`copy.hero`).
- **Callout pill:** `heroCallouts.Now`, with a lime CTA that scrolls to the work.
- **"Skip the intro ↓":** scrolls to `p = 0.98`, which is `scrollTop 2450` on desktop and `1556` on mobile.
- **Clicks:** hero text is `pointer-events: none`; only the pill and the skip link are clickable while `h < .5`.

## 4. "Where I fit best" (inside the monitor)

The section has two states.

1. **Overview (nothing selected):**
   - Heading.
   - Lede, then three "how I work" points (`copy.fitIntro.points`) in a 3-column row.
   - "What are you hiring for?" label.
   - Five cards (`fitRoles[*].label` + `.need` + "See the proof →"), each with a 4px top border in the role color.
   - Card hover: lift 4px and add a glow in the role color.
2. **Selected:**
   - The intro and cards fade out (170ms: opacity 0, translateY -36px, scale .9).
   - A tablist animates in, staggered (each tab: from opacity 0, +56px, scale 1.35; 0.5s).
   - The panel shows:
     - `kicker` and a share URL with a "Copy link" button.
     - `head`.
     - Three proof points (`pts`: big number in the role color, text, source).
     - "Go deeper: {case} →", which opens the case study.

**Tabs:**
- They are "Overview" plus the five roles.
- Use `role="tablist"`/`tab`/`tabpanel` with `aria-selected`, and support Arrow keys, Home and End.
- The selected tab gets a 3px underline in its color; hover previews the color.

**Selecting a role also:**
- Highlights the matching companies in Where I've worked (`fitRoles[k].hi`) and dims the others to 0.3.
- Shows "Highlighted for {role} · Show all" above the list.

**Share links:** `?for=ai|growth|martech|regulated|0to1` preselects a role on load (`health` maps to `regulated`).

## 5. Laptop call (3D avatar)

- **Call UI:** a black call tile with the avatar, the name tag "Ashlyn Baum · Valley AI · Austin", a small "You" tile, mic and camera buttons, and a lime "Book a call" button.
- **3D avatar:** port `reference/avatar3d.js`.
  - Uses three.js 0.170 + GLTFLoader and loads `/assets/avatar.glb`.
  - Recolors parts by name. Normalize names first: `name.replace(/_/g,' ').replace(/\s+\d+$/,'')`.
  - Glasses are tortoiseshell brown and hair is brown.
  - Bakes pink blush into the Head mesh's vertex colors.
  - Lights: a hemisphere light, a warm key, a violet rim (`#d98cff`), and a point light that follows the cursor.
  - The head turns gently toward the pointer.
- **Fallback:** show `avatar-fallback.png` (bobbing gently) until the model loads, and keep it when reduced motion is on or WebGL is missing.
- **"Still on the call?" bubble:** shows `avatar-face.png` and appears bottom-right near the end of the camera move.

## 6. Where I've worked

- **Data:** `work`, eight rows; Software engineer comes last.
- **Grid:** dot 20px · company (min 330px, 30px bold, no wrap) · title 180px (mono) · years 92px (mono) · description · "Case study →" 110px.
- **Rows:** at least 76px tall with 14px/16px padding and a top border. The section has 128px of padding above and below, with 120px side padding.
- **Hover:** the row gets a tint in its color (`color + 24` alpha), a 5px inset left bar and a colored name. Other rows drop to 0.55 opacity.
- **No hover image preview:** it was removed on purpose.
- **Click:** rows with a case (Freshpaint, OneSignal, Accreditron) open it.
- **Mobile:** tap opens the case.

## 7. Case studies

- **Data:** `caseStudies`, keyed `freshpaint`, `onesignal` and `accreditron`. In the prototype they open as an overlay; build them as routes like `/work/freshpaint` with a "← Back" link.
- **Sections shown:** header/meta, hero image, 01 The problem, 02 What I did (numbered steps), 03 Result (big numbers).
- **Sections hidden until written:** "What I chose not to do", "Artifacts" and "What I'd do differently". Keep them in the data model, behind a flag.

## 8. Lab, About, Contact

- **Lab:** `lab`, seven items, each with a tag (App, Calculator, AI pipeline, App, Writing, Mentoring, Editing) and a real link where one exists.
- **About:** `copy.about` plus four keycap tiles (`aboutKeys`).
- **Contact:**
  - Big heading and status line.
  - Keycap buttons for Email, LinkedIn and GitHub.
  - Footer.

## 9. Mobile (390×844)

- **Stage:** progress = `scrollTop / 1556`.
  - Front layer `transform-origin: 485px 258.5px`.
  - Transform: `translate(-7·t3 px, 163.5·t3 − 480·(1−t2) px) scale(1 + 0.6·t3)`.
  - Monitor content scale `0.4875`.
- **Fit section:** at the end of the move, a native full-screen layer takes over with the fit section, rather than reading it through the monitor:
  - Intro as compact rows.
  - Cards in 2 columns, name and "See the proof" only.
  - Tabs scroll sideways.
- **Navigation:** a "Menu" button opens a sheet; work rows open cases on tap.

## 10. Reduced motion and accessibility

- **`prefers-reduced-motion: reduce`:**
  - Every `sm()` becomes a hard cut at its midpoint, so the stage steps through three stills.
  - No blur, no tab or card animation, no avatar motion or 3D.
- **Accessibility:**
  - All photos need alt text (see the design source).
  - The canvas gets `aria-label`.
  - Decorative layers get `aria-hidden`.
  - Keyboard: the tablist, nav buttons and work rows must all work with the keyboard. Make work rows real buttons or links in the build.

## 11. Open to-dos (content Ashlyn still needs to supply)

- [ ] Calendar booking link for "Book a call" and "Book 20 min" (currently `mailto:`)
- [x] No downloadable résumé by design: `/resume/` is a web page, LinkedIn covers the rest
- [ ] Real testimonial quotes (section is hidden until then)
- [ ] Product screenshots for Gig Wage and Accreditron, and better in-product shots for the case studies
- [ ] Case study text for "What I chose not to do" and "What I'd do differently", plus the $M figure in the Freshpaint result
- [ ] Company and dates for the Software engineer row
- [ ] Links for TikTok (French vocab), Product Handbooks and Aligned
- [ ] Confirm the "Group PM leading a team of PMs" wording
- [ ] Open Graph image and per-page meta titles and descriptions
