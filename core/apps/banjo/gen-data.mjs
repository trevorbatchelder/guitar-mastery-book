// The banjo's data line (the D of index.html): written to core/apps/banjo/data.js.
//   node core/apps/banjo/gen-data.mjs
// What is the same on every instrument (keys, intervals, progressions, song forms) is taken from Fretloom's D; what lives
// on the banjo is made here for five strings in open G and checked: every chord sounds only its own notes, every scale
// shape only its key's, every roll fills its bar with no finger twice in a row, every tune keeps its melody, and nothing
// is ever fretted at 1–5 on the 5th string. Any failed check stops the build.
// Strings are numbered as the core numbers them, from the player's chin: 0 the short 5th (g4), 1 the 4th (D3), 2 the 3rd
// (G3), 3 the 2nd (B3), 4 the 1st (D4). Frets count from the nut on every string: on the 5th, 0 is open and 6 the first fret
// it has (the core's APP.short).
// source.json: the first banjo book's words, open chords, clawhammer bars, licks, tunes and reading lessons, all asserted there.
import fs from 'fs'; import path from 'path'; import url from 'url'; import assert from 'assert';
const here = path.dirname(url.fileURLToPath(import.meta.url));
const line = fs.readFileSync(path.join(here, '../../../index.html'), 'utf8').split('\n').find(l => l.startsWith('const D = '));
const G = JSON.parse(line.slice(line.indexOf('=') + 1).replace(/;\s*$/, ''));   // Fretloom's
const SRC = JSON.parse(fs.readFileSync(path.join(here, 'source.json'), 'utf8'));
const OPEN = [67, 50, 55, 59, 62], NS = 5, SHORT = 5;
const midiAt = (s, f, open = OPEN) => { assert(s >= 0 && s < NS && f >= 0 && f <= 22, `no string ${s} fret ${f}`); assert(s || f === 0 || f > SHORT, `the 5th string has no fret ${f}`); return open[s] + (s === 0 && f ? f - SHORT : f); };
const pcAt = (s, f, open) => midiAt(s, f, open) % 12;
assert.equal(midiAt(4, 5), OPEN[0], 'the 1st string at 5 is the open 5th'); assert.equal(midiAt(0, 7), midiAt(4, 7), 'the 5th and 1st strings meet at 7');
const SH = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], KEYN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const LET = 'CDEFGAB', NAT = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}, ACC = {0: '', 1: '♯', 2: '𝄪', 11: '♭', 10: '𝄫'};
const pcOf = n => (NAT[n[0]] + (n.includes('♯') ? 1 : 0) - (n.includes('♭') ? 1 : 0) + 12) % 12;
const spell = (root, semis, steps) => { const t = LET[(LET.indexOf(root[0]) + steps) % 7], d = ((pcOf(root) + semis - NAT[t]) % 12 + 12) % 12; assert(d in ACC, root + semis); return t + ACC[d]; };
const STEPS = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];

/* ---------------- chords. The four long strings make the chord; the 5th rings open when its g belongs, else it is left out */
const QUAL = {'': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 2, 4, 7],
  9: [0, 2, 4, 7, 10], m9: [0, 2, 3, 7, 10], '°': [0, 3, 6], dim7: [0, 3, 6, 9], 'm7♭5': [0, 3, 6, 10], aug: [0, 4, 8], '7♭9': [0, 1, 4, 7, 10], 5: [0, 7]};
const OMIT5 = new Set(['7', 'm7', 'maj7', 'm6', 'add9', '9', 'm9', '7♭9']);   // four strings: these may leave the fifth out
const parse = n => { const m = /^([A-G][♯♭]?)(.*)$/.exec(n); assert(m && m[2] in QUAL, n); return {rn: m[1], root: pcOf(m[1]), q: m[2]}; };
const need = q => QUAL[q].filter(iv => !(OMIT5.has(q) && iv === 7)).filter(iv => !(QUAL[q].length === 5 && iv === 0 && q === '7♭9'));
const degStep = (q, iv) => q.startsWith('m7♭5') || q === '°' || q === 'dim7' ? ({0: 0, 3: 2, 6: 4, 9: 6, 10: 6})[iv] : q === 'aug' && iv === 8 ? 4 : STEPS[iv];
// fingers for the long strings: the index on the lowest fret (flat where it repeats and nothing lower lies between), 2–4 climbing from it
function assign(fr, SPAN = 4) {
  const pos = fr.filter(f => f > 0); if (!pos.length) return fr.map(() => 0); const lo = Math.min(...pos); if (Math.max(...pos) - lo > SPAN) return null;
  const fi = fr.map(() => 0), low = fr.map((f, i) => f === lo ? i : -1).filter(i => i >= 0); let extra = []; low.forEach(i => fi[i] = 1);
  if (low.length >= 2 && ((fr.includes(0) && low.length === 2) || fr.slice(low[0], low.at(-1) + 1).some(f => f < lo))) { extra = low.slice(1).map(i => [lo, i]); low.slice(1).forEach(i => fi[i] = 0); }
  const units = [...extra, ...fr.map((f, i) => [f, i]).filter(([f]) => f > lo)].sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(u => [u]);
  while (units.length > 3) { const k = units.findIndex((u, i) => i < units.length - 1 && u.at(-1)[0] === units[i + 1][0][0] && units[i + 1][0][1] === u.at(-1)[1] + 1); if (k < 0) return null; units[k].push(...units.splice(k + 1, 1)[0]); }
  let prev = 1; for (const [k, u] of units.entries()) { const f = Math.max(prev + 1, Math.min(u[0][0] - lo + 1, 4 - (units.length - k - 1))); if (f > 4) return null; u.forEach(([, i]) => fi[i] = f); prev = f; }
  return fi;
}
const sounds = (fr, open = OPEN) => new Set(fr.map((f, s) => f < 0 ? null : pcAt(s, f, open)).filter(x => x !== null));
// a chord as the pages hold it; easy: a grip every banjo player uses that leaves a note out (named in its small line)
function chord(name, long, {sub = '', fifth = null, open = OPEN, easy = false, fingers = null} = {}) {
  const {rn, root, q} = parse(name), want = QUAL[q].map(iv => (root + iv) % 12), f5 = fifth != null ? fifth : want.includes(open[0] % 12) ? 0 : -1, frets = [f5, ...long], got = sounds(frets, open);
  for (const pc of got) assert(want.includes(pc), `${name} ${frets}: ${SH[pc]} is not in it`);
  const long4 = sounds([-1, ...long], open); if (!easy) for (const iv of need(q)) assert(long4.has((root + iv) % 12), `${name} ${frets} lacks its ${iv}`); else assert(long4.has(root), name);
  const fi = fingers || assign(long); assert(fi, `${name} ${long}: no hand makes it`); const bar5 = f5 > 0 ? 1 : 0;
  return {name, frets, fingers: [bar5, ...fi], root, names: Object.fromEntries(QUAL[q].filter(iv => got.has((root + iv) % 12)).map(iv => [(root + iv) % 12, spell(rn, iv, degStep(q, iv))])), ...(sub ? {sub} : {})};
}
const FORMS = {   // the three movable forms with the root's own fret at 0 where the form is lowest; r: the root when the form's number is 0
  barre: {'': [0, 0, 0, 0], m: [0, 0, -1, 0], 7: [0, 0, 0, 3], r: 7}, F: {'': [2, 1, 0, 2], m: [2, 0, 0, 2], 7: [0, 1, 0, 2], r: 4}, D: {'': [0, 2, 3, 4], m: [0, 2, 3, 3], 7: [0, 2, 1, 4], r: 2}};
