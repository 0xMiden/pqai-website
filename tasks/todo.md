# pqai-website

Target: repo `0xMiden/pqai-website` (internal), served at `pqai.miden.xyz`, deployed by Dominik through Cloudflare.
Sources: two Claude artifacts, "Post-Quantum Security, Explained" (guide) and "Quantum Readiness Check" (quiz).

## Decisions (Gaylord, 2026-12-14)

- Stack: plain static HTML/CSS/JS, no framework. Docusaurus rejected (this is a scroll-down explainer and a quiz, not docs).
- The readiness check is part of the site.
- Roadmap links go to https://www.miden.xyz/blog/miden-pqai-roadmap for now.
- Keep the per-section accent colours for now.
- Drop anything unnecessary or out of place.
- Visual style follows miden.xyz first, docs site as fallback.

## Done

- [x] Guide at `public/index.html`, copy unchanged, 4 widgets ported (lock demo, Mosca sliders, timeline, chain comparison)
- [x] Readiness check at `public/readiness.html`: 5 questions, tips, score, per-area bars, next steps, reading list
- [x] Miden fonts (Seasonmix, Soehne Buch), logo, favicon, social icons, all self-hosted; no third-party requests
- [x] Header nav and miden.xyz-style footer
- [x] Meta tags and share image
- [x] README with preview and deploy steps
- [x] Checked in Chrome at 1440 px and 375 px: no horizontal overflow, fonts load, every widget and the full quiz flow behave, all links resolve

## Dropped from the artifacts

- "Draft for internal review. Not legal, security or investment advice." footer line
- Quiz email gate (it said "Prototype: emails aren't stored yet"; a static site has nowhere to store them). Results now show right after the last question.
- Unused data: the six "voices" entries the guide never displayed, two unused reading links, one unused next step
- Google Fonts and the hand-drawn stand-in logo

## Open

- [ ] Confirm `mailto:bd@miden.team` for "Talk to Miden", "Talk to us" and the three "Book a ..." buttons (taken from the Notion page "Website P2 — Homepage CTAs")
- [ ] Email capture on the quiz: wanted? It needs a form backend (decision for Gaylord and Dominik)
- [ ] Share image is the generic Miden one; a PQAI-specific one would be better
- [ ] Push to `0xMiden/pqai-website` (needs `gh auth login` as guelowrd and Gaylord's go)
- [ ] Dominik: Cloudflare Pages, output directory `public`, no build command
