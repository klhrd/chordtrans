import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  parseChordString,
  parseChordSequence,
  buildIntervals,
  calculateChord,
  detectInversion,
  semitoneToVexKey,
} from '../src/js/parser.js';

test('parseChordString parses a plain major triad', () => {
  const result = parseChordString('C');
  assert.equal(result.root, 'C');
  assert.equal(result.quality, '');
  assert.equal(result.bass, null);
});

test('parseChordString parses maj7 with slash bass', () => {
  const result = parseChordString('Cmaj7/G');
  assert.equal(result.root, 'C');
  assert.equal(result.quality, 'maj7');
  assert.equal(result.bass, 'G');
});

test('parseChordString normalises unicode accidentals', () => {
  const sharp = parseChordString('F♯m7');
  const flat = parseChordString('B♭');
  assert.equal(sharp.root, 'F#');
  assert.equal(sharp.quality, 'm7');
  assert.equal(flat.root, 'Bb');
  assert.equal(flat.quality, '');
});

test('parseChordString is case-insensitive for the root letter', () => {
  const result = parseChordString('am');
  assert.equal(result.root, 'A');
  assert.equal(result.quality, 'm');
});

test('parseChordString returns null for invalid input', () => {
  assert.equal(parseChordString('xyz'), null);
  assert.equal(parseChordString(''), null);
  assert.equal(parseChordString('123'), null);
});

test('parseChordSequence splits on semicolons and trims', () => {
  assert.deepEqual(parseChordSequence('C; Dm; G7'), ['C', 'Dm', 'G7']);
  assert.deepEqual(parseChordSequence('  C ;  ;; Am  '), ['C', 'Am']);
  assert.deepEqual(parseChordSequence(''), []);
});

test('buildIntervals returns a major triad for empty quality', () => {
  assert.deepEqual(buildIntervals('C', ''), [0, 4, 7]);
});

test('buildIntervals builds a dominant 7', () => {
  assert.deepEqual(buildIntervals('C', '7'), [0, 4, 7, 10]);
});

test('buildIntervals builds a major 7', () => {
  assert.deepEqual(buildIntervals('C', 'maj7'), [0, 4, 7, 11]);
});

test('buildIntervals builds a half-diminished (m7b5)', () => {
  assert.deepEqual(buildIntervals('C', 'm7b5'), [0, 3, 6, 10]);
});

test('buildIntervals builds a dim7', () => {
  assert.deepEqual(buildIntervals('C', 'dim7'), [0, 3, 6, 9]);
});

test('buildIntervals adds a 9th on dominant 9', () => {
  assert.deepEqual(buildIntervals('C', '9'), [0, 4, 7, 10, 14]);
});

test('buildIntervals applies b9 alteration', () => {
  assert.deepEqual(buildIntervals('C', '7b9'), [0, 4, 7, 10, 13]);
});

test('buildIntervals applies #5 alteration', () => {
  assert.deepEqual(buildIntervals('C', '7#5'), [0, 4, 8, 10]);
});

test('buildIntervals stacks extensions up to 13', () => {
  assert.deepEqual(buildIntervals('C', '13'), [0, 4, 7, 10, 14, 17, 21]);
});

test('calculateChord produces component notes for Cmaj7', () => {
  const calc = calculateChord('C', 'maj7');
  assert.deepEqual(
    calc.tones.map((t) => t.display),
    ['C4', 'E4', 'G4', 'B4']
  );
  assert.deepEqual(calc.intervals, [0, 4, 7, 11]);
});

test('calculateChord transposes the root correctly for Gm7b5', () => {
  const calc = calculateChord('G', 'm7b5');
  assert.deepEqual(
    calc.tones.map((t) => t.display),
    ['G4', 'Bb4', 'Db5', 'F5']
  );
});

test('calculateChord returns sorted tones', () => {
  const calc = calculateChord('A', 'm7');
  const semitones = calc.tones.map((t) => t.semitoneAbs);
  const sorted = [...semitones].sort((a, b) => a - b);
  assert.deepEqual(semitones, sorted);
});

test('semitoneToVexKey returns the expected display name and octave', () => {
  assert.deepEqual(semitoneToVexKey(0, 0), {
    vexKey: 'c/4',
    display: 'C4',
    semitoneAbs: 0,
  });
  assert.deepEqual(semitoneToVexKey(0, 4), {
    vexKey: 'e/4',
    display: 'E4',
    semitoneAbs: 4,
  });
});

test('semitoneToVexKey prefers flats for black keys', () => {
  const result = semitoneToVexKey(0, 1);
  assert.equal(result.vexKey, 'db/4');
  assert.equal(result.display, 'Db4');
});

test('detectInversion reports root position when no bass is given', () => {
  const tones = calculateChord('C', '').tones;
  assert.equal(detectInversion(tones, null, 'C'), '根位 (root position)');
});

test('detectInversion detects first inversion when the 3rd is in the bass', () => {
  const tones = calculateChord('C', '').tones;
  assert.equal(detectInversion(tones, 'E', 'C'), '第一轉位 (3rd in bass)');
});

test('detectInversion detects second inversion when the 5th is in the bass', () => {
  const tones = calculateChord('C', '').tones;
  assert.equal(detectInversion(tones, 'G', 'C'), '第二轉位 (5th in bass)');
});

test('detectInversion returns unknown when the bass is not a chord tone', () => {
  const tones = calculateChord('A', 'm').tones;
  assert.equal(detectInversion(tones, 'G', 'A'), '未知');
});
