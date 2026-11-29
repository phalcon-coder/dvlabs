# DarkvoyagerLabs: About page handoff (paste this into the next AI)

## Project
Static site (plain HTML/CSS/JS, no build step), deployed on Netlify. Root = this folder.
Task: cinematic About page at /about (about.html). Homepage is NOT to be redesigned. Do not break other pages.

## Done
- about.html (new): 6 sections in order: hero, who we are, mission & vision, approach timeline, our people, final CTA. Header (brand, nav, burger menu) and footer match the homepage.
- css/about.css (new): all About styling. Loads after css/style.css.
- js/about.js (new): GSAP+ScrollTrigger animation, timeline progress, team rendering, Three.js hero orbit (loaded on demand, CSS fallback if no WebGL).
- Team: static cards in about.html (`<section id="team">`, homepage "Meet the team" links to about.html#team). Leadership: Adib Alam (Founder & CEO), Lucky Bera (Co-founder & CBO). Chief Contributors: Arav Kumar Choudhary (Mutare), Priyam Pal (Sovereign, email to be added). Initials stand in for photos; to add a photo replace `<span class="ini">` with an `<img>` (see comment in file). js/team.js was removed. General contact: connect@darkvoyagerlabs.com (shown under the final CTA).
- index.html + css/style.css (edited, typography only): headings moved from Orbitron to Space Grotesk via `--disp`; Space Grotesk added to the Google Fonts link; style.css cache query bumped to ?v=4.

## Performance + caching (round 2)
- Fonts: only 3 files in fonts/ (72 KB total): inter-var.woff2 (body, wght 300-600), space-grotesk-var.woff2 (display, 300-700), orbitron-wordmark.woff2 (subset to the letters of "DarkvoyagerLabs"; wordmark only). @font-face at top of style.css, preloaded in the HTML. If the wordmark text ever changes, re-subset Orbitron with pyftsubset.
- three, GSAP, ScrollTrigger self-hosted in js/vendor/ (pinned versions); all scripts `defer`; dead Lucide script removed from index (createIcons was never called).
- Hex background pixel ratio capped (1.5 desktop, 1.25 small screens).
- project-covers images converted to WebP (8.6 MB -> 1.6 MB); pages updated. Originals kept only where used by og:image.
- Cache: `_headers` is the ONLY header source (netlify.toml has none). Old rule `/*.png immutable 1yr` caused stale images and is gone. HTML/CSS/JS/images use Netlify default (revalidate every visit); only /fonts/* and /js/vendor/* are immutable.
- Before each deploy run `python3 tools/stamp.py` (adds ?v=<content hash> to local css/js/img refs; skips fonts).

- 404.html (new): on-brand page using root-absolute paths (/css, /fonts, /logo.svg) so it works at any missing URL depth; noindex. Netlify serves it automatically.

## Rules to keep
- Orbitron ONLY for the wordmark ("D" logo + "arkvoyagerLabs"): `#brand` and `.fl` in style.css. Never elsewhere.
- Palette: dark = black shades 60 / night blue 30 / lime #b6ff2a 10. Light = white shades 60 / cyan 30 / lime 10 (text accent #4a7a00). Theme follows prefers-color-scheme.
- Animation gate: `<html>` gets `anim` only if motion is allowed; initial hidden states exist only under `.anim`. If GSAP fails, `anim` is removed after 4.5s and everything shows. Reduced motion = still page.
- No scroll hijacking, no Lenis, no SplitType (own tiny word splitter). Do not invent team members, stats, logos.
- Existing `svg path{fill:currentColor}` in style.css forces fills; stroke icons need `fill:none` overrides.

## Verified (headless Chromium, local copies of CDN libs)
Desktop 1440 dark+light, laptop, tablet, mobile 390 dark; no console errors, no horizontal overflow; reduced-motion and GSAP-blocked fallbacks render the full page; homepage fonts/layout intact.

## Open items
1. Team: add photos and Priyam Pal's email when available.
2. Nav "Projects" on About points to index.html#projects (the homepage uses projects.html, which is not in the zip). Footer privacy.html / terms.html are also not in the zip.
3. Homepage logs 404s for projects/*/logo.svg (folder missing from the zip) and uses cdn.simpleicons.org for social icons; both pre-existing. Project cover pages reference ../../logo.png / logo_light.png which are also not in the zip.
4. Homepage light-mode mobile menu has low contrast (dark overlay); fixed only on About in about.css. Same 4-line fix could go in style.css.
5. Not tested on real devices/GPU; check hero orbit performance on a low-end phone. Sitemap/robots still reference the netlify.app domain.
