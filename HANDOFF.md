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

- **Text:** eyebrow, headline and accent word (`copy.hero`), then the proof line under the headline (`copy.hero.proofLine`: "Principal PM for AI products. Most recently, Freshpaint CRO: 45 customers using it within two weeks of launch."), 22px desktop / 14px mobile, secondary text colour.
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
- **Hover:** the row gets a tint in its color (`color + 24` alpha), a 5px inset left bar and a colored name. Other rows drop to 0.55 opacity. The "Case study →" label animates too (see section 12).
- **No hover image preview:** it was removed on purpose.
- **Click:** rows with a case (Freshpaint, OneSignal, Accreditron) open it.
- **Mobile:** tap opens the case.

## 7. Case studies

- **Data:** `caseStudies`, keyed `freshpaint`, `onesignal` and `accreditron`. In the prototype they open as an overlay; build them as routes like `/work/freshpaint` with a "← Back" link.
- **Template, in order:** header (kicker, title, dek, four meta items) → hero image → optional second image with caption (`img2`) → 01 The problem → 02 What I did (numbered steps) → 03 Three calls I made (three cards, only if `calls` exists) → Result (three big numbers) → What I'd do differently (only if `diff` exists). Section numbers count on from whichever sections are present.
- **Freshpaint** ("From a feature request to a product strategy"): the main case study, built from the CRO launch deck. Hero is `cases/freshpaint-ai.jpg`, shown `object-fit: contain` on `#F4F5F7` so the whole screenshot shows. Has `calls` and `diff`.
- **Accreditron / Traject** ("From first interview to acquisition"): founder story. Traject was Ashlyn’s company: a product and research studio that also did services work, and built Accreditron, acquired by Bamboo Creative. In "Where I’ve worked" the company row is **Traject**, not Accreditron. Hero `cases/accreditron-request.jpg`, second image `cases/accreditron-profile.jpg` (both use test data, safe to show).
- **"Traject’s government work"** (Accreditron case, after What I did, before the download card; data in `caseStudies.accreditron.governmentWork`): two cards side by side (stacked on mobile), each with a 3px top border in the case colour, a mono kicker, an 800-weight headline (28px desktop, 20px mobile) and one line. MBIE: "The first agile contract". Immigration New Zealand: "The first round of usability research". This is a headline credential; keep it prominent.
- **"How I research" download card** (Accreditron, after What I did; data in `caseStudies.accreditron.download`): cover thumbnail `cases/traject-guide-cover.jpg` (170px desktop, 96px mobile), mono kicker "Traject · Free download · PDF · 8 pages" (a Traject resource handed out at conferences, not authored by Ashlyn: keep that framing), title, one line, and a keycap button "Download the guide ↓" (`<a download>`). Hover: border takes the case colour, cover lifts 4px and tilts -2°, button presses 2px, arrow drops 2px.
- **OneSignal:** still the short template (no calls, no diff).
- **Deliberately left out** of Freshpaint (internal deck material): competitor names and slides, sales playbook, Klarify slides, the ~270 customer count, the ~$100/day AI cap.

## 8. Lab, About, Contact

- **Lab:** `lab`, eight items, each with a tag (App, Calculator, AI pipeline, App, Resource, Writing, Mentoring, Editing) and a real link where one exists. "Design Research, a six-minute guide" downloads `/assets/traject-design-research-guide.pdf` (link text "Download PDF ↓").
- **About:** `copy.about` plus four keycap tiles (`aboutKeys`).
- **Contact:**
  - Big heading and status line.
  - Keycap buttons for Email ↵, LinkedIn ↗ and GitHub ↗ (see section 12).
  - The address hey@ashlyn.app as a copy-to-clipboard button (see section 12).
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

## 12. Interactions (hover, press, copy)

All of these are pure CSS except the copy button. Every one has a `prefers-reduced-motion: reduce` fallback that keeps the colour change and drops the movement. Keyboard focus (`:focus-visible`) gets the same state as hover.

| Element | Rest | Hover / focus | Press / click |
|---|---|---|---|
| Footer keycaps (Email, LinkedIn, GitHub) | `box-shadow: 0 6px 0 <key-shadow>, 0 14px 30px <accent @ 50%>` | `translateY(3px)`, shadow `0 3px 0` and glow `0 8px 18px`; 0.1s | `translateY(6px)`, shadow `0 0 0` |
| Keycap icons (↵, ↗) | static | glow `text-shadow: 0 0 2px, 0 0 10px, 0 0 18px` in the key's accent @ 50%; nudge ↵ `-2px, 1px`, ↗ `2px, -2px`; 0.25s `cubic-bezier(.2,.8,.2,1)`; stays while hovered | — |
| hey@ashlyn.app | mono, secondary colour | underline draws in left→right (1px, 0.3s), text turns lime, ⧉ icon slides in, tooltip above: "Click to copy" | copies via `navigator.clipboard.writeText` (fallback: hidden textarea + `execCommand('copy')`); tooltip turns lime, "Copied to clipboard ✓", icon becomes ✓, resets after 1.8s; `aria-live` announces "Email address copied to clipboard" |
| "Rather just talk?" bubble (bottom right, end of the camera move) | surface pill, avatar with 2px lime ring | lifts 3px, 1px lime outline; avatar ring pulses outward like a video-call speaking indicator (`0 0 0 2px → 0 0 0 12px transparent`, 1.2s, repeats); arrow nudges 3px right with a lime glow | opens the booking link (mailto for now) |
| "Case study →" (work rows) and "Read the case study →" (case cards) | label in the row/card colour | highlighter sweep behind the words: the colour at 32% (`color-mix`), lower 45% of the line, `background-size 0% → 100%`, 0.32s; arrow slides 6px right, 0.3s | opens the case |
| Fit cards | 4px top border in role colour | lift 4px, border and glow in role colour | swap to tabs (see section 4) |
| Tabs | muted | text and underline take the tab's colour | — |

