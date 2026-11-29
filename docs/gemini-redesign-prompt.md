# Redesign brief: Palembang romantic wedding invitation

You are redesigning the UI of an existing digital wedding invitation. Make it more aesthetic, smoother to scroll and animate, and more romantic, with ornaments rooted in Palembang (South Sumatra) culture. Improve what is there; do not rebuild the app from scratch.

## 1. Read before changing anything

- `README.md`: folder layout, config, backgrounds, ornaments.
- `src/config/wedding.config.ts`: all invitation data (names, dates, venues, photos, music, text) and the default theme. Every piece of content comes from here. Never hard-code content in components.
- `src/components/sections/InvitationContent.tsx`: page order. Each page is wrapped in `CreamPage` (`tone="cream"` or `tone="red"`).
- `src/components/motion/`: `Ornament` (pop-in, then a gentle sway), `CreamPage` (per-page watercolor background), `FloralFrame`, `LimasFrame` (unused gold frame with a Rumah Limas roof).
- `src/app/globals.css`: theme tokens, typography classes (`.t-display`, `.t-h1`, `.t-body`, …), buttons, textures.

Stack: Next.js 16 App Router (Turbopack, `cacheComponents`), React 19 with the React Compiler lint rules, TypeScript, Tailwind CSS v4 (`@theme inline` tokens), Framer Motion, GSAP ScrollTrigger, Lenis smooth scroll, lucide-react, next/font.

## 2. Hard constraints

1. **Keep all content and behavior.** Every section stays: cover gate, hero, couple, Quran verse, story, gallery, footage, countdown, events, dresscode, RSVP, live stream, gift, filter, wishes, closing. Keep the `?to=` guest name, music toggle, RSVP/wishes forms, add-to-calendar and map links.
2. **Keep the client's artwork.** Keep the Rumah Limas cover illustration (`public/images/rumah-limas-cover.webp`). Keep the two watercolor page backgrounds (`cream-page-*` and `red-page-*`) unless you replace them with something clearly better in the same style. Do not use other templates' assets or copyrighted art.
3. **Palette.** Ivory `#FAF6F0`, champagne `#E6D5C1`, dusty burgundy `#7A2E2E` (no bright or neon red), antique gold `#C5A059`, espresso `#3D2B1F` for text instead of black. Change colors through the theme tokens in `wedding.config.ts` and `globals.css`, not hard-coded hex values scattered through components.
4. **Mobile-first.** The content column is at most 500px wide. Test at 375×812 and 414×896. There must be no horizontal scroll, and text must never sit on top of busy ornaments; keep the center 65–70% of each page calm.
5. **Performance.**
   - Animate only `transform` and `opacity`.
   - Do not use `background-attachment: fixed`.
   - Use WebP for images and lazy-load anything below the cover.
   - Keep the total size of new ornament assets under about 400 KB.
   - Respect `prefers-reduced-motion`.
6. **Code quality.** `npx eslint src`, `npx tsc --noEmit` and `npm run build` must all pass. Follow the React Compiler rules: do not call setState synchronously inside effects; use `useSyncExternalStore` or event callbacks instead. Tailwind class names must be literal strings, never built by concatenation.
7. Keep the project in `~/Projects/undangan-digital`. It must not be inside iCloud (`~/Documents`).

## 3. Design direction: "Romantic Adat Palembang"

The mood should be **elegant, sacred and warm**, like a family heirloom: red-and-gold lacquer, songket woven with gold thread, and candle-lit jasmine. Use Palembang motifs with restraint, not as clutter.

