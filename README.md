# pqai-website

Source for `pqai.miden.xyz`: a plain-language guide to post-quantum and post-AI security, plus a six-question readiness check.

## What is here

Everything served lives in `public/`. It is plain HTML, CSS and JavaScript: no framework, no dependencies, no build step.

| File | What it is |
| --- | --- |
| `public/index.html` + `guide.js` | The guide (one scrolling page with four small interactive demos) |
| `public/readiness.html` + `readiness.js` | The readiness check (questions, scoring and results all run in the browser) |
| `public/report.js` | The downloadable readiness report: writes the PDF in the browser, with no library |
| `public/forms.js` | Contact form and the Brevo settings |
| `public/styles.css` | Styles for both pages |
| `public/404.html`, `public/_headers` | The "page not found" page, and a Cloudflare Pages header that stops other sites framing this one |
| `public/fonts/`, `public/img/` | Fonts (Blot Sans for headings, with its licence; Söhne for text), logo, favicon, share image and the hero image |

## Preview locally

```
python3 -m http.server 8765 --directory public
```

Then open http://127.0.0.1:8765.

## Tests

```
node --test
```

No install needed (Node 20 or later). Write the failing test first, then the change.

## Contributing

The rules for changes, for people and coding agents alike, are in [`AGENTS.md`](AGENTS.md).

## Deploy

The site is on Cloudflare Pages, connected to this repository: every merge to `main` goes live at `pqai.miden.xyz` about a minute later. Each commit on GitHub shows a "Cloudflare Pages" check with the result.

- Cloudflare Pages settings: production branch `main`, build command `exit 0`, output directory `public`.
- `pqai-website.pages.dev` redirects to `pqai.miden.xyz` (a Bulk Redirect in Cloudflare).
- `main` is protected by a ruleset: changes go through a pull request with one approval, and the `test` check must pass.

The share image tag points at `https://pqai.miden.xyz/img/preview.jpg`. Update it in both HTML files if the domain changes.

## Editing content

- After a change to `public/styles.css` that goes with changed HTML, raise the `?v=` number on the stylesheet link in the three HTML files. Browsers keep the stylesheet for hours, and the new number makes them fetch it again.
- Guide text is in `public/index.html`. The timeline entries are at the top of `public/guide.js`.
- Questions, answers, tips, result tiers and reading links are the data tables at the top of `public/readiness.js`.
- After the five scored questions the check asks one more, `ONCHAIN` ("Is your institution working on anything onchain?"). It never changes the score. The answer is saved with the lead as `ONCHAIN_BUILDING_STATUS`, and it picks the offer on the results page from `OFFERS`: the Miden one-pager, the roadmap, or a call for teams building onchain.
- `ONE_PAGER_URL` and `ROADMAP_PAGE_URL` in `public/readiness.js` hold the addresses of the two one-page documents. While `ONE_PAGER_URL` is empty, people who are not onchain get the roadmap offer; while `ROADMAP_PAGE_URL` is empty, the roadmap offer opens the roadmap blog post.
- The contact address is `CONTACT_EMAIL` in `public/forms.js`, plus the two `mailto:` links in `index.html` (the fallback when JavaScript is off).

## The readiness report (PDF)

"Download my report" on the results page builds a PDF in the browser: the score, all five answers with their tips, every step to take, key dates, reading and how to reach Miden.

- The layout is in `public/report.js`. Its text comes from the tables in `public/readiness.js`; the key dates are copied from the guide's timeline, and a test fails if the two differ.
- Headings use `public/fonts/BlotSans-Medium.ttf`, a copy of the heading font trimmed to Western European characters so it can sit inside the PDF. Body text is Helvetica, which every PDF reader has. If the heading font changes, regenerate the TTF and the width table at the top of `report.js` (fontTools: subset the woff2 to the Windows-1252 characters, save as TTF, read the advance widths).
- Text in other scripts (a company name in Cyrillic, say) prints as "?".

## Forms (Brevo)

Two forms post to Brevo, to the URLs in `BREVO` at the top of `public/forms.js`. Emptying a URL switches that form off.

| Setting | What turns on | While empty |
| --- | --- | --- |
| `contact` (Brevo form "PQAI contact") | "Talk to Miden" and the "Book a ..." buttons open a short form in place | They are plain email links |
| `results` (Brevo form "PQAI readiness") | The readiness check asks for a work email before showing results | Results show straight away |

Setup in Brevo:

1. Create contact attributes (text): `COMPANY`, `ROLE`, `MESSAGE`, `SOURCE`, `READINESS_SCORE`, `READINESS_TIER`, `ONCHAIN_BUILDING_STATUS`.
2. Create two sign-up forms, one per list (for example "PQAI contact" and "PQAI readiness"), each with all of its fields added, no Captcha block and "No confirmation email". Opt-in field on for readiness only.
3. From each form's embed code, copy the `action` URL (it looks like `https://xxxx.sibforms.com/serve/...`) into `BREVO`.
4. For the contact form, add a Brevo automation that emails the team when a contact joins that list, including `MESSAGE` and `SOURCE`.

Fields sent: `EMAIL`, `COMPANY`, `ROLE`, `MESSAGE`, `SOURCE` (contact) and `EMAIL`, `COMPANY`, `ROLE`, `OPT_IN`, `READINESS_SCORE`, `READINESS_TIER`, `SOURCE`, `ONCHAIN_BUILDING_STATUS` (readiness).

Brevo answers "success" even to an empty submission, so its reply does not prove a contact was saved. After any change to the forms, do one real submission of each and check the contact appears in its Brevo list. If Brevo is unreachable, the contact form shows the email address and the readiness check still shows results.
