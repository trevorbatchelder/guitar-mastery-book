// Koa: the neck and the staff questions for a ukulele (it is written where it sounds; first position is frets 0–3)
Object.assign(QZ_EXTRA, {
  tapOctave: () => { const s = rnd(NC), f = rnd(5), pc = (OPEN_PC[s] + f) % 12, m = OPEN_MIDI[s] + f + 12;
    if (m > Math.max(...OPEN_MIDI) + 12) return QZ_EXTRA.tapAny();
    return {q: `This is ${SH[pc]}. Tap the ${SH[pc]} one octave higher`, a: 'twelve frets up the same string, or the same note on another string',
      tap: {frets: 12, lit: [s, f], good: (ss, ff) => OPEN_MIDI[ss] + ff === m}, hint: 'Twelve frets up the same string is always the octave; with a high g there are shortcuts across the strings too.',
      why: `An octave is twelve half steps: ${SH[pc]} at fret ${f + 12} of the same string, or wherever the lit green notes are.`}; },
  staffName: () => { const L = 'CDEFGAB', notes = []; for (let o = 4; o <= 5; o++) for (let i = 0; i < 7; i++) { const dn = o * 7 + i; if (dn >= 4 * 7 && dn <= 5 * 7 + 5) notes.push({dn, l: L[i], o}); }
    const n = pickOf(notes), step = n.dn - (4 * 7 + 2), wrong = shuffle([...L].filter(x => x !== n.l)).slice(0, 3);
    return {key: 'sn' + step, q: 'Name this note', a: n.l, opts: shuffle([n.l, ...wrong]), pic: () => h('div', {class: 'qz-staff', html: gStaffCard(step, '')}),
      hint: 'Lines bottom to top: E G B D F. Spaces: F A C E. Middle C — the open C string — sits on a ledger line below.', why: `It is ${n.l}. Count the lines (E G B D F) and spaces (F A C E) up from the bottom${step < 0 ? ', then the ledger line below for C and the space for D' : ''}.`}; },
  staffTap: () => { const L = 'CDEFGAB', notes = []; for (let o = 4; o <= 5; o++) for (let i = 0; i < 7; i++) { const dn = o * 7 + i; if (dn >= 4 * 7 && dn <= 5 * 7) notes.push({dn, i, o}); }
    const n = pickOf(notes), step = n.dn - (4 * 7 + 2), midi = (n.o + 1) * 12 + NAT_PC[n.i];
    return {key: 'st' + step, q: 'Tap where this note lives in first position', a: L[n.i], pic: () => h('div', {class: 'qz-staff', html: gStaffCard(step, '')}),
      tap: {frets: 4, good: (s, f) => OPEN_MIDI[s] + f === midi}, hint: 'Name it first, then find it in the first four frets: the ukulele reads where it sounds.',
      why: `It is ${L[n.i]}. From middle C (the open C string) to the C on the A string's 3rd fret, every natural is open or in the first three frets.`}; },
});
Object.assign(QZ_FOR, {firstchords: ['nameShape', 'nameShape'], sizes: [], triple: [], campanella: ['tapAny'], styles: [], strumfeel: []});
