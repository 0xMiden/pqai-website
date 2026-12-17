# Contributing

Rules for anyone changing this repository, people and coding agents alike. Read `README.md` first: it says what each file is, how to preview the site and how it deploys.

## Before you start

- Every merge to `main` goes live at `pqai.miden.xyz` within about a minute. Treat each pull request as a release.
- If a request can be read in more than one way, ask before building. One question costs less than a wrong assumption.
- Turn a vague ask into something you can check. "Fix the button" becomes a test that fails today and passes after the fix.

## Tests first

1. Write the test in `tests/site.test.mjs`.
2. Run `node --test` and see it fail for the reason you expect.
3. Make the change, then see it pass.

If the tests came after the code, break the code on purpose to prove the test catches it. A bug fix starts with a test that reproduces the bug.

## Write the least code that works

Before adding anything, stop at the first step that holds:

1. Does this need to exist? If the need is a guess, skip it.
2. Is it already in this codebase? Reuse it.
3. Does the browser or the language already do it? Use that.
4. Can it be one line? Make it one line.
5. Only then, write the minimum that works.

- No framework, no build step, no new dependency. Everything served is plain HTML, CSS and JavaScript in `public/`.
- No abstraction, option or setting that nobody asked for.
- Deleting beats adding. Boring beats clever.
- Change only what the task needs. Match the style around you, and leave nearby code, formatting and comments alone. If you spot dead code or an unrelated problem, report it in the pull request and leave it in place.
- Fix the cause of a bug where every caller passes through it.
- Still required every time: input checks where outside data comes in, error handling that prevents data loss, security, accessibility.
- When you cut a real corner on purpose, mark it with a `// ponytail:` comment that names the limit and the way to lift it.

## Prove it works

- `node --test` passes.
- Open the pages locally (the command is in `README.md`) and check them at desktop and phone width.
- Reaching the results page on the live site saves a real lead in Brevo. Test the readiness check locally with the form requests stubbed.
- In the pull request, say what you checked and what you did not.

## Text on the site

- Plain words. Use the field's usual terms and avoid invented metaphors.
- Fewer words: drop anything a nearby heading or label already says.
- "onchain", "offchain" and "crosschain" are one word.
- No em dashes.
- Say what a thing is. Avoid defining it by what it is not.
- A new claim about Miden or about dates needs a source a reviewer can check.

## Git and pull requests

- Work on a branch and open a pull request. `main` needs one approval and a passing `test` check.
- One purpose per pull request, in small commits whose messages say what changed and why.
- Add new commits to fix earlier ones. No amending or force-pushing a branch that is under review.
- No AI attribution in commit messages or pull request descriptions.
- This repository is public. Keep secrets, private notes and internal links out of it.
- Update `README.md` in the same pull request when your change makes it wrong.
