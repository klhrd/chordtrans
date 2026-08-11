# Agents

Operational rules for AI assistants (and human collaborators) working on the `chordtrans` project. Read this before making changes.

## Communication

- User-facing replies: Traditional Chinese (Taiwan).
- All written project files (code, comments, docs, commit messages): English.
- Do not delete or rewrite existing files under `chordtrans/src/versions/` or any existing `*.md` file unless explicitly asked.

## Git workflow

- Work on a dedicated feature branch, e.g. `feat/<topic>` or `fix/<topic>`. Avoid committing directly to `main`.
- Commit in small, Reviewable chunks. One logical change per commit whenever possible.
- Write commit messages in English, imperative mood, concise first line + optional body.
- Never force-push, amend published commits, or commit secrets.
- Only merge or open a pull request when the user explicitly asks.

## Coding conventions

- Vanilla ES modules (import / export). No TypeScript yet.
- Keep `src/js/parser.js` free of DOM access so it can be unit tested as pure functions.
- DOM access and event wiring belong in `src/js/main.js`.
- Do not import Tailwind `@apply` in `style.css`; the project uses the CDN build. Plain CSS and CSS variables only.
- External libraries (Tailwind 2.2.19, VexFlow) are loaded via CDN in `index.html`. Treat them as globals (`Vex.Flow`, `tailwind`), or import them dynamically only inside the module that uses them.
- No comments unless the user requests them. Self-documenting code only.

## Verification

Before declaring a task done, run:

```bash
node --check src/js/*.js
```

If a lint / typecheck command exists in `package.json` (future), run that too. If the user provides a command, save it to `AGENTS.md` so future sessions know to run it.

### Known verification commands

Run all of these before declaring a task done. They must exit cleanly.

- `npm run lint` — ESLint flat config over the whole project (`eslint.config.js`)
- `npm run format:check` — Prettier formatting check (use `npm run format` to auto-fix)
- `npm test` — Node.js built-in test runner over `test/**/*.test.js`
- `node --check src/js/constants.js src/js/parser.js src/js/renderer.js src/js/audio.js src/js/main.js` — syntax check for every JS module (PowerShell does not expand `*.js`, list files explicitly)
- `npm start` — serve the project locally for manual smoke testing

If you add new checks, append them to this section.

## File layout reference

See the Project structure section of `README.md`. New source files go under `src/js/` or `src/css/`. Do not add new top-level files without reason.

## Historical files

- `src/versions/chord_v*.html` — archived single-file builds. Read-only reference; do not modify.
- `音程名稱與全音域對照表.md` — reference table. Do not delete.

## Notes log

Append short dated notes here as work proceeds so the next session has context. Newest first.

- 2026-08-10: Project split from `chord_v2.1.2.html` into `src/{css,js}` modules on branch `refactor/split-structure`. Added `package.json`, `README.md`, `ROADMAP.md`, `AGENTS.md`, `.gitignore`. Historical HTML preserved under `src/versions/`.
- 2026-08-10: Added ESLint 9 flat config + Prettier (`.prettierrc.json`, `.prettierignore`) and reformatted source. Added `test/parser.test.js` with 24 cases covering `parseChordString`, `parseChordSequence`, `buildIntervals`, `calculateChord`, `semitoneToVexKey`, and `detectInversion` — all green via `npm test`. Historical `音程名稱與全音域對照表.md` excluded from Prettier to preserve original formatting.
- 2026-08-10: On branch `feat/responsive-staff`, implemented responsive staff re-render and chord-symbol labels. `renderer.js` now keeps the last `chordResults` in module state and exports `redrawStaff()` for container-resize redraws without re-translation; `main.js` replaced the wasteful `resize` listener (which re-ran `handleTranslate`) with a 200ms inline-debounced `redrawStaff`. Each measure's original chord symbol is rendered as an SVG `<text>` above the stave via the new `{ tones, name }` shape passed from `main.js`.
- 2026-08-10: On branch `feat/audio-controls`, implemented four Audio roadmap items. `playSequence(chordResults, options)` accepts `{ bpm, waveform, metronome }`; `baseDuration = 60 / bpm`; oscillators pushed to module-level `activeOscillators` so new `stopSequence()` can kill them instantly; `index.html` adds BPM (40–200), waveform `<select>`, and "節拍器" checkbox; `main.js` adds `wirePlayButton` toggling play/stop with state on `dataset.playing`. Backward compatible (defaults to `{}`).
- 2026-08-10: Added `.github/workflows/ci.yml` (lint, format:check, test, node --check on PR/push to `main` and `refactor/split-structure`) and `deploy.yml` (Pages deploy on merge to `main`). `.prettierignore` extended to skip `.github/`. Merged both feature branches into `refactor/split-structure` (`718ec29`, `9bffd4c`); resolved `main.js` import conflict by combining `redrawStaff` and `stopSequence` imports. All four verification commands green after merge.
- 2026-08-11: Discovered GitHub only executes workflows at the **repository root** `.github/workflows/`, not under `chordtrans/.github/`. On branch `feat/pages-deploy`: moved CI and deploy workflows to repo root as `ci-chordtrans.yml` and `deploy-chordtrans.yml` with `paths: chordtrans/**` filters; deleted `chordtrans/.github/` entirely; removed the now-obsolete `.github/` line from `chordtrans/.prettierignore`; updated root `tools/README.md` link from `chord_v2.1.2.html` to `chordtrans/`. User must set repo Settings → Pages → Source to "GitHub Actions" for `deploy-chordtrans.yml` to take effect. The site will be served at `https://klhrd.github.io/tools/chordtrans/` (note: Pages under "GitHub Actions" source uses the artifact root as site root, so the URL path remains `/tools/chordtrans/` only if the repo keeps classic root Pages; otherwise the site root maps to the artifact root). See PR discussion for the canonical URL.
- 2026-08-11: Moved `chordtrans/` out of the `klhrd/tools` monorepo into a standalone repo at `C:\Users\ryder\Desktop\VScode\GITHUB\chordtrans` (pushed as `klhrd/chordtrans`). Recreated `.github/workflows/` at the project root: `ci-chordtrans.yml` (no `paths` filters, runs on PR/push to `main`) and `deploy-chordtrans.yml` (uploads `.` as the Pages artifact, Pages Source must be "GitHub Actions"). Live site is now `https://klhrd.github.io/chordtrans/`; updated `README.md`, `package.json` homepage, and `ROADMAP.md` accordingly. Deleted the obsolete `tools/.github/workflows/ci-chordtrans.yml` and `deploy-chordtrans.yml` (their `chordtrans/**` paths no longer exist in that repo).
