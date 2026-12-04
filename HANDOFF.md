# DarkvoyagerLabs: handoff (paste into the next AI together with the zip)

Static site (plain HTML/CSS/JS, no build step). Deployed on Netlify; the owner also tests on GitHub Pages (project URL: username.github.io/REPO/).
Owner: Adib Alam (founder). Be warm, concise, and verify in a headless browser (Playwright + Chromium works; stub CDNs, none are used now).

## 1. State of the project (what is DONE)
- index.html: homepage (hex-field hero, project card deck, connect section). Typography: headings Space Grotesk, body Inter, Orbitron ONLY for the wordmark. "Meet the team" -> about.html#team. Projects links already point to projects.html.
- about.html + css/about.css + js/about.js: cinematic About page (hero orbit in Three.js loaded on demand, GSAP/ScrollTrigger, timeline, static team cards: Adib Alam Founder & CEO, Lucky Bera Co-founder & CBO, chief contributors Arav Kumar Choudhary (Mutare) and Priyam Chakraborty (Sovereign, priyam.6711@proton.me), contact connect@darkvoyagerlabs.com). Verified dark/light/mobile/reduced-motion/no-GSAP.
- 404.html: on-brand, but still uses ROOT-ABSOLUTE paths (see TODO 3).
- Performance: only 3 self-hosted fonts in fonts/ (inter-var, space-grotesk-var, orbitron-wordmark subset), libs in js/vendor/ (pinned), scripts deferred, covers as WebP.
- Caching: `_headers` is the only header source (Netlify). Only /fonts/* and /js/vendor/* are immutable. `python3 tools/stamp.py` adds ?v=<hash> to local css/js/img refs; run before every deploy.
- Palette just changed (UNTESTED visually, test it): see section 4. Edited css/style.css tokens, css/about.css, 404.html, js/about.js (lime traveller), js/main.js (hex field light theme now Arctic white/cyan: bg 0xf2f8fb, tile 0xe3f2f7).
- projects.html: MARKUP WRITTEN (header with Projects active, hero "What We're Building.", empty #legend, #sys, #chaps with #rail, closing CTA "More Is on the Way.", footer). It links css/projects.css, js/projects.js (existing data), vendor gsap/ScrollTrigger, js/projects-page.js.

## 2. DONE in the latest session / TO DO
DONE: css/projects.css + js/projects-page.js written (projects.html now renders: legend, orrery, 4 chapters, rail, closing); "View all projects" pill (`.vall`) on index; GitHub Pages fixes (404 base detector + relative paths, fetch(location.pathname), manifest start_url "./", .nojekyll); new mobile menu (opaque theme-aware sheet that opens from the burger corner, numbered links, scroll lock via `html.menu-lock`, wordmark stays above it on about/projects/404); Priyam Chakraborty card + email; palette 60-30-10 verified and glows softened (about.css tokens); stamp.py run.
Note: the orrery uses class `.unl` (NOT `.dim`, which is the homepage overlay in style.css).
TO DO: test on real phones; test under a real github.io /REPO/ subfolder incl. a deep missing URL; add privacy.html/terms.html and projects/*/logo.svg (live site only); sitemap/robots still point to the netlify.app domain.

