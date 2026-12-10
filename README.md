# Contrast Checker

Check a text and background colour pair against WCAG 2.x contrast rules, and get the nearest text colour that passes.

## Features

- Live contrast ratio (1:1 to 21:1) using the WCAG 2.x relative-luminance formula
- Pass/fail for AA and AAA, normal and large text, plus UI components (3:1)
- Live preview with large text, body text and a button outline
- "Nearest passing colour" suggestions for AA and AAA: the smallest shift toward black or white that reaches the target, one click to apply
- Hex input (`#abc` or `#aabbcc`) or native colour pickers, plus a swap button
- Shareable links: the current pair is stored in the URL hash (e.g. `#5b6b7a-f4f1ea`)
- Ratios are truncated, not rounded, so a 4.49 never shows as a passing 4.5
- Light and dark theme, works on phones

## How to run

No build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Run the tests (Node 18+):

```bash
node --test
```

## Tech

Vanilla HTML, CSS and JavaScript. The colour maths lives in `contrast.js`, which runs both in the browser and in Node so it can be unit-tested with the built-in `node:test` runner.