const form = (kind, q, root, minLow = 0) => { const b = FORMS[kind][q]; let k = (root - FORMS[kind].r + 12) % 12; while (Math.min(...b) + k < minLow) k += 12; return b.map(x => x + k); };
const OPEN_GRIPS = Object.fromEntries(SRC.chords.map(([n, f, sub]) => [n.replace('dim7', 'dim7'), {f, sub: n === 'C7' ? 'no 5th' : sub}]));
const CACHE = new Map();
function best(name, open = OPEN) {   // the open grip if the book has one, else the lowest movable form, else a search
  const key = name + open; if (CACHE.has(key)) return CACHE.get(key); const {root, q} = parse(name); let out = null;
  if (open === OPEN && OPEN_GRIPS[name]) out = OPEN_GRIPS[name].f;
  else if (open === OPEN && ['', 'm', '7'].includes(q)) out = ['barre', 'F', 'D'].map(k => form(k, q, root)).sort((a, b) => Math.max(...a) - Math.max(...b))[0];
  else { const want = new Set(QUAL[q].map(iv => (root + iv) % 12)), must = need(q).map(iv => (root + iv) % 12); let top = null;
    const opt = [1, 2, 3, 4].map(s => Array.from({length: 13}, (_, f) => f).filter(f => want.has((open[s] + f) % 12)));
    for (const a of opt[0]) for (const b of opt[1]) for (const c of opt[2]) for (const d of opt[3]) { const f = [a, b, c, d], got = new Set(f.map((x, i) => (open[i + 1] + x) % 12)); if (!must.every(p => got.has(p))) continue;
      const fi = assign(f); if (!fi) continue; const up = f.filter(x => x > 0), hi = up.length ? Math.max(...up) : 0, lo = up.length ? Math.min(...up) : 0; if (hi > 5 && f.includes(0)) continue;
      const cost = hi * 1.2 + (hi - lo) * 1.3 + new Set(fi.filter(Boolean)).size * .8 + (got.has(root) ? 0 : 3); if (!top || cost < top.cost) top = {cost, f}; }
    out = top && top.f; }
  CACHE.set(key, out); return out;
}
const byName = (n, extra = {}) => { const f = best(n); assert(f, n); return chord(n, f, {sub: (OPEN_GRIPS[n] || {}).sub || '', ...extra}); };
const D7EASY = () => chord('D7', [0, 2, 1, 0], {easy: true, sub: 'everyday grip · no 3rd'});
const families = [
  ['Major', 'bright, settled · open G needs no fingers', ['G', 'C', 'D', 'A', 'E', 'F', 'B♭', 'A♭', 'B', 'E♭']],
  ['Minor', 'dark, lonesome', ['Em', 'Am', 'Dm', 'Bm', 'Gm', 'Cm', 'F♯m', 'Fm']],
  ['Dominant 7', 'bluesy · leans home', ['D7', 'G7', 'C7', 'A7', 'E7', 'B7', 'F7']],
  ['Major 7', 'soft · songs more than breakdowns', ['Gmaj7', 'Cmaj7', 'Dmaj7', 'Fmaj7', 'Amaj7']],
  ['Minor 7', 'mellow, folky', ['Em7', 'Am7', 'Dm7', 'Bm7', 'Gm7']],
  ['Suspended & add9', 'open · the sawmill sound', ['Gsus4', 'Csus4', 'Dsus4', 'Asus4', 'Gsus2', 'Cadd9', 'Gadd9']],
  ['Sixth & 9', 'swinging, vintage', ['G6', 'C6', 'D6', 'A6', 'D9', 'G9', 'C9']],
  ['Dim & Aug', 'tension, for one beat', ['Gdim7', 'F♯°', 'C♯°', 'Bm7♭5', 'Gaug', 'Caug']],
].map(([title, mood, list]) => ({title, mood, chords: list.flatMap(n => n === 'D7' ? [byName(n), D7EASY()] : [byName(n)])}));
const shapes = {}; let nShapes = 0;
for (const q of Object.keys(G.shapes)) { shapes[q] = {}; for (let r = 0; r < 12; r++) { const n = KEYN[r] + q, f = best(n) || (OPEN_GRIPS[SH[r] + q] || {}).f; if (!f) continue; const c = chord(n, OPEN_GRIPS[SH[r] + q] ? OPEN_GRIPS[SH[r] + q].f : f); nShapes++;
  shapes[q][r] = {frets: c.frets, fingers: c.fingers, kind: c.frets.slice(1).includes(0) ? 'open' : 'movable'}; } }

/* ---------------- up the neck: the three forms, minor and seventh with them, and one chord in every place */
const movable = (title, mood, kind, q, roots) => ({title, mood, chords: roots.map(n => { const {root} = parse(n + q), f = form(kind, q, root, 1), c = chord(n + q, f, {fifth: -1}); return {...c, sub: `fret ${Math.min(...f)}`}; })});
const at = (name, long, sub, fifth) => chord(name, long, {sub, fifth});
const barre = [
  movable('Barre', 'one finger · the root on the 3rd string', 'barre', '', ['A', 'B♭', 'B', 'C', 'D', 'E', 'G']),
  movable('F shape', 'the backup shape · the root on the 4th and 1st strings', 'F', '', ['F', 'G', 'A', 'B♭', 'C', 'D']),
  movable('D shape', 'a stretch, and the brightest · the root on the 4th string', 'D', '', ['E', 'F', 'G', 'A', 'B♭', 'C']),
  movable('Barre minor', 'the 2nd string drops a fret', 'barre', 'm', ['A', 'B', 'C', 'D', 'E', 'G']),
  movable('F shape minor', 'the 3rd string drops a fret', 'F', 'm', ['F♯', 'G', 'A', 'B', 'C', 'D']),
  movable('D shape minor', 'the 1st string drops a fret', 'D', 'm', ['E', 'F♯', 'G', 'A', 'B', 'C']),
  movable('Barre 7', 'the little finger reaches three frets up', 'barre', '7', ['A', 'B♭', 'B', 'C', 'D', 'E']),
  movable('F shape 7', 'the 4th string drops two frets', 'F', '7', ['F', 'G', 'A', 'B♭', 'C', 'D']),
  movable('D shape 7', 'the 2nd string drops two frets', 'D', '7', ['E', 'F', 'G', 'A', 'B♭', 'C']),
  {title: 'I IV V in one place', mood: 'backup · F shape, barre, barre two frets up', chords: [at('G', [5, 4, 3, 5], 'I · F shape', -1), at('C', [5, 5, 5, 5], 'IV · barre', -1), at('D', [7, 7, 7, 7], 'V · barre', -1)]},
  {title: 'G up the neck', mood: 'one chord, five places · the 5th string rings through all of them', chords: [at('G', [0, 0, 0, 0], 'open'), at('G', [5, 4, 3, 5], 'F shape · fret 3'), at('G', [5, 7, 8, 9], 'D shape · fret 5'), at('G', [12, 12, 12, 12], 'barre · fret 12'), at('G', [17, 16, 15, 17], 'F shape · fret 15')]},
  {title: 'C up the neck', mood: 'the g belongs to C too', chords: [at('C', [2, 0, 1, 2], 'open'), at('C', [5, 5, 5, 5], 'barre · fret 5'), at('C', [10, 9, 8, 10], 'F shape · fret 8'), at('C', [10, 12, 13, 14], 'D shape · fret 10')]},
  {title: 'D up the neck', mood: 'the 5th string stays out', chords: [at('D', [0, 2, 3, 4], 'open'), at('D', [7, 7, 7, 7], 'barre · fret 7'), at('D', [12, 11, 10, 12], 'F shape · fret 10')]},
  {title: 'Five-string barre', mood: 'past the 5th peg the barre can take all five · the 5th string sounds the chord’s fifth', chords: [['D♭', 6], ['D', 7], ['E♭', 8], ['E', 9], ['F', 10], ['G', 12]].map(([n, k]) => ({...chord(n, [k, k, k, k], {fifth: k}), fingers: [1, 1, 1, 1, 1], sub: `fret ${k}`}))},
];
for (const f of barre) for (const c of f.chords) if (c.frets[0] > 0) assert.equal((midiAt(0, c.frets[0]) - c.root + 120) % 12, 7, 'the fifth on the 5th string');

/* ---------------- changes: the moves tunes are made of; a finger that stays down is found, not claimed */
const change = (title, key, mood, list) => { const chords = list.map(n => n === 'D7' ? D7EASY() : byName(n)), held = chords.filter(c => c.frets.some(f => f > 0));
  const anchors = held.length > 1 ? held[0].frets.map((f, s) => [s, f, held[0].fingers[s]]).filter(([s, f, n]) => f > 0 && held.every(c => c.frets[s] === f && c.fingers[s] === n)) : [];
  const rings = [0, 1, 2, 3, 4].filter(s => chords.every(c => c.frets[s] === 0)).map(s => ['5th', '4th', '3rd', '2nd', '1st'][s]), FN = ['', 'index', 'middle', 'ring', 'little finger'];
  return {title, key, mood, anchors, chords, held: anchors.length ? `the ${anchors.map(a => FN[a[2]]).join(' and ')} stays` : rings.length ? `the ${rings.join(', ').replace(/, ([^,]*)$/, ' and $1')} string${rings.length > 1 ? 's ring' : ' rings'} through` : 'every finger moves'}; };
const changes = [
  change('G · C · D7 · G', 'G', 'the three chords · most of bluegrass', ['G', 'C', 'D7', 'G']),
  change('C · D7', 'G', 'the pair to drill first', ['C', 'D7']),
  change('G · Em · C · D', 'G', 'folk, country', ['G', 'Em', 'C', 'D']),
  change('G · Em', 'G', 'Foggy Mountain’s change', ['G', 'Em']),
  change('G · F · G', 'G', 'the ♭VII · Old Joe Clark', ['G', 'F', 'G']),
  change('G · E7 · A7 · D7', 'G', 'ragtime · Salty Dog', ['G', 'E7', 'A7', 'D7']),
  change('C · F · G7 · C', 'C', 'the key of C, open', ['C', 'F', 'G7', 'C']),
  change('D · G · A · D', 'D', 'the fiddler’s key', ['D', 'G', 'A', 'D']),
  change('Em · Am · B7 · Em', 'Em', 'lonesome, minor', ['Em', 'Am', 'B7', 'Em']),
];
const pairs = [['C', 'D7'], ['G', 'C'], ['G', 'Em'], ['C', 'Am'], ['D', 'G'], ['G7', 'C'], ['F', 'C'], ['E7', 'A7']].map(([a, b]) => ({a, b, desc: ''}));

