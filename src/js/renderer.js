/* VexFlow：繪製多和弦序列（每和弦一小節），並於每小節上方標示和弦符號 */

let lastRender = null;

export function drawStaffSequence(chordResults) {
  lastRender = chordResults;
  renderStaff(chordResults);
}

export function redrawStaff() {
  if (!lastRender) return;
  renderStaff(lastRender);
}

function renderStaff(chordResults) {
  const staffCanvas = document.getElementById('staffCanvas');
  staffCanvas.innerHTML = '';
  const count = Math.max(1, chordResults.length);
  const container = document.getElementById('staffOutput');
  container.style.overflowX = 'auto';

  const baseWidth = Math.max(
    120,
    Math.min(280, Math.floor((container.clientWidth - 20) / Math.min(count, 4)))
  );
  const totalWidth = Math.max(container.clientWidth, baseWidth * count + 40);
  staffCanvas.style.width = totalWidth + 'px';
  const height = 140;
  const { Renderer, Stave, Formatter, Voice, Accidental, StaveNote } = Vex.Flow;
  const renderer = new Renderer(staffCanvas, Renderer.Backends.SVG);
  renderer.resize(totalWidth, height);
  const context = renderer.getContext();

  const measureWidth = Math.max(120, Math.floor((totalWidth - 20) / count));
  chordResults.forEach((ch, idx) => {
    const x = 10 + idx * measureWidth;
    const stave = new Stave(x, 0, measureWidth - 10);
    if (idx === 0) stave.addClef('treble');
    stave.setContext(context).draw();

    const symbol = ch.name || '';
    if (symbol) {
      const svg = staffCanvas.querySelector('svg');
      if (svg) {
        const ns = 'http://www.w3.org/2000/svg';
        const text = document.createElementNS(ns, 'text');
        const labelX = x + (idx === 0 ? 60 : 10);
        text.setAttribute('x', labelX);
        text.setAttribute('y', 16);
        text.setAttribute('font-family', 'sans-serif');
        text.setAttribute('font-size', '14');
        text.setAttribute('font-weight', '600');
        text.setAttribute('fill', '#3730a3');
        text.setAttribute('text-anchor', 'middle');
        text.textContent = symbol;
        svg.appendChild(text);
      }
    }

    const tones = ch.tones.slice().sort((a, b) => b.semitoneAbs - a.semitoneAbs);
    const keys = tones.map((t) => t.vexKey);
    const keysWithoutAcc = keys.map((k) =>
      k.replace(/([a-gA-G])(b|#)?\/(\d+)/, (m, p1, p2, p3) => p1.toLowerCase() + '/' + p3)
    );
    const note = new StaveNote({ keys: keysWithoutAcc, duration: 'w' });
    for (let i = 0; i < keys.length; i++) {
      const match = keys[i].match(/([a-gA-G])(b|#)?\/(\d+)/);
      if (!match) continue;
      const acc = match[2];
      if (acc === 'b') note.addModifier(new Accidental('b'), i);
      if (acc === '#') note.addModifier(new Accidental('#'), i);
    }
    const voice = new Voice({ num_beats: 4, beat_value: 4 }).addTickables([note]);
    try {
      new Formatter().joinVoices([voice]).format([voice], measureWidth - 20);
      voice.draw(context, stave);
    } catch (e) {
      console.warn('VexFlow format failed for measure', idx, e);
    }
  });
}