**Cultural motifs to draw from** (render them as soft watercolor washes or fine gold-ink linework, never as hard-edged vector stickers):
- **Songket Palembang:** *lepus* (dense gold weave), *tabur* (scattered jasmine buds), and *bunga cina*. Use them as faint 3–5% watermarks, thin border bands and dividers.
- **Pucuk rebung** (bamboo-shoot triangles / tumpal): top and bottom borders, and section dividers.
- **Lakuer Palembang** (red-and-gold lacquer carving): corner ornaments, curling tendrils (*sulur*), *bunga tanjung* (five-petal star flower), lotus.
- **Rumah Limas:** the roof silhouette with its stepped tiers (*kekijing*) and the *simbar* / crossed-horn roof crest, used as arch shapes for photo frames and section headers.
- **Aesan Gede / Paksangko:** the bridal crown silhouette and gold *kembang goyang* hairpins. These suit the couple section and the monogram.
- **Romantic florals that fit the region:** jasmine (*melati*), red and blush roses, cempaka, lotus. Avoid generic Western boho ferns and eucalyptus as the main motif.

**Typography:** headings and names in Cormorant Garamond; body text in Lora; one calligraphic script (Great Vibes) used sparingly, for "&" and short romantic phrases. Use generous line height, small-caps eyebrow labels with wide letter-spacing, and a clear type scale.

**Layout:** symmetrical, formal compositions. Use arched photo frames shaped like the Limas roof. Use thin double gold lines with short gaps instead of heavy boxes. Leave plenty of white space between pages, with soft transitions between cream and red pages instead of hard edges.

## 4. Motion: smoother and more romantic

- **Cover gate:** keep the "doors split open" idea, but make it feel like opening carved lacquer doors: a warm gold light leaks through the seam first, then both halves swing open with a slight 3D rotation, about 1.6–2.0s with ease-in-out. The music fades in, not cutting in abruptly.
- **Page entrances:** headings reveal through a soft mask; body text fades up 12–16px; ornaments "bloom" (scale 0.9→1 with opacity, no bouncy springs on large art); photos settle from scale 1.04 to 1. Stagger items by 60–90ms. Each item should animate once per page view and not re-trigger repeatedly while you scroll back and forth.
- **Ambient motion:**
  - very slow swaying of ornaments (≤1.5°, 6–9s loops)
  - an optional subtle drift of falling jasmine petals or gold dust: at most 12 particles, paused when off screen, and disabled for reduced motion
  - a gentle parallax (≤20px) on page backgrounds, using transform only
- **Scrolling:** keep Lenis and tune it so scrolling feels gentle, not floaty (duration around 1.0–1.1, easing out-expo). Make sure GSAP ScrollTrigger refreshes after the gate opens and after images load.
- **Micro-interactions:** buttons get a soft gold glow and lift on hover/tap; the RSVP submit shows a small lacquer-seal stamp animation on success; the countdown digits flip smoothly.

## 5. Section ideas (keep all data bindings)

- **Hero:** the couple's names under a Rumah Limas roof-crest arch, a small Aesan Gede crown above the monogram, and the date set between two pucuk rebung lines.
- **Couple:** two arched portraits facing each other, linked by a gold songket ribbon with a bunga tanjung knot between them.
- **Quran verse:** centered on rose paper in a lacquer-corner frame, with a faint songket watermark behind it.
- **Story:** a vertical timeline whose markers are small bunga tanjung, joined by a thin gold sulur line.
- **Countdown / Events:** cards shaped like lacquer boxes (rounded rectangles with a carved gold inner line) and a pucuk rebung crest on top of each.
- **Gift:** an envelope styled like a songket-wrapped gift with a lacquer wax seal.
- **Closing:** a soft candle-light glow, jasmine petals, and a monogram inside a crown silhouette.

## 6. How to work

1. First, write a short plan listing which files you will change and which new assets (SVG or WebP) you will create, and show it to me before you start.
2. Implement in small steps. After each step, run `npx eslint src` and `npx tsc --noEmit`.
3. Create new ornaments as optimized SVG (gold linework) or WebP with transparency (watercolor). Put them in `public/ornaments/palembang/` and register them in `src/config/ornaments.ts`.
4. When done: run `npm run build`, check the page at 375px and 414px widths, and summarize what changed, with before/after notes for each section.
5. Do not commit or push without asking me first.
