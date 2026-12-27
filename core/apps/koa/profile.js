/* Koa: the ukulele, G C E A with a high g (re-entrant: the 4th string sounds above the 3rd); a low-G string is a
   setting. Koa plays Fretloom's nylon recordings at the ukulele's pitches (a ukulele is strung with nylon). */
const APP = {
  name: 'Koa', id: 'koa', instrument: 'ukulele', book: 'ukulele-mastery', store: 'koa2.', theme: '#14302e',
  tuning: (() => { try { return JSON.parse(localStorage.getItem('koa2.lowg')) ? [55, 60, 64, 69] : [67, 60, 64, 69]; } catch (e) { return [67, 60, 64, 69]; } })(),
  names: ['g', 'C', 'E', 'A'], said: ['g', 'C', 'E', 'A'],
  inlays: [5, 7, 10, 12, 15], frets: 15, capos: [0, 1, 2, 3, 4, 5],
  samples: {dir: '../guitar-mastery-book/samples', sets: ['nylon'], borrow: true, electric: false, what: 'nylon strings'},
  range: [55, 93],
  tabs: ['game', 'chords', 'scales', 'righthand', 'create', 'learn'], playing: ['chords', 'scales', 'righthand'], home: 'game', writes: 'tab',
  chordModes: {open: 'Open', barre: 'Up the neck', changes: 'Changes', styles: 'Styles'},
  pima: {home: {i: 2, m: 3}, thumb: 1, say: 'The thumb takes the g and C strings; the index the E, the middle the A — one finger per string.'},
  short: null, gaps: 5, dots: [3, 5, 7, 9, 15],   // as before the core knew these; gaps: 3 and dots: [5, 7, 10, 15] would fit four strings exactly
  roots: {strings: [0, 1], names: ['6th', '5th'], line: 'count up to your key · E-shape on the 6th, A-shape on the 5th'},
};
