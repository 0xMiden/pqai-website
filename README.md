# pqai-website

Source for `pqai.miden.xyz`: a plain-language guide to post-quantum and post-AI security, plus a five-question readiness check.

## What is here

Everything served lives in `public/`. It is plain HTML, CSS and JavaScript: no framework, no dependencies, no build step.

| File | What it is |
| --- | --- |
| `public/index.html` + `guide.js` | The guide (one scrolling page with four small interactive demos) |
| `public/readiness.html` + `readiness.js` | The readiness check (questions, scoring and results all run in the browser) |
| `public/styles.css` | Styles for both pages |
| `public/fonts/`, `public/img/` | Miden fonts, logo, favicon and share image, copied from miden.xyz |

## Preview locally

```
python3 -m http.server 8765 --directory public
```

Then open http://127.0.0.1:8765.

## Deploy

Publish the `public/` folder as a static site. There is nothing to install or build.

- Cloudflare Pages: build command empty, output directory `public`.
- Any other static host works the same way.

The share image tag points at `https://pqai.miden.xyz/img/og.jpg`. Update it in both HTML files if the domain changes.

## Editing content

- Guide text is in `public/index.html`. The timeline entries are at the top of `public/guide.js`.
- Questions, answers, tips, result tiers and reading links are the data tables at the top of `public/readiness.js`.
- The contact link (`mailto:bd@miden.team`) appears in `index.html` (twice) and as `TALK` in `readiness.js`.
