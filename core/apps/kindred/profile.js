/* Kindred: the voice. A voice has no strings, so the string-instrument parts of the core (Chords, Scales, Right Hand, the
   game) are built but left off the tab bar; the tuning below only keeps them whole. Kindred's own pages (Practice, Chant,
   Harmony) are in pages.js. It plays Fretloom's nylon recordings for chords and its own sung tone for the guide. */
const APP = {
  name: 'Kindred', id: 'kindred', instrument: 'voice', book: 'vocal-mastery', store: 'kd3.', theme: '#f6ecdc',
  tuning: [40, 45, 50, 55, 59, 64], names: ['E', 'A', 'D', 'G', 'B', 'e'], said: ['low E', 'A', 'D', 'G', 'B', 'high e'],
  inlays: [3, 5, 7, 9, 12, 15], frets: 15, capos: [0],
  samples: {dir: '../guitar-mastery-book/samples', sets: ['nylon'], borrow: false, electric: false, what: 'nylon strings'},
  range: [40, 86],
  chordModes: null,
  tabs: ['practice', 'chant', 'harmony', 'create', 'learn'], playing: ['practice', 'chant', 'harmony'], home: 'practice', writes: 'melody',
  pima: {home: {i: 3, m: 4, a: 5}, thumb: 2, say: ''},
  short: null, gaps: 5, dots: [3, 5, 7, 9, 15],
  roots: {strings: [0, 1], names: ['6th', '5th'], line: 'count up to your key · E-shape on the 6th, A-shape on the 5th'},
};
