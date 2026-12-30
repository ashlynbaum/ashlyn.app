# Site audit

Checked 23 Dec 2026, evening CT. Baseline is `master` at `6669197`, which is what https://ashlyn.app is serving. Local pages were rendered from that commit at `http://localhost:3000`. Live HTML was spot-checked for the homepage hero and the Valley AI share tags.

This branch only records the audit. It does not change the site.

PR 17, on `cursor/remove-see-the-work-a53c`, removes the hero “See the work” button. That change is not merged, so the live site and this audit still include the button.

## What is in good shape

- Homepage hero shows the eyebrow, the headline, and the pill `Now: helping product teams rethink how they build with AI`.
- Nav is Work, Lab, About, Contact. `/resume/` returns 404.
- About shows the four-paragraph bio, the Paris photo, and the facts 13+, 2, and 1.
- Career journey rows match the current copy. Valley AI opens `https://valleyai.pro`. Freshpaint, OneSignal, and Traject / Accreditron open their case pages.
- Case cards: Valley AI `50x`, Freshpaint `1 in 6`, OneSignal `6x`, Traject `0-1 GovTech` / `from problem to customer`.
- Fit proofs use `1 in 6` within two weeks and OneSignal `6x` within a year. The old 40% and 4x lines are not on the rendered fit screen.
- Freshpaint case result leads with `On stage`. OneSignal results are only `6x` and trust / deliverability.
- Valley AI case has no visible `TODO`. The 50x result says the factory ships code 24 hours a day without a person, unless it is blocked.
- French vocab title is `A video producing pipeline that self publishes`. Results include `~6¢` to make each video.
- Nowthen kicker is `Nowthen · Founder`. The page is not labelled as a case study.
- Handbook v2 is off the public site. `/handbook/v2/` and `/handbook/v2/welcome/` return 404. The hub says the new edition is coming soon, and the v2 card is not a link.
- Checked outbound links returned 200: valleyai.pro, nowthenapp.com, whencaniquitmyjob.com, minimal.cards, alignedthebook.com, colabcohorts.com, the Google Calendar booking page, and Buy Me a Coffee.
- Case-to-case next links resolve. TikTok links on the French vocab page point at `@french.vocab`.

## Fix before launch

### Handbook v1 links and typos

These still render on the public handbook:

- Collect Data: `roadmap` goes to `http://localhost:8000/product-handbook/sort`, and `Feature Spec` goes to `http://localhost:8000/product-handbook/spec`.
- Capture Context: `Feature Spec` goes to `http://localhost:8000/product-handbook/spec`.
- Define a Feature: `next page: Prioritise` goes to `/handbook/v1/define-a-feature/product-handbook/sort`, which returns 404. The chapter is Prioritize.
- Welcome: the visible address is `hey@ashlyn.app`, but the `hey@` link is `mailto:product@ashlyn.app`.
- Welcome: the ProductLed source link `https://www.productled.org/foundations/the-rise-of-the-growth-product-manager` lands on the Appcues homepage.
- Welcome: `If you have any feedback for me the product feature development handbook…`
- Measure: `Key actions per sessoin`.

### Share image

`/work/valleyai/` has no Open Graph image, on the local build and on ashlyn.app. The other case pages have one.

### Hero button

The live hero still has `See the work`. It jumps to `#work`, Career journey. PR 17 removes the button and is waiting on review. This audit does not merge that PR.

## Needs a decision

- Freshpaint adoption is written two ways. The case card and fit proofs say `1 in 6` within two weeks. The Career journey row says `17%` customer adoption within two weeks.
- The last Career journey row is still `Software engineering` / `Full-stack engineer · Pre-2016`, with no company name.
- The Traject homepage card says `From problem to customer`. The case page title is still `From first interview to acquisition`, and the case result still says `Exit` / acquired by Bamboo Creative.
- The lab French vocab line says the pipeline posts to TikTok every day, on its own. The case page says a failed check blocks the post.
- The lab Nowthen tile opens `https://nowthenapp.com`. `/work/nowthen/` is public, but nothing on the homepage links to it.
- Unused copy in `content/site.json` still has the old 40% and 4x lines, a Résumé nav label, and a full résumé object. None of that is on a public page.

## Layout and keyboard

Checked on the rendered homepage, not with a full accessibility scan.

- At 1440×900, the `Book 20 min` bubble covers the COLAB Cohorts tile in The lab, including part of the title.
- At 390×844, the same bubble covers About body text and the Freshpaint case card.
- After the skip link, Tab still reaches off-screen stage controls first: `Book 20 min`, then the fit role buttons, then `See the work`. The brand and the Work link come after that.
- Unknown URLs, including `/resume/` and `/handbook/v2/`, return 404 with the homepage title `Ashlyn Baum`.

## Pages checked

`/`, `/work/valleyai/`, `/work/freshpaint/`, `/work/onesignal/`, `/work/accreditron/`, `/work/frenchvocab/`, `/work/nowthen/`, `/handbook/`, `/handbook/v1/` and its eight chapters, `/handbook/v2/`, `/resume/`, `/lab/design-research/`, and a missing URL.

Viewports for the homepage screenshots: 1440×900 and 390×844.
