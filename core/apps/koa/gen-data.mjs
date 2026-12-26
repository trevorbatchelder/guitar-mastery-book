// Koa's data line (the D of index.html) for the ukulele: written to core/apps/koa/data.js.
//   node core/apps/koa/gen-data.mjs
// What is the same on every instrument (keys, intervals, progressions, song forms, theory) is taken from Fretloom's D;
// what lives on the strings (chords, scale shapes, strums, picking, tunings, the staff lessons) is made here for a
// ukulele in G C E A with a high g (re-entrant: the 4th string is tuned above the 3rd). Strings are numbered 0 G, 1 C,
// 2 E, 3 A, nearest the chin first, as Fretloom numbers its low E 0.
import fs from 'fs'; import path from 'path'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url));
const line = fs.readFileSync(path.join(here, '../../../index.html'), 'utf8').split('\n').find(l => l.startsWith('const D = '));
const G = JSON.parse(line.slice(line.indexOf('=') + 1).replace(/;\s*$/, ''));   // Fretloom's
const OPEN = [67, 60, 64, 69], NS = 4, MAXF = 15;
const SH = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const KEYN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const LET = 'CDEFGAB', NAT = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const pcOf = n => (NAT[n[0]] + (n.includes('♯') ? 1 : 0) - (n.includes('♭') ? 1 : 0) + 12) % 12;
const ACC = {0: '', 1: '♯', 2: '𝄪', 11: '♭', 10: '𝄫'};
// a note spelled as the given number of letters above a root: the 3rd of E is G♯, of E♭ is G
const spell = (root, semis, steps) => { const t = LET[(LET.indexOf(root[0]) + steps) % 7], d = ((pcOf(root) + semis - NAT[t]) % 12 + 12) % 12; return t + (ACC[d] ?? '?'); };
const STEPS = {0: 0, 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 4, 9: 5, 10: 6, 11: 6};
const namesOf = (root, ivs) => Object.fromEntries(ivs.map(iv => [(pcOf(root) + iv) % 12, spell(root, iv, iv === 6 && ivs.includes(3) && !ivs.includes(7) ? 4 : iv === 8 && ivs.includes(4) ? 4 : STEPS[iv])]));

/* ---------------- chords: Koa's voicing search (a four-fret hand, the commonest grips first) */
const QUAL = {'': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9],
  sus2: [0, 2, 7], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10], add9: [0, 2, 4, 7], 9: [0, 2, 4, 7, 10], m9: [0, 2, 3, 7, 10], maj9: [0, 2, 4, 7, 11],
  '°': [0, 3, 6], dim7: [0, 3, 6, 9], 'm7♭5': [0, 3, 6, 10], aug: [0, 4, 8], '7♭9': [0, 1, 4, 7, 10], 5: [0, 7]};