/* ---------------- scales: five shapes a key, one five-fret hand with no gap and no note twice; the open 5th tops the first */
const MOODS = {'Major Pentatonic': ['Bluegrass', 'bright · the notes of a Scruggs break, Cumberland Gap'], 'Major Scale': ['Bluegrass', 'do re mi · Cripple Creek, most fiddle tunes'], 'Blues Scale': ['Bluegrass', 'gritty · the slide from 2 to ♭3, Foggy Mountain'],
  Mixolydian: ['Old-time', 'major with a flat 7th · Old Joe Clark, June Apple'], Dorian: ['Old-time', 'minor with a bright 6th · Shady Grove, Pretty Polly'], 'Minor Pentatonic': ['Old-time', 'lonesome · modal songs, blues'],
  'Natural Minor': ['Minor', 'dark, serious · Wayfaring Stranger'], 'Harmonic Minor': ['Minor', 'dramatic · a V chord that pulls']};
const WIN = [null, 4, 3, 2, 4];   // how far above the hand's first fret each long string runs before the next one takes over
const scales = Object.keys(MOODS).map(name => { const sc = G.scales.find(s => s.name === name); assert(sc, name);
  return {name, group: MOODS[name][0], mood: MOODS[name][1], steps: sc.steps, degrees: sc.degrees, keys: sc.keys.map(k => scaleKey(sc, k.key))}; });
function scaleKey(sc, key) {
  const root = pcOf(key), pcs = new Set(sc.steps.map(x => (x + root) % 12)), names = {}; sc.steps.forEach((x, i) => { names[(root + x) % 12] = spell(key, x, +sc.degrees[i].replace(/\D/g, '') - 1); });
  const starts = []; for (let f = 0; f <= 12 && starts.length < 5; f++) if (pcs.has((OPEN[1] + f) % 12) && !starts.some(x => f - x < 2)) starts.push(f);
  while (starts.length < 5) starts.push(starts.at(-1) + 2);
  const list = starts.map((lo, i) => { const notes = [];
    for (let s = 1; s < NS; s++) { const fs2 = []; for (let f = lo; f <= lo + WIN[s]; f++) if (pcs.has((OPEN[s] + f) % 12)) fs2.push(f);
      let nx = 5; const fi = fs2.slice().reverse().map(f => (nx = lo === 0 ? f : Math.min(nx - 1, f - lo + 1))).reverse(); fs2.forEach((f, k) => notes.push([s, f, fi[k]])); }
    if (lo === 0 && pcs.has(7) && !notes.some(([s, f]) => midiAt(s, f) >= 67)) notes.push([0, 0, 0]);   // first position tops out on the open 5th
    const ps = notes.map(([s, f]) => midiAt(s, f)); assert.equal(new Set(ps).size, ps.length, `${key} ${sc.name}: a note twice`); ps.forEach(m => assert(pcs.has(m % 12), key + sc.name));
    notes.forEach(([, , k]) => assert(k >= 0 && k <= 4, 'a finger'));
    const up = notes.map((n, k) => k).sort((a, b) => ps[a] - ps[b]); const asc = up.map(k => ps[k]);
    for (let k = 1; k < asc.length; k++) for (let m = asc[k - 1] + 1; m < asc[k]; m++) assert(!pcs.has(m % 12), `${key} ${sc.name} shape ${i + 1}: a gap`);
    const long = notes.filter(n => n[0]); return {num: i + 1, caged: '', lo, hi: Math.max(lo + 3, ...long.map(n => n[1])), notes, path: [...up, ...up.slice(0, -1).reverse()]}; });
  list.forEach((sh, i) => { const nx = list[(i + 1) % 5], up = i === 4 ? 12 : 0, next = nx.notes.filter(n => n[0] || !up).map(([s, f, k], _, all) => [s, f + up, up && nx.lo === 0 ? Math.min(f + 1, 4 - all.filter(n => n[0] === s && n[1] > f).length) : k]);
    const shared = sh.notes.filter(([s, f]) => next.some(n => n[0] === s && n[1] === f)).map(([s, f]) => [s, f]), seen = new Set();
    const run = [...sh.notes.filter(([s, f]) => s && f < nx.lo + up), ...next.filter(n => n[0])].sort((a, b) => midiAt(a[0], a[1]) - midiAt(b[0], b[1])).filter(([s, f]) => { const m = midiAt(s, f); if (seen.has(m)) return false; seen.add(m); return true; });
    sh.join = {to: (i + 1) % 5 + 1, up, shared, run}; });
  return {key, names, shapes: list, boxes: list.map(sh => ({lo: sh.lo, hi: sh.hi, run: sh.path.slice(0, (sh.path.length + 1) / 2).map((k, j) => [sh.notes[k][0], sh.notes[k][1], j + 1]), pale: []}))};
}

/* ---------------- the right hand. A step is {n: [[string, fret, finger]…], m: how a slurred note is reached (h p /)}; T I M are
   the thumb, index and middle; in clawhammer M is the striking nail and B a brush, all of them downward. '' is the other hand. */
const SN = {1: 4, 2: 3, 3: 2, 4: 1, 5: 0};   // banjo string numbers → the core's
const E8 = n => ({div: 2, per: 2, bar: n || 8}), sayOf = (n, bar = 8) => Array.from({length: n}, (_, i) => i % 2 ? '&' : String((i % bar) / 2 + 1));
const pat = (id, name, desc, steps, o = {}) => ({id, name, desc, steps, grid: E8(o.bar), say: sayOf(steps.length, o.bar || 8), ...o});
const checkRoll = (p, {foggy = false} = {}) => { const bar = p.grid.bar; assert.equal(p.steps.length % bar, 0, `${p.name}: whole bars`); let prev = null;
  [...p.steps, ...(p.loops === false ? [] : [p.steps[0]])].forEach((st, i) => { const fs3 = st.n.map(x => x[2]).filter(Boolean); assert.equal(new Set(fs3).size, fs3.length);
    st.n.forEach(([s, , f]) => { if (f === 'T') assert(s <= 2 || (foggy && s === 3), `${p.name}: thumb on ${5 - s}`); if (f === 'I') assert(s === 2 || s === 3, `${p.name}: index`); if (f === 'M') assert.equal(s, 4, `${p.name}: middle`); });
    if (st.n.length === 1 && fs3.length) { assert(fs3[0] !== prev, `${p.name}: ${fs3[0]} twice at ${i}`); prev = fs3[0]; } else if (st.n.length) prev = null; }); return p; };
