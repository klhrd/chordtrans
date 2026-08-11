# Roadmap

This document tracks the direction of the `chordtrans` project. Items are grouped by theme and roughly ordered by priority. Checkmarks reflect what is already done.

## Done

- [x] Parse single chord symbols (root, quality, bass / slash chords)
- [x] Support extended chords: 7, 9, 11, 13, maj7, m7, dim, aug, sus, add, omit, alterations (#5, b5, #9, b9, #11)
- [x] Detect chord inversions from the bass note
- [x] Render staff notation for a chord sequence (one chord per measure) with VexFlow
- [x] Play chord sequences with Web Audio API (scheduled playback + progress feedback)
- [x] Split the original single-file HTML into a modular `src/{css,js}` structure
- [x] Add `package.json`, `README.md`, `AGENTS.md`, `ROADMAP.md`, `.gitignore`
- [x] ESLint 9 flat config + Prettier with sanity checks in `npm run lint` and `npm run format:check`
- [x] Unit tests for the pure functions in `parser.js` (`npm test`, 24 cases)
- [x] GitHub Actions: CI workflow (lint + format + tests + syntax check) on PR/push; Pages deploy on merge to `main`
- [x] Responsive staff: re-render on container resize without full re-translation (200ms debounce)
- [x] Render chord symbol text above each measure (SVG `<text>`)
- [x] Adjustable tempo (BPM input 40–200, `baseDuration = 60 / bpm`)
- [x] Instrument / waveform selection (sine / triangle / square / sawtooth)
- [x] Metronome click track (optional, sine 1 kHz click per chord)
- [x] Stop playback (toggle button, immediate oscillator stop via `activeOscillators`)
- [x] Moved out of the `tools` monorepo into a standalone `chordtrans` repo with its own `.github/workflows/`; live site now at `https://klhrd.github.io/chordtrans/`

## In progress

- [ ] Wire CI as a required status check on `main`

## Planned

### Parser correctness

- [ ] Support Nashville number notation (1, 4, 5, 6m) and Roman numeral analysis
- [ ] Handle compound qualities such as `maj7#11#5` and `7b5b9` more robustly
- [ ] Unicode accidental normalization (♯ ♭) across all entry points
- [ ] Parse chord progressions separated by spaces, commas, or newlines (in addition to `;`)
- [ ] Expand parser test coverage to Nashville notation and edge cases

### Rendering

- [ ] Optional guitar tab / fretboard diagram alongside the staff
- [ ] Print-friendly stylesheet

### Audio

- [ ] Pause / resume playback (currently only stop)
- [ ] Volume control and per-voice mixing

### UX

- [ ] Example chips (one-tap presets like `Cmaj7; Am7; Dm7; G7`)
- [ ] History of recent inputs (localStorage)
- [ ] Sharpen / flatten the whole progression (transpose)
- [ ] Export progression as JSON, MusicXML, or PDF

### Project hygiene

- [ ] Optional Vite build to bundle and self-host VexFlow / Tailwind

## Versioning

The version in `package.json` and the `<title>` of `index.html` follow the original `chord_vX.Y.Z` scheme. Bump the patch number for bug fixes, the minor number for new chord types or features, and the major number for breaking changes to the parser API.
