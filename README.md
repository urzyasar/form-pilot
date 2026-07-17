# Fill Genie

A Chrome extension that fills web forms from a plain-English description of
who you are — no per-site scripting, no structured profile form. Tell it
about yourself once, then let it fill (or walk you through) any form.

See [PROJECT.md](./PROJECT.md) for the product spec and [PLAN.md](./PLAN.md)
for the phased build plan.

## Try it out

**1. Get the code and build it**

```bash
git clone <repo-url>
cd fill-genie
npm install
npm run build
```

This produces a `dist/` folder — that's what you load into Chrome, not
`src/`.

**2. Load it into Chrome**

1. Go to `chrome://extensions`.
2. Turn on **Developer mode** (top right toggle).
3. Click **Load unpacked** and select the `fill-genie/dist` folder.
4. Pin the Fill Genie icon to your toolbar for easy access (puzzle-piece
   icon → pin).

**3. Tell it about yourself**

Click the Fill Genie icon and write a sentence or two in **About you**,
e.g.:

> My name is Jane Doe, email jane@co.com, phone 555-1234, I live at 12 Elm
> St.

Click **Save**. This is the only setup step — it's parsed the same way as
everything else, no separate name/email/phone fields to fill in.

**4. Fill a form**

1. Open any page with a form (a job application, a sign-up page, a test
   form — anything with `<input>`s works).
2. Click the Fill Genie icon.
3. Optionally type a one-off instruction to override just this fill, e.g.
   *"use my work email jane@work.com"* — or leave it blank to just use
   what you saved.
4. Click **Fill form**. Matched fields get filled and briefly highlighted
   green; you'll get a summary of how many fields were filled vs. left for
   you.

**5. Try the guided walkthrough**

- After a fill, if some fields were left unmatched, click **Walk through
  the rest** in the summary to step through just those.
- Or click **Start walkthrough** any time (no fill needed first) to step
  through every field on the page one at a time — each one gets
  highlighted with an inline box to type the value, plus Back / Skip /
  Next / Close controls.

**6. (Optional) Scan page**

**Scan page** just lists the fields Fill Genie detected on the current
page — useful for sanity-checking detection, not required for normal use.

## Troubleshooting

- **"Couldn't reach this page" error** — the content script isn't attached
  to that tab yet. This happens whenever the extension gets reloaded (e.g.
  after pulling a new build): reload Fill Genie from `chrome://extensions`,
  then **refresh the tab you're testing on** (not just the popup).
- **Fill Genie doesn't do anything on `chrome://`, the Chrome Web Store, or
  `file://` pages** — Chrome blocks extensions from running there by
  default; test on a normal `https://` page.
- **"No fields found"** — confirm the page actually has visible
  `<input>`/`<select>`/`<textarea>` elements (some sites render forms
  inside iframes or load them after the page loads — not yet supported).

## Picking up new changes

```bash
git pull
npm install
npm run build
```

Then reload Fill Genie from `chrome://extensions` and refresh any tab
you're testing on.

## Development

React 18 + Vite + `@crxjs/vite-plugin` + Pico.css. No TypeScript, no
Tailwind — see [PROJECT.md](./PROJECT.md) for why.

```bash
npm run dev
```

CRXJS keeps `dist/` live with hot reload while this runs. Load `dist/` as
an unpacked extension once (see above), then leave `npm run dev` running —
popup and content script changes hot-reload; manifest/background changes
still need a manual reload from `chrome://extensions`.