## 3. projects.html design spec ("the lab system")
Data: `window.PROJECTS` from js/projects.js (single source). Fields per item: n name, t type, g tags[], d description, p bullets[]. Show reversed array order (Mutare first, Advanced Country Simulator second, then two "coming soon" ideas). Do NOT invent facts: only status text that exists in the data ("In active development", "On the launchpad", "Currently in the lab"). Logos: `projects/<name>/logo.svg` (folder may be missing in test zips): add `<img onerror=remove>`.
- **Hero (two columns):** headline "What We’re Building." (reuse about hero type scale), sub "From products in the lab to ideas still on the launchpad.", `#legend` = ordered list (number, name, status) linking to chapters (also the accessible nav). Right: `#sys` orrery. Each project = a numbered circular planet (34px, number inside) on its own orbit ring (diameters about 34/58/80/100% of the system size). Active builds: lime planet + solid ring. Launchpad ideas: transparent planet, dashed dim ring. Orbits rotate slowly (CSS), the planet counter-rotates so the number stays upright, paused on hover/focus; tooltip with project name on hover. Centre = DVL mark in a faint glow. Faint conic radar sweep (low opacity). Pointer tilt max ~8deg via CSS vars with transition. Reduced motion: static.
- **Chapters:** one full section per project, 12-col grid, text 5 cols + art viewport 6 cols, alternating sides. Text: number, status chip, type line, huge name (`.disp`, masked word reveal), tag chips (drop "Soon" and duplicates of type), description, bullet list with thin top borders and a short lime dash marker. Viewport `.vp`: 4/3, rounded 28px, glass, corner ticks, slow scan line, subtle parallax on the art. Launchpad chapters render dim/dashed ("unlit").
- **Generated SVG art** (viewBox 0 0 400 300, strokes via currentColor/CSS vars, `.art *{fill:none}` to beat the global `svg path{fill:currentColor}`): Mutare = hub with a rounded-square M mark and six small tiles on a rotating dashed ring; Country Simulator = wireframe globe (latitude ellipses, meridians animated with scaleX phase offsets) with node-and-link network and a travelling dash; launchpad = dashed counter-rotating rings, crosshair, quick scan arc (seed varies rotation).
- **Rail:** fixed left chapter index (dots + progress line), only at >=1420px, current chapter highlighted via ScrollTrigger.
- **Closing:** reuse `.join` from about.css. Buttons: "Follow the Journey" -> index.html#connect, "Meet the team" -> about.html#team.
- Same animation gate as about.js: head script adds `anim` unless reduced motion, sets `window.__projOK`; initial hidden states only under `.anim`; remove `anim` if GSAP missing. Render chapters from data BEFORE animating. `<noscript>` message already in markup.

## 4. Style rules (do not break)
- **Color rule 60-30-10 on every page.** Dark: Obsidian black (#05070b, 60%), Night blue (#0c1430, 30%), Electric lime (#b6ff2a, 10%). Light: Arctic white (#f2f8fb, 60%), Cyan (#bfeaf2 surfaces, #139cb5 strokes, 30%), Electric lime (#b6ff2a, 10%). The light accent is NOW the same electric lime (the old #4a7a00 is gone). Lime on white is low contrast, so use lime only for fills, dots, hairlines, buttons (text on lime is #0a1200); glyphs/icons/focus rings use `--acg` (lime in dark, near-black in light).
- Tokens live in css/style.css (`--bg --ink --mute --blue --acc --acg --line --gs --card`); extras (`--sig --glow1/2 --edge --edge2 --panel --grain`) in css/about.css. Theme follows prefers-color-scheme.
- Fonts: Orbitron strictly for the wordmark ("D" logo + "arkvoyagerLabs", `#brand` and `.fl`). Headlines Space Grotesk 500-700, tight tracking (-0.04em), body Inter. Do not add fonts.
- Tone: restrained, cinematic, premium. Thin borders, glass surfaces, soft blue light, subtle grain, no heavy glow, no fake stats/logos/testimonials/people. Sentence-style labels (no tracked all-caps eyebrows). Typographic apostrophes in copy.
- Motion: GSAP+ScrollTrigger only, no scroll hijacking, no Lenis. Content must be readable without JS animation and with reduced motion.
- Performance: no new dependencies unless essential; self-host; defer scripts; never mark HTML/CSS/JS/images immutable (stale-cache bug). Netlify headers only in `_headers`.
- Header/footer/nav markup is shared; copy it from about.html. Nav hrefs are relative (index.html#connect etc.).
- Testing recipe: Playwright Chromium, screenshots at 1440x900 dark+light, 390x844 dark+light, reduced-motion, GSAP-blocked, overflow check (`scrollWidth<=clientWidth`), console errors (ignore swiftshader "GL Driver" warnings).

## 5. Known open items
- Team photos pending. Footer privacy.html / terms.html and projects/*/logo.svg are not in the zip (live site only). Sitemap/robots point to the netlify.app domain. Not tested on real devices.
