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
- Unused data: the six "voices" entries the guide never displayed, two unused reading links, one unused next step
- Google Fonts and the hand-drawn stand-in logo

## Open

- [x] Contact form in place (dialog) and quiz email step, both posting to Brevo, both off until their URL is set in `public/forms.js` (Gaylord 2026-12-14: in-page form, Brevo for capture)
- [x] Brevo attributes and both forms created by Gaylord; URLs wired in `public/forms.js`
- [ ] Gaylord: finish the notify automation, then one real submission of each form and check the contact lands in its Brevo list (Brevo replies "success" even to an empty post, so only the list proves it)
- [x] Real submissions of both forms landed in Brevo (Gaylord, 2026-12-14); opt-in field then added to the readiness form (`OPT_IN`, value 1, same as the site sends); both forms on "No confirmation email"
- [x] Notify automation for PQAI readiness (Gaylord, 2026-12-14)
- [ ] One more readiness submission now that Brevo requires the opt-in
- [x] Quiz email step reworded to "Enter your work email to see your results" (nothing emails them)
- [x] `bd@miden.team` confirmed
- [ ] Scoring logic (`score`, `tier`) is only covered by the in-page `console.assert`; move it under `node --test` when it next changes
- [ ] Share image is the generic Miden one; a PQAI-specific one would be better
- [x] PR #1 (site) and PR #2 (Brevo) merged by Gaylord
- [x] Content accuracy audit (2026-12-14): every cited source read; wording and sources fixed on branch `content-accuracy`. Kept on Gaylord's call: local proving as the framing, the Compare toggle, "banned after 2035", the online banking answer, the G7 supplier list, "payment networks", "specialist suppliers"
- [ ] Dominik: Cloudflare Pages, output directory `public`, no build command
- [x] Done on branch `rewording` (2026-12-14), a further shortening pass may follow. Rewording pass: shorter copy overall; replace non-standard vocabulary ("locks" x52, "puzzle", "stamp", "secret key", "code breaking", "open" for decrypt, "crypto" meaning both cryptography and cryptocurrency); say which cryptography survives (public-key breaks, hashes hold); bring in the 30 Nov lattice papers as the case for agility and hash-based proofs; separate the quantum risk (visible public key) from the privacy problem (visible balances) in the crypto section
- [ ] UI pass (Gaylord, later): lock demo buttons, quantum bar speed versus "hours to days"
