# 3D tool pages: build kit

Not published (Jekyll skips folders that start with `_`).

- `content/<tool>.py` — the words, table, FAQ and panel for each tool page.
- `gen.py` — writes `tools/<slug>/index.html` from the content files (header and footer come from `tools/word-counter/`).
- `build.mjs` — bundles `../tools/*.js` and `../scenes/*.js` into `assets/js/t3d/` with esbuild (three.js in a shared chunk, pdf-lib only for Merge PDF).
- `hub.py` — added batch 1 to the tools hub, home count, sitemap and llms.txt.

```
npm install
python3 gen.py        # or: python3 gen.py oz-to-ml merge-pdf
node build.mjs
```
