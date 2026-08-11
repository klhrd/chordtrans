import { parseChordString, parseChordSequence, calculateChord, detectInversion } from './parser.js';
import { drawStaffSequence, redrawStaff } from './renderer.js';
import { playSequence, stopSequence, resetPlaybackUI } from './audio.js';

function debounce(fn, wait) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

const debouncedRedrawStaff = debounce(redrawStaff, 200);

/* 主流程：處理序列、顯示多張卡片、繪製序列、綁定播放 */
export function handleTranslate() {
  const input = document.getElementById('chordInput').value.trim();
  const summaryOutput = document.getElementById('summaryOutput');
  const componentsOutput = document.getElementById('componentsOutput');
  const intervalsOutput = document.getElementById('intervalsOutput');
  const staffCanvas = document.getElementById('staffCanvas');

  summaryOutput.innerHTML = '';
  componentsOutput.innerHTML = '';
  intervalsOutput.innerHTML = '';
  staffCanvas.innerHTML = '';

  if (!input) {
    summaryOutput.innerHTML = `<span class="text-red-600 font-medium">請輸入和弦名稱（支援多和弦，用分號 ; 分隔）！</span>`;
    return;
  }

  const chordNames = parseChordSequence(input);
  if (!chordNames.length) {
    summaryOutput.innerHTML = `<span class="text-red-600 font-medium">無有效和弦名稱</span>`;
    return;
  }

  const results = chordNames.map((name) => {
    const parsed = parseChordString(name) || { root: 'C', quality: '', bass: null };
    const calc = calculateChord(parsed.root, parsed.quality);
    return { input: name, parsed, calc };
  });

  const cardsHtml = results
    .map((r, idx) => {
      const tlist = r.calc.tones.map((t) => t.display).join(' · ');
      const intervals = r.calc.intervals
        .map(
          (iv, i) =>
            `<div class="flex items-center justify-between"><span class="font-mono bg-indigo-50 px-2 py-1 rounded">${r.calc.tones[i]?.display || ''}</span><span class="text-gray-600">${r.calc.intervalNames[i] || iv + '半音'}</span></div>`
        )
        .join('');
      const inversion = detectInversion(r.calc.tones, r.parsed.bass, r.parsed.root);
      return `
      <div class="border border-gray-200 rounded-lg mb-3 bg-white shadow-sm">
        <button class="w-full text-left p-3 flex justify-between items-center chord-card-toggle" data-idx="${idx}">
          <div>
            <div class="font-medium text-indigo-800">${r.input}</div>
            <div class="text-sm text-gray-500">根音：${r.parsed.root} · 品質：${r.parsed.quality || '大三'} · 轉位：${inversion}</div>
          </div>
          <div class="text-sm text-gray-400">展開</div>
        </button>
        <div class="chord-card-body p-3 hidden">
          <div class="mb-2"><strong>組成音：</strong><div class="mt-1 font-mono text-red-600">${tlist}</div></div>
          <div><strong>音程關係：</strong><div class="mt-2 grid gap-1">${intervals}</div></div>
        </div>
      </div>
    `;
    })
    .join('');
  summaryOutput.innerHTML = `<div class="space-y-2">${cardsHtml}</div>`;

  document.querySelectorAll('.chord-card-toggle').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const b = e.currentTarget;
      const parent = b.parentElement;
      const body = parent.querySelector('.chord-card-body');
      const open = !body.classList.contains('hidden');
      document.querySelectorAll('.chord-card-body').forEach((d) => d.classList.add('hidden'));
      if (!open) body.classList.remove('hidden');
    });
  });

  const chordResults = results.map((r) => ({ tones: r.calc.tones, name: r.input }));
  drawStaffSequence(chordResults);

  wirePlayButton(chordResults);
}

export function wirePlayButton(chordResults) {
  const playBtn = document.getElementById('playButton');
  playBtn.onclick = () => {
    if (playBtn.dataset.playing === 'true') {
      stopSequence();
      return;
    }
    const bpm = parseInt(document.getElementById('bpmInput').value, 10);
    const waveform = document.getElementById('waveformSelect').value;
    const metronome = document.getElementById('metronomeCheckbox').checked;
    playSequence(chordResults, { bpm, waveform, metronome });
  };
}

export function handleClear() {
  document.getElementById('chordInput').value = '';
  document.getElementById('summaryOutput').innerHTML = '';
  document.getElementById('componentsOutput').innerHTML = '';
  document.getElementById('intervalsOutput').innerHTML = '';
  document.getElementById('staffCanvas').innerHTML = '';
  document.getElementById('staffOutput').style.overflowX = '';
  resetPlaybackUI();
}

export function init() {
  document.getElementById('translateButton').addEventListener('click', handleTranslate);
  document.getElementById('clearButton').addEventListener('click', handleClear);
  document.getElementById('chordInput').addEventListener('keyup', (e) => {
    if (e.key === 'Enter') handleTranslate();
  });
  window.addEventListener('resize', debouncedRedrawStaff);
  setTimeout(handleTranslate, 100);
}

init();
