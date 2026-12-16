# Sarsa identity

The personal page uses `logos/personal.json` with the SVG renderer in lottie-web. The personal composition preserves all 17 layers of the original name and its nested compositions, including timing and time remapping. The only replacement is the six-letter POETRY arc. Four letters reuse paths from the original artwork. The A, I, plus, D, U and C are new closed outlines. See `letters.mjs`.

## Rebuild

The company uses `logos/formation.json`. Its solid surname retains the original A and R curves. FORMATION reuses the O, R and T and adds drawn outlines for the other letters. The script scales the letter outlines and their stroke together.

Install dependencies as described in the root README. Run these commands from this directory with Chrome, FFmpeg and zip available.

```sh
node export.mjs
node compare.mjs
node preview.mjs
node check.mjs
node motion.mjs
node package.mjs
```

The comparison renders the unchanged name separately in both compositions at 1080 × 700 and checks every pixel at each of the 205 source frames. It excludes the curved text. The standalone motion SVGs are portable approximations sampled on each frame and rounded to three decimal places. For the original subframe behaviour, use the JSON file. For print and reduced motion use a still. The website offers a pause button and a static image without JavaScript.

Open `preview.html` to see Harri, Formation and Poetry. Know Thyself uses its own product artwork. The ZIP includes the preview, motion sample, JSON, SVGs, PNGs, two-page guide and LinkedIn cover. The preview illustrates the marks. The live pages are in the Astro project. These files are separate from the public build.
