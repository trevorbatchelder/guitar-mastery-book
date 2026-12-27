/* ================================================================ Kindred's own pages: Practice, Chant, Harmony
   In Trevor's order (24 Dec, kept 27 Dec): (1) the solo vocal exercises, (2) mantra, (3) breath and stillness, (4) harmony
   for two, (5) Create. No game (27 Dec: "build it without the interactive game element"). The exercises stand on the
   book's theory: every vocalise is named for what it is in the key (its degrees in solfège, the chord or scale it outlines,
   its widest leap), set in the singer's own range, and the theory engine builds new ones (any scale, chord or interval of
   the book, sung). The microphone draws the voice along the ridge.
   Voice data is the first Kindred's (D.voice, read here as DV); the theory is the core's (D.scales, D.qualIv). */
const DV = D.voice;
// Learn's "practise it" links that lead into the game or to a page off the tab bar are dropped: there is no game here
Object.assign(RENAMED, {warm: 'practice', today: 'practice', me: 'practice', voice: 'practice', breathe: 'chant', together: 'harmony', songs: 'create'});   // the first Kindred's addresses
for (const k of Object.keys(CONCEPT_GOTO)) { const g = CONCEPT_GOTO[k]; if (g[0] !== 'page' || !TABS.includes(g[1])) delete CONCEPT_GOTO[k]; }

/* ---------------------------------------------------------------- music: names, solfège, intervals */
const KV_MAJ = [0, 2, 4, 5, 7, 9, 11], KV_MIN = [0, 2, 3, 5, 7, 8, 10];
const kvName = m => SH[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
const KV_SOL = ['do', 'di', 're', 'me', 'mi', 'fa', 'fi', 'sol', 'le', 'la', 'te', 'ti'];
const kvSol = semi => KV_SOL[((semi % 12) + 12) % 12];
const KV_IV = ['unison', 'minor 2nd', 'major 2nd', 'minor 3rd', 'major 3rd', 'perfect 4th', 'tritone', 'perfect 5th', 'minor 6th', 'major 6th', 'minor 7th', 'major 7th', 'octave',
  'minor 9th', 'major 9th', 'minor 10th', 'major 10th', 'perfect 11th', 'tritone + octave', 'perfect 12th'];
const KV_QN = {'': 'major chord', m: 'minor chord', 7: 'dominant 7th chord', maj7: 'major 7th chord', m7: 'minor 7th chord', '°': 'diminished chord', 'm7♭5': 'half-diminished chord',
  sus2: 'sus2 chord', sus4: 'sus4 chord', 6: 'major 6th chord', m6: 'minor 6th chord', aug: 'augmented chord'};
const kvDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const kvClock = s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;
// what a pattern is, said in the book's theory: solfège, the chord or scale it outlines, the widest leap
function kvTheory(semis) {
  const pcs = [...new Set(semis.map(s => ((s % 12) + 12) % 12))].sort((a, b) => a - b), same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  let what = '';
  for (const [q, iv] of Object.entries(D.qualIv)) if (iv.length > 2 && same([...iv].sort((a, b) => a - b), pcs)) { what = `outlines the ${KV_QN[q] || q + ' chord'}`; break; }
  if (!what && pcs.length === 2) what = `do and ${kvSol(pcs[1])}: a ${KV_IV[pcs[1]]}`;
  if (!what && pcs.length > 2) { const sc = D.scales.filter(s => pcs.every(p => s.steps.includes(p))).sort((a, b) => a.steps.length - b.steps.length || (b.name === 'Major Scale') - (a.name === 'Major Scale'))[0];
    if (sc) what = pcs.length >= sc.steps.length - 1 ? `the ${sc.name.toLowerCase().replace(' scale', '')} scale` : `notes of the ${sc.name.toLowerCase().replace(' scale', '')} scale`; }
  if (!what) what = pcs.length === 1 ? 'one note, held' : 'a slide';
  let leap = 0; for (let i = 1; i < semis.length; i++) leap = Math.max(leap, Math.abs(semis[i] - semis[i - 1]));
  return {sol: semis.map(kvSol).join(' '), what, leap: leap ? KV_IV[Math.min(leap, KV_IV.length - 1)] : ''};
}

/* ---------------------------------------------------------------- sound: the sung guide, chords, a drone, a chime */
// a sung tone: sawtooth and sine under a lowpass, a soft envelope, a slow vibrato (the first Kindred's)
function singTone(midi, t, dur, {gain = .26, vib = true, bright = 0} = {}) {
  const ctx = audio(), f = 440 * Math.pow(2, (midi - 69) / 12);
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), mix = ctx.createGain(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  o1.type = 'sawtooth'; o2.type = bright ? 'triangle' : 'sine'; o1.frequency.value = f; o2.frequency.value = f;
  mix.gain.value = .3 + bright * .15; lp.type = 'lowpass'; lp.frequency.value = Math.min(4200, f * (4.5 + bright * 2)); lp.Q.value = .6;
  o1.connect(mix); mix.connect(lp); o2.connect(lp); lp.connect(g); g.connect(A.out || ctx.destination);
  const a = Math.min(.06, dur / 4), r = Math.min(.1, dur / 3);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + a); g.gain.setValueAtTime(gain, Math.max(t + a, t + dur - r)); g.gain.linearRampToValueAtTime(0, t + dur);
  if (vib && dur > .4) { const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .007, t + .35);
    lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency); lfo.start(t); lfo.stop(t + dur + .05); }
  o1.start(t); o2.start(t); o1.stop(t + dur + .05); o2.stop(t + dur + .05);
}
const kvChord = (ms, t, gain = .3) => ms.forEach((m, i) => playMidi(m, t + i * .015, {kind: 'note', gain}));
function kvChime() { const ctx = audio(), t = ctx.currentTime + .02; [76, 83].forEach((m, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
  o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); g.gain.setValueAtTime(0, t + i * .18); g.gain.linearRampToValueAtTime(.22, t + i * .18 + .01); g.gain.exponentialRampToValueAtTime(.001, t + i * .18 + 1.6);
  o.connect(g); g.connect(A.out || ctx.destination); o.start(t + i * .18); o.stop(t + i * .18 + 1.7); }); }
// a drone for chant and sitting: root and fifth, slow to swell, with a plucked root–fifth–octave cycle over it like a tanpura
let kvDroneNow = null;
function kvDrone(root) {
  kvDroneStop(); const ctx = audio(), t = ctx.currentTime + .05, g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = .3;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + 3); lp.connect(g); g.connect(A.out || ctx.destination);
  const oscs = [[root, 0], [root, 6], [root + 7, -4], [root - 12, 3]].map(([m, det]) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); o.detune.value = det; o.connect(lp); o.start(t); return o; });
  let k = 0; const cyc = [root + 7, root + 12, root + 12, root], timer = setInterval(() => { playMidi(cyc[k++ % 4], audio().currentTime + .02, {kind: 'note', gain: .16}); }, 1400);
  kvDroneNow = {stop() { const tt = ctx.currentTime; g.gain.cancelScheduledValues(tt); g.gain.setValueAtTime(g.gain.value, tt); g.gain.linearRampToValueAtTime(0, tt + 1.2); oscs.forEach(o => o.stop(tt + 1.3)); clearInterval(timer); }};
}
function kvDroneStop() { if (kvDroneNow) { kvDroneNow.stop(); kvDroneNow = null; } }

/* ---------------------------------------------------------------- the singers: you and a second voice, each with a range
   The first Kindred kept them under vm2.; they are read from there once, so a range already found carries over. */