// a roll: strings and fingers; its frets come from the chord it is played over (f: null), the 5th always the open drone
const roll = (id, name, fingers, nums, desc, o = {}) => { assert.equal(fingers.length, nums.length); return checkRoll(pat(id, name, desc, nums.map((q, i) => ({n: [[SN[q], q === 5 ? 0 : null, fingers[i]]]})), {over: true, ...o}), o); };
const ROLLS = [
  roll('forward', 'Forward', 'TIMTIMTI', [3, 2, 1, 5, 2, 1, 5, 2], 'the engine of bluegrass'),
  roll('backward', 'Backward', 'MITMITMI', [1, 2, 5, 1, 2, 5, 1, 2], 'the forward roll turned round · backup', {loops: true}),
  roll('forwardreverse', 'Forward-backward', 'TIMTMITM', [3, 2, 1, 5, 1, 2, 3, 1], 'out and back in one bar'),
  roll('alternating', 'Alternating thumb', 'TITMTITM', [3, 2, 5, 1, 4, 2, 5, 1], 'the thumb on every beat'),
  roll('foggy', 'Foggy Mountain', 'IMTMTIMT', [2, 1, 2, 1, 5, 2, 1, 5], 'the index leads, the thumb crosses to the 2nd string', {foggy: true}),
];
assert(ROLLS[3].steps.every((s, i) => i % 2 || s.n[0][2] === 'T'));
const GRIPS = Object.fromEntries(['G', 'C', 'D', 'Em', 'Am', 'F', 'A', 'E', 'Bm', 'Dm', 'G7', 'C7', 'A7'].map(n => [n, byName(n)])); GRIPS.D7 = D7EASY();
const CLOSED = Object.fromEntries([['G', [5, 4, 3, 5]], ['C', [5, 5, 5, 5]], ['D', [7, 7, 7, 7]], ['A', [7, 6, 5, 7]], ['F', [3, 2, 1, 3]], ['Em', [9, 9, 8, 9]], ['Am', [7, 5, 5, 7]], ['D7', [7, 7, 7, 10]]].map(([n, f]) => [n, chord(n, f, {fifth: -1})]));
// a step's null frets filled from a chord
const fill = (steps, c) => steps.map(st => ({...st, n: st.n.map(([s, f, r]) => [s, f == null ? c.frets[s] : f, r])}));
const over = (r, names) => names.flatMap(n => fill(r.steps, GRIPS[n]));
const through = names => { const p = pat('through' + names.length + names[1], names.join(' · '), `the forward roll, a bar a chord`, over(ROLLS[0], names), {chords: names.map(c => [c, 8])}); return checkRoll(p); };
const pinch3 = (a = 'T') => [[2, null, a], [3, null, 'I'], [4, null, 'M']];
const backup = [
  pat('vamp', 'Vamp', 'bass on 1 and 3, a chop on 2 and 4', [{n: [[1, null, 'T']]}, {n: []}, {n: pinch3(), chop: 1}, {n: []}, {n: [[2, null, 'T']]}, {n: []}, {n: pinch3(), chop: 1}, {n: []}], {over: true, closed: true}),
  pat('pinch', 'Pinch', 'thumb, then thumb and middle together', [{n: [[2, null, 'T']]}, {n: []}, {n: [[0, 0, 'T'], [4, null, 'M']]}, {n: []}, {n: [[1, null, 'T']]}, {n: []}, {n: [[0, 0, 'T'], [4, null, 'M']]}, {n: []}], {over: true}),
  roll('waltz', 'Waltz roll', 'TIMTIM', [3, 2, 1, 5, 2, 1], 'three beats · one note on every string finger', {bar: 6}),
];
backup[2].desc = 'three beats, two turns of T I M';
// clawhammer: the first book's bars (one 4/4 bar each, asserted there) on the eighth-note grid
const claws = Object.fromEntries(SRC.claw.map(c => { let t = 0; const steps = Array.from({length: 8}, () => ({n: []})), mk = Object.fromEntries(c.marks.map(([i, k]) => [i + 1, k]));
  c.ev.forEach((e, i) => { const j = t * 2; assert(Number.isInteger(j)); const r = {n: 'M', br: 'B', T: 'T'}[e.fin]; assert(r);
    const n = e.snum.map((q, k) => { assert.equal(midiAt(SN[q], e.f[k]), e.midi[k], c.id); return [SN[q], e.f[k], mk[i] ? '' : r]; }); steps[j] = {n, ...(mk[i] ? {m: mk[i]} : {})}; t += e.dur; }); assert.equal(t, 4, c.id); return [c.id, steps]; }));
const checkClaw = p => { assert.equal(p.steps.length % p.grid.bar, 0, p.name); p.steps.forEach((st, i) => { const r = new Set(st.n.map(x => x[2])); assert(r.size <= 1); if (r.has('M') || r.has('B')) assert.equal(i % 2, 0, `${p.name}: the hand falls on the beat`); if (r.has('T')) assert.equal(i % 2, 1, `${p.name}: the thumb answers`);
    if (r.has('B')) assert(st.n.length >= 2); if (st.m) { const a = p.steps[i - 1].n[0], b = st.n[0]; assert.equal(a[0], b[0]); assert(st.m === 'p' ? b[1] < a[1] : b[1] > a[1], p.name + ' slur'); } }); return p; };
// where a bar is all open strings it can be played over a chord: the frets are left to it
const loose = steps => steps.map(st => ({...st, n: st.n.map(([s, f, r]) => [s, s === 0 ? 0 : f === 0 ? null : f, r])}));
const claw = (id, name, desc, o = {}) => checkClaw(pat(id, name, desc, o.over ? loose(claws[id]) : claws[id], o));
const BR = [[2, null, 'B'], [3, null, 'B'], [4, null, 'B']], TH = {n: [[0, 0, 'T']]}, NO = {n: []};
const clawSets = [
  {title: 'Bum-ditty', patterns: [claw('bumditty', 'Bum-ditty', 'one string, a brush, the thumb', {over: true}), claw('brushonly', 'Brush and thumb', 'backup under a singer', {over: true}),
    checkClaw(pat('altbum', 'Moving bum', 'the bum walks 3rd, 2nd · the ditty stays', [{n: [[2, null, 'M']]}, NO, {n: BR}, TH, {n: [[3, null, 'M']]}, NO, {n: BR}, TH], {over: true})),
    checkClaw(pat('clawwaltz', 'Bum-ditty-ditty', 'the waltz', [{n: [[2, null, 'M']]}, NO, {n: BR}, TH, {n: BR}, TH], {over: true, bar: 6}))]},
  {title: 'The thumb', patterns: [checkClaw(pat('doublethumb', 'Double thumb', 'the 5th string on every &', [4, 3, 4, 3].flatMap(s => [{n: [[s, null, 'M']]}, TH]), {over: true})),
    checkClaw(pat('dropthumb', 'Drop thumb', 'the thumb leaves the 5th for the 2nd and the 3rd', [{n: [[4, null, 'M']]}, {n: [[3, null, 'T']]}, {n: [[4, null, 'M']]}, TH, {n: [[3, null, 'M']]}, {n: [[2, null, 'T']]}, {n: [[3, null, 'M']]}, TH], {over: true}))]},
  {title: 'The other hand', patterns: [claw('hammeron', 'Hammer-on', '3rd string, open to 2', {chord: 'G'}), claw('pulloff', 'Pull-off', '2nd string, 2 to open', {chord: 'G'}), claw('slide', 'Slide', '3rd string, 2 to 4', {chord: 'G'})]},
];
const checkOver = p => { for (const [n, c] of Object.entries(p.closed ? CLOSED : GRIPS)) fill(p.steps, c).forEach(st => st.n.forEach(([s, f]) => { const pc = pcAt(s, f); assert(s === 0 || (pc - c.root + 12) % 12 in {0: 1, 3: 1, 4: 1, 7: 1, 10: 1}, `${p.name} over ${n}`); if (s === 0) assert.equal(midiAt(s, f), 67); })); };
// licks: the first book's G lick and tag, and each slur in the middle of a roll
const fromLick = (id, name, desc) => { const L = SRC.licks.find(x => x.id === id), mk = Object.fromEntries(L.marks.map(([i, k]) => [i + 1, k]));
  return checkRoll(pat(id, name, desc, L.notes.map((n, i) => { assert.equal(midiAt(SN[n.snum], n.f), n.midi); return {n: [[SN[n.snum], n.f, mk[i] ? '' : n.fin]], ...(mk[i] ? {m: mk[i]} : {})}; }), {chord: L.key, loops: false})); };
const slur = (id, name, desc, ch, q, a, b, m) => { const c = GRIPS[ch], s = SN[q], f = q === 3 ? 'T' : 'I', tail = q === 3 ? [[2, 'I'], [1, 'M'], [5, 'T'], [2, 'I'], [1, 'M'], [5, 'T']] : [[1, 'M'], [5, 'T'], [2, 'I'], [1, 'M'], [5, 'T'], [1, 'M']];
  assert(m === 'p' ? b < a : b > a); const steps = [{n: [[s, a, f]]}, {n: [[s, b, '']], m}, ...tail.map(([z, r]) => ({n: [[SN[z], z === 5 ? 0 : c.frets[SN[z]], r]]}))]; return checkRoll(pat(id, name, desc, steps, {chord: ch, loops: false})); };
const lickSets = [
  {title: 'Licks', patterns: [fromLick('glick', 'The G lick', '2 to ♭3, then the roll · Scruggs’s signature'), fromLick('tag', 'The tag', 'the ending · hammer 0 to 2, pull 1 to 0')]},
  {title: 'Slurs in a roll', patterns: [slur('slide23', 'Slide 2 to 3', 'A to B♭, the blue note', 'G', 3, 2, 3, '/'), slur('slide24', 'Slide 2 to 4', 'A to B, the sweet one', 'G', 3, 2, 4, '/'), slur('hammerG', 'Hammer 0 to 2', '3rd string over G', 'G', 3, 0, 2, 'h'),
    slur('pullG', 'Pull 2 to 0', '3rd string over G', 'G', 3, 2, 0, 'p'), slur('hammerC', 'Hammer 0 to 1', '2nd string into C', 'C', 2, 0, 1, 'h'), slur('hammerFM', 'Hammer 2 to 3', '2nd string · Foggy Mountain’s', 'G', 2, 2, 3, 'h')]}];

/* tunes (traditional, the first book's asserted melodies), each three ways: the melody alone; inside a roll, every gap filled
   from the chord with no finger twice; and in clawhammer, the nail on each melody note and the ditty where it rests */
