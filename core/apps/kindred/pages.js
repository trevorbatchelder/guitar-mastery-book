/* ================================================================ Kindred's own pages: Voice, Breathe, Together
   In Trevor's order (24 Dec, kept 27 Dec): (1) the solo vocal exercises, (2) mantra, (3) breath and stillness, (4) harmony
   for two, (5) Create. No game (27 Dec: "build it without the interactive game element"). The exercises stand on the
   book's theory: every vocalise is named for what it is in the key (its degrees in solfège, the chord or scale it outlines,
   its widest leap), set in the singer's own range, and the theory engine builds new ones (any scale, chord or interval of
   the book, sung). The microphone follows the voice on a lane and counts the notes landed.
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
function kvWeek() {
  const all = kvDays(), out = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = kvDate(d), day = all[k];
    out.push({k, day: 'SMTWTFS'[d.getDay()], on: !!(day && (day.mins >= 2 || day.done.length)), mins: day ? day.mins : 0, today: i === 0}); }
  let streak = 0; for (let i = 0; i < 400; i++) { const d = new Date(); d.setDate(d.getDate() - i); const day = all[kvDate(d)]; if (day && (day.mins >= 2 || day.done.length)) streak++; else if (i) break; }
  return {days: out, mins: Math.round(out.reduce((a, d) => a + d.mins, 0)), streak};
}
function weekCard() {
  const w = kvWeek(), best = Object.values(kvDays()).flatMap(d => Object.values(d.scores || {})), avg = best.length ? Math.round(best.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, best.length)) : null;
  return h('div', {class: 'kv-card'}, h('h3', {}, 'This week'),
    h('div', {class: 'kv-week'}, w.days.map(d => h('span', {}, h('i', {class: (d.on ? 'on' : '') + (d.today ? ' today' : ''), title: `${d.k} · ${Math.round(d.mins)} min`}), d.day))),
    h('div', {class: 'kv-stat', style: 'margin-top:10px'}, h('div', {}, h('b', {}, String(w.mins)), h('small', {}, 'minutes')), h('div', {}, h('b', {}, String(w.streak)), h('small', {}, w.streak === 1 ? 'day running' : 'days running')),
      avg != null ? h('div', {}, h('b', {}, avg + '%'), h('small', {}, 'notes landed')) : null));
}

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

/* ---------------------------------------------------------------- the lane: target notes as bars, the voice as a line */
function laneView() {
  const narrow = innerWidth < 600, cv = h('canvas', {class: 'kv-lane', width: narrow ? 560 : 900, height: narrow ? 380 : 300, 'aria-label': 'pitch lane'});
  const L = {cv, rep: null, now: -1, trace: [], ex: null,
    draw() { const c = cv.getContext('2d'), W = cv.width, H = cv.height, css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim() || '#888';
      c.clearRect(0, 0, W, H); const rep = this.rep; if (!rep) return;
      const ms = rep.notes.map(n => n.m), lo = Math.min(...ms) - 3, hi = Math.max(...ms) + 3, t0 = rep.notes[0].at, t1 = rep.notes.at(-1).at + rep.notes.at(-1).dur;
      const X = t => 40 + (t - t0) / (t1 - t0) * (W - 60), Y = m => H - 20 - (m - lo) / (hi - lo) * (H - 40);
      c.font = '600 13px system-ui'; c.textAlign = 'right';
      for (let m = Math.ceil(lo); m <= hi; m++) { const tonic = ((m - rep.root) % 12 + 12) % 12 === 0; c.strokeStyle = col('--rule'); c.globalAlpha = tonic ? .9 : .35; c.lineWidth = tonic ? 1.6 : 1;
        c.beginPath(); c.moveTo(40, Y(m)); c.lineTo(W - 10, Y(m)); c.stroke(); c.globalAlpha = 1; if (tonic) { c.fillStyle = col('--mute'); c.fillText(kvName(m), 36, Y(m) + 4); } }
      c.textAlign = 'center';
      rep.notes.forEach((n, k) => { const x0 = X(n.at), x1 = Math.max(x0 + 14, X(n.at + n.dur) - 4), y = Y(n.m);
        c.fillStyle = n.hit === true ? col('--ok') : n.hit === false ? col('--rust') : k === this.now ? col('--gold') : col('--teal'); c.globalAlpha = n.hit === null && k !== this.now ? .55 : .9;
        c.beginPath(); c.roundRect ? c.roundRect(x0, y - 9, x1 - x0, 18, 9) : c.rect(x0, y - 9, x1 - x0, 18); c.fill(); c.globalAlpha = 1;
        c.fillStyle = col('--ink'); c.font = '700 13px system-ui'; c.fillText(kvSylOf(this.ex, n.i), (x0 + x1) / 2, y - 14); });
      if (this.trace.length) { c.strokeStyle = col('--ink'); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); let pen = false;
        for (const p of this.trace) { if (p.midi == null || p.t < t0 - .2 || p.t > t1 + .2) { pen = false; continue; }
          const want = rep.notes.reduce((b, n) => Math.abs(n.at + n.dur / 2 - p.t) < Math.abs(b.at + b.dur / 2 - p.t) ? n : b, rep.notes[0]).m, m = want + kvOff(p.midi, want);
          const x = X(p.t), y = Y(Math.max(lo, Math.min(hi, m))); if (pen) c.lineTo(x, y); else c.moveTo(x, y); pen = true; } c.stroke(); }
      if (this.head != null && this.head >= t0 && this.head <= t1) { c.strokeStyle = col('--gold'); c.lineWidth = 2; c.beginPath(); c.moveTo(X(this.head), 8); c.lineTo(X(this.head), H - 8); c.stroke(); }
    }};
  return L;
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

