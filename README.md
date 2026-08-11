# chordtrans

A chord analyzer that parses chord symbols, displays component notes and interval relations, renders staff notation via VexFlow, and plays chords through the Web Audio API.

## Live site

<https://klhrd.github.io/chordtrans/>

## Features

- Parse a single chord or a semicolon-separated (`;`) chord progression
- Display component notes, interval relations, and inversion detection
- Render staff notation with [VexFlow](https://github.com/0xfe/vexflow)
- Play chord progressions via the Web Audio API
- Mobile-friendly responsive layout

## Run locally

No build step is required. Because the project uses ES modules, it must be served over HTTP (not `file://`):

```bash
npm install
npm start
# or: npx serve .
```

Then open the printed local URL in your browser.

## Project structure

```
.
├── index.html              entry point (loads src/js/main.js as an ES module)
├── package.json
├── README.md
├── ROADMAP.md
├── AGENTS.md
├── .github/workflows/      CI and Pages deployment workflows
├── src/
│   ├── css/
│   │   └── style.css       custom styles (CSS variables, buttons, cards)
│   ├── js/
│   │   ├── constants.js    pitches, intervals, chord formulas
│   │   ├── parser.js       chord parsing and calculation (pure functions)
│   │   ├── renderer.js     VexFlow staff rendering
│   │   ├── audio.js        Web Audio playback
│   │   └── main.js         DOM bindings and main flow
│   └── versions/           historical single-file builds
│       ├── chord_v2.1.2.html
│       ├── chord_v1.5.3.html
│       └── chord_v1.5.1.html
└── 音程名稱與全音域對照表.md
```

## External dependencies

Loaded via CDN in `index.html`:

- [Tailwind CSS 2.2.19](https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css) — utility-first styling
- [VexFlow](https://cdn.jsdelivr.net/npm/vexflow/build/vexflow.js) — staff notation rendering

No npm dependencies are required at runtime. `package.json` only declares a convenience `serve` script.

## Historical versions

The `src/versions/` directory preserves the original single-file HTML builds for reference. The latest one, `chord_v2.1.2.html`, is functionally equivalent to the modular structure in `src/`.

## License

MIT