const DROP = {9: [7], m9: [7], maj9: [7], '7♭9': [7], 7: [], m7: [], maj7: [], 6: [], m6: [], add9: [], '7sus4': []};   // may drop the 5th
const FAV = {   // the grips every ukulele book teaches, as G C E A frets
  C: [0, 0, 0, 3], Cm: [0, 3, 3, 3], C7: [0, 0, 0, 1], Cmaj7: [0, 0, 0, 2], Cm7: [3, 3, 3, 3], C6: [0, 0, 0, 0], Csus4: [0, 0, 1, 3], Csus2: [0, 2, 3, 3], Cadd9: [0, 2, 0, 3],
  D: [2, 2, 2, 0], Dm: [2, 2, 1, 0], D7: [2, 2, 2, 3], Dm7: [2, 2, 1, 3], Dmaj7: [2, 2, 2, 4], Dsus4: [0, 2, 3, 0], Dsus2: [2, 2, 0, 0], D6: [2, 2, 2, 2],
  E: [4, 4, 4, 2], Em: [0, 4, 3, 2], E7: [1, 2, 0, 2], Em7: [0, 2, 0, 2], Emaj7: [1, 3, 0, 2],
  F: [2, 0, 1, 0], Fm: [1, 0, 1, 3], F7: [2, 3, 1, 0], Fmaj7: [2, 4, 1, 3], Fm7: [1, 3, 1, 3], F6: [2, 2, 1, 3],
  G: [0, 2, 3, 2], Gm: [0, 2, 3, 1], G7: [0, 2, 1, 2], Gmaj7: [0, 2, 2, 2], Gm7: [0, 2, 1, 1], Gsus4: [0, 2, 3, 3], G6: [0, 2, 0, 2], Gsus2: [0, 2, 3, 0],
  A: [2, 1, 0, 0], Am: [2, 0, 0, 0], A7: [0, 1, 0, 0], Am7: [0, 0, 0, 0], Amaj7: [1, 1, 0, 0], Asus4: [2, 2, 0, 0], Asus2: [2, 4, 5, 2], A6: [2, 4, 2, 4], Am6: [2, 4, 2, 3],
  'B♭': [3, 2, 1, 1], 'B♭m': [3, 1, 1, 1], 'B♭7': [1, 2, 1, 1], 'B♭maj7': [3, 2, 1, 0],
  B: [4, 3, 2, 2], Bm: [4, 2, 2, 2], B7: [2, 3, 2, 2], Bm7: [2, 2, 2, 2], 'Bm7♭5': [2, 2, 1, 2],
  'E♭': [0, 3, 3, 1], 'E♭7': [3, 3, 3, 4], 'A♭': [5, 3, 4, 3], 'D♭': [1, 1, 1, 4], 'F♯m': [2, 1, 2, 0], 'C♯m': [1, 1, 0, 4], 'G♯m': [1, 3, 4, 2], 'F♯': [3, 1, 2, 1],
  'B°': [4, 2, 1, 2], 'C°': [2, 3, 2, 3], C5: [0, 0, 3, 3], G5: [0, 2, 3, -1], D5: [2, 2, 0, 0], A5: [2, 4, 0, 0], E5: [4, 4, 2, 2], F5: [0, 0, 1, 3],
};
function fingerShape(f) {   // fingers for a grip, or null if one hand can't hold it (an index barre over the lowest fret)
  const fr = f.map((x, i) => [x, i]).filter(([x]) => x > 0).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const fing = [0, 0, 0, 0]; if (!fr.length) return {fing, barre: null};
  const min = fr[0][0], top = fr[fr.length - 1][0], anchor = fr.length === 1 && top <= 4 ? 1 : min;
  const assign = (list, start) => { let prev = start; list.forEach(([x, i], k) => { const w = Math.max(prev + 1, Math.min(x - anchor + 1, 4 - (list.length - 1 - k))); fing[i] = w; prev = w; }); return prev <= 4; };
  const at = fr.filter(([x]) => x === min).map(([, i]) => i), a = Math.min(...at), b = Math.max(...at);
  let barreOk = at.length >= 2; for (let i = a; i <= b; i++) if (f[i] === 0) barreOk = false;
  const withBarre = () => { fing.fill(0); at.forEach(i => fing[i] = 1); return assign(fr.filter(([x]) => x !== min), 1) ? {fing: [...fing], barre: [min, a, b]} : null; };
  if (barreOk && (at.length >= 3 || fr.length === 4)) { const r = withBarre(); if (r) return r; }
  fing.fill(0); if (assign(fr, 0)) return {fing: [...fing], barre: null};
  return barreOk ? withBarre() : null;
}
const CACHE = new Map();
function voicings(root, q) {
  const key = root + '|' + q; if (CACHE.has(key)) return CACHE.get(key);
  const ivs = QUAL[q], pcs = ivs.map(x => (x + root) % 12);
  const search = (req, maxSpan = 3, top = 12) => { const out = [], ok = new Set(pcs);
    const opts = OPEN.map(m => { const o = []; for (let f = 0; f <= top; f++) if (ok.has((m + f) % 12)) o.push(f); return o; });
    for (const a of opts[0]) for (const b of opts[1]) for (const c of opts[2]) for (const d of opts[3]) {
      const f = [a, b, c, d], fd = f.filter(x => x > 0), lo = fd.length ? Math.min(...fd) : 0, span = fd.length ? Math.max(...fd) - lo : 0;
      if (span > maxSpan) continue; const got = new Set(f.map((x, i) => (OPEN[i] + x) % 12)); if (!req.every(p => got.has(p))) continue;
      const opens = f.filter(x => x === 0).length; if (opens && lo > 5) continue;
      const fg = fingerShape(f); if (!fg) continue;
      out.push({f, ...fg, lo, score: lo * 1.1 + span * 1.6 + new Set(fg.fing.filter(Boolean)).size * .7 + (fg.barre ? 1.2 : 0) - (lo <= 3 ? opens * .4 : 0)}); }
    return out; };
  let found = search(pcs);
  if (!found.length && DROP[q]) found = search(pcs.filter(p => !DROP[q].map(x => (x + root) % 12).includes(p)));
  if (!found.length && pcs.length > 4) found = search(pcs.filter(p => p !== (7 + root) % 12));
  if (!found.length) found = search(pcs, 4, 15);
  found.sort((x, y) => x.score - y.score);
  const pick = [], fav = FAV[KEYN[root] + q] || FAV[SH[root] + q];
  if (fav) { const fg = fingerShape(fav.map(x => Math.max(0, x))) || {fing: fav.map(x => x > 0 ? 1 : 0), barre: null}; pick.push({f: fav, ...fg, lo: Math.min(...fav.filter(x => x > 0), 99) % 99}); }
  for (const v of found) { if (pick.length >= 6) break; if (pick.some(p => p.f.join() === v.f.join())) continue; pick.push(v); }
  CACHE.set(key, pick); return pick;
}
const nameOf = (root, q) => KEYN[root] + q;
const chord = (root, q, k = 0, extra = {}) => { const v = voicings(root, q)[k] || voicings(root, q)[0], nm = nameOf(root, q);
  return {name: nm, frets: v.f, fingers: v.fing, root, names: namesOf(KEYN[root], QUAL[q].filter(iv => v.f.some((x, i) => x >= 0 && (OPEN[i] + x) % 12 === (root + iv) % 12))), ...extra}; };
