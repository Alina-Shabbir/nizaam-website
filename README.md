# Nizaam website

Marketing site for **Nizaam – Mobile Shop Management Software** (3D cinematic scroll, glass-barrier CTA, laptop + phone demo).
Built with **Vite + plain HTML/CSS/JavaScript** (no framework). Every section lives in its own folder.

## Run it

```bash
npm install        # once
npm run dev        # opens http://localhost:5173 with live reload
npm run build      # production build -> dist/  (upload this folder to any host)
npm run preview    # serve dist/ locally to check the build
```

Needs Node.js 18 or newer.

## Where things are

```
index.html                  page <head> (title, SEO tags, fonts) + empty <div id="app">
public/images/              images (logo, illustrations) – referenced as images/name.webp
src/
  main.js                   renders the page from the section files, then starts the engine
  config/site.js            WhatsApp number, phone text, pre-filled message  <-- edit contact details here
  styles/
    base.css                design tokens (colours), reset, typography, buttons
    engine.css              scene/pin system, per-element 3D (.sx), HUD, cinema layer
  layout/
    scrollbar/ header/ footer/      each: name.html + name.css + name.js
  sections/
    index.js                PAGE ORDER – add, remove or re-order sections here
    hero/ ribbon/ problem/ barrier/ demo/ cloud/ repairs/
    features/ versus/ audience/ steps/ pricing/ faq/ cta/
                            each: name.html (markup) + name.css (styles) + name.js (registration)
    barrier/barrier.js      the glass-wall logic (click, shatter, scroll lock, auto-advance)
    demo/player.js          demo app screens + player;  demo/icons.js = icon paths;  demo/demo-fit.js = sizing
    features/coverflow.js   3D card carousel logic
  engine/
    core.js                 helpers + shared state
    scenes.js               scroll-progress engine (writes --p, --s1..sN on every .scene)
    sx.js                   per-element scroll 3D;  common-sx.js = rows shared by all sections
    hud.js                  chapter pill + side rail
    smooth.js               guided scrolling: glide + speed cap (tune PIN_SPEED / FREE_SPEED at the top)
    ambient.js              vignette, letterbox, pausing off-screen animation, mouse parallax
    index.js                boots everything
```

## Common changes

**Change a word, price, FAQ or illustration** – open that section's `.html` file (e.g. `src/sections/pricing/pricing.html`). Swap an image by dropping a new file in `public/images/` and changing the `src`.

**Change contact details** – `src/config/site.js`. Any `{{whatsapp}}`, `{{phoneDisplay}}`, `{{whatsappText}}` in an `.html` file is filled from there. (The phone number is also inside the JSON-LD block in `index.html` for search engines – update it there too.)

**Change colours / fonts** – design tokens are the `--g`, `--dg`, `--gold`, `--iv` … variables at the top of `src/styles/base.css`.

**Change how a section looks or animates** – edit that section's `.css`. Scene sections (those with `data-ph` and `--vh` on the `<section>`) are driven by scroll progress: `--p` is 0..1 for the whole section and `--s1..--sN` are the eased progress of each beat listed in `data-ph`.

**Change the demo app screens** – `src/sections/demo/player.js` (the arrays near the top are the screens and their data).

**Add a new section**
1. Copy any section folder (e.g. `src/sections/faq` → `src/sections/offers`) and rename the files.
2. Edit the `.html` (keep a unique `id` on the `<section>`), the `.css`, and the `id` in the `.js`.
3. Add `import offers from './offers/offers.js'` and put `offers` in the `sections` array in `src/sections/index.js`.
4. Optional: list it in `CH` in `src/engine/hud.js` if it should appear in the chapter pill / side rail.
5. Optional: add scroll-3D rows to the `sx` array in its `.js` – `['.css-selector', { rx:'45deg', dz:'-200px' }]`.

**Remove a section** – delete its line from `src/sections/index.js` (and from `CH` in `hud.js`).

## Notes
- Ordinary sections use the class `sec2`; pinned cinematic scenes use `scene` + `data-ph` + a `--vh` height. See the existing sections for the pattern.
- Do not reuse a class name that the demo app already uses (`fx`, `box`, `two`, `side`, `main` ...): its styles live in `sections/demo/demo.css` and would collide.
- Class names are shared across the page's CSS. If you add new rules, prefix them with your section's own class (e.g. `.offers-card`) so they don't affect other sections.
- Visitors with "reduce motion" turned on get the static layout (no scroll choreography).

## Notes (v6)
- Illustrations for **problem**, **cloud** and **repairs** are inline SVG inside each section's `.html` (sharp at any size). Edit them there.
- **Features** is an auto-playing slideshow (`sections/features/coverflow.js`): pause/play, previous/next, swipe, arrow keys. Change `DWELL` to change the speed.
- Fullscreen demo has an **Exit** button (works on touch) and returns to the same scroll position.
- Navbar is solid gold (`header.site` rules at the top of `styles/engine.css`).
- Reveal ranges (`engine/sx.js`) finish inside each section's own scroll.

## SEO
`index.html` has the title, description, canonical, Open Graph / Twitter tags and JSON-LD (Organization, SoftwareApplication, FAQPage). `public/robots.txt` and `public/sitemap.xml` are included.
**Before going live, replace `https://YOUR-DOMAIN.com` with your real domain in those three files.**
Headings are semantic (one `h1`, `h2` per section), every illustration has a text label, and a `<noscript>` summary exists for crawlers without JavaScript.

## Scroll feel
Tune `PIN_SPEED`, `FREE_SPEED`, `GLIDE` and `LEAD` at the top of `src/engine/smooth.js`; slideshow speed: `DWELL` / `MOVE` in `sections/features/coverflow.js`.
