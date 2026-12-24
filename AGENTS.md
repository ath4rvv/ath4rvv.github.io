# AGENTS.md — Guardrails for Editing `athrvv — desktop`

Follow every rule below on every task in this repository:

1. **Change only what is requested; smallest possible diff.** Never bundle unrelated tweaks or cleanups.
2. **State exact file and item before editing.** Tell the user which file(s) and key/section you will change before touching them.
3. **Content-only edits stay inside that feature's JSON file.** Do not edit React components, CSS, or config files when the user only asked to update copy or data.
4. **Never mutate existing `id`s or keys.** Append new items with a fresh unique `id` unless explicitly asked to rename or remove one.
5. **Preserve user text verbatim.** Do not rewrite, shorten, or "improve" the user's copy.
6. **No redesign, refactor, or new dependencies** unless explicitly requested.
7. **Explain code changes and wait for approval before applying** (except for explicitly requested direct tasks).
8. **Never change `email`, `domain`, `city`, or social links** unless explicitly named in the request.
9. **After edits, run `npm run check:data`, `npm run lint`, and `npm run build`.** Report the exact diff and revert any out-of-scope edits.
10. **Do NOT auto-commit without explicit user confirmation.** Prefer one logical commit per change after review.

## Data Architecture Quick Rules
- Single-source shared identity fields (`brand`, `city`, `email`, `domain`, `socials`) live **only** in `src/data/site.json`.
- Every list item has a permanent unique `id`; UI selections and reminder ticks persist by `id`, never by array index.
- Every window renders inside `src/components/AppErrorBoundary.jsx` so an error in one app never crashes the desktop.