const byName = n => { const m = /^([A-G][♯♭]?)(.*)$/.exec(n), r = pcOf(m[1]); return chord(r, m[2]); };

const families = [
  ['Major', 'bright, settled', ['C', 'D', 'E', 'F', 'G', 'A', 'B♭', 'B', 'E♭', 'A♭']],
  ['Minor', 'dark, tender', ['Am', 'Bm', 'Cm', 'Dm', 'Em', 'Fm', 'Gm', 'F♯m', 'C♯m']],
  ['Dominant 7', 'bluesy · pulls to the next chord', ['C7', 'D7', 'E7', 'F7', 'G7', 'A7', 'B7', 'B♭7', 'E♭7']],
  ['Minor 7', 'soft, jazzy', ['Am7', 'Bm7', 'Cm7', 'Dm7', 'Em7', 'Fm7', 'Gm7']],
  ['Major 7', 'dreamy, floating', ['Cmaj7', 'Dmaj7', 'Emaj7', 'Fmaj7', 'Gmaj7', 'Amaj7', 'B♭maj7']],
  ['Suspended', 'open · wants to resolve', ['Csus4', 'Dsus4', 'Gsus4', 'Asus4', 'Csus2', 'Dsus2', 'Gsus2', 'Asus2']],
  ['Sixth', 'sweet, vintage · the Hawaiian sound', ['C6', 'D6', 'F6', 'G6', 'A6', 'Am6']],
  ['Add9 & 9', 'shimmering', ['Cadd9', 'Gadd9', 'Dadd9', 'Fadd9', 'C9', 'G9', 'D9']],
  ['Dim & Aug', 'tension, for one beat', ['B°', 'C°', 'Cdim7', 'Bm7♭5', 'Caug', 'Gaug']],
].map(([title, mood, list]) => ({title, mood, chords: list.map(byName)}));

// the chord dictionary the reader, Create and the Quest look chords up in: every root, every quality Fretloom names
const shapes = {};
for (const q of Object.keys(G.shapes)) { const qq = q === '°' ? '°' : q; shapes[q] = {};
  for (let r = 0; r < 12; r++) { if (!QUAL[qq]) continue; const v = voicings(r, qq)[0]; if (!v) continue;
    const lo = Math.min(...v.f.filter(x => x > 0), 99) % 99; shapes[q][r] = {frets: v.f, fingers: v.fing, kind: v.f.includes(0) && lo <= 4 ? 'open' : 'movable'}; } }

/* ---------------- up the neck: the open grips moved up, the open strings under the index (the ukulele's barres) */
const move = (base, k) => base.map(x => x < 0 ? -1 : x + k);
const FORMS = [
  ['A-Shape', 'Am moved up · the root on the G string', [2, 1, 0, 0], 9, ''], ['A-Shape minor', 'the root on the G string', [2, 0, 0, 0], 9, 'm'],
  ['G-Shape', 'the root on the C and A strings', [0, 2, 3, 2], 7, ''], ['F-Shape', 'the root on the E string', [2, 0, 1, 0], 5, ''],
  ['D-Shape', 'the root on the A string', [2, 2, 2, 0], 2, ''], ['C-Shape', 'the root on the A string', [0, 0, 0, 3], 0, ''],
];
const barre = FORMS.map(([title, mood, base, r0, q]) => ({title, mood, chords: [1, 2, 3, 5, 7].map(k => { const f = move(base, k), r = (r0 + k) % 12, fg = fingerShape(f);
  return {name: nameOf(r, q), frets: f, fingers: fg ? fg.fing : f.map(x => x ? 1 : 0), root: r, names: namesOf(KEYN[r], QUAL[q]), sub: `fret ${k}`}; })}));
barre.push({title: 'One Chord, Five Places', mood: 'C all the way up the neck', chords: [[0, 0, 0, 3], [0, 4, 3, 3], [5, 4, 3, 3], [5, 7, 8, 7], [9, 7, 8, 7]].map((f, i) => { const fg = fingerShape(f);
  return {name: 'C', frets: f, fingers: fg ? fg.fing : [1, 1, 1, 1], root: 0, names: namesOf('C', [0, 4, 7]), sub: ['open', 'fret 3', 'fret 3', 'fret 5', 'fret 7'][i]}; })});

