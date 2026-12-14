# pqai-website

Source for `pqai.miden.xyz`: a plain-language guide to post-quantum and post-AI security, plus a five-question readiness check.

## What is here

Everything served lives in `public/`. It is plain HTML, CSS and JavaScript: no framework, no dependencies, no build step.

| File | What it is |
| --- | --- |
| `public/index.html` + `guide.js` | The guide (one scrolling page with four small interactive demos) |
| `public/readiness.html` + `readiness.js` | The readiness check (questions, scoring and results all run in the browser) |
| `public/forms.js` | Contact form and the Brevo settings |
| `public/styles.css` | Styles for both pages |
| `public/fonts/`, `public/img/` | Miden fonts, logo, favicon and share image, copied from miden.xyz |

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

## Deploy

Publish the `public/` folder as a static site. There is nothing to install or build.

- Cloudflare Pages: build command empty, output directory `public`.
- Any other static host works the same way.

The share image tag points at `https://pqai.miden.xyz/img/og.jpg`. Update it in both HTML files if the domain changes.

## Editing content

- Guide text is in `public/index.html`. The timeline entries are at the top of `public/guide.js`.
- Questions, answers, tips, result tiers and reading links are the data tables at the top of `public/readiness.js`.
- The contact address is `CONTACT_EMAIL` in `public/forms.js`, plus the two `mailto:` links in `index.html` (the fallback when JavaScript is off).

## Forms (Brevo)

Two forms post to Brevo. Both are **off until their URL is set** at the top of `public/forms.js`:

```js
const BREVO={contact:"",results:""};
```

| Setting | What turns on | While empty |
| --- | --- | --- |
| `contact` | "Talk to Miden" and the "Book a ..." buttons open a short form in place | They are plain email links |
| `results` | The readiness check asks for a work email before showing results | Results show straight away |

Setup in Brevo:

1. Create contact attributes (text): `COMPANY`, `ROLE`, `MESSAGE`, `SOURCE`, `READINESS_SCORE`, `READINESS_TIER`.
2. Create two sign-up forms, one per list (for example "PQAI contact" and "PQAI readiness"), each with all of its fields added, no Captcha block and "No confirmation email". Opt-in field on for readiness only.
3. From each form's embed code, copy the `action` URL (it looks like `https://xxxx.sibforms.com/serve/...`) into `BREVO`.
4. For the contact form, add a Brevo automation that emails the team when a contact joins that list, including `MESSAGE` and `SOURCE`.

Fields sent: `EMAIL`, `COMPANY`, `ROLE`, `MESSAGE`, `SOURCE` (contact) and `EMAIL`, `COMPANY`, `ROLE`, `OPT_IN`, `READINESS_SCORE`, `READINESS_TIER`, `SOURCE` (readiness).

Not yet tested against a real Brevo form: do one real submission of each after setting the URLs. If Brevo is unreachable, the contact form shows the email address and the readiness check still shows results.