On mobile there is no hover: keycaps press on tap (`:active`), and the email address is a tap-to-copy button with the same confirmation.

## 13. New in this drop: Nowthen and French vocab cases, and a visual lab

- **Two more case studies** in `caseStudies`: `nowthen` ("Your plan, minus the PDF") and `frenchvocab` ("A French lesson that makes itself"). Both open from the lab ("Case study →") and appear as tabs in the case view.
- **Hero phones** (`heroPhones`): instead of a single hero image, one to three iPhone frames on a band in the case colour. Frame: black bezel (radius 46px, 8px padding, 1px #2E2E2E inner ring), 9:19.5 screen, Dynamic Island pill. A full-screen phone capture (like `lab/french-vocab-phone.jpg`, 1290×2796) fills the screen with `object-fit: cover` and sets `isl: none`, because it already has its own status bar and Dynamic Island.
- **"The product, screen by screen"** (`screens`, Nowthen): groups with a kicker, heading, one line, and 2–3 screenshots with mono captions. Desktop: 280px text column + 3 shots; mobile: stacked, 2 shots per row.
- **Pipeline + evals** (`pipe`, `evals`, French vocab): seven stage cards in a row (2 per row on mobile); a stage with a real check gets a filled chip and a border in the case colour. Then a four-column evals table: Stage, What’s checked, How it’s tested, On a fail.
- **TODOs for Cursor (French vocab):** every `TODO` in `caseStudies.frenchvocab` (pipe[].check, evals[].what/how/fail, and the cost-per-video result) should be filled from the pipeline repo: the actual eval for each stage, how it scores (model, threshold, transcribe-and-compare, etc.), the retry rule on a fail, and the real cost per video. Remove any row that has no real check rather than inventing one.
- **Nowthen to confirm:** role wording ("Founder: research, design and build"), stage ("MVP prototype") and the platform line. Screens (`public/assets/cases/nowthen/*.jpg`) are full iPhone captures, 9:19.5 with a status bar, Dynamic Island and home indicator, built from 1x prototype renders and upscaled 2x. Re-export from the prototype at 3x for production, keeping the same framing.
- **Lab, Studio-style grid** (`reference/design-source/Desk-Lab-Bento.dc.html`): replaces the lab list. 12-column grid, rows 7/5, 5/7, then four 3-column tiles; frames 440px, 400px and 300px tall; caption under each frame. Assets: `lab/french-vocab-phone.jpg`, `cases/nowthen/nowthen-today.png`, `lab/whencaniquit-results.jpg` (the scenario comparison view), `lab/aligned-cover.jpg` (shown with `mix-blend-mode: multiply` on #F5F5F5), `cases/traject-guide-cover.jpg`. Minimum Viable Ceremonies shows three real print cards fanned (`lab/mvc-void.png`, `mvc-hackathon.png`, `mvc-retro.png`, back to front; re-export at higher resolution from the print file). Phones must fit inside their frames with room to spare: 168px wide in the 440px frame, 152px in the 400px frame. Mobile: one column, frames 320px tall.
- **Hover tilt:** the phones, books and cards tilt in 3D towards the cursor on a spring, like the sticker on the old ashlyn.app (`react-spring`, `useSpring` with `{ mass: 5, tension: 350, friction: 40 }`, `perspective(600–800px) rotateX/rotateY`, scale about 1.06). Use `@react-spring/web` (current version), track the pointer relative to the tile, not the window; max roughly 9° on X and 11° on Y; keep each object’s resting rotation. Skip it for `prefers-reduced-motion` and on touch (`hover: none`).
- **Links:** French vocab → https://www.tiktok.com/@french.vocab · Handbook v1 → https://product-handbook.ashlyn.app/ · Aligned → https://www.alignedthebook.com/

**Screen straightening (fix):** the monitor overlay is pinned to the photo's four corners, which are skewed by perspective (in the last frame the top edge drops 32px and the left side is 48px taller than the right). As the camera pushes in, the corners now blend to a flat rectangle centred on the monitor (centre 617.1, 335.8 in video pixels; 900.8 × 502.9), using smoothstep over scroll progress 0.60–0.88. At full push the site is perfectly square and fills the viewport. See `quadM(..., flat)` in `Desk-Desktop.dc.html`.

## 14. New in this drop: Where I fit best, Case studies and About, redesigned

These replace the current sections on the homepage. Design source for each is in `reference/design-source/` (`Desk-Fit-v2`, `Desk-Cases-v2`, `Desk-About-v2`); content is in `content/site.json`.

**Where I fit best: one question** (`fitQuestion`, plus the existing `fit` / role data). Lives inside the monitor screen (1440×804).
- Heading "What are you hiring for?" with the how-I-work line beside it (it replaces the three how-I-work columns).
- Five keycaps in a radio group (`role="radiogroup"`, each `role="radio"` with `aria-checked`): AI & agents, Growth, Martech & lifecycle, Regulated, 0→1. Resting: #F5F5F5 with a 6px #BDBDBD shadow and the role's colour as a dot; hover presses 3px; selected fills with the role colour, shadow 2px, soft glow.
- Picking one swaps the answer below: kicker in the role colour, 38px headline, a case study link card, and three proof points (48px number + line + where). The answer fades up (0.45s, staggered) and does nothing under reduced motion. Default: AI & agents. "Share this view" shows the role's `?for=` URL; picking a key should update the URL with `history.replaceState`, and the laptop avatar caption should follow the selection.
- Case links in the role data now use the current Freshpaint title ("From a feature request to a product strategy").

**Case studies: visual** (`homeCases`). Four tiles in the lab rhythm, 12 columns, gap 24px: Valley AI (7) + Freshpaint (5), then OneSignal (5) + Traject (7). Frame heights 460px then 420px. Caption: mono kicker in the case colour, 28px title, a 34px result number with one line, then "Read the case study →" with the highlighter sweep. The same spring tilt as the lab (section 13).
- Valley AI's visual is drawn in HTML, not an image: a dark board on a dot grid, "code factory · running" with a glowing lime dot, and five lanes (Backlog, Building, Testing, Merge gate, Shipped) of blank cards, one lime card in Building. No client data in it, on purpose.
- Traject shows two browser windows (request and profile). Freshpaint and OneSignal each show one window.
- Nowthen is no longer a case study: it lives in the lab only (three phones on violet #B07CFF, linking to nowthenapp.com) and was removed from the case tabs. Its case data stays in `caseStudies.nowthen` with `labOnly: true` in case it comes back.

**Valley AI case** (`caseStudies.valleyai`, first case tab): problem, what I did, "The factory, stage by stage" (7 stages; reuses the pipeline section with custom `pipeTitle`), "Guardrails" table (reuses the evals table with `evalTitle`), "Three things we changed" (`callsTitle`), results. The case template now takes `pipeTitle`, `evalTitle` and `callsTitle`.
- TODOs to fill: what 50x is measured against (keep the claim only with a clear baseline), the factory's tools and models (`pipeStack`), and the remaining guardrail cells. Keep client details high level: no staff names, ticket numbers or product-domain details.

**About: photo and story** (`about`). Two columns, 5/7: the photo (`assets/about/ashlyn-paris.jpg`, 3:4, radius 22px, rotated −2°, sticky, spring tilt) with a mono caption; then "About", "Hi, I’m Ashlyn." (64px), four paragraphs at 19px/1.6 (the last one in full white), four fact keycaps (13+, 2, 1, 2) and a "Now" line with a glowing lime dot. Ashlyn to confirm: "started out as a software engineer", the Gig Wage wording and the photo caption.

## 11. Open to-dos (content Ashlyn still needs to supply)

- [ ] Calendar booking link for "Book a call" and the "Rather just talk?" bubble (currently `mailto:`); with a booking link the bubble can say "Book 20 minutes →"
- [x] No downloadable résumé by design: `/resume/` is a web page, LinkedIn covers the rest
- [ ] Real testimonial quotes (section is hidden until then)
- [ ] Product screenshots for Gig Wage (Accreditron and Freshpaint now have real ones)
- [ ] Approval for the Freshpaint customer quote (500 hours of agency time saved)
- [ ] Reconcile "40% adoption of AI chat in one quarter" (fit section, work row, proof points) with the case study's "45 customers within two weeks": keep both only if both are true
- [ ] Flux Federation material for a case study
- [ ] OneSignal: "What I'd do differently" and the three calls, if it gets the full template
- [ ] Company and dates for the Software engineer row
- [ ] Link for the Product Development Handbook v1 (TikTok now links to @french.vocab) (Aligned now links to alignedthebook.com)
- [ ] Product Development Handbook: v1 is labelled the pre-AI edition; v2 (roles merge after AI) is being drafted. When v2 is ready, host both on the site, e.g. /handbook/v1 and /handbook/v2, with a link between them
- [ ] Confirm the "Group PM leading a team of PMs" wording
- [ ] Open Graph image and per-page meta titles and descriptions