/* ---------------- scales: five shapes per key, each a four-fret hand, that join into one another up the neck */
const SCALE_LIST = G.scales.map(s => ({name: s.name, group: s.group, mood: s.mood, steps: s.steps, degrees: s.degrees}));
function scaleKey(sc, kname) {
  const root = pcOf(kname), pcs = new Set(sc.steps.map(x => (x + root) % 12)), names = {};
  sc.steps.forEach((x, i) => { const d = sc.degrees[i], n = +d.replace(/\D/g, ''), st = n - 1; names[(root + x) % 12] = spell(kname, x, st); });
  const deg = (s, f) => { const pc = (OPEN[s] + f) % 12; return sc.steps.indexOf((pc - root + 12) % 12); };
  const inWin = lo => { const n = []; for (let s = 0; s < NS; s++) for (let f = Math.max(0, lo); f <= lo + 3; f++) if (pcs.has((OPEN[s] + f) % 12)) n.push([s, f]); return n; };
  // the five hands: a window starting on each of the first five scale notes on the C string at or above the nut
  const starts = []; for (let f = 0; f <= 12 && starts.length < 5; f++) if (pcs.has((OPEN[1] + f) % 12) && !starts.some(x => f - x < 2)) starts.push(f);
  while (starts.length < 5) starts.push(starts[starts.length - 1] + 2);
  const shapesK = starts.map((lo, i) => { const ns = inWin(lo), fin = (s, f) => f === 0 ? 0 : Math.min(4, Math.max(1, f - lo + (lo === 0 ? 0 : 1)));
    const notes = ns.map(([s, f]) => [s, f, fin(s, f)]);
    // up and back by pitch (the high g sits between E and A in pitch, so the path weaves); a pitch on two strings is played once
    const up = notes.map((n, k) => [OPEN[n[0]] + n[1], k]).sort((a, b) => a[0] - b[0] || notes[a[1]][0] - notes[b[1]][0]).filter((x, k, A) => !k || x[0] !== A[k - 1][0]).map(x => x[1]);
    const hi = Math.max(...ns.map(n => n[1]));
    return {num: i + 1, caged: '', lo, hi: Math.max(hi, lo + 3), notes, path: [...up, ...up.slice(0, -1).reverse()]}; });
  shapesK.forEach((sh, i) => { const nx = shapesK[(i + 1) % 5], up = i === 4 ? 12 : 0, shared = sh.notes.filter(([s, f]) => nx.notes.some(n => n[0] === s && n[1] + up === f)).map(([s, f]) => [s, f]);
    const run = [...sh.notes.filter(([s, f]) => f < nx.lo + up), ...nx.notes.map(([s, f, k]) => [s, f + up, k]).filter(([s, f]) => f > sh.hi)].sort((a, b) => (OPEN[a[0]] + a[1]) - (OPEN[b[0]] + b[1]));
    sh.join = {to: (i + 1) % 5 + 1, up, shared, run}; });
  const boxes = shapesK.map(sh => ({lo: sh.lo, hi: sh.hi, run: sh.path.slice(0, (sh.path.length + 1) / 2).map((k, j) => [sh.notes[k][0], sh.notes[k][1], j + 1]),
    pale: sh.notes.filter((n, k) => !sh.path.includes(k)).map(([s, f]) => [s, f])}));
  return {key: kname, names, boxes, shapes: shapesK};
}
const KEYS12 = G.scales[0].keys.map(k => k.key);
const scales = SCALE_LIST.map(sc => ({...sc, keys: G.scales.find(x => x.name === sc.name).keys.map(k => scaleKey(sc, k.key))}));

