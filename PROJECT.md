# Fill Genie — AI Form Filler

## Problem

Filling out long web forms (job applications, government forms, sign-ups) is
repetitive and error-prone. Tools like WalkMe solve this with scripted,
site-specific walkthroughs authored by an admin. Fill Genie instead lets the
end user describe what they want filled, in plain English, and have the
extension do the mechanical work — no per-site scripting required.

## Core flow

1. User writes a free-text "about you" blurb once, e.g. *"My name is Jane
   Doe, email jane@co.com, phone 555-1234, I live at 12 Elm St."* — no
   structured profile form, it's parsed the same way as a fill instruction.
2. On a page with a form, the content script scans it and reports the
   fields it found (label, name/id, type).
3. User optionally types a one-off instruction to override just this fill,
   e.g. *"use my work email jane@work.com"* — or leaves it blank to just
   use the saved blurb.
4. The blurb + instruction are parsed and merged into a field → value
   mapping (instruction wins over the blurb where they overlap).
5. The mapping is sent to the content script, which fills the matching DOM
   fields and visually marks what it touched.
6. Fields it couldn't confidently match are surfaced back in the popup, and
   can be walked through one at a time on the page — the "walkthrough"
   mode, in the spirit of WalkMe. Walkthrough also works standalone with no
   instruction at all.

## Users

Individuals filling out forms repeatedly with mostly-stable personal data
(job applications, registrations, waitlists). Single-user, local-first — no
backend, no account system.

## Non-goals (for this project)

- Not a no-code RPA/workflow builder for admins to script other people's
  flows (that's WalkMe's actual business).
- Not a payment-autofill or password manager — no financial or credential
  data is ever handled.
- No server component. Everything runs in the browser; the only external
  call is an optional, user-supplied LLM API key for smarter NL parsing
  (later phase, off by default).

## Tech stack

- React 18, Vite, `@crxjs/vite-plugin`, Manifest V3
- [Pico.css](https://picocss.com/) for popup styling — chosen over Tailwind
  (needs a build/PostCSS setup we don't need for a small popup) and
  Bootstrap (too heavy for ~360px of UI); Pico is classless-first, ships as
  one small stylesheet, and looks reasonable with zero custom CSS.
- `chrome.storage.sync` as the only persistence layer (profile data, saved
  preferences). No IndexedDB, no external DB.

## Folder structure

```
fill-genie/
├── manifest.config.js     ← manifest as JS (CRXJS reads this)
├── vite.config.js         ← registers react() and crx() plugins
├── index.html             ← popup shell, Vite entry point
├── src/
│   ├── popup/
│   │   ├── main.jsx        ← createRoot, mounts App
│   │   ├── App.jsx         ← popup UI + chrome API calls
│   │   ├── App.css
│   │   └── components/
│   │       ├── ProfileManager.jsx      ← single free-text "about you" blurb
│   │       ├── FieldScanner.jsx        ← lists fields detected on the page
│   │       ├── ChatInput.jsx           ← per-fill instruction, preview, fill
│   │       └── WalkthroughLauncher.jsx ← standalone guided walkthrough
│   ├── background/
│   │   └── index.js        ← service worker, no DOM, no held state
│   ├── content/
│   │   ├── index.js        ← message router (scan / fill / walkthrough)
│   │   ├── formScanner.js  ← DOM field detection + fill + highlight
│   │   └── walkthrough.js  ← step-through tooltip UI injected into the page
│   └── shared/
│       ├── storage.js      ← chrome.storage.sync helpers
│       ├── messages.js     ← message type constants
│       └── nlParser.js     ← NL → field/value mapping (used for both the
│                              saved blurb and one-off instructions)
├── public/
│   └── icons/               ← copied to dist/ untouched
└── dist/                    ← BUILD OUTPUT — load this in Chrome
```

See [PLAN.md](./PLAN.md) for the phased build order.
