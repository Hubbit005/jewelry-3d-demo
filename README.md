# Noctelle — Ember

A concept site for a fictional high-jewellery brand, built as a portfolio study.
**Noctelle is not a real brand.** Pieces, prices and imagery are fictional.

Live: https://hubbit005.github.io/jewelry-3d-demo/

## What it does

- **Scroll film.** A pinned section scrubs a 77-frame film (one continuous 4K shot) as you scroll: the ring floats over the table and turns, both ways, with the scroll. The turn slows at three angles, the stone, the claws and the pavé, and a detail card slides in; the frame narrows so the ring stays in view.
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

`scripts/frames.py` stabilises the source shot (the ring keeps its size, place and gap above the table in every frame) and cuts it into the WebP frame sets (`public/frames/d` and `x` landscape, `public/frames/m` portrait). It needs NumPy, SciPy and Pillow.

## Credits

- Design & development: [Hubert Skonieczny](https://hubbit005.github.io/hubert-portfolio-v2/)
- Film, campaign and product imagery generated for this study in Higgsfield; prompts in `source/higgsfield/PROMPTY.md`
- Studio HDRI: *studio_small_09* by Poly Haven (CC0)
- Fonts: Cormorant Garamond, Hanken Grotesk, JetBrains Mono (SIL Open Font License)