/* ---------------------------------------------------------------- how to do it: the first Kindred's coaching for each step */
function howCard(id, ex) {
  const c = DV.coach[id] || {}, x = ex || KV_EX[id] || KV_BR[id] || KV_DR[id] || {};
  return h('div', {class: 'kv-card kv-how'}, h('h3', {}, 'How'),
    c.intro ? h('p', {}, c.intro) : x.how ? h('p', {}, x.how[0].toUpperCase() + x.how.slice(1)) : null,
    c.steps ? h('ol', {}, c.steps.map(s => h('li', {}, s))) : null,
    c.feel ? h('p', {}, h('b', {}, 'Feels like: '), c.feel) : null,
    x.why ? h('p', {class: 'muted'}, h('b', {}, 'Why: '), x.why) : null,
    c.faults && c.faults.length ? h('details', {}, h('summary', {}, 'If it goes wrong'), c.faults.map(([f, fix]) => h('p', {}, h('b', {}, f + '. '), fix))) : null);
}

/* ---------------------------------------------------------------- a breath, on a ring that grows and empties with it */
function breathRing(br, {onDone = () => {}, mins = 0} = {}) {
  const wrap = h('div', {}), svg = h('div', {class: 'kv-ring-wrap'}), word = h('div', {class: 'kv-big'}, 'Ready'), sub = h('div', {class: 'kv-mid'}, `${br.rounds || 3} rounds`);
  const ring = r => `<svg class="kv-ring" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="none" stroke="var(--rule)" stroke-width="2"/><circle cx="100" cy="100" r="${r}" fill="var(--teal)" opacity=".22"/><circle cx="100" cy="100" r="${r}" fill="none" stroke="var(--teal)" stroke-width="3"/></svg>`;
  svg.innerHTML = ring(30); wrap.append(svg, word, sub);
  let timer = 0, alive = true;
  const grows = p => /in|low|fill|breathe(?! out)/i.test(p) && !/out|hiss|sigh|release|exhale/i.test(p), holds = p => /hold|pause|rest|still/i.test(p);
  wrap.start = () => { let round = 0, ph = 0, left = 0, r = 30; const rounds = mins ? 999 : (br.rounds || 3), t0 = Date.now();
    const tick = () => { if (!alive) return;
      if (left <= 0) { if (ph >= br.phases.length) { ph = 0; round++; } if (round >= rounds || (mins && Date.now() - t0 > mins * 60000)) { word.textContent = 'Done'; sub.textContent = ''; kvChime(); onDone(); return; }
        const [p, s] = br.phases[ph++]; word.textContent = p; left = s; wrap.cur = {p, s, from: r}; }
      const {p, s, from} = wrap.cur, f = 1 - (left - .1) / s; r = holds(p) ? from : grows(p) ? from + (88 - from) * Math.min(1, f) : from + (30 - from) * Math.min(1, f);
      svg.innerHTML = ring(r); sub.textContent = `${Math.ceil(left)} · round ${round + 1}${mins ? '' : ' of ' + rounds}`; left -= .1; timer = setTimeout(tick, 100); };
    tick(); };
  wrap.stop = () => { alive = false; clearTimeout(timer); };
  return wrap;
}