/* ---------------- the strum hand: the ukulele's own patterns (island strum, chunk, calypso, swing, Formby's triple) */
const E8 = {count: ['1', '&', '2', '&', '3', '&', '4', '&'], say: ['1', '&', '2', '&', '3', '&', '4', '&'], grid: {div: 2, per: 2, bar: 8}, styles: []};
const T12 = {count: ['1', 'trip', 'let', '2', 'trip', 'let', '3', 'trip', 'let', '4', 'trip', 'let'], say: ['1', 'tri', 'plet', '2', 'tri', 'plet', '3', 'tri', 'plet', '4', 'tri', 'plet'], grid: {div: 3, per: 3, bar: 12}, styles: []};
const W6 = {count: ['1', '&', '2', '&', '3', '&'], say: ['1', '&', '2', '&', '3', '&'], grid: {div: 2, per: 2, bar: 6}, styles: []};
const S68 = {count: ['1', '2', '3', '4', '5', '6'], say: ['1', '2', '3', '4', '5', '6'], grid: {div: 3, per: 3, bar: 6}, styles: []};
const st = (set, name, desc, pat, g = E8) => ({set, name, desc, pat: pat.split(' '), ...g});
const strums = [
  st('Everyday', 'All down', 'the first strum · every song works', 'D - D - D - D -'),
  st('Everyday', 'Down-up', 'the wrist never stops', 'D U D U D U D U'),
  st('Everyday', 'Island strum', 'the ukulele’s own · D, DU, UDU', 'D - D U - U D U'),
  st('Everyday', 'Calypso', 'bouncy · D, DU, UDU with a lift', 'D - D U U D U -'),
  st('Everyday', 'Old faithful', 'D DU DU DU · folk, pop', 'D - D U D U D U'),
  st('The chunk', 'Chunk on 2 and 4', 'the strum hand mutes as it hits · the backbeat', 'D - x U D - x U'),
  st('The chunk', 'Island with a chunk', 'island strum, the 2 and 4 chunked', 'D - x U - U x U'),
  st('The chunk', 'Reggae chop', 'only the offbeats, short', '- x - x - x - x'),
  st('The chunk', 'Ska upstrokes', 'every & an upstroke', '- U - U - U - U'),
  st('Swing', 'Swing down-up', 'the shuffle: long, short', 'D - U D - U D - U D - U', T12),
  st('Swing', 'Hawaiian swing', 'island strum, swung', 'D - - D - U - - U D - U', T12),
  st('Formby', 'Triple strum', 'down, thumb down, up · three to a beat', 'D D U D D U D D U D D U', T12),
  st('Formby', 'Split stroke', 'a down, then pick A and G alone · George Formby', 'D - B U D - B U'),
  st('Threes', 'Waltz · 3/4', 'one strong, two light', 'D - D U D U', W6),
  st('Threes', '6/8 roll', 'two big beats, three each', 'D U D D U D', S68),
];

/* ---------------- the picking hand: thumb on the G and C strings, index on E, middle on A (the ukulele's rule) */
const ps = (notes, rh) => ({notes, rh});
const pat = (name, desc, ch, steps, grid = {div: 2, per: 2, bar: steps.length}) => ({name, desc, chord: FAV[ch], steps, say: steps.map((_, i) => grid.div === 2 ? (i % 2 ? '&' : String(i / 2 + 1)) : String(i + 1)), grid});
const RH = {0: 'p', 1: 'p', 2: 'i', 3: 'm'};
const arp = (ch, order) => order.map(s => ps([[s, FAV[ch][s]]], [RH[s]]));
const finger = [
  {title: 'First Patterns', mood: 'one chord, the thumb and two fingers', patterns: [
    pat('Thumb, then fingers', 'C · g c e a, one note a beat', 'C', arp('C', [0, 1, 2, 3, 0, 1, 2, 3])),
    pat('Up and back', 'Am · the lullaby pattern', 'Am', arp('Am', [1, 2, 3, 2, 1, 2, 3, 2])),
    pat('Pinch', 'F · thumb and middle together, then the inside', 'F', [ps([[1, 0], [3, 0]], ['p', 'm']), ps([[2, 1]], ['i']), ps([[0, 2]], ['p']), ps([[2, 1]], ['i']), ps([[1, 0], [3, 0]], ['p', 'm']), ps([[2, 1]], ['i']), ps([[0, 2]], ['p']), ps([[2, 1]], ['i'])]),
    pat('The roll', 'G7 · a, e, c, g, fast as a strum', 'G7', arp('G7', [3, 2, 1, 0, 3, 2, 1, 0])),
  ]},
  {title: 'Alternating Thumb', mood: 'the thumb rocks between g and C, the fingers answer · Travis on four strings', patterns: [
    pat('Thumb alone', 'C · g, C, g, C', 'C', arp('C', [1, 0, 1, 0, 1, 0, 1, 0])),
    pat('Thumb and index', 'C · the index on the &s', 'C', [1, 2, 0, 2, 1, 2, 0, 2].map((s, i) => ps([[s, FAV.C[s]]], [RH[s]]))),
    pat('Full pattern', 'C · thumb on beats, fingers between', 'C', arp('C', [1, 3, 0, 2, 1, 3, 0, 2])),
    pat('With a pinch', 'Am · pinch on 1', 'Am', [ps([[1, 0], [3, 0]], ['p', 'm']), ps([[2, 0]], ['i']), ps([[0, 2]], ['p']), ps([[3, 0]], ['m']), ps([[1, 0]], ['p']), ps([[2, 0]], ['i']), ps([[0, 2]], ['p']), ps([[3, 0]], ['m'])]),
  ]},
  {title: 'Campanella', mood: 'little bells: each note on a new string, all ringing · the high g makes it work', patterns: [
    pat('C scale, ringing', 'one note per string, let everything ring', 'C', [[1, 0], [1, 2], [2, 0], [2, 1], [0, 0], [3, 0], [3, 2], [3, 3]].map(([s, f]) => ps([[s, f]], [RH[s]]))),
    pat('Bells over F', 'a, the open g, e: three strings, one tune', 'F', [[3, 0], [0, 0], [2, 1], [3, 0], [0, 2], [2, 1], [3, 0], [0, 0]].map(([s, f]) => ps([[s, f]], [RH[s]]))),
  ]},
];
const travis = {title: 'Alternating thumb', mood: 'rolling, steady thumb · folk, Hawaiian, country blues', travis: true,
  chords: ['C', 'Am', 'F', 'G7'].map(n => { const c = byName(n); return {...c, thumb: [1, 0], pick: [1, 3, 0, 2, 1, 3, 0, 2].map(s => ps([[s, c.frets[s]]], [RH[s]]))}; })};