const kvOld = (k, d) => { try { const v = localStorage.getItem('vm2.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const kvValid = r => Array.isArray(r) && r.length === 2 && r[0] >= 30 && r[1] <= 100 && r[1] - r[0] >= 5 ? r : null;
function kvSingers() {
  const names = store.get('singers', null) || kvOld('singers', null) || [{id: 's1', name: 'You'}];
  const two = [names[0] || {id: 's1', name: 'You'}, names[1] || {id: 's2', name: 'Second voice'}];
  return two.map((s, i) => ({id: s.id || 's' + (i + 1), name: s.name || (i ? 'Second voice' : 'You'),
    range: kvValid(store.get('range.' + (s.id || 's' + (i + 1)), null)) || kvValid(kvOld(i ? 'range.' + s.id : 'range', null))}));
}
function kvSaveSinger(i, patch) { const all = kvSingers(); Object.assign(all[i], patch); store.set('singers', all.map(s => ({id: s.id, name: s.name}))); all.forEach(s => s.range && store.set('range.' + s.id, s.range)); }
const KV_DEFAULT = [48, 67];
const kvRange = () => kvSingers()[0].range || KV_DEFAULT;
function kvVoiceType(r) { let best = null, bo = -1e9; for (const t of DV.ranges) { const ov = Math.min(r[1], t.hiMidi) - Math.max(r[0], t.loMidi) - Math.abs((r[0] + r[1]) / 2 - (t.loMidi + t.hiMidi) / 2) * .5; if (ov > bo) { bo = ov; best = t; } } return best; }

/* ---------------------------------------------------------------- the microphone, followed: a pitch every animation frame */
const Listen = {on: false, an: null, src: null, buf: null, raf: 0, fn: null,
  async start(fn) {
    this.fn = fn; if (this.on) return true;
    if (!(await Mic.start())) return false;
    const ctx = audio(); this.src = ctx.createMediaStreamSource(Mic.stream); this.an = ctx.createAnalyser(); this.an.fftSize = 2048; this.src.connect(this.an);
    this.buf = new Float32Array(this.an.fftSize); this.on = true;
    const loop = () => { if (!this.on) return; this.an.getFloatTimeDomainData(this.buf);
      let rms = 0; for (const v of this.buf) rms += v * v; rms = Math.sqrt(rms / this.buf.length);
      const r = rms > .006 ? PitchEngine.yin(this.buf, ctx.sampleRate, {minFreq: 65, maxFreq: 1100}) : null;
      const midi = r && r.clarity > .82 ? 69 + 12 * Math.log2(r.freq / 440) : null;
      if (this.fn) this.fn({midi, rms, t: ctx.currentTime});
      this.raf = requestAnimationFrame(loop); };
    loop(); return true;
  },
  stop() { this.on = false; cancelAnimationFrame(this.raf); try { this.src && this.src.disconnect(); } catch (e) {} this.src = null; this.fn = null; if (Mic.stop) Mic.stop(); },
};
// pitch, folded to the nearest octave of the target: a man singing a woman's line an octave down still lands it
const kvOff = (sung, want) => { let d = sung - want; d -= 12 * Math.round(d / 12); return d; };

/* ---------------------------------------------------------------- the day: what was sung, kept per date */
const kvDays = () => store.get('days', {});
function kvLog(patch) { const all = kvDays(), d = kvDate(), day = all[d] || {mins: 0, steps: [], done: []};
  if (patch.secs) day.mins = +(day.mins + patch.secs / 60).toFixed(2);
  if (patch.step && !day.steps.includes(patch.step)) day.steps.push(patch.step);
  if (patch.done && !day.done.includes(patch.done)) day.done.push(patch.done);
  if (patch.score) { day.scores = day.scores || {}; day.scores[patch.score[0]] = Math.max(day.scores[patch.score[0]] || 0, patch.score[1]); }
  all[d] = day; const keys = Object.keys(all).sort(); while (keys.length > 400) delete all[keys.shift()]; store.set('days', all); }

/* ---------------------------------------------------------------- the exercises
   A vocalise is {id, name, pattern, semis, beats, syl, legato, climb, why, how}: the first Kindred's 26, plus what the
   theory engine builds from the book's own scales, chords and intervals. Every one is sung in the singer's range: the
   start note sits a little above the bottom, and it climbs by half steps for as long as its top note stays inside. */
const KV_EX = Object.fromEntries(DV.exercises.map(e => [e.id, e])), KV_BR = Object.fromEntries(DV.breath.map(b => [b.id, b])), KV_DR = Object.fromEntries(DV.drills.map(d => [d.id, d]));
const KV_BUILD = {
  scale: D.scales.map(s => [s.name, s.name]),
  chord: [['', 'Major'], ['m', 'Minor'], ['7', 'Dominant 7th'], ['maj7', 'Major 7th'], ['m7', 'Minor 7th'], ['°', 'Diminished'], ['sus4', 'Sus4'], ['6', 'Major 6th']],
  interval: [[2, 'Major 2nd'], [3, 'Minor 3rd'], [4, 'Major 3rd'], [5, 'Perfect 4th'], [7, 'Perfect 5th'], [9, 'Major 6th'], [10, 'Minor 7th'], [12, 'Octave']],
};
function kvBuilt(kind, which) {
  if (kind === 'scale') { const sc = D.scales.find(s => s.name === which) || D.scales[3], up = [...sc.steps, 12], semis = [...up, ...up.slice(0, -1).reverse()];
    return {id: `b:scale:${sc.name}`, name: sc.name, built: true, semis, beats: semis.map((_, i) => i === semis.length - 1 ? 2 : .5), syl: 'solfège', legato: true, climb: 4,
      why: `${sc.name}: ${sc.mood || ''}. Sung, the steps of a scale stop being a list and become a sound you can find again.`, how: 'sing the solfège names; keep each step small and the tone even from bottom to top.'}; }
  if (kind === 'chord') { const iv = D.qualIv[which] || [0, 4, 7], up = [...iv, 12], semis = [...up, ...up.slice(0, -1).reverse()], nm = (KV_BUILD.chord.find(c => c[0] === which) || [, 'Major'])[1];
    return {id: `b:chord:${which}`, name: `${nm} arpeggio`, built: true, semis, beats: semis.map((_, i) => i === semis.length - 1 ? 2 : 1), syl: 'solfège', legato: true, climb: 5,
      why: `the ${KV_QN[which] || 'chord'} sung one note at a time: hear it from the inside, and every harmony part built on it gets easier.`, how: 'aim each leap: hear the next note before you sing it.'}; }
  const n = +which || 7, semis = [0, n, 0, n, 0];
  return {id: `b:iv:${n}`, name: `${KV_IV[n]} from do`, built: true, semis, beats: [1, 1, 1, 1, 2], syl: 'solfège', legato: false, climb: 6,
    why: `the ${KV_IV[n]}: do to ${kvSol(n)} and back. Every song is made of distances like this one.`, how: 'sing do, hear the top note in your head, then sing it. Land it, don’t slide to it.'};
}
// the theory of the day: one built exercise a day, the same on every device, turning through scales, chords and intervals
function kvTodayBuilt() { const d = new Date(), n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), kinds = ['scale', 'chord', 'interval'], kind = kinds[n % 3], list = KV_BUILD[kind];
  return kvBuilt(kind, list[Math.floor(n / 3) % list.length][0]); }
const kvExOf = id => KV_EX[id] || (id && id.startsWith('b:') ? (() => { const [, kind, ...w] = id.split(':'); return kvBuilt(kind === 'iv' ? 'interval' : kind, w.join(':')); })() : null);
function kvStart(ex, r = kvRange()) { const top = Math.max(...ex.semis), lo = r[0] + 2, hiRoot = r[1] - 1 - top; const start = Math.min(lo, Math.max(r[0], hiRoot));
  return {start, climb: Math.max(0, Math.min(ex.climb ?? 5, hiRoot - start))}; }
const kvSylOf = (ex, i) => ex.syl === 'solfège' ? kvSol(ex.semis[i]) : (ex.syl || 'ah');
// the passes of one run: a chord cue, the pattern, a beat's rest, climbing and coming back down
function kvReps(ex, start, climb, b) {
  const order = []; for (let i = 0; i <= climb; i++) order.push(i); for (let i = climb - 1; i >= 0; i--) order.push(i);
  const reps = []; let at = 0;
  for (const tr of order) { const root = start + tr, rep = {root, cue: at, notes: []}; at += b * .8;
    ex.semis.forEach((s, i) => { const d = ex.beats[i] * b; rep.notes.push({m: root + s, at, dur: d, i, hit: null}); at += d; });
    at += b; rep.end = at; reps.push(rep); }
  return {reps, len: at};
}

/* ---------------------------------------------------------------- a sessions' steps */
const KV_PLANS = DV.sessions.filter(s => s.kind === 'vocal');
// every vocal session gets the theory of the day before its last step (the cool-down)
function kvPlan(id) { const p = KV_PLANS.find(x => x.id === id) || KV_PLANS.find(x => x.id === 'daily') || KV_PLANS[0], steps = p.steps.map(s => ({...s}));
  const tb = kvTodayBuilt(); steps.splice(Math.max(1, steps.length - 1), 0, {id: tb.id, secs: 90});
  return {...p, steps, total: steps.reduce((a, s) => a + s.secs, 0)}; }
const kvStepKind = id => KV_EX[id] || id.startsWith('b:') ? 'sing' : KV_BR[id] ? 'breath' : KV_DR[id] ? 'drill' : 'sing';
const kvStepName = id => (kvExOf(id) || KV_BR[id] || KV_DR[id] || {name: id}).name;

/* ---------------------------------------------------------------- the land: everything sung is drawn as a ridge line
   A melody's own contour is the picture: a session is a range of hills (each hill the exercises of that part), a vocalise
   is one ridge with the half steps still to climb behind it, a breath is a hill you go over, call and answer are a hill
   and its reflection, and two voices are two ridges. White runs along the ridge with the guide; gold is your own voice. */
const kvCss = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const kvLum = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const kvOn = c => kvLum(c) > .2 ? '#0a2028' : '#ffffff';   // the ink that reads on a hill
const kvMix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const kvN = x => +x.toFixed(1);
// notes as level ground joined by S-curves; ease is the share of each note given to the bend (.5 = a slide)
function kvRidge(s, b, x0, x1, Y, ease = .3) {
  const T = b.reduce((a, c) => a + c, 0) || 1, k = (x1 - x0) / T; let x = x0;
  const N = s.map((v, i) => { const r = {a: x, b: x + b[i] * k, y: Y(v)}; x = r.b; return r; });
  let d = `M${kvN(N[0].a)} ${kvN(N[0].y)}`;
  N.forEach((n, i) => { const m = N[i + 1]; if (!m) { d += `L${kvN(n.b)} ${kvN(n.y)}`; return; }
    const p = n.b - (n.b - n.a) * ease, q = m.a + (m.b - m.a) * ease, c = (p + q) / 2;
    d += `L${kvN(p)} ${kvN(n.y)}C${kvN(c)} ${kvN(n.y)} ${kvN(c)} ${kvN(m.y)} ${kvN(q)} ${kvN(m.y)}`; });
  return {d, N};
}
// a line through levels, each reached over its own time (a breath: in, hold, out)
function kvSwell(levels, durs, x0, x1, Y) {
  const T = durs.reduce((a, c) => a + c, 0) || 1, k = (x1 - x0) / T; let x = x0, d = `M${kvN(x)} ${kvN(Y(levels[0]))}`;
  durs.forEach((t, i) => { const nx = x + t * k, c = (x + nx) / 2, y0 = Y(levels[i]), y1 = Y(levels[i + 1]); d += `C${kvN(c)} ${kvN(y0)} ${kvN(c)} ${kvN(y1)} ${kvN(nx)} ${kvN(y1)}`; x = nx; });
  return d;
}
const kvFill = (d, floor) => `${d}V${kvN(floor)}H0Z`;
const KV_SLIDES = new Set(['trill5', 'siren', 'straw', 'ng', 'yawn', 'cooldown', 'falsecord', 'fryscream']);
const kvEase = ex => KV_SLIDES.has(ex.id) ? .48 : ex.legato === false ? .16 : .3;
// how full the lungs are after each phase of a breath, 0 to 1
function kvLungs(br) { let l = 0; const out = [0];
  for (const [p] of br.phases) { const grows = /in|low|fill|breathe(?! out)|up/i.test(p) && !/out|hiss|sigh|release|exhale|down/i.test(p), holds = /hold|pause|rest|still/i.test(p); l = holds ? l : grows ? 1 : 0; out.push(l); }
  return out; }
// any step's shape, for the hills of a session
function kvShape(id) {
  const ex = kvExOf(id); if (ex) { const m = Math.min(...ex.semis); return {s: ex.semis.map(x => x - m), b: ex.beats}; }
  const br = KV_BR[id]; if (br) return {s: kvLungs(br).map(l => l * 9), b: [2, ...br.phases.map(p => Math.min(6, p[1]))]};
  return {s: [0, 2, 0], b: [2, 2, 2]};
}
const kvHills = n => { const all = kvCss('--hills').split(/\s+/); return Array.from({length: n}, (_, i) => all[Math.round((i + 1) * all.length / n) - 1]); };   // far to near

/* a stage: the page's one picture, edge to edge, with the words above it and the controls on the near ground */
function kvStage({head, foot, paint, cls = ''}) {
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'kr-land'); svg.setAttribute('aria-hidden', 'true');
  const mid = h('div', {class: 'kr-mid'}), el = h('div', {class: 'kr ' + cls}, svg, head, mid, foot);
  const st = {el, svg, mid, W: 0, H: 0, paint() { const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; st.W = W; st.H = H; st.top = mid.offsetTop; st.ground = foot.offsetTop;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); paint(st); }};
  const ro = new ResizeObserver(() => { if (!el.isConnected) { ro.disconnect(); return; } if (el.clientWidth !== st.W || el.clientHeight !== st.H || foot.offsetTop !== st.ground || mid.offsetTop !== st.top) st.paint(); });
  ro.observe(el); ro.observe(mid); return st;
}
const kvGround = (st, up = 16) => { const W = st.W, y = st.ground; return `<path d="${kvSwell([.2, 1, .5], [1.1, 1], 0, W, l => y + 6 - up * l)}V${st.H}H0Z" fill="${kvCss('--ground')}"/>`; };
// buttons that are words: the one big thing to press, and the quiet ones beside it
const kvAct = (label, click, cls = '') => h('button', {class: 'kr-act ' + cls, type: 'button', on: {click}}, label);
const kvQuiet = (label, click, attrs = {}) => h('button', {class: 'kr-q', type: 'button', ...attrs, on: {click}}, label);
const kvTitle = (name, click) => { const n = name.length, cls = 'kr-title' + (n > 24 ? ' xl' : n > 15 ? ' l' : n > 11 ? ' m' : '');
  return h('h1', {class: cls}, click ? h('button', {type: 'button', on: {click}}, ...(i => [name.slice(0, i), h('span', {class: 'kr-last'}, name.slice(i), h('span', {class: 'kr-more', 'aria-hidden': 'true'}))])(name.lastIndexOf(' ') + 1)) : name); };
const kvTabs = (label, items, cur, pick) => h('div', {class: 'kr-tabs', role: 'group', 'aria-label': label}, items.map(([v, l]) => h('button', {type: 'button', 'aria-pressed': v === cur ? 'true' : 'false', on: {click: () => pick(v)}}, l)));
function kvSheet(title, ...kids) { const close = modal(h('button', {class: 'cpop-x', 'aria-label': 'Close', on: {click: () => close()}}, '×'), h('h2', {class: 'ks-h'}, title), ...kids.flat()); return close; }
// a list to choose from: names on lines, a short word after each; groups under a small heading
function kvChoose(title, groups, cur, pick) { let close; const row = ([v, name, sub]) => h('button', {type: 'button', class: String(v) === String(cur) ? 'on' : '', on: {click: () => { close(); pick(v); }}}, h('b', {}, name), sub ? h('span', {}, sub) : null);
  close = kvSheet(title, groups.map(([g, items]) => h('div', {class: 'ks-list'}, g ? h('h3', {}, g) : null, items.map(row))));
  const on = $('.sheet .ks-list .on'); if (on) on.scrollIntoView({block: 'center'}); return close; }