/* ================================================================ VOICE: today's session, in your range */
let KVS = null;   // the session running: {plan, i, left, paused, timer}
PAGES.push({id: 'practice', name: 'Practice', acc: 'var(--teal)', draw(v) {
  const ui = state('voice', {plan: 'daily', step: 0, mic: false, view: 'session', bk: 'scale', bw: 'Major Scale'});
  const save = () => keep('voice', ui), plan = kvPlan(ui.plan), r = kvRange(), known = !!kvSingers()[0].range, vt = kvVoiceType(r);
  ui.step = Math.min(ui.step, plan.steps.length - 1);
  const today = (kvDays()[kvDate()] || {steps: []}).steps;
  const built = ui.view === 'build' ? kvBuilt(ui.bk, ui.bw) : null;
  const stepId = built ? built.id : plan.steps[ui.step].id, kind = built ? 'sing' : kvStepKind(stepId), ex = built || kvExOf(stepId);
  const lane = laneView(), score = h('span', {class: 'kv-score'}), clock = h('span', {class: 'kv-clock'});
  const lastScore = (Object.values(kvDays()).reverse().find(d => d.scores && d.scores[stepId]) || {scores: {}}).scores[stepId];
  if (lastScore != null) score.textContent = `last ${lastScore}%`;

  // the head: the session, the range, the microphone
  const planDD = dropdown(`${plan.name} · ${Math.round(plan.total / 60)} min`, close => ddList(KV_PLANS.map(p => [p.id, p.name, `${Math.round(kvPlan(p.id).total / 60)} min · ${p.blurb || ''}`]), ui.plan,
    id => { close(); kvSessStop(); ui.plan = id; ui.step = 0; ui.view = 'session'; save(); redraw(); }), {cls: 'kv-plan'});
  const rangeBtn = h('button', {class: 'kv-btn', type: 'button', on: {click: openTuner}}, known ? `${kvName(r[0])}–${kvName(r[1])} · ${vt ? vt.name : ''}` : 'Find your range');
  const micBtn = h('button', {class: 'kv-btn' + (ui.mic ? ' on' : ''), type: 'button', 'aria-pressed': ui.mic ? 'true' : 'false', on: {click: () => { ui.mic = !ui.mic; save(); kvStopRun(); redraw(); }}}, ui.mic ? '🎙 Listening' : '🎙 Listen to me');
  const viewSeg = modeSeg('Practice', [['session', 'Today'], ['build', 'Build']], ui.view, x => { kvSessStop(); kvStopRun(); ui.view = x; save(); redraw(); });
  const head = h('div', {class: 'kv-head tools ddrow'}, viewSeg, ui.view === 'session' ? planDD : null, rangeBtn, micBtn);

  // the step on the stage
  const title = h('h1', {class: 'kv-title'}, kvStepName(stepId));
  const main = h('div', {class: 'kv-main'}, head, title);
  if (kind === 'sing' && ex) {
    const th = kvTheory(ex.semis), {start, climb} = kvStart(ex, r);
    main.append(h('div', {class: 'kv-theory', html: `<b>${th.sol}</b> · ${th.what}${th.leap ? ` · widest leap a ${th.leap}` : ''} · on <i>${ex.syl === 'solfège' ? 'the solfège' : '“' + (ex.syl || 'ah') + '”'}</i> · from ${kvName(start)}${climb ? `, up ${climb} half step${climb > 1 ? 's' : ''} and back` : ''}`}));
    lane.ex = ex; lane.rep = kvReps(ex, start, climb, .7).reps[0]; main.append(lane.cv); setTimeout(() => lane.draw(), 0);
  } else if (kind === 'breath') {
    const ringEl = breathRing(KV_BR[stepId], {onDone: () => kvSessNext()}); main.append(ringEl); main.ring = ringEl;
  } else {
    const d = KV_DR[stepId] || {}; main.append(h('div', {class: 'kv-card'}, h('p', {class: 'kv-mid', style: 'text-align:left;margin:0'}, d.why ? d.why[0].toUpperCase() + d.why.slice(1) : '')));
  }
  // what you press
  const playOne = () => { if (KVR) { kvStopRun(); playBtn.textContent = '▶ Sing it'; return; } playBtn.textContent = '■ Stop';
    kvRun(ex, lane, {bpm: M.bpm, mic: ui.mic, onScore: p => { score.textContent = `${p}% landed`; kvLog({step: stepId, secs: 30}); }, onStop: () => { playBtn.textContent = '▶ Sing it'; }}); };
  const playBtn = kind === 'sing' && ex ? h('button', {class: 'kv-btn go big', type: 'button', on: {click: playOne}}, '▶ Sing it') : null;
  const sessBtn = ui.view === 'session' ? h('button', {class: 'kv-btn big' + (KVS ? ' on' : ''), type: 'button', on: {click: () => KVS ? (kvSessStop(), redraw()) : kvSessStart(ui, main)}}, KVS ? '■ End session' : `Begin the ${plan.name.toLowerCase()} session`) : null;
  const nextBtn = ui.view === 'session' ? h('button', {class: 'kv-btn', type: 'button', on: {click: () => KVS ? kvSessNext() : (ui.step = (ui.step + 1) % plan.steps.length, save(), redraw())}}, 'Next ›') : null;
  main.append(h('div', {class: 'kv-row'}, sessBtn, playBtn, nextBtn, clock, score));
  if (kind === 'sing' && ui.mic) main.append(h('div', {class: 'kv-sing'}, 'Headphones help: without them the microphone hears the guide too.'));
  main.append(howCard(stepId, ex));

  // the rail: today's steps, the week, the builder
  const rail = h('div', {class: 'kv-rail'});
  if (ui.view === 'session') rail.append(h('div', {class: 'kv-card'}, h('h3', {}, `Today · ${plan.name}`), h('ol', {class: 'kv-steps'}, plan.steps.map((s, i) =>
    h('li', {class: today.includes(s.id) ? 'done' : ''}, h('button', {type: 'button', class: i === ui.step ? 'now' : '', on: {click: () => { if (KVS) return; ui.step = i; save(); redraw(); }}},
      h('span', {class: 'dot'}), h('span', {}, kvStepName(s.id), s.id.startsWith('b:') ? h('small', {style: 'margin-left:6px'}, 'theory') : null), h('small', {}, kvClock(s.secs))))))));
  else {
    const kinds = [['scale', 'Scale'], ['chord', 'Arpeggio'], ['interval', 'Interval']];
    rail.append(h('div', {class: 'kv-card'}, h('h3', {}, 'Build from the theory'),
      h('div', {class: 'kv-row'}, chipRow(kinds, ui.bk, k => { ui.bk = k; ui.bw = KV_BUILD[k][k === 'scale' ? 3 : 0][0]; save(); redraw(); })),
      h('div', {class: 'kv-list', style: 'margin-top:8px'}, KV_BUILD[ui.bk].map(([w, nm]) => h('button', {type: 'button', class: String(w) === String(ui.bw) ? 'on' : '', on: {click: () => { ui.bw = w; save(); redraw(); }}},
        h('b', {}, nm), h('small', {}, kvTheory(kvBuilt(ui.bk, w).semis).sol))))));
  }
  rail.append(weekCard());
  v.append(h('div', {class: 'kv'}, main, rail));
  if (kind === 'sing' && ex) setFocus({label: 'Sing: ' + ex.name, play: (bpm, onStop) => kvRun(ex, lane, {bpm, mic: ui.mic, onScore: p => { score.textContent = `${p}% landed`; }, onStop})});
  if (KVS) kvSessShow(main, clock);
}});
// the session: each step for its time, the vocalise looping under it, then the next; Hands-free in all but name
function kvSessStart(ui, main) { KVS = {plan: ui.plan, left: kvPlan(ui.plan).steps[ui.step].secs, timer: 0, ui}; kvSessGo(); }
function kvSessGo() {
  if (!KVS) return; const ui = KVS.ui, plan = kvPlan(ui.plan), s = plan.steps[ui.step]; KVS.left = s.secs; KVS.moving = false; keep('voice', ui); redraw();
}
function kvSessShow(main, clock) {
  const ui = KVS.ui, plan = kvPlan(ui.plan), s = plan.steps[ui.step], ex = kvExOf(s.id), kind = kvStepKind(s.id);
  clearInterval(KVS.timer);
  if (kind === 'sing' && ex) { const lane = laneView(); const old = main.querySelector('canvas'); if (old) old.replaceWith(lane.cv);
    kvRun(ex, lane, {bpm: M.bpm, loop: true, mic: ui.mic}); }
  if (kind === 'breath' && main.ring) main.ring.start();
  const t0 = Date.now(), len = KVS.left;
  const tick = () => { if (!KVS) return; KVS.left = len - (Date.now() - t0) / 1000; clock.textContent = kvClock(Math.ceil(KVS.left)); if (KVS.left <= 0) kvSessNext(); };
  tick(); KVS.timer = setInterval(tick, 250);
}
function kvSessNext() {
  if (!KVS || KVS.moving) return; KVS.moving = true; const ui = KVS.ui, plan = kvPlan(ui.plan), s = plan.steps[ui.step];
  clearInterval(KVS.timer); kvStopRun(); kvLog({step: s.id, secs: Math.max(0, s.secs - Math.max(0, KVS.left))}); kvChime();
  if (ui.step >= plan.steps.length - 1) { kvLog({done: ui.plan}); KVS = null; ui.step = 0; keep('voice', ui); redraw(); toast(`The ${plan.name.toLowerCase()} session is done.`); return; }
  ui.step++; setTimeout(kvSessGo, 1200);
}
function kvSessStop() { if (!KVS) return; clearInterval(KVS.timer); kvStopRun(); KVS = null; }