/* ---------------- changes and pairs: the moves ukulele songs are made of */
const pairs = [['C', 'Am', 'the ring finger lifts off'], ['C', 'F', 'two fingers in, one out'], ['F', 'G7', 'the classic turnaround'], ['G7', 'C', 'home'],
  ['Am', 'F', 'one finger adds'], ['C', 'A7', 'the index slides in'], ['A7', 'Dm', 'the minor four'], ['Dm', 'G7', 'two fingers stay'], ['G', 'Em', 'the ring walks'],
  ['D', 'A7', 'a bar with a twist'], ['G', 'C', 'from three fingers to one'], ['Em', 'Am', 'a quiet pair']].map(([a, b, desc]) => ({a, b, desc}));
const ch = (title, key, held, mood, list) => ({title, key, held, mood, anchors: [], chords: list.map(byName)});
const changes = [
  ch('C · Am · F · G7', 'C', 'the ring finger is the pivot', 'the four chords · a hundred songs', ['C', 'Am', 'F', 'G7']),
  ch('C · A7 · Dm · G7', 'C', 'the index rides the A7 to Dm', 'the ’50s turnaround · ice cream changes', ['C', 'A7', 'Dm', 'G7']),
  ch('G · Em · C · D', 'G', 'the middle and ring step across', 'country, pop', ['G', 'Em', 'C', 'D']),
  ch('F · C · G7 · C', 'C', 'C is one finger: rest there', 'hymns, folk', ['F', 'C', 'G7', 'C']),
  ch('Am · Dm · E7 · Am', 'Am', 'the minor home and its dark V', 'gypsy, flamenco colour', ['Am', 'Dm', 'E7', 'Am']),
  ch('D · G · A7 · D', 'D', 'the A7 is two fingers', 'the bluegrass key', ['D', 'G', 'A7', 'D']),
  ch('C6 · Cmaj7 · C7 · F', 'C', 'only the A string moves: 0, 2, 1', 'the Hawaiian walk', ['C6', 'Cmaj7', 'C7', 'F']),
  ch('Dm7 · G7 · Cmaj7', 'C', 'ii–V–I · the jazz move', 'swing, bossa', ['Dm7', 'G7', 'Cmaj7']),
];

/* ---------------- tunings */
const tun = (name, notes, midi, mood, list) => ({name, notes, tun: midi.map(m => m % 12), midi, changed: midi.map((m, i) => m === OPEN[i] ? 0 : 1), mood,
  chords: list.map(([n, f]) => { const m = /^([A-G][♯♭]?)(.*)$/.exec(n), r = pcOf(m[1]), fg = fingerShape(f); return {name: n, frets: f, fingers: fg ? fg.fing : [0, 0, 0, 0], root: r, names: namesOf(m[1], QUAL[m[2]] || [0, 4, 7])}; })});
const tunings = [
  tun('Low G', ['G', 'C', 'E', 'A'], [55, 60, 64, 69], 'the 4th string an octave down: a fuller, guitar-like bass · the same grips', [['C', [0, 0, 0, 3]], ['G', [0, 2, 3, 2]], ['F', [2, 0, 1, 0]], ['Am', [2, 0, 0, 0]]]),
  tun('D tuning', ['A', 'D', 'F♯', 'B'], [69, 62, 66, 71], 'every string a tone up · the old soprano tuning, bright and sweet', [['D', [0, 0, 0, 3]], ['A', [0, 2, 3, 2]], ['G', [2, 0, 1, 0]], ['Bm', [2, 0, 0, 0]]]),
  tun('Baritone', ['D', 'G', 'B', 'E'], [50, 55, 59, 64], 'the guitar’s top four strings · ukulele grips sound a fourth lower', [['G', [0, 0, 0, 3]], ['D', [0, 2, 3, 2]], ['C', [2, 0, 1, 0]], ['Em', [2, 0, 0, 0]]]),
  tun('Slack key C', ['G', 'C', 'E', 'G'], [67, 60, 64, 67], 'the A slacked to G: the open strings ring a C chord · Hawaiian ki hoʻalu', [['C', [0, 0, 0, 0]], ['F', [2, 0, 1, 3]], ['G', [0, 2, 3, 0]], ['G7', [0, 2, 1, 0]]]),
  tun('Open G (Taro Patch)', ['G', 'D', 'G', 'B'], [67, 62, 67, 71], 'strummed open it is G · slack key, slide', [['G', [0, 0, 0, 0]], ['C', [5, 5, 5, 5]], ['D', [7, 7, 7, 7]], ['Em', [0, 2, 0, 0]]]),
];

