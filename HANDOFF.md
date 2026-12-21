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

## 2. The scroll stage (desktop)

- The page scroller holds a 3400px-tall block. Inside it sits a `position: sticky; top: 0; height: 900px; overflow: hidden` stage.
- Progress is `p = clamp(scrollTop / 2500, 0, 1)`.
- `sm(a, b)` is smoothstep: `t = clamp((p-a)/(b-a)); t*t*(3-2t)`.

| Value | Formula | Drives |
|---|---|---|
| `h` | `sm(.10, .22)` | Hero text fades out (`opacity 1-h`, `translateY(-60h)`) |
| `t1` | `sm(0, .44)` | First frame camera pan: top-down photo drifts and eases scale while it stays on screen |
| `aO` | `1 - sm(.28, .48)` | Top-down photo opacity |
| `t2` | `sm(.18, .50)` | Last frame pans in from above as the camera tilts up: front photo opacity, light blur, and a matching move into the desk view |
| `t2b` | `sm(.48, .66)` | Last frame keeps panning, drifting down and easing in, until the push begins |
| `t3` | `sm(.66, .95)` | Camera push into the monitor (below) |
| `workO` | `sm(.72, .84)` | Fit section inside the monitor fades in |
| `dimO` | `sm(.84, .95)` | A black layer over the front photo hides the room at the end |
| `pipO` | `sm(.90, .97)` | "Still on the call?" bubble appears; progress label fades |

**Layers**, all inside the stage:
- **Top-down photo** (`desk-top.jpg`): 1600×900 at `left: -80px`, `object-fit: cover`, `brightness(.62)`.
- **Front photo** (`desk-front.jpg`, screens already blacked out): 1600×900 at `left: -80px`, `brightness(.92)`.
  - `transform-origin: 517.3px 275.6px`.
  - Transform: `translate(42·(1−t2) − 28·t2b·(1−t3) + 282.7·t3 px, −72·(1−t2) + 18·t2b·(1−t3) + 174.4·t3 px) scale(1 + 0.16·(1−t2) + 0.1·t2b·(1−t3) + 1.17·t3)`.
  - The first frame pans with `translate(-78·t1 px, 86·t1 px) scale(1 + 0.28·t1)`.
- **Screens inside the front-photo layer** (so they move with it). Positions are percentages of the 1600×900 layer:
  - **Monitor:**
    - Position: `left 8.93%; top 7.41%; width 46.80%; height 46.43%`.
    - Clip: `clip-path: polygon(0% 0%, 99.52% 4.27%, 100% 98.58%, 0.32% 100%)`.
    - Content: a 1440×804 page scaled `0.52` from the top-left, which renders the fit section.
  - **Laptop:**
    - Position: `left 62.95%; top 26.72%; width 23.21%; height 26.85%`, background `#050505`.
    - Clip: `clip-path: polygon(4.81% 1.97%, 100% 0%, 98.40% 100%, 0% 96.06%)`.
    - Content: an 860×560 video-call UI scaled `0.4319`.
- **Header:** sticky, with nav buttons that smooth-scroll to sections and a "Résumé ↓" link.
- **Progress label:** bottom-right ("01 / the keyboard … scroll ↓").

**After the stage:** Where I've worked → About → Case studies → (Testimonials, hidden) → The lab → Contact.

**Upgrade path:** swap the two stills for a ~120-frame image sequence scrubbed by the same progress value. See `reference/screens/05-motion-spec.png`.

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
  - The same pan runs on mobile, with shorter travel: first frame `translate(-52·t1 px, 70·t1 px) scale(1 + 0.24·t1)`, last frame arriving from `-58px` and continuing a short pan before the push.
  - Push transform: `translate(-7·t3 px, 163.5·t3 px) scale(1 + 0.6·t3)`, composed with the pan above.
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
- [ ] Optional: replace the two stills with a filmed or AI-generated camera move