/* ================================================================ BREATHE: mantra, breath, sitting */
let KVB = null;   // what Breathe runs now: {stop()}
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
function kvBreatheStop() { if (KVB) { KVB.stop(); KVB = null; } kvDroneStop(); }
PAGES.push({id: 'chant', name: 'Chant', acc: 'var(--gold)', draw(v) {
  const ui = state('breathe', {mode: 'kirtan', kir: 'shiva', chant: 'om', br: 'calm', sit: 'sit', mins: 10});
  const save = () => keep('breathe', ui), going = !!KVB;
  const seg = modeSeg('Chant', [['kirtan', 'Kirtan'], ['mantra', 'Mantra'], ['breath', 'Breath'], ['sit', 'Sit']], ui.mode, x => { kvBreatheStop(); ui.mode = x; save(); redraw(); });
  const minsDD = dropdown(`${ui.mins} min`, close => ddList([3, 5, 10, 15, 20].map(m => [m, `${m} minutes`]), ui.mins, m => { close(); ui.mins = +m; save(); redraw(); }));
  const main = h('div', {class: 'kv-main'}), rail = h('div', {class: 'kv-rail'});
  main.append(h('div', {class: 'kv-head tools ddrow'}, seg, ui.mode !== 'breath' ? minsDD : null));
  const daysOf = id => Object.values(kvDays()).filter(d => d.done.includes(id)).length;
  if (ui.mode === 'kirtan') {
    const K = KV_KIRTAN.find(k => k.id === ui.kir) || KV_KIRTAN[0], root = kvRange()[0] + 3;
    const who = h('div', {class: 'kv-mid', style: 'font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:13px'}, 'Ready');
    const words = h('div', {class: 'kv-big', style: 'font-size:38px'}, K.lines[0].map(x => x[0]).join(' '));
    const clock = h('div', {class: 'kv-clock', style: 'text-align:center'}, kvClock(ui.mins * 60)), tempo = h('div', {class: 'kv-mid'}, '');
    const ring = h('div', {html: `<svg class="kv-ring" viewBox="0 0 200 200" aria-hidden="true" style="width:min(240px,60vw)"><circle cx="100" cy="100" r="80" fill="none" stroke="var(--gold)" stroke-width="2" opacity=".5"/><circle cx="82" cy="100" r="42" fill="var(--gold)" opacity=".8"/><circle cx="118" cy="100" r="42" fill="var(--teal)" opacity=".7"/></svg>`});
    main.append(h('h1', {class: 'kv-title'}, K.name), ring, who, words, tempo, clock);
    const go = h('button', {class: 'kv-btn go big', type: 'button', on: {click: () => { if (KVB) { kvBreatheStop(); redraw(); return; }
      kvDrone(root); const total = ui.mins * 60, t0 = Date.now(); let alive = true, round = 0;
      const lineLen = L => L.reduce((a, x) => a + x[2], 0);
      const runRound = () => { if (!alive) return; const el = (Date.now() - t0) / 1000, left = total - el;
        if (left <= 0) { kvBreatheStop(); kvChime(); kvLog({done: 'kirtan:' + K.id, secs: total}); go.textContent = 'Begin'; who.textContent = 'Rest in the quiet'; words.textContent = ''; return; }
        const last = left < 75, bpm = last ? 66 : Math.min(132, 66 + round * 8), b = 60 / bpm; tempo.textContent = `♩ ${bpm}${last ? ' · the last time, slow' : round ? ' · quickening' : ''}`;
        const ctx = audio(); let t = ctx.currentTime + .15, ms = 0; const ui2 = [];
        K.lines.forEach(L => { const len = lineLen(L) * b;
          ui2.push([ms, 'Call', L]); kvChord([root - 12, root - 5, root + 4], t, .18);
          let tt = t; L.forEach(([syl, st, bt]) => { singTone(root + KV_MAJ[((st % 7) + 7) % 7] + 12 * Math.floor(st / 7), tt, bt * b * .95, {gain: .24}); tt += bt * b; });
          t += len; ms += len * 1000; ui2.push([ms, 'You answer', L]); kvChord([root - 12, root - 5, root + 4], t, .14); t += len + b; ms += (len + b) * 1000; });
        ui2.forEach(([at, w, L]) => timers.push(setTimeout(() => { if (!alive) return; who.textContent = w; who.style.color = w === 'Call' ? 'var(--gold)' : 'var(--teal)'; words.textContent = L.map(x => x[0]).join(' '); }, at)));
        timers.push(setTimeout(() => { round++; runRound(); }, ms));
      };
      const timers = [], tick = setInterval(() => { clock.textContent = kvClock(Math.max(0, Math.ceil(total - (Date.now() - t0) / 1000))); }, 250);
      runRound(); KVB = {stop() { alive = false; timers.forEach(clearTimeout); clearInterval(tick); }}; go.textContent = '■ Stop'; }}}, going ? '■ Stop' : 'Begin');
    main.append(h('div', {class: 'kv-row', style: 'justify-content:center'}, go));
    rail.append(h('div', {class: 'kv-card'}, h('h3', {}, 'Kirtan'), h('div', {class: 'kv-list'}, KV_KIRTAN.map(k => h('button', {type: 'button', class: k.id === K.id ? 'on' : '', on: {click: () => { kvBreatheStop(); ui.kir = k.id; save(); redraw(); }}},
      h('b', {}, k.name), h('small', {}, `${k.lines.length} line${k.lines.length > 1 ? 's' : ''}${daysOf('kirtan:' + k.id) ? ` · ${daysOf('kirtan:' + k.id)} day${daysOf('kirtan:' + k.id) > 1 ? 's' : ''}` : ''}`))))),
      h('div', {class: 'kv-card kv-how'}, h('h3', {}, 'How'), h('p', {}, 'Kirtan is call and response. The book leads a line over the drone; you sing it back in the space after, the same words, the same tune. Let the answers get fuller as the rounds quicken.'),
        h('p', {}, 'Don’t chase the words: let the sound carry you. When it slows for the last time, let it settle, and sit in the quiet after.'),
        h('p', {class: 'muted'}, 'Sing it with others and everyone answers together.')));
  } else if (ui.mode === 'mantra') {
    const ch = DV.chants.find(c => c.id === ui.chant) || DV.chants[0], root = kvRange()[0] + 3;
    const word = h('div', {class: 'kv-big'}, ch.syl[0]), sub = h('div', {class: 'kv-mid'}, `on ${kvName(root)}, over the drone`), clock = h('div', {class: 'kv-clock', style: 'text-align:center'}, kvClock(ui.mins * 60));
    const ring = h('div', {html: `<svg class="kv-ring" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="none" stroke="var(--gold)" stroke-width="2" opacity=".5"/><circle cx="85" cy="100" r="42" fill="var(--gold)" opacity=".8"/><circle cx="115" cy="100" r="42" fill="var(--teal)" opacity=".7"/></svg>`});
    main.append(h('h1', {class: 'kv-title'}, ch.name), ring, word, sub, clock);
    const go = h('button', {class: 'kv-btn go big', type: 'button', on: {click: () => { if (KVB) { kvBreatheStop(); redraw(); return; }
      kvDrone(root); const t0 = Date.now(); let k = -1;
      const step = () => { const el = (Date.now() - t0) / 1000, left = ui.mins * 60 - el; clock.textContent = kvClock(Math.ceil(left));
        const j = Math.floor(el / 12) % ch.syl.length; if (j !== k) { k = j; word.textContent = ch.syl[j]; const m = root + (ch.degrees[j] || 0); sub.textContent = `${kvName(m)} · ${kvSol(ch.degrees[j] || 0)}`; singTone(m, audio().currentTime + .05, 2.2, {gain: .12}); }
        if (left <= 0) { kvBreatheStop(); kvChime(); kvLog({done: 'chant:' + ch.id, secs: ui.mins * 60}); go.textContent = 'Begin'; toast('Done. Sit a moment before you get up.'); } };
      const tm = setInterval(step, 250); step(); KVB = {stop() { clearInterval(tm); }}; go.textContent = '■ Stop'; }}}, going ? '■ Stop' : 'Begin');
    main.append(h('div', {class: 'kv-row', style: 'justify-content:center'}, go));
    rail.append(h('div', {class: 'kv-card'}, h('h3', {}, 'The path'), h('div', {class: 'kv-list'}, DV.chants.map((c, i) => h('button', {type: 'button', class: c.id === ch.id ? 'on' : '', on: {click: () => { kvBreatheStop(); ui.chant = c.id; save(); redraw(); }}},
      h('b', {}, `${i + 1}. ${c.name}`), h('small', {}, `${c.syl.join(' · ')}${daysOf('chant:' + c.id) ? ` · ${daysOf('chant:' + c.id)} day${daysOf('chant:' + c.id) > 1 ? 's' : ''}` : ''}`))))),
      h('div', {class: 'kv-card kv-how'}, h('h3', {}, 'How'), h('p', {}, 'Sit tall and let the drone settle first. Breathe low, then sing each syllable on the note the guide gives, long and easy, and let it fade into the drone. Each one lasts about twelve seconds: two or three breaths.'),
        h('p', {class: 'muted'}, 'Stay with one stage for a few mornings before the next. Headphones keep it quiet for the house.')));
  } else if (ui.mode === 'breath') {
    const list = DV.breath, br = list.find(b => b.id === ui.br) || list[0];
    main.append(h('h1', {class: 'kv-title'}, br.name), h('div', {class: 'kv-theory'}, br.phases.map(([p, s]) => `${p} ${s}s`).join(' · ') + ` · ${br.rounds || 3} rounds`));
    const ringEl = breathRing(br, {onDone: () => { KVB = null; kvLog({done: 'breath:' + br.id, secs: br.phases.reduce((a, p) => a + p[1], 0) * (br.rounds || 3)}); go.textContent = 'Begin'; }}); main.append(ringEl);
    const go = h('button', {class: 'kv-btn go big', type: 'button', on: {click: () => { if (KVB) { kvBreatheStop(); redraw(); return; } ringEl.start(); KVB = {stop: () => ringEl.stop()}; go.textContent = '■ Stop'; }}}, 'Begin');
    main.append(h('div', {class: 'kv-row', style: 'justify-content:center'}, go));
    const calm = list.filter(b => ['calm', 'box', 'sigh'].includes(b.id)), support = list.filter(b => !calm.includes(b));
    rail.append(h('div', {class: 'kv-card'}, h('h3', {}, 'To calm'), h('div', {class: 'kv-list'}, calm.map(b => h('button', {type: 'button', class: b.id === br.id ? 'on' : '', on: {click: () => { kvBreatheStop(); ui.br = b.id; save(); redraw(); }}}, h('b', {}, b.name), h('small', {}, b.phases.map(p => p[1]).join('–')))))),
      h('div', {class: 'kv-card'}, h('h3', {}, 'For singing'), h('div', {class: 'kv-list'}, support.map(b => h('button', {type: 'button', class: b.id === br.id ? 'on' : '', on: {click: () => { kvBreatheStop(); ui.br = b.id; save(); redraw(); }}}, h('b', {}, b.name), h('small', {}, b.phases.map(p => p[1]).join('–')))))),
      howCard(br.id, br));
  } else {
    const sits = DV.drills.filter(d => ['sit', 'scan', 'still'].includes(d.id)), d = sits.find(x => x.id === ui.sit) || sits[0], c = DV.coach[d.id] || {}, lines = c.steps || [d.how || ''];
    const word = h('div', {class: 'kv-mid', style: 'font-size:22px;min-height:3em;max-width:34ch;margin:0 auto;line-height:1.35'}, c.intro || d.why || ''), clock = h('div', {class: 'kv-clock', style: 'text-align:center'}, kvClock(ui.mins * 60));
    const ring = h('div', {html: `<svg class="kv-ring" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="70" fill="var(--teal)" opacity=".15"/><circle cx="100" cy="100" r="70" fill="none" stroke="var(--teal)" stroke-width="2"/></svg>`});
    const droneBtn = h('button', {class: 'kv-btn' + (ui.drone ? ' on' : ''), type: 'button', on: {click: () => { ui.drone = !ui.drone; save(); redraw(); }}}, ui.drone ? 'Drone on' : 'Drone off');
    main.append(h('h1', {class: 'kv-title'}, d.name), ring, word, clock);
    const go = h('button', {class: 'kv-btn go big', type: 'button', on: {click: () => { if (KVB) { kvBreatheStop(); redraw(); return; }
      if (ui.drone) kvDrone(kvRange()[0] + 3); const t0 = Date.now(), per = ui.mins * 60 / Math.max(1, lines.length); let k = -1;
      const step = () => { const el = (Date.now() - t0) / 1000, left = ui.mins * 60 - el; clock.textContent = kvClock(Math.ceil(left)); const j = Math.min(lines.length - 1, Math.floor(el / per)); if (j !== k) { k = j; word.textContent = lines[j]; }
        if (left <= 0) { kvBreatheStop(); kvChime(); kvLog({done: 'sit:' + d.id, secs: ui.mins * 60}); go.textContent = 'Begin'; word.textContent = 'Done.'; } };
      const tm = setInterval(step, 250); step(); KVB = {stop() { clearInterval(tm); }}; go.textContent = '■ Stop'; }}}, going ? '■ Stop' : 'Begin');
    main.append(h('div', {class: 'kv-row', style: 'justify-content:center'}, go, droneBtn));
    rail.append(h('div', {class: 'kv-card'}, h('h3', {}, 'Sit'), h('div', {class: 'kv-list'}, sits.map(x => h('button', {type: 'button', class: x.id === d.id ? 'on' : '', on: {click: () => { kvBreatheStop(); ui.sit = x.id; save(); redraw(); }}}, h('b', {}, x.name), h('small', {}, (DV.coach[x.id] || {}).cue || ''))))), howCard(d.id, d));
  }
  rail.append(weekCard());
  v.append(h('div', {class: 'kv'}, main, rail));
}});