/* ---------------- drills on four strings */
const practice = {pent: [[1, 0, 0], [1, 3, 3], [2, 0, 0], [2, 2, 2], [0, 0, 0], [0, 2, 2], [3, 0, 0], [3, 3, 3]],
  pairs: [[1, 0, 0], [1, 3, 3], [1, 3, 3], [2, 0, 0], [2, 0, 0], [2, 2, 2], [2, 2, 2], [3, 0, 0], [3, 0, 0], [3, 3, 3]],
  threes: [[1, 0, 0], [1, 3, 3], [2, 0, 0], [1, 3, 3], [2, 0, 0], [2, 2, 2], [2, 0, 0], [2, 2, 2], [3, 0, 0], [2, 2, 2], [3, 0, 0], [3, 3, 3]],
  cross: [[1, 0, 0], [3, 0, 0], [1, 3, 3], [3, 3, 3], [2, 0, 0], [0, 0, 0], [2, 2, 2], [0, 2, 2]],
  connect: [[1, 5, 1], [1, 7, 3], [2, 5, 1], [2, 7, 3], [3, 5, 1], [3, 8, 4], [3, 7, 3], [3, 5, 1]], goals: G.practice.goals};
const tech = [
  {name: 'Alternate picking', desc: 'thumb and index take turns, four per string', notes: [[3, 0, 0], [3, 0, 0], [3, 0, 0], [3, 0, 0], [2, 0, 0], [2, 0, 0], [2, 0, 0], [2, 0, 0]], marks: []},
  {name: 'Hammer & pull', desc: 'never re-pluck the second note', notes: [[3, 0, 0], [3, 2, 2], [3, 0, 0], [3, 2, 2], [3, 0, 0], [3, 3, 3]], marks: [[0, 'h'], [1, 'p'], [2, 'h'], [3, 'p'], [4, 'h']]},
  {name: 'Slides', desc: 'one finger, two frets, one pluck', notes: [[2, 2, 2], [2, 4, 2], [3, 3, 3], [3, 5, 3], [3, 3, 3], [2, 4, 2]], marks: [[0, '/'], [2, '/'], [3, '\\']]},
  {name: 'The high g', desc: 'melodies that jump to the 4th string and back', notes: [[3, 0, 0], [0, 0, 0], [2, 0, 0], [0, 2, 2], [3, 0, 0], [0, 4, 4]], marks: []},
];

/* ---------------- the staff: Fretloom's tunes, an octave where the ukulele plays them (it reads as it sounds) */
const place = m => { let best = null; for (let s = 0; s < NS; s++) { const f = m - OPEN[s]; if (f < 0 || f > 12) continue; const c = f + (s === 0 ? .6 : 0); if (!best || c < best.c) best = {s, f, c}; } return best; };
const stepOf = (letter, oct) => (oct * 7 + LET.indexOf(letter)) - (4 * 7 + 2);   // 0 is the bottom line, E4
const staff = G.staff.map(L => { const ws = L.notes.filter(n => n.wmidi != null && !n.rest).map(n => n.wmidi), lo = Math.min(...ws), hi = Math.max(...ws);
  const k = lo >= 60 ? 0 : lo + 12 >= 60 && hi + 12 <= 84 ? 12 : null; if (k == null) return null;
  const notes = L.notes.map(n => { if (n.wmidi == null || n.rest) return n; const midi = n.wmidi + k, p = place(midi); if (!p) return null; const oct = n.oct + (n.wmidi - n.midi) / 12 + k / 12, step = stepOf(n.letter, oct);
    return {...n, s: p.s, f: p.f, midi, wmidi: midi, oct, step, below: step <= -2 ? Math.floor((-step) / 2) : 0, above: step >= 10 ? Math.floor((step - 8) / 2) : 0}; });
  if (notes.includes(null)) return null;
  const cap = Object.fromEntries(Object.entries(L.captions).map(([a, t]) => [a, t.replace(/the six strings, high E on top/g, 'the four strings, A on top').replace(/six open strings, low to high: E A D G B E\.?/g, 'four open strings: g C E A — the g is higher than the C.')
    .replace(/Guitar is written an octave above where it sounds\.?/g, 'The ukulele is written where it sounds.').replace(/six/g, 'four').replace(/guitar/gi, 'ukulele')]));
  return {...L, notes, captions: cap, blurb: L.blurb.replace(/six/g, 'four')}; }).filter(Boolean);