const beatsOf = T => { const out = []; let t = 0; T.notes.forEach(n => { if (!n.rest) out.push({at: t * 2, len: n.dur * 2, s: n.course + 1, f: n.fret, midi: n.midi}); t += n.dur; }); assert.equal(t, T.bars * T.beats, T.name); out.forEach(x => { assert(Number.isInteger(x.at)); assert.equal(midiAt(x.s, x.f), x.midi, T.name); }); return {mel: out, total: t * 2}; };
const natural = s => s <= 2 ? 'T' : s === 3 ? 'I' : 'M';
function tuneSet(T, title, line) {
  const {mel, total} = beatsOf(T), ROM = {I: 'G', IV: 'C', V: 'D7'}, half = total / 4, chordAt = Array.from({length: half}, (_, h) => { let c = ROM[T.chords[Math.floor(h / 2)]]; const m = mel.filter(x => x.at < h * 4 + 4 && x.at + x.len > h * 4);
    if (c !== 'G' && m.length && m.some(x => !QUAL[parse(c).q].map(iv => (parse(c).root + iv) % 12).includes(x.midi % 12)) && m.every(x => [7, 11, 2].includes(x.midi % 12))) c = 'G'; return c; });   // a phrase that lands on the G chord's notes is home by then
  const chords = []; chordAt.forEach(c => { if (chords.length && chords.at(-1)[0] === c) chords.at(-1)[1] += 4; else chords.push([c, 4]); });
  const base = () => { const st = Array.from({length: total}, () => ({n: []})); mel.forEach(x => st[x.at] = {n: [[x.s, x.f, natural(x.s)]], mel: 1}); return st; };
  const slurAt = st => mel.forEach((x, i) => { const p = mel[i - 1]; if (p && x.at === p.at + 1 && x.s === p.s && x.f !== p.f) st[x.at] = {n: [[x.s, x.f, '']], m: x.f < p.f ? 'p' : 'h', mel: 1}; });
  const plain = base(); slurAt(plain); // the roll: a search for fillers, the drone first, then the strings the melody is not on
  const R = base(); slurAt(R); const last = mel.at(-1), end = last.at + last.len;
  const go = i => { if (i >= end) return true; const c = GRIPS[chordAt[Math.floor(i / 4)]], prevF = i ? (R[i - 1].n[0] || [])[2] : null, prevS = i ? (R[i - 1].n[0] || [])[0] : null;
    if (R[i].mel) return (R[i].m || R[i].n[0][2] !== prevF) && go(i + 1);
    const nx = R[i + 1] && R[i + 1].mel ? R[i + 1].n[0] : null, opts = [[0, 0, 'T'], [3, c.frets[3], 'I'], [4, c.frets[4], 'M'], [2, c.frets[2], 'T']].filter(([s, , f]) => f !== prevF && s !== prevS && !(nx && (nx[2] === f || nx[0] === s)));
    if (i % 4 === 1 && opts.length > 1 && opts[0][0] === 0) opts.push(opts.shift());   // the drone on the off-beats that lead home, a finger next to the melody
    for (const o of opts) { R[i] = {n: [o]}; if (go(i + 1)) return true; } R[i] = {n: []}; return false; };
  assert(go(0), T.name + ': no roll fits');
  const C = base().map(st => ({...st, n: st.n.map(([s, f]) => [s, f, 'M'])}));
  for (let i = 0; i < end; i += 2) { const x = mel.find(y => y.at === i), and = mel.find(y => y.at === i + 1), c = GRIPS[chordAt[Math.floor(i / 4)]], p = mel.filter(y => y.at < i).at(-1);
    const brush = [2, 3, 4].map(s => [s, c.frets[s], 'B']); if (!x) C[i] = {n: brush}; else if (p && p.midi === x.midi && i % 4 === 2 && brush.some(([s, f]) => midiAt(s, f) === x.midi)) C[i] = {n: brush, mel: 1};
    if (!and) { if (x && x.len >= 4) C[i + 1] = {n: []}; else C[i + 1] = {n: [[0, 0, 'T']]}; } else { const a = x || p; C[i + 1] = a.s === and.s && a.f !== and.f ? {n: [[and.s, and.f, '']], m: and.f < a.f ? 'p' : 'h', mel: 1} : {n: [[and.s, and.f, 'T']], mel: 1}; } }
  const ps = [pat(T.id + '-m', 'Melody', line, plain, {chords, tune: 1}), checkRoll(pat(T.id + '-r', 'In a roll', line, R, {chords, tune: 1, loops: false})), checkClaw(pat(T.id + '-c', 'Clawhammer', line, C, {chords, tune: 1}))];
  for (const p of ps) { mel.forEach(x => assert(p.steps[x.at].n.some(([s, f]) => midiAt(s, f) === x.midi), `${T.name} ${p.name}: the melody at ${x.at}`)); let t = 0; for (const [cn, len] of p.chords) { const ok = QUAL[parse(cn).q].map(iv => (parse(cn).root + iv) % 12); for (let i = t; i < t + len; i++) if (!p.steps[i].mel) p.steps[i].n.forEach(([s, f]) => assert(s === 0 || ok.includes(pcAt(s, f)), `${T.name}: a fill outside ${cn}`)); t += len; } assert.equal(t, total); }
  ps.forEach(p => p.steps.forEach(st => { delete st.mel; })); return {title, patterns: ps};
}
const tuneBy = id => SRC.tunes.find(t => t.id === id);
const tunes = [tuneSet(tuneBy('cabbage'), 'Boil Them Cabbage Down', 'traditional · three notes, three chords'), tuneSet(tuneBy('cripple'), 'Cripple Creek', 'traditional · the A part'), tuneSet(tuneBy('gap'), 'Cumberland Gap', 'traditional · one chord, all pentatonic')];
const hand = {
  roll: [{title: 'Rolls', patterns: ROLLS}, {title: 'Through the chords', patterns: [through(['G', 'C', 'D7', 'G']), through(['G', 'Em', 'G', 'D7'])]}, {title: 'Backup', patterns: backup}],
  claw: clawSets, play: [...lickSets, ...tunes],
};
for (const set of Object.values(hand)) for (const S of set) for (const p of S.patterns) { if (p.over) checkOver(p); p.steps.forEach(st => st.n.forEach(([s, f]) => { if (f != null) midiAt(s, f); })); }

/* ---------------- strums (what Learn's progressions are played with) and what the core still reads of the picking pages */
const st = (set, name, desc, p, g) => ({set, name, desc, pat: p.split(' '), styles: [], ...(g || {count: sayOf(8), say: sayOf(8), grid: {div: 2, per: 2, bar: 8}})});
const strums = [
  {...st('Backup', 'Bum-ditty', 'a bar a chord', 'B - D - B - D -'), hand: clawSets[0].patterns[0].steps}, {...st('Backup', 'Thumb roll', 'a bar a chord', 'D - D - D - D -'), hand: ROLLS[3].steps},
  {...st('Backup', 'Forward roll', 'a bar a chord', 'D - D - D - D -'), hand: ROLLS[0].steps}, st('Backup', 'Vamp', 'bass, chop, bass, chop', 'B - M - B - M -'),
  st('Backup', 'Waltz', 'bass, brush, brush', 'B - D - D -', {count: sayOf(6, 6), say: sayOf(6, 6), grid: {div: 2, per: 2, bar: 6}})];
const ps0 = st2 => ({notes: st2.n.map(([s, f]) => [s, f]), rh: st2.n.map(x => ({T: 'p', I: 'i', M: 'm'})[x[2]] || 'p')});
const finger = [{title: 'Rolls', mood: '', patterns: ROLLS.map(r => ({name: r.name, desc: r.desc, chord: GRIPS.G.frets, steps: fill(r.steps, GRIPS.G).map(ps0), say: r.say, grid: r.grid}))}];
const travis = {title: 'Alternating thumb', mood: 'the thumb on every beat', travis: true, chords: ['G', 'C', 'D7', 'Em'].map(n => ({...GRIPS[n], thumb: [2, 1], pick: fill(ROLLS[3].steps, GRIPS[n]).map(ps0)}))};

/* ---------------- tunings: each no more than a whole step from open G on any string; chords found in the tuning and checked */
const tun = (name, notes, midi, mood, list) => { midi.forEach((m, i) => { assert(Math.abs(m - OPEN[i]) <= 2, name); assert.equal(pcOf(notes[i].toUpperCase().replace('♯', '♯')), m % 12, name); });
  return {name, notes, tun: midi.map(m => m % 12), midi, changed: midi.map((m, i) => m === OPEN[i] ? 0 : 1), mood, chords: list.map(n => { const f = best(n, midi); assert(f, name + n); return chord(n, f, {open: midi, sub: f.every(x => !x) ? 'open' : ''}); })}; };