// the tempo, a step at a time; what is singing takes it up a moment after the last tap
let kvAgain = 0;
function kvTempo(restart) { const n = h('b', {}, String(M.bpm)); const by = d => { M.bpm = Math.max(30, Math.min(240, M.bpm + d)); n.textContent = M.bpm; store.set('metro', {bpm: M.bpm, beats: M.beats}); clearTimeout(kvAgain); kvAgain = setTimeout(restart, 350); };
  return h('div', {class: 'kr-tempo', role: 'group', 'aria-label': 'tempo'}, h('button', {type: 'button', 'aria-label': 'slower', on: {click: () => by(-2)}}, '−'), n, h('button', {type: 'button', 'aria-label': 'faster', on: {click: () => by(2)}}, '+')); }

/* ---------------------------------------------------------------- one vocalise as a ridge, and the voice along it */
let kvUid = 0;
const kvTextW = (() => { let c; return (t, px) => { c = c || document.createElement('canvas').getContext('2d'); c.font = `500 ${px}px "Alegreya Sans",sans-serif`; return c.measureText(t).width; }; })();
// the word for each note when each has its own; else one word for all of them
function kvWords(ex) { const n = ex.semis.length; if (ex.syl === 'solfège' || ex.id === 'leaps') return {each: ex.semis.map(kvSol)};
  const w = (ex.syl || 'ah').split(/\s+/); if (w.length === n && n > 3 && w.every(x => /^[a-z]+$/.test(x))) return {each: w}; return {all: ex.syl || 'ah'}; }
