import { PITCHES, INTERVAL_SEMITONES, CHORD_FORMULAS, SEMITONE_TO_VEX } from './constants.js';

/* 解析單一和弦 */
export function parseChordString(input) {
  const s = input.trim();
  const m = s.match(/^([A-Ga-g])([#b♯♭]?)([^/]*)?(?:\/([A-Ga-g][#b♯♭]?))?$/);
  if (!m) return null;
  const root = m[1].toUpperCase() + (m[2] ? (m[2] === '♯' ? '#' : m[2] === '♭' ? 'b' : m[2]) : '');
  let quality = (m[3] || '').trim();
  const bass = m[4]
    ? m[4][0].toUpperCase() + (m[4][1] ? (m[4][1] === '♯' ? '#' : m[4][1] === '♭' ? 'b' : m[4][1]) : '')
    : null;
  quality = quality
    .replace(/\s+/g, '')
    .replace(/^maj$/i, 'maj')
    .replace(/^m(?=$|[^a-z0-9])/i, 'm');
  return { root, quality, bass };
}

/* 建立 intervals */
export function buildIntervals(rootName, qualityStr) {
  const q = qualityStr || '';
  let baseKey = '';
  const keys = Object.keys(CHORD_FORMULAS).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    if (k && q.toLowerCase().startsWith(k.toLowerCase())) {
      baseKey = k;
      break;
    }
  }
  if (baseKey === '') {
    if (q.toLowerCase().startsWith('m')) baseKey = 'm';
    else if (q.toLowerCase().startsWith('sus2')) baseKey = 'sus2';
    else if (q.toLowerCase().startsWith('sus4')) baseKey = 'sus4';
    else baseKey = '';
  }
  const baseIntervals = CHORD_FORMULAS[baseKey]
    ? CHORD_FORMULAS[baseKey].intervals.slice()
    : CHORD_FORMULAS[''].intervals.slice();
  let remaining = q.slice(baseKey.length).toLowerCase();

  if (remaining.startsWith('sus2')) {
    const without3 = baseIntervals.filter((i) => i !== 3 && i !== 4);
    if (!without3.includes(2)) without3.push(2);
    baseIntervals.length = 0;
    baseIntervals.push(...without3);
    remaining = remaining.replace(/^sus2/, '');
  } else if (remaining.startsWith('sus4')) {
    const without3 = baseIntervals.filter((i) => i !== 3 && i !== 4);
    if (!without3.includes(5)) without3.push(5);
    baseIntervals.length = 0;
    baseIntervals.push(...without3);
    remaining = remaining.replace(/^sus4/, '');
  }

  if (/\b13\b/.test(q) || remaining.startsWith('13')) {
    [10, 14, 17, 21].forEach((v) => {
      if (!baseIntervals.includes(v)) baseIntervals.push(v);
    });
    remaining = remaining.replace(/^13/, '');
  } else if (/\b11\b/.test(q) || remaining.startsWith('11')) {
    [10, 14, 17].forEach((v) => {
      if (!baseIntervals.includes(v)) baseIntervals.push(v);
    });
    remaining = remaining.replace(/^11/, '');
  } else if (/\b9\b/.test(q) || remaining.startsWith('9')) {
    [10, 14].forEach((v) => {
      if (!baseIntervals.includes(v)) baseIntervals.push(v);
    });
    remaining = remaining.replace(/^9/, '');
  }

  const altMatches = remaining.match(/(#|b)(\d+)/g) || [];
  altMatches.forEach((token) => {
    const sign = token[0];
    const num = parseInt(token.slice(1), 10);
    let target;
    if (num === 5) target = 7;
    if (num === 9) target = 14;
    if (num === 11) target = 17;
    if (num === 13) target = 21;
    if (target !== undefined) {
      for (let i = baseIntervals.length - 1; i >= 0; i--)
        if (baseIntervals[i] === target) baseIntervals.splice(i, 1);
      if (sign === 'b') baseIntervals.push(target - 1);
      else baseIntervals.push(target + 1);
    }
  });
  remaining = remaining.replace(/(#|b)\d+/g, '');

  const addMatches = remaining.match(/add(\d+)/g) || [];
  addMatches.forEach((token) => {
    const n = parseInt(token.slice(3), 10);
    if (n === 9 && !baseIntervals.includes(14)) baseIntervals.push(14);
    if (n === 11 && !baseIntervals.includes(17)) baseIntervals.push(17);
    if (n === 13 && !baseIntervals.includes(21)) baseIntervals.push(21);
  });
  remaining = remaining.replace(/add\d+/g, '');

  const omitMatches = remaining.match(/omit(\d+)/g) || [];
  omitMatches.forEach((token) => {
    const n = parseInt(token.slice(4), 10);
    let sem = null;
    if (n === 3) {
      sem = 3;
      if (baseIntervals.includes(4)) sem = 4;
    }
    if (n === 5) sem = 7;
    if (sem !== null) {
      for (let i = baseIntervals.length - 1; i >= 0; i--)
        if (baseIntervals[i] === sem) baseIntervals.splice(i, 1);
    }
  });
  remaining = remaining.replace(/omit\d+/g, '');

  return Array.from(new Set(baseIntervals)).sort((a, b) => a - b);
}

/* semitone -> VexFlow key */
export function semitoneToVexKey(rootSemitone, semitoneOffset, baseOctave = 4) {
  const abs = rootSemitone + semitoneOffset;
  const sem = ((abs % 12) + 12) % 12;
  const octaveShift = Math.floor((rootSemitone + semitoneOffset) / 12);
  const octave = baseOctave + octaveShift;
  const m = SEMITONE_TO_VEX[sem];
  const vexKey = `${m.name}${m.acc === 'b' ? 'b' : ''}/${octave}`;
  const noteLetter = m.name.toUpperCase() + (m.acc === 'b' ? 'b' : '');
  return { vexKey, display: `${noteLetter}${octave}`, semitoneAbs: rootSemitone + semitoneOffset };
}

/* 計算單一和弦組成音 */
export function calculateChord(rootName, qualityStr) {
  const rootSemitone = PITCHES[rootName] ?? 0;
  const intervals = buildIntervals(rootName, qualityStr);
  const baseOctave = 4;
  const tones = intervals.map((i) => semitoneToVexKey(rootSemitone, i, baseOctave));
  tones.sort((a, b) => a.semitoneAbs - b.semitoneAbs);
  const intervalNames = intervals.map((i) => {
    for (const [k, v] of Object.entries(INTERVAL_SEMITONES)) if (v === i) return k;
    return `${i}半音`;
  });
  return { tones, intervals, intervalNames, rootSemitone };
}

/* 轉位判斷 */
export function detectInversion(tones, bassName, rootName) {
  if (!bassName) return '根位 (root position)';
  const bassNormalized = bassName.replace(/♯/g, '#').replace(/♭/g, 'b');
  const found = tones.find((t) => t.display.startsWith(bassNormalized));
  if (!found) return '未知';
  if (bassNormalized === rootName) return '根位 (root position)';
  const rootSem = PITCHES[rootName];
  const bassSem = PITCHES[bassNormalized] ?? null;
  if (bassSem === null) return '未知';
  const diff = (bassSem - rootSem + 12) % 12;
  if (diff === 4 || diff === 3) return '第一轉位 (3rd in bass)';
  if (diff === 7 || diff === 6 || diff === 8) return '第二轉位 (5th in bass)';
  return '轉位';
}

/* 解析多和弦序列（分號分隔） */
export function parseChordSequence(input) {
  return input
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}