const tunings = [
  tun('Double C', ['g', 'C', 'G', 'C', 'D'], [67, 48, 55, 60, 62], 'clawhammer’s other home · capo 2 for D', ['C', 'F', 'G', 'Am', 'Dm']),
  tun('Sawmill', ['g', 'D', 'G', 'C', 'D'], [67, 50, 55, 60, 62], 'no third, neither major nor minor · Shady Grove, Pretty Polly', ['Gsus4', 'F', 'C', 'Gm', 'G']),
  tun('C tuning', ['g', 'C', 'G', 'B', 'D'], [67, 48, 55, 59, 62], 'only the 4th string drops · old parlour and Seeger’s C', ['C', 'F', 'G7', 'Am', 'Em']),
  tun('Open D', ['f♯', 'D', 'F♯', 'A', 'D'], [66, 50, 54, 57, 62], 'bright and mournful · Reuben', ['D', 'G', 'A', 'Bm', 'Em']),
];
// the capo: a shape's key at each fret; the 5th string has to rise as far, on a spike or a capo of its own
const capo = {G: [], C: [], D: []}; for (const k in capo) for (let n = 0; n <= 7; n++) capo[k].push(KEYN[(pcOf(k) + n) % 12]);
const spikes = Array.from({length: 8}, (_, n) => n ? SHORT + n : 0); assert.equal(midiAt(0, spikes[2]), OPEN[0] + 2);

/* ---------------- the staff: the first book's lessons, written an octave above where they sound */
const stepOf = (l, oct) => (oct + 1) * 7 + LET.indexOf(l) - (4 * 7 + 2);
const staff = SRC.staff.map(L => ({...L, notes: L.notes.map(n => { if (n.rest) return n; const s = n.c === 4 ? 0 : n.c + 1, {c, ...m} = n; assert.equal(midiAt(s, n.f), n.midi, L.id); assert.equal(stepOf(n.letter, n.oct), n.step, L.id);
  return {s, ...m, wmidi: n.midi + 12, below: n.step <= -2 ? Math.floor(-n.step / 2) : 0, above: n.step >= 10 ? Math.floor((n.step - 8) / 2) : 0}; })}));
for (const L of staff) assert.equal(L.notes.reduce((a, n) => a + n.beats, 0), L.nbars * L.beatsPerBar, L.id);
const staffNotes = []; for (let s = 1; s < NS; s++) for (let f = 0; f <= 5; f++) { const m = midiAt(s, f), nm = SH[m % 12]; if (nm.length > 1 || staffNotes.some(n => n.midi === m)) continue; const step = stepOf(nm, Math.floor(m / 12) - 1);
  staffNotes.push({s, f, midi: m, name: nm, step, acc: '', below: step <= -2 ? Math.floor(-step / 2) : 0, above: step >= 10 ? Math.floor((step - 8) / 2) : 0, show: ''}); }
const drill = list => list.map(([q, f, k]) => [SN[q], f, k]);
const practice = {pent: drill([[3, 0, 0], [3, 2, 2], [2, 0, 0], [1, 0, 0], [1, 2, 2], [1, 5, 4]]), pairs: drill([[3, 0, 0], [3, 2, 2], [3, 2, 2], [2, 0, 0], [2, 0, 0], [1, 0, 0]]), threes: drill([[3, 0, 0], [3, 2, 2], [2, 0, 0], [3, 2, 2], [2, 0, 0], [1, 0, 0]]),
  cross: drill([[3, 0, 0], [1, 0, 0], [2, 0, 0], [5, 0, 0]]), connect: drill([[3, 5, 1], [3, 7, 3], [2, 5, 1], [1, 5, 1], [1, 7, 3]]), goals: G.practice.goals};
const tech = [{name: 'Hammer & pull', desc: 'one pluck, two notes', notes: drill([[3, 0, 0], [3, 2, 2], [3, 0, 0]]), marks: [[0, 'h'], [1, 'p']]}];

/* ---------------- progressions and song shapes: the banjo's own first, then the family's */
const progs = [['I–IV–I–V', 'the three-chord song', [[0, 0, ''], [3, 0, ''], [0, 0, ''], [4, 0, '']]], ['I–IV–V–I', 'how a tune part ends', [[0, 0, ''], [3, 0, ''], [4, 0, ''], [0, 0, '']]], ['I–vi–I–V', 'the Foggy Mountain change', [[0, 0, ''], [5, 0, 'm'], [0, 0, ''], [4, 0, '']]],
  ['I–♭VII–I–V', 'Mixolydian · Old Joe Clark', [[0, 0, ''], [6, -1, ''], [0, 0, ''], [4, 0, '']]], ['I–VI7–II7–V7', 'ragtime · Salty Dog', [[0, 0, ''], [5, 0, '7'], [1, 0, '7'], [4, 0, '7']]]].map(([num, desc, toks]) => ({group: 'Bluegrass & old-time', num, desc, minor: false, toks})).concat(G.progs);
const gallery = [{name: 'AABB · fiddle tune', desc: 'old-time and bluegrass · 32 bars a time through', secs: [['A', 8], ['A', 8], ['B', 8], ['B', 8]]}, ...G.gallery];
assert.equal(gallery[0].secs.reduce((a, x) => a + x[1], 0), 32);

/* ---------------- Learn: nine subjects; every idea has something to see, hear or play */
const HOMES = {
  neck: 'banjo fifth-string head pot tone-ring resonator open-back bridge tailpiece nut fret fretboard position-markers landmark headstock fifth-string-peg strings string-numbers open-string action intonation picks fingerpicks thumb-pick armrest strap long-neck tenor-banjo first-position up-the-neck position-shift',
  notes: 'note musical-alphabet half-step whole-step chromatic natural sharp flat accidental enharmonic octave unison interval interval-quality perfect-interval third fourth fifth sixth tritone augmented diminished tab',
  chords: 'root chord triad chord-quality major-chord minor-chord seventh-chord dominant-seventh major-seventh minor-seventh sus-chord add9 diminished-seventh chord-tone voicing inversion open-chord moveable-chord barre f-shape d-shape chord-box finger-numbers closed-position muted-note arpeggio',
  hand: 'roll forward-roll backward-roll alternating-thumb-roll forward-reverse-roll foggy-mountain-roll thumb index middle pinch vamp clawhammer bum-ditty frail brush drop-thumb double-thumb down-stroke-only up-picking basic-strum scruggs-style melodic-style single-string anchor earl-scruggs bill-keith clawhammer-masters',
  keys: 'key key-signature tonic supertonic mediant subdominant dominant submediant leading-tone circle-of-fifths relative-minor parallel-key modulation fiddle-keys roman-numerals nashville-numbers cadence authentic-cadence plagal-cadence half-cadence deceptive-cadence resolution borrowed-chord',
  scales: 'scale scale-degree diatonic major-scale minor-scale natural-minor harmonic-minor pentatonic major-pentatonic blues-scale blue-note mode ionian dorian mixolydian aeolian modal slide hammer-on pull-off choke harmonics legato vibrato drone',
  rhythm: 'beat bar tempo time-signature cut-time compound-time note-values rest beam dotted-note tie pickup-notes triplet repeat-sign endings backbeat syncopation shuffle groove accent downbeat offbeat dynamics count-in staff clef ledger-line written-pitch',
  songs: 'progression three-chord-song turnaround twelve-bar-blues harmony kickoff tag break backup lick g-lick fiddle-tune breakdown reel waltz hornpipe march modal-tune aabb verse-chorus session cripple-creek cumberland-gap boil-them-cabbage foggy-mountain-breakdown',
  tunings: 'tuning open-g double-c sawmill open-d capo spikes transpose tuner relative-tuning'};
{ const all = Object.values(HOMES).flatMap(x => x.split(' ')), ids = SRC.concepts.map(c => c.id); assert.equal(new Set(all).size, all.length, 'a term in two homes'); assert.deepEqual([...all].sort(), [...ids].sort(), 'every term has a home'); }
const HN = (mode, name) => { for (const [i, S] of hand[mode].entries()) { const k = S.patterns.findIndex(p => p.name === name || p.id === name); if (k >= 0) return {page: 'righthand', mode, set: {set: i, pat: k}}; } throw new Error('no pattern ' + name); };
const neck = (...dots) => ({k: 'neck', dots, midi: dots.map(([s, f]) => midiAt(s, f)).sort((a, b) => a - b)}), inOrder = (...dots) => ({k: 'neck', dots, midi: dots.map(([s, f]) => midiAt(s, f))});
const cards = (...list) => ({k: 'chords', ch: list.map(c => typeof c === 'string' ? (c === 'D7' ? D7EASY() : byName(c)) : c)}), notes = (midi, gap = .45) => ({k: 'notes', midi, gap}), play = (mode, name) => { const g = HN(mode, name); return {pic: {k: 'hand', mode, set: g.set.set, pat: g.set.pat}, go: g}; };
const chordsGo = (mode, set) => ({page: 'chords', mode, set}), scaleGo = (scale, k) => ({page: 'scales', mode: 'shapes', set: {scale, k, shape: 1}}), bar2 = t => { const i = barre.findIndex(b => b.title === t); assert(i >= 0, t); return i; };
const idea = (t, b, x = {}) => ({id: 'B:' + t, t, b, ...(x.k ? {pic: x} : x)});
const gI = (sub, t) => { const S = G.learn.subjects.find(s => s.id === sub), d = S.ideas.find(i => i.t === t); assert(d, t); return d.b.replace(/ — /g, ': '); };
const EMB = inner => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
const emblem = id => id === 'neck' ? EMB('<circle cx="20" cy="26" r="11.5" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="20" cy="26" r="7.5" fill="var(--rust)" opacity=".28"/><rect x="17" y="3" width="6" height="16" fill="var(--ink)"/><rect x="13.5" y="9" width="3.5" height="3" fill="var(--gold)"/><rect x="14.5" y="28" width="11" height="2.4" fill="var(--gold)"/>')
  : id === 'hand' ? EMB('<g stroke="var(--ink)" stroke-width="1.6"><path d="M4 9H36M4 16H36M4 23H36M4 30H36"/></g><circle cx="10" cy="23" r="4.4" fill="var(--rust)"/><circle cx="20" cy="16" r="4.4" fill="var(--navy)"/><circle cx="30" cy="9" r="4.4" fill="var(--teal)"/><path d="M16 34.5H36" stroke="var(--gold)" stroke-width="2.4"/>') : G.learn.subjects.find(s => s.id === id).emblem;