function kvLane() {
  const id = 'kvl' + (++kvUid);
  const L = {rep: null, now: -1, trace: [], ex: null, head: null, st: null, shown: null,
    build() { const {W, H, top, ground, svg} = this.st, ex = this.ex, rep = this.rep; if (!ex || !rep) return; this.shown = rep;
      const {start, climb} = kvStart(ex), lo = Math.min(...ex.semis), hi = Math.max(...ex.semis), span = hi - lo, y0 = ground - Math.max(74, (ground - top) * .16), px = Math.min(W > 600 ? 38 : 26, (y0 - top - 26) / Math.max(5, span + climb + .5));
      const flat = span < 1 ? 5 : 0; this.Y = m => y0 - (m - start - lo + flat) * px; this.lo = start + lo - 3; this.hi = start + hi + climb + 3;
      const t0 = rep.notes[0].at, t1 = rep.notes.at(-1).at + rep.notes.at(-1).dur, tr = rep.root - start; this.t0 = t0; this.t1 = t1; this.X = t => (t - t0) / (t1 - t0) * W;
      const far = kvHills(8), o = [], syl = [], words = kvWords(ex), each = words.each || ex.semis.map(() => words.all), wide = i => ex.beats[i] / ex.beats.reduce((a, c) => a + c, 0) * W;
      const size = (W > 600 ? [30, 26, 22, 19] : [21, 19, 17]).concat(words.each ? [16, 15] : []).find(z => each.every((w, i) => kvTextW(w, z) + 4 <= wide(i)));
      // a narrow note keeps enough level ground for its word
      let ease = kvEase(ex); if (size && !KV_SLIDES.has(ex.id)) ease = Math.max(.12, Math.min(ease, ...each.map((w, i) => (1 - kvTextW(w, size) / wide(i)) / 2 + .06)));
      for (let k = climb; k > tr; k--) o.push(`<path d="${kvFill(kvRidge(ex.semis, ex.beats, 0, W, s => this.Y(start + s + k), ease).d, H)}" fill="${kvMix(far[0], far[4], 1 - (k - tr) / (climb - tr + .4))}"/>`);
      const r = kvRidge(ex.semis, ex.beats, 0, W, s => this.Y(rep.root + s), ease), hill = far[5]; this.N = r.N;
      o.push(`<path d="${kvFill(r.d, H)}" fill="${hill}"/><clipPath id="${id}h"><path d="${kvFill(r.d, H)}"/></clipPath><clipPath id="${id}p"><rect class="kr-head" width="0" height="${H}"/></clipPath>`,
        `<g clip-path="url(#${id}p)"><path d="${r.d}" clip-path="url(#${id}h)" fill="none" stroke="#fff" stroke-width="11" stroke-linejoin="round"/></g>`);
      const on = kvOn(hill);
      const place = (n, w, z) => { const hw = kvTextW(w, z) / 2 + 6; return Math.max(hw, Math.min(W - hw, (n.a + n.b) / 2)); };
      if (size) { const z = size; each.forEach((w, i) => syl.push(`<text class="kr-syl" x="${kvN(place(r.N[i], w, z))}" y="${kvN(r.N[i].y + z + 21)}" font-size="${z}" text-anchor="middle" fill="${on}">${w}</text>`)); }
      else { const w = words.all || ex.semis.map(kvSol).slice(0, Math.ceil(ex.semis.length / 2)).join(' '); let z = W > 600 ? 60 : 42; while (z > 16 && kvTextW(w, z) > W * .8) z -= 2; o.push(`<text x="${W / 2}" y="${kvN((Math.max(...r.N.map(n => n.y)) + ground) / 2 + z * .2)}" font-size="${z}" font-weight="300" text-anchor="middle" fill="${on}">${w}</text>`); }
      o.push(`<path class="kr-case" fill="none" stroke="${kvCss('--ground')}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path class="kr-voice" fill="none" stroke="${kvCss('--voice')}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, ...syl, kvGround(this.st));
      svg.innerHTML = o.join(''); this.els = {head: $('.kr-head', svg), voice: $('.kr-voice', svg), casing: $('.kr-case', svg), syl: $$('.kr-syl', svg)}; },
    draw() { if (!this.st || !this.st.W || !this.rep) return; if (this.shown !== this.rep) this.build(); const e = this.els; if (!e) return;
      e.head.setAttribute('width', this.head == null || this.head < this.t0 ? 0 : kvN(Math.min(this.st.W, this.X(this.head))));
      this.rep.notes.forEach((n, i) => { const t = e.syl[i]; if (t) { t.classList.toggle('hit', n.hit === true); t.classList.toggle('now', i === this.now); } });
      let d = '', run = []; const end = () => { if (run.length > 4) d += run.map(([t, m], i) => { const w = run.slice(Math.max(0, i - 2), i + 3); return `${i ? 'L' : 'M'}${kvN(this.X(t))} ${kvN(this.Y(w.reduce((a, q) => a + q[1], 0) / w.length))}`; }).join(''); run = []; };   // a blip shorter than a few frames is not a voice
      for (const p of this.trace) { if (p.midi == null || p.t < this.t0 - .1 || p.t > this.t1 + .1) { end(); continue; }
        const want = this.rep.notes.reduce((b, n) => Math.abs(n.at + n.dur / 2 - p.t) < Math.abs(b.at + b.dur / 2 - p.t) ? n : b, this.rep.notes[0]).m, m = Math.max(this.lo, Math.min(this.hi, want + kvOff(p.midi, want)));
        if (run.length && Math.abs(run.at(-1)[1] - m) > 4) end(); run.push([p.t, m]); } end();
      e.voice.setAttribute('d', d); e.casing.setAttribute('d', d); },
    paint(st) { this.st = st; this.shown = null; this.els = null; this.draw(); }};
  return L;
}

// the notes of a pattern by name, each once, in the order they come
function kvNames(semis) { const u = [...new Set(semis)]; return u.length === 1 ? 'one note' : u.every(s => s % 12 === 0) ? 'an octave' : u.map(kvSol).join(' '); }

/* ---------------------------------------------------------------- one breath as a hill you go over, round after round */
function kvBreath(br, {onDone = () => {}} = {}) {
  const id = 'kvb' + (++kvUid), durs = br.phases.map(p => p[1]), T = durs.reduce((a, b) => a + b, 0), lungs = kvLungs(br), rounds = br.rounds || 3;
  const word = h('div', {class: 'kr-word'}, br.phases[0][0]), count = h('div', {class: 'kr-count'}, `${rounds} rounds`), say = h('div', {class: 'kr-say'}, word, count);
  let on = false, t0 = 0, raf = 0, st = null, last = -1;
  const at = t => { const r = $('.kr-head', st.svg); if (r) r.setAttribute('width', kvN(t / T * st.W)); };
  const B = {say, paint(s) { st = s; const {W, H, top, ground} = s, floor = ground - 58, tall = Math.min((ground - top) * .66, W > 600 ? 560 : 330), Y = l => floor - l * tall, far = kvHills(8), d = kvSwell(lungs, durs, 0, W, Y);
      s.svg.innerHTML = `<path d="${kvFill(kvSwell([.5, .9, .35, .62], [1, 1.3, 1], 0, W, l => floor - l * tall * .8), H)}" fill="${far[1]}"/><path d="${kvFill(d, H)}" fill="${far[4]}"/><clipPath id="${id}h"><path d="${kvFill(d, H)}"/></clipPath><clipPath id="${id}p"><rect class="kr-head" width="0" height="${H}"/></clipPath><g clip-path="url(#${id}p)"><path d="${d}" clip-path="url(#${id}h)" fill="none" stroke="${kvCss('--voice')}" stroke-width="13"/></g>`
        + kvGround(s); },
    start() { on = true; t0 = performance.now(); last = -1; const tick = () => { if (!on) return; const el = (performance.now() - t0) / 1000, round = Math.floor(el / T), t = el - round * T;
        if (round >= rounds) { on = false; at(0); word.textContent = br.phases[0][0]; count.textContent = `${rounds} rounds`; kvChime(); onDone(); return; }
        let k = 0, a = 0; while (k < durs.length - 1 && t >= a + durs[k]) a += durs[k++]; if (k !== last) { last = k; word.textContent = br.phases[k][0]; }
        count.textContent = `${Math.ceil(a + durs[k] - t)}`; if (st) at(t); raf = requestAnimationFrame(tick); }; tick(); },
    stop() { on = false; cancelAnimationFrame(raf); }};
  return B;
}
/* what to do with the body, a line at a time over the step's length */
function kvDrill(id) { const d = KV_DR[id] || {}, lines = (DV.coach[id] || {}).steps || [d.how || ''], els = lines.map(l => h('p', {}, l)), say = h('div', {class: 'kr-lines'}, els); let k = -1;
  return {say, lines, at(f) { const j = Math.max(0, Math.min(lines.length - 1, Math.floor(f * lines.length))); if (j === k) return; k = j; els.forEach((e, i) => e.classList.toggle('on', i === j)); say.classList.add('going'); },
    rest() { k = -1; say.classList.remove('going'); },
    paint(s) { const {W, H, ground} = s, far = kvHills(8); s.svg.innerHTML = [[1, 70, [.3, 1, .4, .8]], [3, 40, [.8, .2, .9, .1]]].map(([c, up, l]) => `<path d="${kvFill(kvSwell(l, [1, 1.2, 1], 0, W, v => ground - 8 - up * v), H)}" fill="${far[c]}"/>`).join('') + kvGround(s); }}; }

/* ---------------------------------------------------------------- how to do it: the first Kindred's coaching for each step */
function kvHow(id, ex) {
  const c = DV.coach[id] || {}, x = ex || KV_EX[id] || KV_BR[id] || KV_DR[id] || {}, up = s => s[0].toUpperCase() + s.slice(1);
  kvSheet(kvStepName(id) || x.name, h('div', {class: 'ks-how'}, c.steps ? h('ol', {}, c.steps.map(s => h('li', {}, s))) : c.intro ? h('p', {}, c.intro) : x.how ? h('p', {}, up(x.how)) : null,
    c.feel ? [h('h3', {}, 'Feels like'), h('p', {}, c.feel)] : null, x.why ? [h('h3', {}, 'Why'), h('p', {}, up(x.why))] : null,
    ex && ex.semis ? [h('h3', {}, 'In the key'), h('p', {}, (t => `${t.sol}. ${up(t.what)}${t.leap ? `, widest leap a ${t.leap}` : ''}.`)(kvTheory(ex.semis)))] : null,
    c.faults && c.faults.length ? [h('h3', {}, 'If it goes wrong'), ...c.faults.map(([f, fix]) => h('p', {}, h('b', {}, f + '. '), fix))] : null));
}

/* ---------------------------------------------------------------- running one vocalise (Play, or a session step) */
let KVR = null;   // the run now: {ex, reps, t0, lane, trace, onRep, onEnd}
function kvRun(ex, lane, {bpm = 84, loop = false, mic = false, onScore = () => {}, onStop = () => {}} = {}) {
  const r = kvRange(), {start, climb} = kvStart(ex, r), b = 60 / bpm, {reps, len} = kvReps(ex, start, climb, b), quiet = mic ? .14 : .26;
  const ev = []; reps.forEach((rep, ri) => { ev.push({at: rep.cue, fn: t => kvChord([rep.root - 12, rep.root - 5, rep.root + 4].filter(m => m >= 40), t, .24), ui: () => { lane.rep = rep; lane.now = -1; lane.trace = []; lane.draw(); }});
    rep.notes.forEach((n, k) => ev.push({at: n.at, fn: t => singTone(n.m, t, ex.legato ? n.dur * .96 : n.dur * .45, {gain: quiet}), ui: () => { lane.now = k; lane.draw(); }})); });
  ev.push({at: len, ui: () => { lane.now = -1; lane.draw(); }});
  const run = KVR = {ex, reps, lane, t0: 0, trace: [], frames: []};
  lane.ex = ex; lane.rep = reps[0]; lane.trace = []; lane.draw();
  run.t0 = audio().currentTime + .08;
  Seq.run(ev, loop ? len : 0, () => { if (KVR === run) kvEnd(run, onScore); onStop(); });
  const anim = () => { if (KVR !== run) return; let tt = audio().currentTime - run.t0; if (loop) tt %= len; lane.head = tt; lane.draw(); requestAnimationFrame(anim); };
  requestAnimationFrame(anim);
  if (mic) Listen.start(({midi, t}) => { if (KVR !== run) return; let tt = t - run.t0; if (loop) tt %= len; const p = {t: tt, midi}; lane.trace.push(p); run.frames.push(p);
    const rep = lane.rep; if (!rep) return;
    for (const n of rep.notes) if (n.hit === null && tt > n.at + n.dur) { const fr = run.frames.filter(f => f.midi != null && f.t > n.at + .06 && f.t < n.at + n.dur - .03);
      n.hit = fr.length >= 3 ? fr.filter(f => Math.abs(kvOff(f.midi, n.m)) <= .5).length / fr.length >= .5 : false; }
  }).then(ok => { if (!ok) toast('The microphone is not available here.'); });
  return run;
}
function kvEnd(run, onScore) {
  if (KVR !== run) return; KVR = null; Listen.stop();
  const all = run.reps.flatMap(r => r.notes).filter(n => n.hit !== null);
  if (all.length >= 3) { const pct = Math.round(all.filter(n => n.hit).length / all.length * 100); kvLog({score: [run.ex.id, pct]}); onScore(pct); }
}
const kvStopRun = () => { if (KVR) { const r = KVR; Seq.stop(); kvEnd(r, () => {}); } };

/* ================================================================ PRACTICE: the session as a range of hills, then one ridge at a time */
let KVS = null;   // the session running: {plan, left, timer, ui}
// a session's parts, each with the steps in it; the theory of the day stands as its own part before the cool-down
function kvArcs(id) { const p = KV_PLANS.find(x => x.id === id) || KV_PLANS.find(x => x.id === 'daily') || KV_PLANS[0], plan = kvPlan(id), ins = Math.max(1, p.steps.length - 1);
  const arcs = (p.arcs || [{name: p.name, steps: p.steps.map((_, i) => i)}]).map(a => ({name: a.name[0].toUpperCase() + a.name.slice(1), steps: a.steps.map(i => i >= ins ? i + 1 : i)}));
  const at = arcs.findIndex(a => a.steps.includes(ins + 1)); arcs.splice(at < 0 ? arcs.length : at, 0, {name: kvStepName(plan.steps[ins].id), steps: [ins]});
  return arcs.map(a => ({...a, secs: a.steps.reduce((t, i) => t + plan.steps[i].secs, 0)})); }
const kvResume = ui => ui.resume && ui.resume.d === kvDate() && ui.resume.plan === ui.plan ? ui.resume.i : 0;
const kvRangeName = () => { const r = kvSingers()[0].range; return r ? `${kvName(r[0])} to ${kvName(r[1])}` : 'Find your range'; };

PAGES.push({id: 'practice', name: 'Practice', acc: 'var(--voice)', draw(v) {
  const ui = state('voice', {plan: 'daily', step: 0, mic: false, view: 'home', bk: 'scale', bw: 'Major Scale'}), save = () => keep('voice', ui);
  if (KVS) ui.view = 'step';
  if (!['step', 'build'].includes(ui.view)) return kvHome(v, ui, save);
  const plan = kvPlan(ui.plan); ui.step = Math.min(ui.step, plan.steps.length - 1);
  const built = ui.view === 'build' ? kvBuilt(ui.bk, ui.bw) : null, id = built ? built.id : plan.steps[ui.step].id, kind = built ? 'sing' : kvStepKind(id), ex = built || kvExOf(id);
  const arc = built ? null : kvArcs(ui.plan).find(a => a.steps.includes(ui.step)), clock = h('span', {class: 'kr-clock'});
  const home = () => { kvSessStop(); kvStopRun(); kvBreatheStop(); ui.view = 'home'; save(); redraw(); };
  const goTo = i => { if (KVS) return; kvStopRun(); kvBreatheStop(); ui.step = (i + plan.steps.length) % plan.steps.length; save(); redraw(); };
  const act = kvAct('', () => {}), label = on => { act.textContent = on ? 'Stop' : kind === 'sing' ? 'Sing' : kind === 'breath' ? 'Breathe' : 'Start'; act.classList.toggle('on', on); };
  let play, body = null, lane = null;   // play() starts the step alone; body is what fills the stage
  if (kind === 'sing') { lane = kvLane(); lane.ex = ex; const {start, climb} = kvStart(ex); lane.rep = kvReps(ex, start, climb, .7).reps[0]; body = lane;
    play = () => { label(true); kvRun(ex, lane, {bpm: M.bpm, mic: ui.mic, onScore: () => kvLog({step: id, secs: 30}), onStop: () => label(false)}); }; }
  else if (kind === 'breath') { body = kvBreath(KV_BR[id], {onDone: () => { if (KVS) kvSessNext(); else { KVB = null; kvLog({step: id}); label(false); } }});
    play = () => { label(true); body.start(); KVB = {stop: () => body.stop()}; }; }
  else { body = kvDrill(id); play = () => { label(true); const t0 = Date.now(), len = plan.steps[ui.step].secs, tm = setInterval(() => { const f = (Date.now() - t0) / 1000 / len; clock.textContent = kvClock(Math.max(0, Math.ceil(len * (1 - f)))); if (f >= 1) { kvBreatheStop(); kvLog({step: id, secs: len}); kvChime(); body.rest(); clock.textContent = ''; label(false); } else body.at(f); }, 200);
    body.at(0); KVB = {stop() { clearInterval(tm); }}; }; }
  const stopSolo = () => { kvStopRun(); kvBreatheStop(); redraw(); };
  act.addEventListener('click', () => { if (KVS) { home(); return; } if (KVR || KVB) stopSolo(); else play(); }); label(!!KVS);
  const restart = () => { if (KVS) redraw(); else if (KVR) { kvStopRun(); play(); } };
  const mic = kvQuiet(ui.mic ? 'Listening' : 'Listen', () => { ui.mic = !ui.mic; save(); kvStopRun(); if (ui.mic) toast('Headphones keep the guide out of the microphone.'); redraw(); }, {'aria-pressed': ui.mic ? 'true' : 'false', class: 'kr-q kr-mic' + (ui.mic ? ' on' : '')});
  const pickStep = () => kvChoose(plan.name, kvArcs(ui.plan).map(a => [a.name, a.steps.map(i => [i, kvStepName(plan.steps[i].id), kvClock(plan.steps[i].secs)])]), ui.step, i => { if (KVS) { kvSessStop(); ui.step = +i; save(); kvSessStart(ui); } else goTo(+i); });
  const head = h('div', {class: 'kr-headb'}, h('div', {class: 'kr-line'}, h('button', {class: 'kr-back', type: 'button', on: {click: home}}, built ? 'Practice' : plan.name), clock),
    kvTitle(built ? built.name : kvStepName(id), built ? () => kvBuildSheet(ui, save) : pickStep), kind === 'sing' ? h('div', {class: 'kr-sub'}, kvNames(ex.semis)) : null, body.say || null);
  const foot = h('div', {class: 'kr-foot'}, h('div', {class: 'kr-line'}, act, h('span', {class: 'kr-gap'}), built ? kvQuiet('Change', () => kvBuildSheet(ui, save)) : [KVS ? null : kvQuiet('Back', () => goTo(ui.step - 1)), kvQuiet('Next', () => KVS ? kvSessNext() : goTo(ui.step + 1))]),
    h('div', {class: 'kr-line kr-tools'}, kind === 'sing' ? [kvTempo(restart), mic] : null, kvQuiet('How', () => kvHow(id, ex), {class: 'kr-q kr-how'})));
  const st = kvStage({head, foot, paint: s => body.paint(s)}); v.append(st.el); st.paint();
  if (KVS) kvSessShow(kind, body, lane, ex, clock);
}});
// the opening screen: the session's name, its hills, Begin
function kvHome(v, ui, save) {
  const plan = kvPlan(ui.plan), arcs = kvArcs(ui.plan), done = (kvDays()[kvDate()] || {steps: []}).steps, from = kvResume(ui);
  const pickPlan = () => { const c = kvChoose('Sessions', [['', [...KV_PLANS.map(p => [p.id, p.name, `${Math.round(kvPlan(p.id).total / 60)} min`]), ['build', 'Build one', 'scale, chord, interval']]]], ui.plan, id => { if (id === 'build') { kvBuildSheet(ui, save); return; } ui.plan = id; ui.step = 0; save(); redraw(); }); return c; };
  const head = h('div', {class: 'kr-headb'}, kvTitle(plan.name, pickPlan), h('div', {class: 'kr-line kr-sub'}, h('span', {}, `${Math.round(plan.total / 60)} minutes`), h('button', {class: 'kr-link', type: 'button', on: {click: () => openTuner(0)}}, kvRangeName())));
  const rows = arcs.map(a => h('button', {class: 'kr-hill', type: 'button', on: {click: () => { ui.view = 'step'; ui.step = a.steps.find(i => !done.includes(plan.steps[i].id)) ?? a.steps[0]; save(); redraw(); }}},
    h('b', {}, a.name), h('span', {class: 'kr-names'}, a.steps.map(i => kvStepName(plan.steps[i].id)).filter(n => n !== a.name).join(', ')), h('span', {class: 'kr-t'}, a.steps.every(i => done.includes(plan.steps[i].id)) ? 'sung' : kvClock(a.secs))));
  const foot = h('div', {class: 'kr-foot'}, h('div', {class: 'kr-line'}, kvAct(from ? 'Continue' : 'Begin', () => { ui.step = from; ui.view = 'step'; save(); kvSessStart(ui); })));
  const st = kvStage({cls: 'kr-home', head, foot, paint: s => { const {W, H, top, ground} = s, n = arcs.length, y0 = top + Math.min(64, (ground - top) * .11), gap = (ground - y0) / n, cols = kvHills(n), o = [];
    arcs.map((a, i) => [a, i]).reverse().forEach(([a, i], k) => { const sh = a.steps.map(j => kvShape(plan.steps[j].id)), ss = sh.flatMap(x => x.s), max = Math.max(9, ...ss), y = y0 + k * gap, peak = gap * (W > 600 ? .56 : gap < 52 ? .5 : .64), d = kvRidge(ss, sh.flatMap(x => x.b), 0, W, x => y - x / max * peak, .42).d;
      o.push(`<path d="${kvFill(d, H)}" fill="${cols[k]}"/>`); const r = rows[i]; r.style.top = y + 'px'; r.style.height = gap + 'px'; r.style.color = kvOn(cols[k]); });
    s.svg.innerHTML = o.join(''); }});
  st.el.append(...rows); v.append(st.el); st.paint();
}
// build from the theory: any scale, chord or interval of the book, sung
function kvBuildSheet(ui, save) { const kinds = [['scale', 'Scales'], ['chord', 'Arpeggios'], ['interval', 'Intervals']]; let close;
  const list = h('div', {class: 'ks-list'}), fill = k => { list.replaceChildren(...KV_BUILD[k].map(([w, nm]) => h('button', {type: 'button', class: ui.view === 'build' && k === ui.bk && String(w) === String(ui.bw) ? 'on' : '', on: {click: () => { close(); kvStopRun(); Object.assign(ui, {bk: k, bw: w, view: 'build'}); save(); redraw(); }}}, h('b', {}, nm), h('span', {}, kvNames(kvBuilt(k, w).semis)))));
    tabs.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', kinds[i][0] === k ? 'true' : 'false')); };
  const tabs = kvTabs('kind', kinds, ui.bk, k => fill(k)); fill(ui.bk); close = kvSheet('Build one', tabs, list); }

// the session: each step for its time, the vocalise looping under it, then the next
function kvSessStart(ui) { KVS = {plan: ui.plan, left: kvPlan(ui.plan).steps[ui.step].secs, timer: 0, ui}; kvSessGo(); }
function kvSessGo() {
  if (!KVS) return; const ui = KVS.ui, plan = kvPlan(ui.plan), s = plan.steps[ui.step]; KVS.left = s.secs; KVS.moving = false; ui.view = 'step'; ui.resume = {d: kvDate(), plan: ui.plan, i: ui.step}; keep('voice', ui); redraw();
}
function kvSessShow(kind, body, lane, ex, clock) {
  const ui = KVS.ui; KVS.ui.mic = state('voice', {}).mic; const secs = kvPlan(ui.plan).steps[ui.step].secs;
  clearInterval(KVS.timer);
  if (kind === 'sing') kvRun(ex, lane, {bpm: M.bpm, loop: true, mic: ui.mic});
  if (kind === 'breath') { body.start(); KVB = {stop: () => body.stop()}; }
  const t0 = Date.now(), len = KVS.left;
  const tick = () => { if (!KVS) return; KVS.left = len - (Date.now() - t0) / 1000; clock.textContent = kvClock(Math.max(0, Math.ceil(KVS.left))); if (kind === 'drill') body.at(1 - KVS.left / secs); if (KVS.left <= 0) kvSessNext(); };
  tick(); KVS.timer = setInterval(tick, 250);
}
function kvSessNext() {
  if (!KVS || KVS.moving) return; KVS.moving = true; const ui = KVS.ui, plan = kvPlan(ui.plan), s = plan.steps[ui.step];
  clearInterval(KVS.timer); kvStopRun(); kvBreatheStop(); kvLog({step: s.id, secs: Math.max(0, s.secs - Math.max(0, KVS.left))}); kvChime();
  if (ui.step >= plan.steps.length - 1) { kvLog({done: ui.plan}); KVS = null; Object.assign(ui, {step: 0, view: 'home', resume: null}); keep('voice', ui); redraw(); toast(`The ${plan.name.toLowerCase()} session is done.`); return; }
  ui.step++; const run = KVS; setTimeout(() => { if (KVS === run) kvSessGo(); }, 1200);
}
function kvSessStop() { if (!KVS) return; clearInterval(KVS.timer); kvStopRun(); kvBreatheStop(); KVS = null; }

/* ================================================================ CHANT: kirtan, mantra, breath, sitting */
let KVB = null;   // what a breath, a chant or a drill runs now: {stop()}
/* kirtan: call and response. The book (the leader) sings a line over the drone and a soft chord; you answer it, the
   same line, in the space after. Round by round it quickens, as a kirtan does, then settles for the last time through.
   The words are the traditional mantras; the tunes are simple ones of the book's own, in scale steps above the drone. */
const KV_KIRTAN = [
  {id: 'shiva', name: 'Om Namah Shivaya', lines: [
    [['Om', 0, 2], ['Na', 2, 1], ['mah', 4, 1], ['Shi', 4, 1], ['va', 2, 1], ['ya', 0, 2]],
    [['Om', 4, 2], ['Na', 5, 1], ['mah', 4, 1], ['Shi', 2, 1], ['va', 1, 1], ['ya', 0, 2]]]},
  {id: 'hare', name: 'Hare Krishna', lines: [
    [['Ha', 0, 1], ['re', 0, 1], ['Krish', 2, 1], ['na', 2, 1], ['Ha', 4, 1], ['re', 4, 1], ['Krish', 2, 1], ['na', 2, 1]],
    [['Krish', 4, 1], ['na', 4, 1], ['Krish', 5, 1], ['na', 5, 1], ['Ha', 4, 1], ['re', 4, 1], ['Ha', 2, 1], ['re', 2, 1]],
    [['Ha', 0, 1], ['re', 0, 1], ['Ra', 2, 1], ['ma', 2, 1], ['Ha', 4, 1], ['re', 4, 1], ['Ra', 2, 1], ['ma', 2, 1]],
    [['Ra', 2, 1], ['ma', 2, 1], ['Ra', 1, 1], ['ma', 1, 1], ['Ha', 0, 1], ['re', -1, 1], ['Ha', 0, 1], ['re', 0, 1]]]},
  {id: 'ram', name: 'Sri Ram Jai Ram', lines: [
    [['Sri', 0, 1], ['Ram', 2, 1], ['Jai', 4, 1], ['Ram', 4, 1], ['Jai', 5, 1], ['Jai', 4, 1], ['Ram', 2, 2]],
    [['Sri', 4, 1], ['Ram', 2, 1], ['Jai', 1, 1], ['Ram', 1, 1], ['Jai', 2, 1], ['Jai', 1, 1], ['Ram', 0, 2]]]},
  {id: 'shanti', name: 'Om Shanti', lines: [
    [['Om', 0, 2], ['Shan', 2, 1], ['ti', 4, 1], ['Shan', 4, 1], ['ti', 2, 1], ['Om', 0, 2]],
    [['Om', 4, 2], ['Shan', 5, 1], ['ti', 4, 1], ['Shan', 2, 1], ['ti', 1, 1], ['Om', 0, 2]]]},
];
const KV_CHANT = DV.sessions.filter(s => /^chant/.test(s.id));
function kvBreatheStop() { if (KVB) { const b = KVB; KVB = null; b.stop(); } kvDroneStop(); }
/* a hill and its reflection: what is sung to you stands above the water, your answer lies in it, the words on the line
   between. shape(W, Y) gives the ridge's path for a height function; at(half, x) runs the light along one half. */
function kvWater() {
  const id = 'kvw' + (++kvUid);
  const L = {st: null, shape: null, notes: [], syl: [], lit: [null, null],
    paint(st) { if (!this.shape) return; this.st = st; const {W, H, top, ground, svg} = st, room = ground - top, w = top + room * .56, tall = Math.min(room * .4, W > 600 ? 330 : 210), far = kvHills(8), rise = 26;
      const up = this.shape(W, v => w - rise - v * tall), dn = this.shape(W, v => w + rise + v * tall * .62), size = Math.min(W > 600 ? 42 : 27, ...this.notes.map((n, i) => (n.b - n.a) * W / Math.max(1, kvTextW(this.syl[i] || '', 1.0001) + .22)));
      const band = (k, d, col) => `<clipPath id="${id}h${k}"><path d="${d}V${w}H0Z"/></clipPath><clipPath id="${id}p${k}"><rect class="kr-p${k}" width="0" height="${H}"/></clipPath><g clip-path="url(#${id}p${k})"><path d="${d}" clip-path="url(#${id}h${k})" fill="none" stroke="${col}" stroke-width="13" stroke-linejoin="round"/></g>`;
      svg.innerHTML = `<path d="${kvSwell([.35, .9, .3, 1, .45], [1, 1, 1.1, .9], 0, W, l => w - 20 - l * tall * .95)}V${w}H0Z" fill="${far[1]}"/><path d="${up}V${w}H0Z" fill="${far[4]}"/>${band(0, up, '#fff')}<rect y="${w}" width="${W}" height="${H - w}" fill="${kvCss('--ground')}"/><path d="${dn}V${w}H0Z" fill="${kvCss('--pool')}"/>${band(1, dn, kvCss('--voice'))}`
        + this.notes.map((n, i) => `<text class="kr-syl" x="${kvN((n.a + n.b) / 2 * W)}" y="${kvN(w + size * .3)}" font-size="${kvN(size)}" text-anchor="middle" fill="#fff">${this.syl[i]}</text>`).join('');
      this.lit.forEach((x, k) => this.at(k, x)); },
    at(k, x) { this.lit[k] = x; const r = this.st && $('.kr-p' + k, this.st.svg); if (r) r.setAttribute('width', kvN((x || 0) * this.st.W)); },
    word(i) { if (this.st) $$('.kr-syl', this.st.svg).forEach((t, j) => t.classList.toggle('now', i === j)); },
    // a sung line: [[syllable, step, beats]]
    line(ln) { const T = ln.reduce((a, x) => a + x[2], 0), lo = Math.min(...ln.map(x => x[1])), hi = Math.max(4, ...ln.map(x => x[1])) - lo; let at = 0;
      this.notes = ln.map(x => { const n = {a: at / T, b: (at + x[2]) / T}; at += x[2]; return n; }); this.syl = ln.map(x => x[0]); this.shape = (W, Y) => kvRidge(ln.map(x => x[1]), ln.map(x => x[2]), 0, W, s => Y((s - lo) / hi), .34).d; },
    // held syllables: each one a swell as high as its note
    held(syl, deg) { const n = syl.length, top = Math.max(1, ...deg); this.notes = syl.map((_, i) => ({a: i / n, b: (i + 1) / n})); this.syl = syl;
      const lv = [0], du = []; syl.forEach((_, i) => { const y = .55 + .45 * (deg[i] || 0) / top; lv.push(y, y, i === n - 1 ? 0 : .12); du.push(1, 1.2, 1); }); this.shape = (W, Y) => kvSwell(lv, du, 0, W, Y); },
    flat() { this.notes = []; this.syl = []; this.shape = (W, Y) => kvSwell([.1, .34, .16, .28, .1], [1, 1.3, 1, 1.2], 0, W, Y); }};
  return L;
}
PAGES.push({id: 'chant', name: 'Chant', acc: 'var(--voice)', draw(v) {
  const ui = state('breathe', {mode: 'kirtan', kir: 'shiva', chant: 'om', br: 'calm', sit: 'sit', mins: 10}), save = () => keep('breathe', ui);
  const set = o => { kvBreatheStop(); Object.assign(ui, o); save(); redraw(); };
  const tabs = kvTabs('Chant', [['kirtan', 'Kirtan'], ['mantra', 'Mantra'], ['breath', 'Breath'], ['sit', 'Sit']], ui.mode, x => set({mode: x}));
  const mins = kvQuiet(`${ui.mins} minutes`, () => kvChoose('How long', [['', [3, 5, 10, 15, 20].map(m => [m, `${m} minutes`])]], ui.mins, m => set({mins: +m})), {class: 'kr-q kr-min'}), clock = h('span', {class: 'kr-clock'});
  const act = kvAct('Begin', () => { if (KVB) { kvBreatheStop(); redraw(); return; } begin(); act.textContent = 'Stop'; act.classList.add('on'); });
  const over = (id, secs) => { kvBreatheStop(); kvChime(); kvLog({done: id, secs}); redraw(); };
  const drone = kvQuiet(ui.drone ? 'Drone on' : 'Drone off', () => { ui.drone = !ui.drone; save(); drone.textContent = ui.drone ? 'Drone on' : 'Drone off'; drone.setAttribute('aria-pressed', ui.drone ? 'true' : 'false'); if (KVB) ui.drone ? kvDrone(kvRange()[0] + 3) : kvDroneStop(); }, {'aria-pressed': ui.drone ? 'true' : 'false'});
  const root = kvRange()[0] + 3, total = ui.mins * 60, daysOf = id => { const n = Object.values(kvDays()).filter(d => d.done.includes(id)).length; return n ? `${n} day${n > 1 ? 's' : ''}` : ''; };
  let begin, title, body, say = null, right = mins, how = null;
  if (ui.mode === 'kirtan') {
    const K = KV_KIRTAN.find(k => k.id === ui.kir) || KV_KIRTAN[0]; body = kvWater(); body.line(K.lines[0]);
    title = kvTitle(K.name, () => kvChoose('Kirtan', [['', KV_KIRTAN.map(k => [k.id, k.name, daysOf('kirtan:' + k.id)])]], K.id, id => set({kir: id})));
    say = h('div', {class: 'kr-sub'}, 'Call and answer');
    begin = () => { kvDrone(root); const t0 = Date.now(); let round = 0, alive = true, raf = 0, cur = null;
      const lenOf = L => L.reduce((a, x) => a + x[2], 0), clear = () => { body.at(0, null); body.at(1, null); body.word(-1); };
      const frame = () => { if (!alive) return; if (cur) { const f = (audio().currentTime - cur.t) / cur.len; if (f >= 0) { body.at(cur.k, Math.min(1, f)); body.word(f > 1 ? -1 : body.notes.findIndex(n => f >= n.a && f < n.b)); } } raf = requestAnimationFrame(frame); };
      const run = () => { if (!alive) return; const left = total - (Date.now() - t0) / 1000; if (left <= 0) { over('kirtan:' + K.id, total); return; }
        // round by round it quickens, then settles for the last time through
        const last = left < 75, bpm = last ? 66 : Math.min(132, 66 + round * 8), b = 60 / bpm, ev = []; let t = 0;
        for (const L of K.lines) { const len = lenOf(L) * b;
          for (const k of [0, 1]) { const at = t, ch = [root - 12, root - 5, root + 4];
            ev.push({at, fn: tt => { kvChord(ch, tt, k ? .14 : .18); }, ui: () => { clear(); body.line(L); st.paint(); cur = {k, t: audio().currentTime, len}; say.textContent = k ? 'You answer' : 'Call'; }});
            if (!k) { let u = at; L.forEach(([, s, bt]) => { ev.push({at: u, fn: tt => singTone(root + KV_MAJ[((s % 7) + 7) % 7] + 12 * Math.floor(s / 7), tt, bt * b * .95, {gain: .24})}); u += bt * b; }); }
            t += len; }
          t += b; }
        ev.push({at: t, ui: () => { round++; Seq.onstop = null; run(); }}); ev.sort((x, y) => x.at - y.at); Seq.run(ev, 0, null); };
      const tick = setInterval(() => { clock.textContent = kvClock(Math.max(0, Math.ceil(total - (Date.now() - t0) / 1000))); }, 250);
      KVB = {stop() { alive = false; cancelAnimationFrame(raf); clearInterval(tick); Seq.stop(); }}; run(); frame(); };
  } else if (ui.mode === 'mantra') {
    const ch = DV.chants.find(c => c.id === ui.chant) || DV.chants[0], n = ch.syl.length, note = j => { const m = root + (ch.degrees[j] || 0); return `${kvName(m)}, ${kvSol(ch.degrees[j] || 0)}`; }; body = kvWater(); body.held(ch.syl, ch.degrees);
    title = kvTitle(ch.name, () => kvChoose('Mantra', [['', DV.chants.map(c => [c.id, c.name, [c.syl.join(' '), daysOf('chant:' + c.id)].filter(Boolean).join(', ')])]], ch.id, id => set({chant: id}))); say = h('div', {class: 'kr-sub'}, note(0));
    // each syllable lasts twelve seconds; it is sounded once, and the hill's reflection is yours
    begin = () => { kvDrone(root); const t0 = Date.now(); let k = -1, raf = 0;
      const step = () => { const el = (Date.now() - t0) / 1000, i = Math.floor(el / 12), j = i % n, f = (el - i * 12) / 12; if (el >= total) { over('chant:' + ch.id, total); return; }
        clock.textContent = kvClock(Math.ceil(total - el)); if (i !== k) { k = i; say.textContent = note(j); body.word(j); singTone(root + (ch.degrees[j] || 0), audio().currentTime + .05, 2.2, {gain: .12}); if (!j) body.at(0, 0); }
        body.at(1, (j + f) / n); body.at(0, (j + Math.min(1, f * 12 / 2.2)) / n); raf = requestAnimationFrame(step); };
      KVB = {stop() { cancelAnimationFrame(raf); }}; step(); };
  } else if (ui.mode === 'breath') {
    const br = DV.breath.find(b => b.id === ui.br) || DV.breath[0], row = b => [b.id, b.name, b.phases.map(p => p[1]).join(' ')], calm = DV.breath.filter(b => b.calm);
    body = kvBreath(br, {onDone: () => { KVB = null; kvLog({done: 'breath:' + br.id, secs: br.phases.reduce((a, p) => a + p[1], 0) * (br.rounds || 3)}); redraw(); }}); say = body.say; right = null; how = kvQuiet('How', () => kvHow(br.id, br));
    title = kvTitle(br.name, () => kvChoose('Breath', [['To calm', calm.map(row)], ['For singing', DV.breath.filter(b => !b.calm).map(row)]], br.id, id => set({br: id})));
    begin = () => { body.start(); KVB = {stop: () => body.stop()}; };
  } else {
    const sits = DV.drills.filter(d => ['sit', 'scan', 'still'].includes(d.id)), d = sits.find(x => x.id === ui.sit) || sits[0], dr = kvDrill(d.id); body = kvWater(); body.flat(); say = dr.say; how = drone;
    title = kvTitle(d.name, () => kvChoose('Sit', [['', sits.map(x => [x.id, x.name, daysOf('sit:' + x.id)])]], d.id, id => set({sit: id})));
    begin = () => { if (ui.drone) kvDrone(root); const t0 = Date.now(), tm = setInterval(() => { const el = (Date.now() - t0) / 1000; if (el >= total) { over('sit:' + d.id, total); return; } clock.textContent = kvClock(Math.ceil(total - el)); dr.at(el / total); body.at(1, el / total); }, 250); dr.at(0); KVB = {stop() { clearInterval(tm); }}; };
  }
  const head = h('div', {class: 'kr-headb'}, tabs, title, say), foot = h('div', {class: 'kr-foot'}, h('div', {class: 'kr-line'}, act, h('span', {class: 'kr-gap'}), clock, how, right));
  const st = kvStage({cls: 'kr-chant kr-m-' + ui.mode, head, foot, paint: s => body.paint(s)}); v.append(st.el); st.paint();
}});

/* ================================================================ HARMONY: a song for two voices
   A piece is the first Kindred's: notes as scale steps from the tonic ([step, beats, syllable]; null is a rest), chords as
   [numeral, beats, semitones], phrases (where each starts), verses (syllables for the sung notes). The book picks the key
   that fits both ranges, and works the harmony out from the key and the chords: a third above or below (the scale says
   major or minor), a sixth below, or the nearest note of the chord over the tune. */
const KV_PIECES = DV.pieces;
/* the styles of two-part harmony: [id, name, where you hear it, how the part is found] */
const KV_HARM = [
  ['above', 'Thirds above', 'country, folk and pop duets: the high part rides a third over the tune', 'counted two notes up the scale, so the key makes each third major or minor'],
  ['below', 'Thirds below', 'the warm part under a lead singer, in soul, folk and pop', 'counted two notes down the scale'],
  ['sixth', 'Sixths below', 'hymns, parlour songs and Mexican duets: sweet and roomy', 'counted five notes down the scale: a third above, dropped an octave'],
  ['tenor', 'Tenor (chord, above)', 'bluegrass and gospel: the high tenor over the lead', 'the nearest note of the chord above the tune'],
  ['bari', 'Baritone (chord, below)', 'the low part in bluegrass trios and barbershop', 'the nearest note of the chord below the tune'],
  ['counter', 'Counter-line', 'choirs and classical duets: a second melody that moves against the first', 'a note of the chord, chosen to move the other way from the tune'],
  ['octave', 'Octave & unison', 'the first harmony: the same tune, an octave apart', 'the tune itself, an octave away'],
  ['organum', 'Fourths below (organum)', 'medieval chant: open, hollow and ancient', 'a perfect fourth under every note'],
  ['fifths', 'Fifths below', 'open fifths of folk drones and early music', 'a perfect fifth under every note'],
  ['drone', 'Drone', 'Indian music, kirtan, bagpipes: one note held under the tune', 'the home note held, coming back to the fifth when the tune sits on the home note'],
];
const KV_HARM_GROUPS = [['Parallel', ['above', 'below', 'sixth', 'octave']], ['From the chords', ['tenor', 'bari', 'counter']], ['Open & held', ['organum', 'fifths', 'drone']]];
const kvHarm = id => KV_HARM.find(x => x[0] === id) || KV_HARM[0];
function kvScaleOf(p) { return p.mode === 'minor' ? KV_MIN : KV_MAJ; }
const kvStepSemi = (p, s) => { const sc = kvScaleOf(p); return sc[((s % 7) + 7) % 7] + 12 * Math.floor(s / 7); };
const kvPc = m => ((m % 12) + 12) % 12;
// the parts as semitones from the tonic: {tune: [semi|null], harm: [semi|null], beats, at, chordAt}
function kvParts(p, kind) {
  let at = 0; const ch = []; let ca = 0; for (const c of p.chords) { ch.push({at: ca, len: c[1], semis: c[2], name: c[0]}); ca += c[1]; }
  const notes = p.notes.map(n => { const o = {s: n[0], beats: n[1], syl: n[2] || '', at}; at += n[1]; return o; });
  let prevT = null, prevH = null;
  for (const n of notes) { if (n.s == null) { n.tune = n.harm = null; continue; } n.tune = kvStepSemi(p, n.s);
    const c = ch.filter(c => c.at <= n.at + 1e-6).at(-1) || ch[0], pcs = c ? c.semis : [0, 4, 7];
    const near = dir => { for (let d = 1; d <= 9; d++) { const m = n.tune + dir * d; if (pcs.includes(kvPc(m)) && d >= 3) return m; } return n.tune + dir * (kvPc(n.tune) === 0 ? 7 : 4); };
    if (kind === 'above') n.harm = kvStepSemi(p, n.s + 2);
    else if (kind === 'below') n.harm = kvStepSemi(p, n.s - 2);
    else if (kind === 'sixth') n.harm = kvStepSemi(p, n.s - 5);
    else if (kind === 'tenor' || kind === 'chord') n.harm = near(1);
    else if (kind === 'bari') n.harm = near(-1);
    else if (kind === 'octave') n.harm = n.tune - 12;
    else if (kind === 'organum') n.harm = n.tune - 5;
    else if (kind === 'fifths') n.harm = n.tune - 7;
    else if (kind === 'drone') n.harm = kvPc(n.tune) === 0 ? -5 : -12;
    else { // counter-line: chord tones within a ninth either side, moving against the tune, by the smallest step
      const cands = []; for (let d = -9; d <= 9; d++) { const m = n.tune + d; if (Math.abs(d) >= 3 && pcs.includes(kvPc(m))) cands.push(m); }
      const up = prevT == null ? 0 : Math.sign(n.tune - prevT);
      const score = m => (prevH == null ? Math.abs(m - (n.tune - 4)) : Math.abs(m - prevH) + (up && Math.sign(m - prevH) === up ? 6 : 0) + (m === prevH && up ? 1 : 0));
      n.harm = cands.length ? cands.sort((a, b) => score(a) - score(b))[0] : n.tune - 3; }
    prevT = n.tune; prevH = n.harm; }
  return {notes, chords: ch, len: at};
}
// the key and each part's octave: the tune in one singer's range, the harmony in the other's, the least spilling over
function kvFit(P, rA, rB, prefer) {
  const span = arr => { const v = arr.filter(x => x != null); return [Math.min(...v), Math.max(...v)]; }, [tl, th] = span(P.notes.map(n => n.tune)), [hl, hh] = span(P.notes.map(n => n.harm));
  const spill = (lo, hi, r) => Math.max(0, r[0] - lo) + Math.max(0, hi - r[1]);
  let best = null;
  for (let k = 0; k < 12; k++) { let bt = null, bh = null;
    for (let o = 2; o <= 6; o++) { const T = 12 * (o + 1) + k; const st = spill(T + tl, T + th, rA), sh = spill(T + hl, T + hh, rB) + spill(T + hl, T + hh, rB) * 0;
      const ct = st + Math.abs((T + (tl + th) / 2) - (rA[0] + rA[1]) / 2) * .05; if (!bt || ct < bt.c) bt = {T, c: ct, s: st};
      for (const shift of [-12, 0, 12]) { const s2 = spill(T + hl + shift, T + hh + shift, rB), c2 = s2 + Math.abs((T + shift + (hl + hh) / 2) - (rB[0] + rB[1]) / 2) * .05 + (shift ? .3 : 0); if (!bh || c2 < bh.c) bh = {T: T + shift, c: c2, s: s2, base: T}; } }
    const c = bt.c + bh.c + (k === prefer ? -.4 : 0); if (!best || c < best.c) best = {k, tuneT: bt.T, harmT: bh.T, c, spill: bt.s + bh.s}; }
  return best;
}
let KVT = null;
PAGES.push({id: 'harmony', name: 'Harmony', acc: 'var(--voice)', draw(v) {
  const ui = state('together', {piece: 'song-amazing-grace', harm: 'above', step: 'tune', phrase: 0, verse: 0, swap: false, key: null}); if (ui.harm === 'chord') ui.harm = 'tenor';
  const p = KV_PIECES.find(x => x.id === ui.piece) || KV_PIECES[0], P = kvParts(p, ui.harm), set = o => { kvTogStop(); Object.assign(ui, o); keep('together', ui); redraw(); };
  const S = kvSingers(), [A1, B1] = ui.swap ? [S[1], S[0]] : [S[0], S[1]], rA = A1.range || KV_DEFAULT, rB = B1.range || (A1.range ? [A1.range[0] + 5, A1.range[1] + 5] : [55, 74]);
  const homePc = pcof(p.key), fit = kvFit(P, rA, rB, homePc), key = ui.key != null ? ui.key : fit.k, {tuneT, harmT} = ui.key != null ? kvFitKey(P, rA, rB, key) : fit;
  const mode = p.mode === 'minor' ? ' minor' : ' major', phrases = p.phrases && p.phrases.length ? p.phrases : [0], ph = Math.min(ui.phrase, phrases.length - 1);
  const range = ph < 0 ? [0, P.notes.length] : [phrases[ph], phrases[ph + 1] ?? P.notes.length], seen = P.notes.slice(range[0], range[1]);
  const verse = ui.verse && p.verses && p.verses[ui.verse - 1] ? p.verses[ui.verse - 1] : null; let vi = 0;
  const syl = P.notes.map(n => n.tune == null ? '' : verse ? (verse[vi++] || '') : n.syl).slice(range[0], range[1]).map(s => s === '_' ? '' : s);

  /* the two ridges: the tune and the harmony as land, the words on the tune, the chords in the sky. A long phrase is wider
     than a phone and moves along as it is sung. */
  const id = 'kvh' + (++kvUid), wide = document.createElementNS(NS, 'svg'), scroll = h('div', {class: 'kr-scroll', tabindex: '0', role: 'img', 'aria-label': `${p.title}: tune and harmony`}); scroll.append(wide); wide.setAttribute('class', 'kr-wide');
  let WW = 0, X = null, a0 = seen[0].at, T = seen.reduce((t, n) => t + n.beats, 0);
  const flats = [1, 3, 5, 8, 10].includes((key + (p.mode === 'minor' ? 3 : 0)) % 12), spell = n => flats ? ({'C♯': 'D♭', 'F♯': 'G♭'})[n] || n : n;   // a flat key spells its chords flat
  const chordName = c => { const r0 = (key + c.semis[0]) % 12, th = ((c.semis[1] - c.semis[0]) % 12 + 12) % 12, sv = c.semis[3] != null ? ((c.semis[3] - c.semis[0]) % 12 + 12) % 12 : 0, dim = c.semis[2] != null && ((c.semis[2] - c.semis[0]) % 12 + 12) % 12 === 6;
    return spell(SH[r0]) + (th === 3 ? (dim ? '°' : 'm') : '') + (sv === 10 ? '7' : sv === 11 ? 'maj7' : ''); };
  const paint = s => { const {W, H, top, ground} = s, size = W > 600 ? 27 : 20;
    // a word may run on over the notes it is held through
    let k = W / T; syl.forEach((w, i) => { if (!w) return; let b = seen[i].beats; for (let j = i + 1; j < seen.length && !syl[j]; j++) b += seen[j].beats; k = Math.max(k, (kvTextW(w, size) + 9) / b); });
    WW = Math.max(W, k * T); X = t => (t - a0) / T * WW; wide.setAttribute('viewBox', `0 0 ${WW} ${H}`); wide.setAttribute('width', WW); wide.setAttribute('height', H);
    const tm = seen.map(n => n.tune == null ? null : tuneT + n.tune), hm = seen.map(n => n.harm == null ? null : harmT + n.harm), all = [...tm, ...hm].filter(x => x != null), lo = Math.min(...all), hi = Math.max(...all);
    const y0 = ground - Math.max(62, (ground - top) * .12), sky = top + 34, px = Math.min(W > 600 ? 36 : 27, (y0 - sky - 14) / Math.max(4, hi - lo)), Y = m => y0 - (m == null ? -1.2 : m - lo) * px, b = seen.map(n => n.beats);
    const tr = kvRidge(tm, b, 0, WW, Y), hr = kvRidge(hm, b, 0, WW, Y), mean = a => { const x = a.filter(q => q != null); return x.reduce((t, q) => t + q, 0) / x.length; }, tuneBack = mean(tm) > mean(hm);
    const quiet = {tune: ui.step === 'harm', harm: ui.step === 'tune'}, land = (w, r, col) => `<path d="${kvFill(r.d, H)}" fill="${col}"/><clipPath id="${id}${w}"><path d="${kvFill(r.d, H)}"/></clipPath>`;
    const crest = (w, r, on) => `<path d="${r.d}" fill="none" stroke="${kvCss('--' + w + '-crest')}" stroke-width="2.5" ${on ? '' : 'stroke-dasharray="1 7" stroke-linecap="round"'}/>${on ? `<g clip-path="url(#${id}p)"><path d="${r.d}" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></g>` : ''}`;
    const parts = [['tune', tr], ['harm', hr]]; if (!tuneBack) parts.reverse(); const front = parts[1][0], ink = kvOn(kvCss('--' + front)); let lastC = '', o = [];
    // the words stand on whichever ridge is nearer, under both lines
    const words = seen.map((n, i) => syl[i] ? (() => { let e = i; while (e + 1 < seen.length && !syl[e + 1] && seen[e + 1].tune != null) e++; const hw = kvTextW(syl[i], size) / 2 + 5, x = Math.max(hw, Math.min(WW - hw, (tr.N[i].a + tr.N[e].b) / 2)), y = Math.max(...[tr, hr].flatMap(r => r.N.slice(i, e + 1).map(q => q.y))) + size + 9;
      return `<text class="kr-syl" data-i="${i}" x="${kvN(x)}" y="${kvN(y)}" font-size="${size}" text-anchor="middle" fill="${ink}">${syl[i]}</text>`; })() : '').join('');
    P.chords.forEach(c => { if (c.at + c.len <= a0 + 1e-6 || c.at >= a0 + T - 1e-6) return; const nm = chordName(c); if (nm === lastC) return; lastC = nm; o.push(`<text x="${kvN(X(Math.max(a0, c.at)) + (c.at <= a0 ? 24 : 6))}" y="${kvN(top + 22)}" font-size="${size}" font-weight="700" fill="${kvCss('--ink')}">${nm}</text>`); });
    wide.innerHTML = `<clipPath id="${id}p"><rect class="kr-head" width="0" height="${H}"/></clipPath>${parts.map(([w, r]) => land(w, r, kvCss(`--${w}`))).join('')}${parts.map(([w, r]) => crest(w, r, !quiet[w])).join('')}${words}${o.join('')}`;
    s.svg.innerHTML = kvGround(s); };
  const light = f => { const r = $('.kr-head', wide); if (r) r.setAttribute('width', kvN(Math.max(0, f) * WW)); if (WW > scroll.clientWidth) scroll.scrollLeft = f * WW - scroll.clientWidth * .4; };
  const lit = j => { let i = j - range[0]; if (j >= 0) while (i > 0 && !syl[i]) i--; $$('.kr-syl', wide).forEach(t => t.classList.toggle('now', j >= 0 && +t.dataset.i === i)); };

  const row = (w, col, name, what) => h('span', {}, h('i', {style: `background:var(--${col})`}), h('b', {}, name), ' ' + what);
  const parts = h('button', {class: 'kr-parts', type: 'button', 'aria-label': 'Parts, key and singers', on: {click: () => sheet()}}, row(0, 'tune', A1.name, 'tune'), row(1, 'harm', B1.name, kvHarm(ui.harm)[1].toLowerCase()));
  const song = () => kvChoose('Songs', [['Lines to learn on', KV_PIECES.filter(x => x.kind === 'line').map(x => [x.id, x.title])], ['Songs', KV_PIECES.filter(x => x.kind !== 'line').map(x => [x.id, x.title])]], p.id, x => set({piece: x, phrase: 0, verse: 0, key: null}));
  // everything about the parts in one place: the harmony's style, the key, who sings which
  const sheet = () => { let close; const line = (l, val, go) => h('button', {type: 'button', on: {click: () => { close(); go(); }}}, h('b', {}, l), h('span', {}, val));
    close = kvSheet('Parts', h('div', {class: 'ks-list'}, line('Harmony', kvHarm(ui.harm)[1], () => kvChoose('Harmony', KV_HARM_GROUPS.map(([g, ids]) => [g, ids.map(i => [i, kvHarm(i)[1], kvHarm(i)[2]])]), ui.harm, x => set({harm: x}))),
      line('Key', spell(SH[key]) + mode + (key === fit.k ? ', fits you both' : ''), () => kvChoose('Key', [['', SH.map((n, i) => [i, n + mode, i === fit.k ? 'fits you both' : i === homePc ? 'as written' : ''])]], key, x => set({key: +x === fit.k ? null : +x}))),
      line('Swap parts', `${B1.name} takes the tune`, () => set({swap: !ui.swap})), line('Singers', S.map(s => `${s.name} ${s.range ? kvName(s.range[0]) + ' to ' + kvName(s.range[1]) : ''}`.trim()).join(', '), kvSingersSheet)), p.source ? h('p', {class: 'ks-src'}, p.source) : null); };
  const act = kvAct('Play', () => { if (KVT) { kvTogStop(); return; } play(); }), done = () => { act.textContent = 'Play'; act.classList.remove('on'); light(0); lit(-1); };
  const play = () => { act.textContent = 'Stop'; act.classList.add('on'); kvTogPlay(p, P, range, {tuneT, harmT, key, step: ui.step, bpm: M.bpm, onNote: lit, onStop: done});
    const b = 60 / M.bpm * (p.meter && p.meter[1] === 8 ? .5 : 1), run = KVT, len = T * b + b, t0 = audio().currentTime + .08, anim = () => { if (KVT !== run) return; if (!scroll.isConnected) { kvTogStop(); return; } const el = Math.max(0, audio().currentTime - t0) % len; light(Math.min(1, el / (T * b))); requestAnimationFrame(anim); }; anim(); };
  const n = phrases.length, turn = d => set({phrase: (ph + 1 + d + n + 1) % (n + 1) - 1}), phr = h('div', {class: 'kr-phr'}, n > 1 ? [h('button', {type: 'button', 'aria-label': 'phrase before', on: {click: () => turn(-1)}}, '‹'), h('span', {}, ph < 0 ? 'Whole song' : `Phrase ${ph + 1} of ${n}`), h('button', {type: 'button', 'aria-label': 'next phrase', on: {click: () => turn(1)}}, '›')] : null);
  const verses = p.verses && p.verses.length ? kvQuiet(`Verse ${ui.verse + 1}`, () => set({verse: (ui.verse + 1) % (p.verses.length + 1)})) : null;
  const head = h('div', {class: 'kr-headb'}, kvTabs('Step', [['tune', 'Tune'], ['harm', 'Harmony'], ['hold', 'Hold'], ['alone', 'Alone']], ui.step, x => set({step: x})), kvTitle(p.title, song), parts);
  const foot = h('div', {class: 'kr-foot'}, h('div', {class: 'kr-line'}, act, h('span', {class: 'kr-gap'}), phr), h('div', {class: 'kr-line kr-tools'}, kvTempo(() => { if (KVT) { kvTogStop(); play(); } }), verses, kvQuiet(spell(SH[key]) + mode, sheet)));
  const st = kvStage({cls: 'kr-harm', head, foot, paint}); st.el.prepend(scroll); v.append(st.el); st.paint();
}});
function kvFitKey(P, rA, rB, k) {   // the octaves for a key you chose
  const span = arr => { const v = arr.filter(x => x != null); return [Math.min(...v), Math.max(...v)]; }, [tl, th] = span(P.notes.map(n => n.tune)), [hl, hh] = span(P.notes.map(n => n.harm));
  const best = (lo, hi, r) => { let b = null; for (let o = 1; o <= 7; o++) { const T = 12 * o + k, c = Math.abs((T + (lo + hi) / 2) - (r[0] + r[1]) / 2); if (!b || c < b.c) b = {T, c}; } return b.T; };
  return {tuneT: best(tl, th, rA), harmT: best(hl, hh, rB)};
}
function kvTogPlay(p, P, range, {tuneT, harmT, key, step, bpm, onNote, onStop}) {
  const b = 60 / bpm * (p.meter && p.meter[1] === 8 ? .5 : 1), ev = [], a0 = P.notes[range[0]].at, a1 = range[1] < P.notes.length ? P.notes[range[1]].at : P.len;
  for (const c of P.chords) { if (c.at + c.len <= a0 || c.at >= a1) continue; const at = Math.max(0, c.at - a0) * b, bass = 36 + key + c.semis[0]; ev.push({at, fn: t => kvChord([bass, ...c.semis.map(s => 48 + key + s)].map(m => m < 40 ? m + 12 : m), t, step === 'alone' ? .3 : .2)}); }
  for (let j = range[0]; j < range[1]; j++) { const n = P.notes[j], at = (n.at - a0) * b, d = n.beats * b * .95;
    ev.push({at, fn: t => { if (n.tune != null && (step === 'tune' || step === 'hold')) singTone(tuneT + n.tune, t, d, {gain: step === 'hold' ? .14 : .24});
      if (n.harm != null && (step === 'harm' || step === 'hold')) singTone(harmT + n.harm, t, d, {gain: step === 'hold' ? .14 : .24, bright: 1});
      if (n.harm != null && step === 'tune') singTone(harmT + n.harm, t, d, {gain: .05, bright: 1}); }, ui: () => onNote(j)}); }
  ev.push({at: (a1 - a0) * b, ui: () => onNote(-1)});
  KVT = {on: true}; Seq.run(ev, (a1 - a0) * b + b, () => { onNote(-1); });   // a phrase comes round until Stop
  KVT.stop = () => { onStop(); };
}
function kvTogStop() { if (KVT) { const t = KVT; KVT = null; Seq.stop(); t.stop && t.stop(); } }
// who sings: two names and two ranges (a range is found in the Voice sheet, or set here by ear)
function kvSingersSheet() {
  const S = kvSingers(), notes = []; for (let m = 36; m <= 88; m++) notes.push([m, kvName(m)]);
  const rows = S.map((s, i) => { const name = h('input', {type: 'text', value: s.name, 'aria-label': 'name', style: 'font:inherit;padding:8px;border-radius:8px;border:1px solid var(--rule);width:12ch'});
    const sel = (val, lab) => { const e = h('select', {'aria-label': lab}); notes.forEach(([m, n]) => e.append(h('option', {value: m, selected: m === val}, n))); return e; };
    const r = s.range || (i ? [55, 74] : KV_DEFAULT), lo = sel(r[0], 'lowest'), hi = sel(r[1], 'highest');
    return {el: h('div', {class: 'kv-row', style: 'margin:8px 0'}, name, h('span', {}, 'from'), lo, h('span', {}, 'to'), hi,
      h('button', {class: 'kv-btn', type: 'button', on: {click: () => { close(); openTuner(i); }}}, 'Find by singing')), get: () => ({name: name.value.trim() || s.name, range: [+lo.value, Math.max(+lo.value + 5, +hi.value)]})}; });
  const close = modal(h('button', {class: 'cpop-x', 'aria-label': 'Close', on: {click: () => close()}}, '×'), h('h2', {style: 'margin:0 0 6px;font-family:var(--display)'}, 'Singers & ranges'),
    ...rows.map(r => r.el), h('div', {class: 'kv-row', style: 'margin-top:10px'}, h('button', {class: 'kv-btn go', type: 'button', on: {click: () => { rows.forEach((r, i) => kvSaveSinger(i, r.get())); close(); redraw(); }}}, 'Save')));
}

/* ================================================================ the top bar's tuner is the voice's meter: the note you
   sing, how far from it, and your range found by singing (lowest and highest notes held half a second) */
tunerView = function (who = 0) {
  const S = kvSingers(), note = h('div', {class: 'kv-meter'}, '–'), info = h('div', {class: 'kv-mid'}, 'Sing any note.'), needle = h('div', {html: needleSVG(null)});
  let lo = null, hi = null, held = [], cand = null, since = 0;
  const found = h('div', {class: 'kv-mid', style: 'font-weight:700'}, S[who].range ? `${S[who].name}: ${kvName(S[who].range[0])}–${kvName(S[who].range[1])}` : `${S[who].name}: no range yet`);
  const saveBtn = h('button', {class: 'kv-btn go', type: 'button', disabled: true, on: {click: () => { if (lo == null) return; kvSaveSinger(who, {range: [lo, Math.max(lo + 5, hi)]}); toast('Range saved.'); saveBtn.disabled = true; if (tunerStop) tunerStop(); redraw(); }}}, 'Save as my range');
  const b = h('button', {class: 'kv-btn go big', type: 'button', on: {click: async () => {
    if (tunerStop) { tunerStop(); return; }
    const ok = await Listen.start(({midi, t}) => { if (midi == null) { cand = null; return; } const n = Math.round(midi), c = Math.round((midi - n) * 100);
      note.textContent = kvName(n); needle.innerHTML = needleSVG(c); info.textContent = `${c > 0 ? '+' : ''}${c} cents${Math.abs(c) <= 10 ? ' · on it' : c < 0 ? ' · a little low' : ' · a little high'}`;
      if (cand !== n) { cand = n; since = t; } else if (t - since > .5) { if (lo == null || n < lo) lo = n; if (hi == null || n > hi) hi = n;
        found.textContent = `Heard ${kvName(lo)}–${kvName(hi)}${hi - lo >= 5 ? ` · ${kvVoiceType([lo, hi]).name}` : ''}`; saveBtn.disabled = hi - lo < 5; } });
    if (!ok) { info.textContent = 'The microphone is not available here.'; return; }
    b.textContent = 'Stop listening';
    tunerStop = () => { Listen.stop(); tunerStop = null; b.textContent = 'Listen'; };
  }}}, 'Listen');
  const who2 = h('div', {class: 'kv-row', style: 'justify-content:center'}, chipRow(S.map((s, i) => [i, s.name]), who, i => { const sh = $('#sheet'); if (tunerStop) tunerStop(); if (sh) { const card = sh.querySelector('.sheet-card'); card.replaceChildren(card.firstChild, tunerView(+i)); } }));
  return h('div', {class: 'kv-main', style: 'padding:6px 4px;gap:10px'}, h('h2', {style: 'margin:0;font-family:var(--display)'}, 'Your voice'), who2, note, needle, info,
    h('div', {class: 'kv-row', style: 'justify-content:center'}, b), found,
    h('p', {class: 'muted', style: 'text-align:center;margin:0;font-size:14px'}, 'To find a range: slide down to your lowest comfortable note and hold it, then up to your highest, holding each for a moment.'),
    h('div', {class: 'kv-row', style: 'justify-content:center'}, saveBtn));
};
// openTuner(i) opens on singer i (the Together sheet's "Find by singing")
openTuner = (function (orig) { return function (who) { orig(); if (typeof who === 'number' && who) { const sh = $('#sheet'); if (sh) { const card = sh.querySelector('.sheet-card'); card.replaceChildren(card.firstChild, tunerView(who)); } } }; })(openTuner);
// the top bar's button shows a voice, not a tuning fork
setTimeout(() => { const btn = $('#tunerbtn'); if (btn) { btn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="7" y="2.5" width="6" height="10" rx="3"/><path d="M4.5 10a5.5 5.5 0 0 0 11 0M10 15.5V18"/></svg>'; btn.setAttribute('aria-label', 'Your voice: pitch and range'); } }, 0);
// leaving a page stops what it started; each page has its own sky (html[data-pg]), and Practice opens on its hills
page = (orig => function (i, ...a) { kvSessStop(); kvStopRun(); kvBreatheStop(); kvTogStop(); const ui = store.get('pg.voice', null); if (ui && ui.view !== 'home') keep('voice', {...ui, view: 'home'});
  document.documentElement.dataset.pg = PAGES[(i + PAGES.length) % PAGES.length].id; const r = orig.call(this, i, ...a); applyTheme(); return r; })(page);
