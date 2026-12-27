/* The five-string banjo in open G: g D G B D. The 5th string is short: it starts at fret 5 and rings a high g, above the
   1st string (APP.short, midiAt). No game (Trevor). It opens on the right hand; its page is in pages.js. The name is a
   working one: `name` is the only place it is written here (the manifest in banjo-mastery-book has it too). */
const APP = {
  name: 'Banjo', id: 'banjo', instrument: 'banjo', book: 'banjo-mastery-2', store: 'bj2.', theme: '#1c2329',
  tuning: [67, 50, 55, 59, 62], names: ['g', 'D', 'G', 'B', 'D'], said: ['5th (high g)', '4th (low D)', '3rd (G)', '2nd (B)', '1st (D)'],
  short: {0: 5}, gaps: 4, dots: [3, 5, 7, 10, 15], inlays: [3, 5, 7, 10, 12, 15], frets: 15, capos: [0, 2, 3, 4, 5],
  roots: {strings: [1, 2], names: ['4th', '3rd'], line: 'count up to your key · F and D shapes on the 4th, the barre on the 3rd'},
  samples: {dir: '', sets: ['bluegrass', 'openback'], names: {bluegrass: 'Picks', openback: 'Nail'}, borrow: false, electric: false, what: '',
    modelled: {   // see pluckHead(): a string over a skin head, no recordings
      bluegrass: {id: 'b', say: 'Picks on a bluegrass banjo, modelled', ring: [3.4, .66], bark: .17, sing: .5, high: .5, pick: .12, bright: 4200, thump: [310, .4, .016], low: 170, body: [[340, 2.2, 4], [780, 1.6, 4.5], [1650, 1.3, 4], [3000, 1.2, 4]]},
      openback: {id: 'o', say: 'A nail on an open-back, modelled', ring: [2.4, .64], bark: .17, sing: .46, high: .24, pick: .21, bright: 2000, thump: [215, .7, .026], low: 120, body: [[230, 1.8, 4.5], [520, 1.6, 4.5], [1150, 1.4, 2.5], [3200, 1, -3]]}}},
  range: [48, 86],
  chordModes: {open: 'Open', barre: 'Movable', changes: 'Changes'},
  tabs: ['chords', 'scales', 'righthand', 'create', 'learn'], playing: ['chords', 'scales', 'righthand'], home: 'righthand', writes: 'tab',
  pima: {home: {i: 3, m: 4}, thumb: 2, say: ''},
};