const gt = (id, tool) => { const t = G.learn.subjects.find(s => s.id === id).tools.find(x => x.id === tool); assert(t, tool); return t; };
const sj = (id, name, ln, tools, cols, ideas) => ({id, name, line: ln, emblem: emblem(id), tools, cols, ideas, terms: HOMES[id].split(' ')});
const learnSubjects = [
  sj('neck', 'The banjo', 'five strings, and the one that starts late', [{id: 'roots', name: 'Find the root', line: 'the 4th and 3rd strings name every movable chord'}], [], [
    idea('Open G is a chord', 'g D G B D. Strum the open strings and you have played G major; every other chord is a change from that.', neck([0, 0], [1, 0], [2, 0], [3, 0], [4, 0])),
    idea('The 5th string', 'It has its own peg at fret 5 and rings a high g, above the 1st string. It is almost always open: the drone.', inOrder([4, 5], [0, 0])),
    idea('Fret 5 and fret 7', 'At 5 the 4th string becomes G and the 1st matches the open 5th. At 7 the 1st and 5th strings meet on A.', inOrder([1, 5], [4, 5], [0, 0], [4, 7], [0, 7])),
    idea('The 12th fret repeats', 'Every long string starts over an octave up at 12. The 5th starts late, so its octave is at 17.', inOrder([2, 0], [2, 12])),
    idea('No note between B–C or E–F', gI('neck', 'No note between B–C or E–F'), inOrder([3, 0], [3, 1], [4, 2], [4, 3])),
    idea('A drum with a neck', 'The head rings fast and dies fast. Rolls and the drone exist to fill the silence after each note.', play('roll', 'Forward')),
    idea('Picks or nails', 'Three-finger players wear a thumb pick and two fingerpicks, because the fingers pull up. Clawhammer is bare: the hand only moves down.')]),
  sj('notes', 'Notes & intervals', 'twelve notes and the distances between them', [{...gt('notes', 'intervals'), line: 'counted in frets'}], [], [
    idea('What an interval is', gI('notes', 'What an interval is'), inOrder([2, 0], [2, 1], [2, 2])), idea('Octave', 'Twelve frets, the same note higher. The open 5th string is the 3rd string’s octave.', inOrder([2, 0], [0, 0])),
    idea('Perfect fifth', 'Seven frets. The 3rd string to the 1st, G to D: the most open sound after the octave.', inOrder([2, 0], [4, 0])), idea('Major and minor third', 'Four frets or three. G to B, the 3rd string to the 2nd, is major; B to D, the 2nd to the 1st, is minor.', inOrder([2, 0], [3, 0], [3, 0], [4, 0])),
    idea('The tritone', gI('notes', 'The tritone'), notes([54, 60])), idea('Written an octave up', 'Banjo music sits an octave above where it sounds, so the open 4th string is the D just under the staff.'), idea('Tab says where, stems say when', 'Five lines, the 1st string on top, the 5th at the bottom. The number is a fret; the stems, or the staff above, say how long.')]),
  sj('chords', 'Chords', 'open grips and the three that move', [gt('chords', 'build'), gt('chords', 'colours')], [{id: 'families', name: 'Chord families', line: `${families.length} moods`}], [
    idea('Fewest fingers first', 'G needs none, Em two, C and D7 three or fewer. Four chords and you can sit in on most of a jam.', {pic: cards('G', 'Em', 'C', 'D7'), go: chordsGo('changes', {g: 0})}),
    idea('C to D7: the index stays', 'It holds the 2nd string at fret 1 in both. Move the others around it.', {pic: cards('C', 'D7'), go: chordsGo('changes', {g: 1})}),
    idea('Drop the third one fret', 'Major to minor is one note, one fret down: E to Em, D to Dm.', {pic: cards('E', 'Em', 'D', 'Dm'), go: chordsGo('open', {fam: 1})}),
    idea('Three forms, every major chord', 'The barre, the F shape and the D shape. Know where each keeps its root and count frets to any chord.', {pic: cards(at('G', [5, 4, 3, 5], 'F shape', -1), at('G', [5, 7, 8, 9], 'D shape', -1), at('G', [12, 12, 12, 12], 'barre', -1)), go: chordsGo('barre', {fam: 1})}),
    idea('Why closed chords', 'No open string means you can slide it anywhere and silence it by letting go. That is the vamp.', {pic: cards(at('G', [5, 4, 3, 5], 'I', -1), at('C', [5, 5, 5, 5], 'IV', -1), at('D', [7, 7, 7, 7], 'V', -1)), go: chordsGo('barre', {fam: bar2('I IV V in one place')})}),
    idea('The g that may not belong', 'The drone is in G, C and Em. Over D7 it rubs, and everyone lets it.', {pic: cards('G', 'C', 'Em', 'D7')}),
    idea('One diminished, four names', 'Gdim7 is the same notes every three frets.', {pic: cards('Gdim7'), go: chordsGo('open', {fam: 7})})]),
  sj('hand', 'The right hand', 'rolls, clawhammer and the drone', [{id: 'rollchart', name: 'The five rolls', line: 'finger over string · tap one to hear it'}], [], [
    idea('The roll is the instrument', 'Eight eighths a bar, thumb, index and middle, never one finger twice in a row. The tune hides inside it.', play('roll', 'Forward')),
    idea('Who plays what', 'The thumb has the 5th, 4th and 3rd strings, the index the 2nd or 3rd, the middle the 1st. Only the Foggy Mountain roll sends the thumb to the 2nd.', play('roll', 'Foggy Mountain')),
    idea('The thumb is the clock', 'In the alternating thumb roll it lands on every beat.', play('roll', 'Alternating thumb')), idea('Vamp', 'A bass note, then a closed chord pinched and let go at once: the snare drum of the band.', play('roll', 'Vamp')),
    idea('Bum-ditty', 'One string on the beat, a brush, the thumb on the 5th. Every clawhammer tune is this bar with the bum moved to the melody.', play('claw', 'Bum-ditty')), idea('The hand only moves down', 'The nail falls through the string; the thumb catches the 5th on the way out. Nothing plucks up.', play('claw', 'Double thumb')),
    idea('Drop thumb', 'The thumb leaves the drone to pick an inner string. It is where clawhammer melody comes from.', play('claw', 'Drop thumb'))]),
  sj('keys', 'Keys', 'the circle of fifths and a key’s seven chords', [gt('keys', 'cof'), gt('keys', 'inkey')], [{id: 'moves', name: 'Chord moves', line: 'from one chord to the next'}], [
    idea('What makes a key', gI('keys', 'What makes a key')), idea('I, IV and V', 'The three major chords of a key. In G they are G, C and D, and most of bluegrass is just these.', {pic: cards('G', 'C', 'D'), go: chordsGo('changes', {g: 0})}),
    idea('G, D and A', 'The fiddle’s open strings make these the dance keys. The banjo plays G open, D from the open 4th string and A at capo 2.', {pic: cards('G', 'D', 'A')}),
    idea('Bluegrass keys', 'G, A, B♭, B, C and D, chosen for the singer. Capo 2, 3 and 4 give the first four from one set of shapes.'), idea('Relative minor', 'E minor has exactly G major’s notes. Most minor-sounding banjo songs in G lean on Em.', {pic: cards('G', 'Em'), go: scaleGo('Natural Minor', 4)}),
    idea('Relative and parallel', 'G and Em share their notes. G and Gm share their home. Sawmill tuning sits between the last two, with no third at all.', {pic: cards('G', 'Em', 'Gm', 'Gsus4')}), idea('Order of sharps', gI('keys', 'Order of sharps').replace(': always', ', always'))]),
  sj('scales', 'Scales & slurs', 'what is in each scale, and the hand that slides', [gt('scales', 'scalecontents')], [], [
    idea('First position in G', 'G A B C D E F♯ and the open 5th for the top g. One hand, and the drone never stops.', {pic: {k: 'scale', scale: 'Major Scale', key: 7, shape: 1, up: 0, ring: []}, go: scaleGo('Major Scale', 7)}),
    idea('The pentatonic break', 'Drop the 4 and the 7 and nothing clashes. Most Scruggs fills live here.', {pic: {k: 'scale', scale: 'Major Pentatonic', key: 7, shape: 1, up: 0, ring: []}, go: scaleGo('Major Pentatonic', 7)}),
    idea('Mixolydian', 'Major with the 7th flat: F natural in G. Old Joe Clark.', {pic: notes([55, 57, 59, 60, 62, 64, 65, 67], .3), go: scaleGo('Mixolydian', 7)}), idea('Dorian', 'Minor with a bright 6th: Shady Grove.', {pic: notes([55, 57, 58, 60, 62, 64, 65, 67], .3), go: scaleGo('Dorian', 7)}),
    idea('The slide from 2 to 3', 'A to B♭ on the 3rd string, the blue note against the chord’s own B. The sound of Scruggs.', play('play', 'The G lick')), idea('Hammer-on', 'Sound the second note with the left hand: 0 to 2 on the 3rd string.', play('play', 'Hammer 0 to 2')), idea('Pull-off', 'The finger plucks as it leaves: 2 to 0.', play('play', 'Pull 2 to 0'))]),
  sj('rhythm', 'Rhythm', 'counting, and the feel of a tune', [{id: 'grooves', name: 'Tempo by style', line: 'taps a minute'}], [], [
    idea('A roll is a bar of eighths', 'Count 1 & 2 & 3 & 4 &. Eight notes, one roll.', play('roll', 'Forward')), idea('Bum-ditty in the count', '1, 2 &, 3, 4 &: a quarter and two eighths, twice.', play('claw', 'Bum-ditty')),
    idea('Cut time', 'Bluegrass is felt in two: tap twice a bar and the vamp falls between the taps.', play('roll', 'Vamp')), idea('Waltz', 'Three beats: ONE two three.', play('claw', 'Bum-ditty-ditty')), idea('Each value halves', gI('rhythm', 'Each value halves')), idea('Dots and ties', gI('rhythm', 'Dots and ties')),
    idea('Slow is the fast way', gI('rhythm', 'Slow is the fast way'), {go: HN('roll', 'Alternating thumb')})]),
  sj('songs', 'Songs & tunes', 'progressions, tune forms and first tunes', [{...gt('songs', 'melody'), name: 'Melody'}], [{id: 'progs', name: 'Progressions', line: `${progs.length} to borrow`}, {id: 'shapes', name: 'Forms', line: `${gallery.length} ways to lay a song out`}], [
    idea('AABB', 'Almost every fiddle tune: eight bars twice, another eight bars twice, round and round.', {k: 'form', i: 0}), idea('Boil Them Cabbage Down', 'Three notes and three chords. The roll does the work.', play('play', 'cabbage-r')), idea('Cripple Creek', 'The first tune in both styles.', play('play', 'cripple-c')), idea('Cumberland Gap', 'One chord, five notes, the thumb everywhere.', play('play', 'gap-c')),
    idea('Kickoffs and tags', 'A break starts with the tune’s last line and ends with a tag.', play('play', 'The tag')), idea('Why V pulls to I', 'D7 holds F♯, a half step under home, and C, which falls to B.', {pic: cards(byName('D7'), 'G')}), idea('The ♭VII', 'F in the key of G: the chord under Old Joe Clark’s flat 7th.', {pic: cards('G', 'F', 'G'), go: chordsGo('changes', {g: 4})}), idea('Cadences are punctuation', 'V to I is a full stop, ending on V a comma, IV to I an amen, V to vi a surprise.', {pic: cards('D7', 'G', 'C', 'G')})]),
  sj('tunings', 'Tunings & capo', 'double C, sawmill, and the spike', [{id: 'capo', name: 'The capo chart', line: 'the shape you play, the key you hear, where the 5th string goes'}, {id: 'tuneneck', name: 'The neck in a tuning', line: 'tap a note to hear it in that tuning'}], [{id: 'tunings', name: 'Other tunings', line: `${tunings.length} tunings and their chords`}], [
    idea('Tune the strings to each other', '4th at 5 is the 3rd. 3rd at 4 is the 2nd. 2nd at 3 is the 1st. 1st at 5 is the 5th.', inOrder([1, 5], [2, 0], [2, 4], [3, 0], [3, 3], [4, 0], [4, 5], [0, 0])),
    idea('The capo leaves one string behind', 'It covers the four long strings. Raise the 5th by as many frets: capo 2, hook it at 7.', inOrder([0, 0], [0, 7])), idea('Double C', 'The 4th string down to C, the 2nd up to C. Capo 2 makes it D, the clawhammer way to play a fiddle tune.', notes([67, 48, 55, 60, 62], .35)),
    idea('Sawmill', 'The 2nd string up one fret to C. The third is gone and the old modal tunes come out.', notes([67, 50, 55, 60, 62], .35))]),
];
const alone = learnSubjects.flatMap(s => s.ideas.map(d => d.id)); assert.equal(new Set(alone).size, alone.length);
const learn = {...G.learn, keycards: Object.fromEntries(Object.entries(G.learn.keycards).map(([k, v]) => [k, v.replace(/ — /g, ', ')])), subjects: learnSubjects, grooves: [['Learning', 60, 80], ['Bum-ditty song', 80, 110], ['Waltz', 90, 130], ['Song in two', 90, 125], ['Old-time reel', 100, 125], ['Breakdown', 130, 165]],
  counts: {...G.learn.counts, progs: progs.length, shapes: gallery.length, tunings: tunings.length, families: families.length, terms: SRC.concepts.length}};

