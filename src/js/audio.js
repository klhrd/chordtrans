import { PITCHES } from './constants.js';

const DEFAULT_BPM = 100;
const DEFAULT_WAVEFORM = 'triangle';
const METRONOME_FREQ = 1000;
const METRONOME_DURATION = 0.05;

let audioContext = null;
let isPlaying = false;
let activeOscillators = [];
let stopTimeoutId = null;

function midiNumberFromSemitone(nameWithOctave) {
  const m = nameWithOctave.match(/^([A-G])([b#]?)(\d+)$/i);
  if (!m) return 60;
  const letter = m[1].toUpperCase();
  const acc = m[2] || '';
  const oct = parseInt(m[3], 10);
  let sem = PITCHES[letter] ?? 0;
  if (acc === '#') sem = (sem + 1) % 12;
  if (acc === 'b') sem = (sem + 11) % 12;
  return 12 * (oct + 1) + sem;
}

export function playMetronomeClick(startTime) {
  if (!audioContext) return;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(METRONOME_FREQ, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(1.0, startTime + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + METRONOME_DURATION);
  osc.connect(gain);
  gain.connect(audioContext.destination);
  osc.start(startTime);
  osc.stop(startTime + METRONOME_DURATION + 0.05);
  activeOscillators.push(osc);
}

export function stopSequence() {
  if (stopTimeoutId) {
    clearTimeout(stopTimeoutId);
    stopTimeoutId = null;
  }
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
    } catch {
      void 0;
    }
  });
  activeOscillators = [];
  isPlaying = false;
  resetPlayButton();
}

export function playSequence(chordResults, options = {}) {
  if (isPlaying || !chordResults.length) return;
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  audioContext.resume?.();

  const bpm = options.bpm ?? DEFAULT_BPM;
  const waveform = options.waveform ?? DEFAULT_WAVEFORM;
  const metronome = options.metronome ?? false;
  const baseDuration = 60 / bpm;
  const release = 0.5;
  const playBtn = document.getElementById('playButton');
  isPlaying = true;
  playBtn.innerText = '停止';
  playBtn.dataset.playing = 'true';

  const updateProgress = (i) => (playBtn.innerText = `播放中：${i + 1} / ${chordResults.length}`);

  const scheduleChord = (ch, idx) => {
    const now = audioContext.currentTime;
    const start = now + idx * baseDuration;
    const end = start + baseDuration + release;
    if (metronome) playMetronomeClick(start);
    ch.tones.forEach((td) => {
      const freq = 440 * Math.pow(2, (midiNumberFromSemitone(td.display) - 69) / 12);
      const osc = audioContext.createOscillator();
      osc.type = waveform;
      const gain = audioContext.createGain();
      const attack = 0.01;
      const decay = 0.2;
      const sustain = 0.8;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(1.0, start + attack);
      gain.gain.exponentialRampToValueAtTime(sustain, start + attack + decay);
      gain.gain.setValueAtTime(sustain, start + baseDuration);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + baseDuration + release);

      osc.frequency.setValueAtTime(freq, start);
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.start(start);
      osc.stop(end + 0.05);
      activeOscillators.push(osc);
    });

    setTimeout(
      () => {
        if (isPlaying) updateProgress(idx);
      },
      Math.max(0, Math.round((start - audioContext.currentTime) * 1000))
    );
  };

  chordResults.forEach((ch, i) => scheduleChord(ch, i));

  const totalMs = Math.ceil((chordResults.length * baseDuration + release) * 1000 + 200);
  stopTimeoutId = setTimeout(() => {
    isPlaying = false;
    activeOscillators = [];
    stopTimeoutId = null;
    resetPlayButton();
  }, totalMs);
}

function resetPlayButton() {
  const playBtn = document.getElementById('playButton');
  if (playBtn) {
    playBtn.disabled = false;
    playBtn.innerText = '播放和弦';
    playBtn.dataset.playing = 'false';
  }
}

export function resetPlaybackUI() {
  if (stopTimeoutId) {
    clearTimeout(stopTimeoutId);
    stopTimeoutId = null;
  }
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
    } catch {
      void 0;
    }
  });
  activeOscillators = [];
  isPlaying = false;
  resetPlayButton();
}
