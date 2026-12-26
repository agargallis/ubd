# UBD logo (approved direction, Dec 2026)

Status: approved as the new mark, kept for later. The site still uses the old logo; do not swap it until Antonis says so.

- Wordmark: lowercase «ubd» in Syne 800, letter-spacing -0.05em.
- «u» in cyan #0097b2, «bd» in ink #0c1b2b (white on dark).
- In place of the full stop: the chain link from the old logo, redrawn and raised to x-height (top right).
  - Left link cyan gradient #3fd0ea → #0088a3, right link ink gradient #22384f → #0b1726 (on dark: #ffffff → #c9d6e2).
  - Real weave: cyan over dark at the top-left crossing, dark over cyan at the bottom-right one, with a small gap.
- Icon: «u» + chain.

Source: `genF.mjs` (the `chain()` function), sheet `logo-final.html` → `social/output/UBD-Logo-Final.png`.
Exports: `export.mjs` → `final/` (transparent PNGs and `-bg` PNGs on white/dark).
Note: the weave gap is painted in the background colour, so use the light files on white and the dark files on dark.

Still to do when we come back: SVG with outlined text, favicon set, app icon square, placing it on ubd.gr.