// two lessons of the ukulele's own in place of the guitar's low ones: its open strings, and its first-position naturals
const BEATS = {w: 4, h: 2, q: 1, e: .5};
const lesson = (id, title, blurb, captions, seq, bpm = 66) => { let t = 0; const notes = seq.map(([m, dur, s], col) => { const p = s != null ? {s, f: m - OPEN[s]} : place(m), pc = m % 12, letter = SH[pc][0], oct = Math.floor(m / 12) - 1, step = stepOf(letter, oct);
    const bar = Math.floor(t / 4), beat = t - bar * 4, n = {s: p.s, f: p.f, dur, beats: BEATS[dur], midi: m, wmidi: m, name: SH[pc], letter, acc: '', oct, step, below: step <= -2 ? Math.floor(-step / 2) : 0, above: step >= 10 ? Math.floor((step - 8) / 2) : 0, show: '', bar, count: Number.isInteger(beat) ? String(beat + 1) : '&', col}; t += BEATS[dur]; return n; });
  return {id, title, key: 'C', ts: [4, 4], bpm, blurb, captions: {...G.staff[0].captions, ...captions}, sig: {}, keysig: [], beatsPerBar: 4, notes, nbars: Math.ceil(t / 4)}; };
const capT = {tab: 'You already read this. Each number is a fret; the lines are the four strings, A on top.'};
staff.unshift(
  lesson('open', 'The staff & open strings', 'where the four open strings live on the staff', {...capT,
    names: 'Your four open strings, as they sit on the neck: g C E A. The g is higher than the C — that is the re-entrant tuning.',
    staff: 'Lines bottom to top: E G B D F. Spaces: F A C E. Middle C, the open C string, sits on one ledger line below; the open A is the second space.'},
    [[67, 'h', 0], [60, 'h', 1], [64, 'h', 2], [69, 'h', 3], [60, 'h', 1], [64, 'h', 2], [67, 'h', 0], [69, 'h', 3]]),
  lesson('naturals', 'First-position naturals', 'frets 0–3 · C to C, each note on the staff and the neck at once', {...capT,
    names: 'Every note here is natural — no sharps or flats: the key of C, from the open C string up to C on the A string.',
    staff: 'Higher on the staff = higher pitch. The ukulele is written where it sounds: middle C is the open C string.'},
    [[60, 'q', 1], [62, 'q', 1], [64, 'q', 2], [65, 'q', 2], [67, 'q', 0], [69, 'q', 3], [71, 'q', 3], [72, 'q', 3], [72, 'q', 3], [71, 'q', 3], [69, 'q', 3], [67, 'q', 0], [65, 'q', 2], [64, 'q', 2], [62, 'q', 1], [60, 'q', 1]], 72));
const staffNotes = []; for (let s = 0; s < NS; s++) for (let f = 0; f <= 5; f++) { const m = OPEN[s] + f, pc = m % 12; if (SH[pc].length > 1) continue;
  const oct = Math.floor(m / 12) - 1, step = stepOf(SH[pc], oct); if (staffNotes.some(n => n.midi === m)) continue;
  staffNotes.push({s, f, midi: m, name: SH[pc], step, acc: '', below: step <= -2 ? Math.floor(-step / 2) : 0, above: step >= 10 ? Math.floor((step - 8) / 2) : 0, show: ''}); }

/* ---------------- words: Fretloom's teaching text, said for four strings */
const words = t => typeof t !== 'string' ? t : t.replace(/\bsix strings\b/g, 'four strings').replace(/\bsix-string\b/g, 'four-string').replace(/\b6th and 5th strings\b/g, 'C and G strings')
  .replace(/\blow E\b/g, 'C string').replace(/\bguitarists?\b/g, m => m.endsWith('s') ? 'ukulele players' : 'ukulele player').replace(/\bguitars\b/g, 'ukuleles').replace(/\bguitar\b/g, 'ukulele').replace(/\bGuitar\b/g, 'Ukulele');
const deep = x => Array.isArray(x) ? x.map(deep) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)])) : words(x);
const capo = {C: G.capo.C, A: G.capo.A, G: G.capo.G, F: ['F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B', 'C'], D: G.capo.D};

const D = {...G, scales, shapes, families, strums, barre, finger, travis, pairs, changes, tunings, practice, tech, capo, staff, staffNotes,
  warm: G.warm, theory: deep(G.theory), concepts: deep(G.concepts), learn: deep(G.learn)};
fs.writeFileSync(path.join(here, 'data.js'), 'const D = ' + JSON.stringify(D) + ';\n');
console.log('data.js', (JSON.stringify(D).length / 1e3).toFixed(0) + ' kB', 'scales', scales.length, 'staff', staff.length + '/' + G.staff.length, 'staffNotes', staffNotes.length,
  'missing shapes', Object.entries(shapes).map(([q, o]) => q + ':' + (12 - Object.keys(o).length)).filter(x => !x.endsWith(':0')).join(' '));
