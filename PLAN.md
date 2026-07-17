# Implementation Plan

Scaffold (Phase 0) is done — see [PROJECT.md](./PROJECT.md) for structure.
Each phase below should leave the extension in a loadable, working state.

## Phase 0 — Project setup ✅

- Vite + React + CRXJS scaffold, Manifest V3, Pico.css wired into the popup.
- Empty background/content stubs, `shared/storage.js` wrapper.
- `npm run build` produces a loadable `dist/`.

## Phase 1 — Profile Manager ✅ (revised)

No structured field-by-field form — the product is natural-language end to
end, including how the user's own info gets in.

- `src/popup/components/ProfileManager.jsx` — a single free-text textarea
  ("about you"), saved as one string via `shared/storage.js`
  (`chrome.storage.sync`, key `profileBio`).
- `useEffect` to load on mount, functional `setState` updates on edits.
- The bio is parsed on demand by the same `nlParser.parseInstruction()`
  used for one-off fill instructions (Phase 3) — no separate structured
  schema to keep in sync.

## Phase 2 — Form detection (content script)

- `src/content/formScanner.js` — walks the active page's `<form>` elements
  (falls back to any loose `<input>/<select>/<textarea>` if no `<form>`),
  extracts a field descriptor per element: `{ id, name, label, placeholder,
  type }`. Label resolution: `<label for>`, wrapping `<label>`, `aria-label`,
  then placeholder as last resort.
- `src/shared/messages.js` — message type constants (`SCAN_FORM`,
  `FILL_FIELDS`, etc.) shared between popup/background/content.
- Popup requests a scan via `chrome.tabs.sendMessage` and renders the
  detected fields (read-only list) to confirm detection works end-to-end.

## Phase 3 — NL command box (rule-based)

- `src/popup/components/ChatInput.jsx` — free-text box for instructions.
- `src/shared/nlParser.js` v1: rule-based extraction only (no external API
  calls) — regex/keyword matching for common patterns like "my name is X",
  "email is X@Y", "use my profile", "phone is X". Output: a partial
  `{ fieldKey: value }` map plus which profile fields it leaned on.
- Matching detected fields (Phase 2) to profile/parsed keys by
  label/name/placeholder heuristics (fuzzy string match on normalized
  label text against known keys: name, email, phone, address...).

## Phase 4 — Autofill execution + visual feedback

- Content script handler for `FILL_FIELDS`: sets `.value` on matched
  elements, dispatches `input`/`change` events so framework-bound forms
  (React/Vue sites) pick up the change, then adds a temporary highlight
  (outline + checkmark) on filled fields.
- Popup shows a fill summary: N fields filled, M fields unmatched.
- Unmatched fields are the input to Phase 5.

## Phase 5 — Guided walkthrough mode (core feature)

Promoted to a first-class mode, not just an autofill fallback: it must work
standalone, with no NL instruction and no profile data at all.

- Popup gets a **"Start walkthrough"** entry point, independent of the
  autofill button. Triggering it walks the full field list from Phase 2,
  not just autofill's leftovers.
- Content script step-through UI: scrolls the current field into view,
  highlights it, shows a small tooltip anchored to it with Back / Skip /
  Next controls and an inline input to supply or edit the value on the
  spot.
- Autofill (Phase 4) still hands its unmatched fields to this same
  walkthrough component when it finishes — one implementation serves both
  entry points (standalone walkthrough, and "finish the rest" after
  autofill).
- Step position and the in-progress value map live in the content script's
  module state for the duration of the walkthrough (a content script stays
  alive with the page, unlike the service worker) and are handed back to
  the popup/background only on completion or cancel.

## Phase 6 — LLM-enhanced parsing (optional, stretch)

- Options page (or a section in the popup) to paste an API key, stored
  locally only, never bundled or sent anywhere but directly to the
  provider from the extension.
- `nlParser.js` v2: if a key is present, send the instruction + detected
  field labels to the LLM and ask for a structured field→value mapping;
  fall back to the Phase 3 rule-based parser if no key or the call fails.
- This phase is additive — everything from Phases 1–5 keeps working with
  zero API key configured.

## Phase 7 — Polish

- MutationObserver in the content script for forms that render after
  initial load (SPA routing, async-loaded fields).
- Basic iframe handling (skip cross-origin iframes rather than erroring).
- Error states in the popup (no active tab, scan failed, fill failed on N
  fields).
- Pass over styling/spacing now that all screens exist.

## Phase 8 — Unit tests

- Vitest + React Testing Library.
- `shared/nlParser.js` — table-driven tests per extraction pattern.
- `shared/storage.js` — mocked `chrome.storage` API.
- `content/formScanner.js` — jsdom fixtures with various label patterns.
- Popup components — render + interaction tests (`ProfileManager` save
  flow, `ChatInput` submit).
- No E2E/browser-automation tests in scope; manual load-and-click
  verification covers that gap for now.

---

## Decisions locked in (2026-07-17)

- **NL parsing**: rule-based only through Phase 3; LLM support stays an
  optional Phase 6 upgrade behind a user-supplied API key, not required.
- **Walkthrough mode**: core feature (Phase 5), not just an autofill
  fallback — see above.
- **Profile model**: single flat profile, no multiple named profiles.
- **Profile input (2026-07-17)**: no structured field-by-field form — a
  single free-text bio, parsed by the same rule-based parser as fill
  instructions. See revised Phase 1.
