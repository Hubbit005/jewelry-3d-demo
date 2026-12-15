# Noctelle — Ember

A concept site for a fictional high-jewellery brand, built as a portfolio study.
**Noctelle is not a real brand.** Pieces, prices and imagery are fictional.

Live: https://hubbit005.github.io/jewelry-3d-demo/

## What it does

- **Scroll film.** A pinned section scrubs a 481-frame film (four chained 4K shots) as you scroll, from a wide shot to the stone, the claws and the pavé, then back out. Detail cards slide in when the camera settles; the frame narrows so the ring stays in view.
- **Craft.** Campaign frames with copy on alternating sides, a full-bleed candle frame and three macro loops that play only on screen.
- **Configurator.** A procedural Three.js ring: six stones, four metal options and an engraving drawn live inside the band. The stone is a custom shader that traces light inside its facets.
- **Day / night.** The switch runs a GLSL wipe from the toggle; the page and the 3D scene change under it.
- **Collection and bag.** Four packshots, a three-piece set and a bag drawer (no checkout).

## Stack

Vite, React, TypeScript, Tailwind CSS v4, Lenis and Three.js. One `requestAnimationFrame` loop drives scrolling, the film, parallax and the 3D scene; nothing goes through React state while scrolling. Three.js loads only when the configurator comes near.

Phones get the same page with lighter 3D (lower pixel ratio, no bloom, fewer bounces in the stone). With `prefers-reduced-motion` the film becomes a still and everything is shown at once.

```bash
npm install
npm run dev
```

`scripts/frames.py` cuts the source shots into the WebP frame sets (`public/frames/d` landscape, `public/frames/m` portrait).

## Credits

- Design & development: [Hubert Skonieczny](https://hubbit005.github.io/hubert-portfolio-v2/)
- Film, campaign and product imagery generated for this study in Higgsfield; prompts in `source/higgsfield/PROMPTY.md`
- Studio HDRI: *studio_small_09* by Poly Haven (CC0)
- Fonts: Cormorant Garamond, Hanken Grotesk, JetBrains Mono (SIL Open Font License)