/* ================================================================ TOGETHER: a song for two voices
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
PAGES.push({id: 'harmony', name: 'Harmony', acc: 'var(--rust)', draw(v) {
  const ui = state('together', {piece: 'song-amazing-grace', harm: 'above', step: 'tune', phrase: 0, verse: 0, swap: false, key: null});
  const save = () => keep('together', ui), p = KV_PIECES.find(x => x.id === ui.piece) || KV_PIECES[0], P = kvParts(p, ui.harm);
  const S = kvSingers(), [A1, B1] = ui.swap ? [S[1], S[0]] : [S[0], S[1]], rA = A1.range || KV_DEFAULT, rB = B1.range || (A1.range ? [A1.range[0] + 5, A1.range[1] + 5] : [55, 74]);
  const homePc = pcof(p.key), fit = kvFit(P, rA, rB, homePc), key = ui.key != null ? ui.key : fit.k;
  const fitK = ui.key != null ? kvFit(P, rA, rB, key) : fit, dK = key - fitK.k;
  const tuneT = (ui.key != null ? (kvFitKey(P, rA, rB, key).tuneT) : fit.tuneT), harmT = (ui.key != null ? kvFitKey(P, rA, rB, key).harmT : fit.harmT);
  const keyName = SH[key] + (p.mode === 'minor' ? ' minor' : ' major');
  const phrases = p.phrases && p.phrases.length ? p.phrases : [0], ph = ui.phrase;
  const range = ph < 0 ? [0, P.notes.length] : [phrases[ph], phrases[ph + 1] ?? P.notes.length];
  const verse = ui.verse && p.verses && p.verses[ui.verse - 1] ? p.verses[ui.verse - 1] : null;
  let vi = 0; const sylOf = P.notes.map(n => n.tune == null ? '' : verse ? (verse[vi++] || '') : n.syl);
  const seen = P.notes.slice(range[0], range[1]);

  // the head
  const shelf = dropdown(p.title, close => ddGroups([['Lines to learn on', KV_PIECES.filter(x => x.kind === 'line').map(x => [x.id, x.title])], ['Songs', KV_PIECES.filter(x => x.kind !== 'line').map(x => [x.id, x.title])]], p.id,
    id => { close(); kvTogStop(); Object.assign(ui, {piece: id, phrase: 0, verse: 0, key: null}); save(); redraw(); }), {cls: 'kv-plan'});
  if (ui.harm === 'chord') ui.harm = 'tenor';
  const harmDD = dropdown(kvHarm(ui.harm)[1], close => ddGroups(KV_HARM_GROUPS.map(([g, ids]) => [g, ids.map(id => [id, kvHarm(id)[1], kvHarm(id)[2]])]), ui.harm, x => { close(); kvTogStop(); ui.harm = x; save(); redraw(); }));
  const keyDD = dropdown(`Key ${keyName}`, close => ddList(SH.map((n, i) => [i, n + (p.mode === 'minor' ? ' minor' : ' major'), i === fit.k ? 'fits you both' : i === homePc ? 'as written' : '']), key,
    x => { close(); kvTogStop(); ui.key = +x === fit.k ? null : +x; save(); redraw(); }));
  const stepSeg = modeSeg('Step', [['tune', 'Tune'], ['harm', 'Harmony'], ['hold', 'Hold'], ['alone', 'Alone']], ui.step, x => { kvTogStop(); ui.step = x; save(); redraw(); });
  const singersBtn = h('button', {class: 'kv-btn', type: 'button', on: {click: kvSingersSheet}}, `${A1.name} & ${B1.name}`);
  const swapBtn = h('button', {class: 'kv-btn', type: 'button', on: {click: () => { kvTogStop(); ui.swap = !ui.swap; save(); redraw(); }}}, '⇅ Swap');
  const main = h('div', {class: 'kv-main'}, h('div', {class: 'kv-head tools ddrow'}, shelf, harmDD, keyDD), h('div', {class: 'kv-head'}, stepSeg, singersBtn, swapBtn));
  const STEP_SAY = {tune: `The book sings the tune; ${B1.name} listens to it.`, harm: `The book sings the harmony alone, for ${B1.name} to learn.`, hold: 'Both parts, softly: each of you holds your own.', alone: 'Chords only: the two of you sing.'};
  main.append(h('h1', {class: 'kv-title'}, p.title), h('div', {class: 'kv-theory', html: `<b>${keyName}</b> · tune: ${A1.name} · harmony (${kvHarm(ui.harm)[1].toLowerCase()}): ${B1.name} · ${STEP_SAY[ui.step]}`}));

  // the picture: both parts on a pitch grid, the words under, the chords over
  const pic = h('div', {class: 'kv-card', style: 'overflow-x:auto;padding:8px'});
  const drawPic = lit => {
    const tm = seen.map(n => n.tune == null ? null : tuneT + n.tune), hm = seen.map(n => n.harm == null ? null : harmT + n.harm), all = [...tm, ...hm].filter(x => x != null);
    const lo = Math.min(...all) - 1, hi = Math.max(...all) + 1, dx = 46, W = 30 + seen.length * dx, H = 40 + (hi - lo) * 9 + 40, y = m => 30 + (hi - m) * 9;
    const o = [`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="${NS}" role="img" aria-label="the two parts">`];
    for (let m = lo; m <= hi; m++) if (((m - key) % 12 + 12) % 12 === 0) o.push(`<line x1="20" x2="${W}" y1="${y(m)}" y2="${y(m)}" stroke="var(--rule)" stroke-width="1.4"/><text x="16" y="${y(m) + 4}" font-size="10" text-anchor="end" fill="var(--mute)">${kvName(m)}</text>`);
    let lastCh = null; seen.forEach((n, j) => { const x = 30 + j * dx + dx / 2, c = P.chords.filter(c => c.at <= n.at + 1e-6).at(-1);
      if (j + range[0] === lit) o.push(`<rect x="${x - dx / 2}" y="2" width="${dx}" height="${H - 4}" rx="6" fill="var(--gold)" fill-opacity=".25"/>`);
      if (c && c !== lastCh && !(lastCh && lastCh.name === c.name && String(lastCh.semis) === String(c.semis))) { lastCh = c; const r0 = (key + c.semis[0]) % 12, third = ((c.semis[1] - c.semis[0]) % 12 + 12) % 12, sev = c.semis[3] != null ? (((c.semis[3] - c.semis[0]) % 12 + 12) % 12 === 10 ? '7' : 'maj7') : '';
        const nm = SH[r0] + (third === 3 ? (c.semis[2] != null && ((c.semis[2] - c.semis[0]) % 12 + 12) % 12 === 6 ? '°' : 'm') : '') + (sev === '7' && third === 3 ? '7' : sev);
        o.push(`<text x="${x - dx / 2 + 2}" y="14" font-size="13" font-weight="800" fill="var(--teal)">${nm}<tspan font-size="10" font-weight="600" fill="var(--mute)"> ${c.name}</tspan></text>`); }
      const dot = (m, col, faint) => m == null ? '' : `<circle cx="${x}" cy="${y(m)}" r="7" fill="${col}" opacity="${faint ? .3 : .9}"/>`;
      const showT = ui.step !== 'harm', showH = true;
      o.push(dot(hm[j], 'var(--rust)', ui.step === 'tune'), showT ? dot(tm[j], 'var(--teal)', ui.step === 'harm') : '');
      o.push(`<text x="${x}" y="${H - 10}" font-size="12" text-anchor="middle" fill="var(--ink)">${sylOf[j + range[0]] === '_' ? '' : sylOf[j + range[0]]}</text>`); });
    o.push('</svg>'); pic.innerHTML = o.join('') + `<div class="kv-row" style="gap:14px;font-size:13px;font-weight:700;padding:4px 6px"><span style="color:var(--teal)">● tune · ${A1.name}</span><span style="color:var(--rust)">● harmony · ${B1.name}</span></div>`; };
  drawPic(-1); main.append(pic);
  // the phrase and the verse
  const phDD = dropdown(ph < 0 ? 'Whole song' : `Phrase ${ph + 1} of ${phrases.length}`, close => ddList([[-1, 'Whole song'], ...phrases.map((_, i) => [i, `Phrase ${i + 1}`])], ph, x => { close(); kvTogStop(); ui.phrase = +x; save(); redraw(); }));
  const vDD = p.verses && p.verses.length ? dropdown(`Verse ${ui.verse + 1}`, close => ddList([0, ...p.verses.map((_, i) => i + 1)].map(i => [i, `Verse ${i + 1}`]), ui.verse, x => { close(); ui.verse = +x; save(); redraw(); })) : null;
  const play = (bpm, onStop = () => {}) => kvTogPlay(p, P, range, {tuneT, harmT, key, step: ui.step, bpm: bpm || p.bpm, onNote: drawPic, onStop});
  const go = h('button', {class: 'kv-btn go big', type: 'button', on: {click: () => { if (KVT) { kvTogStop(); go.textContent = '▶ Play'; return; } go.textContent = '■ Stop'; play(M.bpm, () => { go.textContent = '▶ Play'; }); }}}, '▶ Play');
  main.append(h('div', {class: 'kv-row ddrow'}, go, phDD, vDD, h('span', {class: 'kv-sing'}, fitK.spill > 2 ? 'A stretch for one of you in this key: try another, or Swap.' : '')));
  setFocus({label: 'Sing: ' + p.title, play: (bpm, onStop) => play(bpm, onStop)});

  // the rail: how harmony works here
  const ivWord = (() => { const ds = P.notes.filter(n => n.tune != null && n.harm != null).map(n => n.harm - n.tune); const c = {}; ds.forEach(d => c[d] = (c[d] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([d]) => KV_IV[Math.abs(+d) % 20] + (+d < 0 ? ' below' : ' above')).join(', '); })();
  const rail = h('div', {class: 'kv-rail'},
    h('div', {class: 'kv-card kv-how'}, h('h3', {}, kvHarm(ui.harm)[1]), h('p', {}, kvHarm(ui.harm)[2][0].toUpperCase() + kvHarm(ui.harm)[2].slice(1) + '.'), h('p', {}, `Each note is ${kvHarm(ui.harm)[3]}. Here that makes mostly a ${ivWord}.`),
      h('p', {}, 'Learn it in order: Tune, then Harmony alone, then Hold (both, softly), then Alone with only the chords. Loop one phrase until it sits.')),
    h('div', {class: 'kv-card'}, h('h3', {}, 'Ranges'), h('p', {style: 'margin:0;line-height:1.5'}, `${A1.name}: ${A1.range ? kvName(A1.range[0]) + '–' + kvName(A1.range[1]) : 'not found yet'}`, h('br'), `${B1.name}: ${B1.range ? kvName(B1.range[0]) + '–' + kvName(B1.range[1]) : 'not found yet'}`),
      h('button', {class: 'kv-btn', type: 'button', style: 'margin-top:8px', on: {click: kvSingersSheet}}, 'Singers & ranges')),
    p.source ? h('div', {class: 'kv-card'}, h('h3', {}, 'Source'), h('p', {class: 'muted', style: 'margin:0;font-size:13px;overflow-wrap:anywhere'}, p.source)) : null);
  v.append(h('div', {class: 'kv'}, main, rail));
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
// leaving a page stops what it started
page = (orig => function (...a) { kvSessStop(); kvStopRun(); kvBreatheStop(); kvTogStop(); return orig.apply(this, a); })(page);