const ids = new Set(SRC.concepts.map(c => c.id)); SRC.concepts.forEach(c => { c.see = (c.see || []).filter(x => ids.has(x)); });
const plain = x => typeof x === 'string' ? x.replace(/ — /g, ', ') : Array.isArray(x) ? x.map(plain) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, plain(v)])) : x;   // the family's few dashes, as commas
const D = {...G, harm: plain(G.harm), intervals: plain(G.intervals), scales, shapes, families, strums, barre, caged: [], finger, travis, hand, grips: GRIPS, closed: CLOSED, pairs, changes, tunings, practice, tech, capo, spikes, staff: plain(staff), staffNotes, progs, gallery,
  theory: {facts: SRC.facts}, concepts: SRC.concepts, aliases: Object.fromEntries(Object.entries(SRC.aliases).filter(([, v]) => ids.has(v))), learn};
fs.writeFileSync(path.join(here, 'data.js'), 'const D = ' + JSON.stringify(D) + ';\n');
const voicings = families.reduce((a, f) => a + f.chords.length, 0) + barre.reduce((a, f) => a + f.chords.length, 0) + tunings.reduce((a, t) => a + t.chords.length, 0) + changes.reduce((a, t) => a + t.chords.length, 0);
console.log(`data.js ${(JSON.stringify(D).length / 1e3).toFixed(0)} kB · ${voicings} chord cards and ${nShapes} dictionary shapes checked · ${scales.length} scales × 12 keys × 5 shapes checked · ${Object.values(hand).flat().reduce((a, S) => a + S.patterns.length, 0)} right-hand patterns checked · ${staff.length} reading lessons`);
console.log('no shape:', Object.entries(shapes).map(([q, o]) => q + ':' + (12 - Object.keys(o).length)).filter(x => !x.endsWith(':0')).join(' ') || 'none missing');
if (process.argv.includes('-v')) { const show = p => p.steps.map((s, i) => (i % p.grid.bar ? '' : '| ') + (s.n.map(([a, f, r]) => (r || s.m) + (5 - a) + ':' + (f ?? '_')).join('+') || '·')).join(' ');
  for (const S of [...tunes, ...lickSets]) for (const p of S.patterns) console.log(S.title, '/', p.name, JSON.stringify(p.chords || p.chord), '\n   ', show(p));
  for (const f of [...families, ...barre, ...tunings, ...changes]) console.log(f.title || f.name, f.held || '', f.chords.map(c => c.name + '[' + c.frets.map(x => x < 0 ? 'x' : x).join(' ') + '|' + c.fingers.join('') + ']').join('  ')); }
