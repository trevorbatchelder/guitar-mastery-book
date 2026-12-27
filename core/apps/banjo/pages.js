/* The banjo's own page, Right Hand (Rolls · Clawhammer · Licks & tunes), and what it changes in the shared ones. A pattern is
   D.hand's: steps of {n: [[string, fret, finger]…], m}, on an eighth-note grid, checked in gen-data.mjs. A null fret is the
   chord's own (a pattern played over any chord); the 5th string is always the open drone. */

/* ---------------- no game: its page goes, and with it every link that led there */
PAGES.splice(PAGES.findIndex(p => p.id === 'game'), 1);
for (const [k, g] of Object.entries(CONCEPT_GOTO)) if (g[0] !== 'page' || g[1] === 'game' || !CMAP[k]) delete CONCEPT_GOTO[k];
for (const k in TERM_MAP) if (!CMAP[TERM_MAP[k]]) delete TERM_MAP[k];   // the shared aliases of terms this book does not have
PAGES.forEach(p => { p.acc = {chords: 'var(--navy)', scales: 'var(--teal)', righthand: 'var(--rust)', create: 'var(--plum)', learn: 'var(--navy)'}[p.id] || p.acc; });
Transcribe.STYLES.forEach(s => { if (s[0] === 'finger') s[1] = 'Picked'; if (s[0] === 'chords') s[1] = 'Chords'; });
if (store.get('pg.scales2', null) === null) keep('scales2', {scale: 'Major Pentatonic', k: 7, shape: 1, label: 'fin', view: 'one', step: 0});   // Scales opens in G

/* ---------------- a pattern: the chord under it, and how it sounds */
const BJ_COL = {T: 'var(--rust)', I: 'var(--navy)', M: 'var(--teal)', B: 'var(--teal)'};
const BJ_MODES = [['roll', 'Rolls'], ['claw', 'Clawhammer'], ['play', 'Licks & tunes']];
const bjGrips = P => P.closed ? D.closed : D.grips;
function bjPattern(mode, set, pat, chord = 'G') {   // the pattern with every fret filled in, and the grip held at each step
  const S = D.hand[mode][set] || D.hand[mode][0], P = S.patterns[pat] || S.patterns[0], G2 = bjGrips(P);
  const c0 = P.over ? (G2[chord] || G2.G) : D.grips[P.chord || 'G'], held = [];
  if (P.chords) P.chords.forEach(([n, len]) => { for (let i = 0; i < len; i++) held.push(D.grips[n]); }); else P.steps.forEach(() => held.push(c0));
  const steps = P.steps.map((s, i) => ({...s, n: s.n.map(([st, f, r]) => [st, f == null ? held[i].frets[st] : f, r])}));
  return {S, P, steps, held, chord: c0, si: D.hand[mode].indexOf(S), pi: S.patterns.indexOf(P)};
}
const BJ_GAIN = {T: .42, I: .36, M: .37, B: .27, '': .23};
function bjSound(st, t, claw = false) { st.n.forEach(([s, f, r], k) => playMidi(midiAt(s, f), t + (r === 'B' ? k * .011 : 0), {kind: st.chop ? 'mute' : 'ring', gain: st.chop ? .4 : claw && r === 'M' ? .43 : BJ_GAIN[r], string: s})); }

/* ---------------- the tab: five lines, the 1st string on top, the short 5th at the foot; the finger under each note */
function bjTab({P, steps, held}, width, {max = 60, onStep = null} = {}) {
  const bar = P.grid.bar, bars = steps.length / bar, L = 22, R = 12, avail = Math.max(250, width) - L - R;
  const fits = Math.min(bars, Math.floor(avail / (bar * 29)) || 1), per = fits >= 4 ? 4 : fits >= 2 ? 2 : 1, dx = Math.min(max, avail / (bar * per)), dy = 17, chords = !!P.chords;
  const T = chords ? 46 : 24, rowH = T + dy * 4 + 36, rows = Math.ceil(bars / per), W = L + dx * bar * per + R, o = [`<svg viewBox="0 0 ${W} ${rows * rowH}" width="${W}" height="${rows * rowH}" xmlns="${NS}" role="img" aria-label="tab of ${P.name}">`];
  const X = i => L + (i % (bar * per) + .5) * dx, Y0 = i => Math.floor(i / (bar * per)) * rowH + T, Y = (i, s) => Y0(i) + (NC - 1 - s) * dy;
  for (let r = 0; r < rows; r++) { const n = Math.min(per, bars - r * per), y = r * rowH + T, x1 = L + n * bar * dx;
    for (let s = 0; s < NC; s++) o.push(`<line x1="${L}" x2="${x1}" y1="${y + s * dy}" y2="${y + s * dy}" stroke="var(--wire)" stroke-width="${s === 4 ? 1 : 1.4}"/>`);
    for (let b = 0; b <= n; b++) o.push(`<line x1="${L + b * bar * dx}" x2="${L + b * bar * dx}" y1="${y}" y2="${y + 4 * dy}" stroke="var(--ink2)" stroke-width="${b && b < n ? 1.2 : 1.8}"/>`);
    o.push(`<text class="m" x="4" y="${y + 4}">1</text><text class="m" x="4" y="${y + 4 * dy + 4}">5</text>`); }
  steps.forEach((st, i) => { const x = X(i), y0 = Y0(i), beat = i % P.grid.per === 0;
    o.push(`<g data-i="${i}"><rect class="lt" x="${x - dx / 2 + 1}" y="${y0 - 10}" width="${dx - 2}" height="${dy * 4 + 34}" rx="5" fill="transparent"/><text class="c${beat ? ' b' : ''}" x="${x}" y="${y0 - 13}" text-anchor="middle">${P.say[i]}</text>`);
    if (chords && (!i || held[i] !== held[i - 1])) o.push(`<text class="ch" x="${x - dx / 2 + 4}" y="${y0 - 31}">${held[i].name}</text>`);
    if (st.m && i) { const a = X(i - 1), y = Y(i, st.n[0][0]) - 9; o.push(`<path d="M${a + 3} ${y}Q${(a + x) / 2} ${y - 5} ${x - 3} ${y}" fill="none" stroke="var(--ink2)" stroke-width="1.5"/>`); }
    st.n.forEach(([s, f]) => { const w = String(f).length > 1 ? 21 : 14; o.push(`<rect x="${x - w / 2}" y="${Y(i, s) - 8.5}" width="${w}" height="17" rx="3" fill="var(--bg)"/><text class="f" x="${x}" y="${Y(i, s) + 5.5}" text-anchor="middle">${st.chop ? '×' : f}</text>`); });
    const rs = [...new Set(st.n.map(q => q[2]).filter(Boolean))], tag = rs.length > 1 ? rs.join('') : rs[0] || (st.m ? {h: 'h', p: 'p', '/': 'sl'}[st.m] : '');
    if (tag) o.push(`<text class="r" x="${x}" y="${y0 + 4 * dy + 24}" text-anchor="middle" font-size="${tag.length > 2 ? 12 : 15}" fill="${rs.length === 1 ? BJ_COL[rs[0]] : 'var(--ink2)'}">${tag}</text>`);
    o.push('</g>'); });
  const box = h('div', {class: 'bjt', html: o.join('') + '</svg>'}), gs = $$('g[data-i]', box); let on = -1;
  if (onStep) gs.forEach((g, i) => g.addEventListener('click', () => onStep(i)));
  box.light = i => { if (on >= 0) gs[on].classList.remove('now'); on = i; if (i < 0) return; gs[i].classList.add('now');
    const y = Y0(i) - T; if (box.scrollHeight > box.clientHeight + 2 && (y < box.scrollTop || y + rowH > box.scrollTop + box.clientHeight)) box.scrollTop = y; };
  return box;
}

/* ---------------- the banjo as you look down at it: the short string nearest your chin, starting at its peg; the neck widens
   there. The chord held is on the frets; the picking hand is over the head, each finger by the string it plays. */
let bjN = 0;
function bjView({P, steps, held}, claw) {
  const id = 'bj' + (++bjN), small = RHV_PHONE.matches, cut = small ? 232 : 0, W = 1000 - cut, H = 330, SG = 29, TOP = 107, Y = s => TOP + s * SG, NUT = small ? 48 : 62, NECK = 600 - cut, CX = 772 - cut,   // on a phone the neck is drawn shorter, so the whole banjo fits
     CY = Y(2), RD = 148, BRX = CX + 92;
  const fr = steps.flatMap(s => s.n.map(x => x[1])).concat(held.flatMap(c => c.frets)).filter(f => f > 0), hi = Math.max(0, ...fr), lo = hi <= 8 ? 0 : Math.min(...fr) - 1, FR = Math.max(8, hi - lo + 1);
  const fx = f => NUT + (f - lo) * (NECK - 22 - NUT) / FR, mid = f => (fx(f - 1) + fx(f)) / 2, short = lo < SHORT[0], PEG = short ? mid(SHORT[0]) : NUT;
  const up = Y(0) - 17, dn = Y(4) + 17, in1 = Y(1) - 17, x5 = short ? fx(SHORT[0] - 1) : NUT, o = [`<svg viewBox="0 0 ${W} ${H}" xmlns="${NS}" role="img" aria-label="the banjo as you look down at it: the grip and the picking hand">`];
  let hooks = ''; for (let a = 0; a < 360; a += 15) { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); if (c < -.93) continue; hooks += `<g transform="translate(${(CX + (RD + 8) * c).toFixed(1)} ${(CY + (RD + 8) * s).toFixed(1)}) rotate(${a})"><rect x="-7" y="-4.5" width="17" height="9" rx="2.5"/><circle cx="7" r="2.6" fill="#6f7a80"/></g>`; }
  const board = `M${NUT} ${in1}H${short ? x5 - 12 : NUT}Q${x5 + 2} ${in1} ${x5 + 6} ${(in1 + up) / 2}Q${x5 + 10} ${up} ${x5 + 26} ${up}H${NECK + 34}V${dn}H${NUT}Z`;
  o.push(`<defs><radialGradient id="${id}h" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#fbfaf4"/><stop offset=".7" stop-color="#efece0"/><stop offset="1" stop-color="#d9d4c3"/></radialGradient>
    <linearGradient id="${id}n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4e9ea"/><stop offset=".45" stop-color="#98a3a8"/><stop offset="1" stop-color="#d3dadc"/></linearGradient>
    <linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2623"/><stop offset=".5" stop-color="#3a332e"/><stop offset="1" stop-color="#231f1c"/></linearGradient></defs>`);
  o.push(`<g class="real" aria-hidden="true"><g fill="url(#${id}n)" stroke="#5d686e" stroke-width=".8">${hooks}</g><circle cx="${CX}" cy="${CY}" r="${RD + 3}" fill="url(#${id}n)" stroke="#5d686e" stroke-width="1.2"/><circle cx="${CX}" cy="${CY}" r="${RD - 8}" fill="url(#${id}h)" stroke="#8d989c" stroke-width="2"/>
    <circle cx="${CX}" cy="${CY}" r="${RD - 22}" fill="none" stroke="#cfcaba" stroke-width="1"/><path d="M${CX + RD + 6} ${CY - 34}L${CX + 122} ${CY - 50}V${CY + 50}L${CX + RD + 6} ${CY + 34}Z" fill="url(#${id}n)" stroke="#5d686e"/>
    <path d="${board}" fill="url(#${id}e)" stroke="#120f0d" stroke-width="1.5"/>`);
  if (short) o.push(`<rect x="${PEG - 7}" y="${up - 22}" width="14" height="22" rx="4" fill="url(#${id}n)" stroke="#5d686e"/><ellipse cx="${PEG}" cy="${up - 27}" rx="15" ry="8" fill="#efe9d8" stroke="#8a8370"/>`);
  for (let f = lo; f <= lo + FR; f++) o.push(`<line x1="${fx(f)}" x2="${fx(f)}" y1="${f < SHORT[0] ? in1 : up}" y2="${dn}" stroke="${f ? '#cdd4d6' : '#f3eddc'}" stroke-width="${f ? 3 : 9}"/>`);
  for (let f = lo + 1; f <= lo + FR; f++) { const y = (Y(1) + Y(4)) / 2; if ([3, 5, 7, 10, 15].includes(f)) o.push(`<path d="M${mid(f)} ${y - 8}l7 8-7 8-7-8Z" fill="#e9e6dc"/>`); if (f === 12) o.push(`<path d="M${mid(f)} ${y - 26}l7 8-7 8-7-8ZM${mid(f)} ${y + 10}l7 8-7 8-7-8Z" fill="#e9e6dc"/>`); }
  o.push(`<path d="M${BRX - 5} ${Y(0) - 15}h9v${SG * 4 + 30}h-9Z" fill="#a97a43" stroke="#5b3d1c"/><path d="M${BRX - 5} ${Y(0) - 15}h4v${SG * 4 + 30}h-4Z" fill="#2b2320"/></g>`);
  for (let f = lo + 1; f <= lo + FR; f++) o.push(`<text class="fn" x="${mid(f)}" y="${dn + 22}" text-anchor="middle">${f}</text>`);
  for (let s = 0; s < NC; s++) { const x1 = s ? NUT - 8 : PEG; o.push(`<g class="str${s === 1 ? ' wound' : ''}" data-s="${s}"><line x1="${x1}" x2="${CX + 124}" y1="${Y(s)}" y2="${Y(s)}" stroke-width="${[2, 3.6, 2.8, 2.3, 2][s]}"/></g><text class="sn" x="${s || !short ? NUT - 30 : PEG - 28}" y="${s || !short ? Y(s) + 6 : up - 8}" text-anchor="middle">${APP.names[s]}</text>`); }
  o.push('<g class="lh"></g>');
  const fins = claw ? ['T', 'M'] : ['T', 'I', 'M'], FX = claw ? {T: CX - 72, M: CX} : {T: CX - 78, I: CX - 16, M: CX + 40}, words = claw ? {M: 'nail, down', T: 'thumb'} : {T: 'thumb', I: 'index', M: 'middle'};
  o.push(`<g>${fins.map((r, k) => `<circle cx="${NUT + 8 + k * 128}" cy="${H - 21}" r="12" fill="${BJ_COL[r]}"/><text x="${NUT + 8 + k * 128}" y="${H - 15.5}" text-anchor="middle" font-size="15" font-weight="900" fill="var(--onacc)">${r}</text><text class="leg" x="${NUT + 27 + k * 128}" y="${H - 15}">${words[r]}</text>`).join('')}</g>`);
  fins.forEach(r => o.push(`<g class="fin" data-r="${r}"><circle r="17" fill="${BJ_COL[r]}"/><text y="6.5" text-anchor="middle">${r}</text></g>`));
  const box = h('div', {class: 'bjv' + (small ? ' small' : ''), html: o.join('') + '</svg>'}), svg = box.firstChild, strs = $$('.str', svg), lh = $('.lh', svg), F = {}, pos = {}; fins.forEach(r => F[r] = $(`.fin[data-r="${r}"]`, svg));
  const home = {T: 0, I: 3, M: claw ? 3 : 4}, first = r => { const x = steps.flatMap(s => s.n).find(q => q[2] === r || (claw && r === 'M' && q[2] === 'B')); return x ? x[0] : null; };
  const put = (r, y) => F[r].setAttribute('transform', `translate(${FX[r]} ${y})`); let shown = null;
  const grip = (c, st) => { const extra = (st ? st.n : []).filter(([s, f]) => f > 0 && c.frets[s] !== f), litS = new Set((st ? st.n : []).filter(x => x[1] > 0).map(x => x[0] + ':' + x[1])), key = c.name + extra.join() + [...litS].join(); if (key === shown) return; shown = key;
    lh.innerHTML = c.frets.map((f, s) => f > 0 && !extra.some(e => e[0] === s) ? `<g class="dot${litS.has(s + ':' + f) ? ' lit' : ''}"><circle cx="${mid(f)}" cy="${Y(s)}" r="13.5"/><text x="${mid(f)}" y="${Y(s) + 5.5}" text-anchor="middle">${c.fingers[s] || ''}</text></g>` : '').join('') + extra.map(([s, f]) => `<g class="dot pass"><circle cx="${mid(f)}" cy="${Y(s)}" r="13.5"/></g>`).join(''); };
  let anim = []; const move = (r, from, to, ms) => { put(r, to); if (REDUCED.matches || !F[r].animate) return; const y = v => ({transform: `translate(${FX[r]}px, ${v}px)`});
    anim.push(F[r].animate(claw ? [y(from - 24), y(to + 13), y(to)] : [y(from), y(to + (r === 'T' ? -10 : 10)), y(to + (r === 'T' ? 12 : -12)), y(to)], {duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)'})); };
  const rest = () => { anim.forEach(a => a.cancel()); anim = []; strs.forEach(g => g.classList.remove('hit', 'ring')); fins.forEach(r => { const s = first(r); pos[r] = Y(s == null ? home[r] : s); put(r, pos[r]); F[r].classList.toggle('idle', s == null); }); shown = null; grip(held[0], null); };
  rest();
  return {el: box, at(j, stepS = .3, hold = false) { if (j < 0) return rest(); const st = steps[j]; grip(held[j], st); if (!st.n.length) return;
    strs.forEach(g => { if (g.classList.contains('hit')) { g.classList.remove('hit'); g.classList.add('ring'); clearTimeout(g._r); g._r = setTimeout(() => g.classList.remove('ring'), stepS * 1700); } });
    st.n.forEach(([s]) => { strs[s].classList.remove('ring'); strs[s].classList.add('hit'); }); const ms = Math.max(90, Math.min(230, stepS * 800));
    const by = {}; st.n.forEach(([s, , r]) => { const q = r === 'B' ? 'M' : r; if (q) (by[q] = by[q] || []).push(s); });
    for (const r in by) { const a = Y(Math.min(...by[r])), b = Y(Math.max(...by[r])); move(r, by[r].length > 1 ? a : pos[r], b, by[r].length > 1 ? ms * 1.2 : ms); pos[r] = b; } }};
}

/* ---------------- Right Hand */
const bjPlay = (X, tab, view, claw) => (bpm, onStop, onBeat) => { bpm = rhvTempo(bpm); const {P, steps} = X, g = P.grid, step = 60 / bpm / g.div, ev = [];
  steps.forEach((s, i) => { ev.push({at: i * step, fn: t => bjSound(s, t, claw), ui: () => { tab.light(i); if (view) view.at(i, step); if (i % g.per === 0) onBeat((i % g.bar) / g.per); }}); if (i % g.per === 0) ev.push({at: i * step, fn: t => click(t, i % g.bar === 0)}); });
  counted(ev, P.say, step, g); Seq.run(ev, steps.length * step, () => { tab.light(-1); if (view) view.at(-1); onStop(); }); };
Object.assign(PAGES.find(p => p.id === 'righthand'), {draw(v) {
  const ui = state('righthand', {mode: 'roll'}); if (!D.hand[ui.mode]) ui.mode = 'roll';
  const mode = ui.mode, claw = mode === 'claw', st = state('hand.' + mode, {set: 0, pat: 0}), pad = rhPad(), ch = state('hand', {chord: 'G'});
  const X = bjPattern(mode, +st.set, +st.pat, ch.chord), {S, P, si, pi} = X, isClaw = claw || /-c$/.test(P.id), sets = D.hand[mode];
  const all = sets.flatMap((s, a) => s.patterns.map((_, b) => [a, b])), here = all.findIndex(([a, b]) => a === si && b === pi), cur = si + '|' + pi;
  const open = ([a, b]) => { keep('hand.' + mode, {set: +a, pat: +b}); redraw(); }, setChord = c => { keep('hand', {chord: c}); redraw(); };
  const groups = sets.map((s, a) => [s.title, s.patterns.map((p, b) => [a + '|' + b, p.name])]), names = P.over ? Object.keys(bjGrips(P)) : [], chord = names.includes(ch.chord) ? ch.chord : 'G';
  const tools = h('div', {class: 'tools ddrow'}, modeSeg('Right hand', BJ_MODES, mode, x => { keep('righthand', {mode: x}); redraw(); }));
  if (P.over && !pad) tools.append(dropdown(`${chord} chord`, () => chipRow(names.map(c => [c, c]), chord, setChord), {cls: 'chorddd'}));
  const full = P.tune ? `${S.title} · ${P.name}` : P.name;
  const title = h('div', {class: 'steprow ddrow'}, h('button', {class: 'arrow', 'aria-label': 'previous pattern', on: {click: () => open(all[(here - 1 + all.length) % all.length])}}, '‹'),
    pad ? h('div', {class: 'steptitle rh-title'}, full) : dropdown(full, () => ddGroups(groups, cur, x => open(x.split('|')), 'two'), {cls: 'patdd', btn: 'ddtitle', center: true}),
    h('button', {class: 'arrow', 'aria-label': 'next pattern', on: {click: () => open(all[(here + 1) % all.length])}}, '›'));
  const mood = h('p', {class: 'mood mid'}, P.desc), view = bjView(X, isClaw), slot = h('div', {class: 'bj-play'});
  let tab; const hear = i => { bjSound(X.steps[i], audio().currentTime + .02, isClaw); tab.light(i); view.at(i, .4, true); };
  const fit = w => { const t = bjTab(X, w, {onStep: hear}); if (tab) tab.replaceWith(t); tab = t; };
  const ctl = rhControls({at: view.at}, X.steps.length, P.grid, {play: j => bjSound(X.steps[j], audio().currentTime + .02, isClaw), lite: j => tab.light(j), cues: []});
  if (pad) { tools.append(rhCount()); const lib = rhLibrary(groups, cur, open, RH_WIDE.matches ? (sets.length > 3 ? 2 : 1) : sets.length), play = h('div', {class: 'rh-play'}, rhSet(S.title), title, mood, view.el);
    v.append(h('div', {class: 'pad rh rh-finger bj' + (P.over ? '' : ' rh-nochords') + (X.steps.length > P.grid.bar * 2 ? ' long' : '')}, h('div', {class: 'pad-stage'}, tools, play), h('div', {class: 'pad-rail'}, rhPanel('Patterns', 'rh-libp', lib)),
      h('div', {class: 'rh-under'}, P.over ? rhPanel('Chord', 'rh-overp', rhChips(names.map(c => [c, c]), chord, setChord)) : null)));
    fit(play.clientWidth || 700); play.append(tab, ctl); rhShow(lib); }
  else { v.append(tools, title, mood, view.el, slot); fit(slot.clientWidth || innerWidth - 32); slot.append(tab, ctl); }
  setFocus({label: P.over ? `${P.name} on ${chord}` : full, play: (bpm, a, b) => bjPlay(X, tab, view, isClaw)(bpm, a, b)});
}});

/* ---------------- Chords: a long list of shapes opens on the one chosen */
{ const P = PAGES.find(p => p.id === 'chords'), core = P.draw; P.draw = v => { core(v); $$('.pad-list', v).forEach(l => { const on = $('.on', l); if (on && l.scrollHeight > l.clientHeight + 1) l.scrollTop = on.offsetTop - (l.clientHeight - on.offsetHeight) / 2; }); }; }

/* ---------------- Learn: a pattern as an idea's picture, the chart of the rolls, the capo with the 5th string on it, and where "Play it" goes */
Object.assign(LN_MODE, {roll: 'Rolls', claw: 'Clawhammer', play: 'Licks & tunes', strum: 'Rolls', finger: 'Rolls', shapes: 'Shapes'});
const bjCorePicture = lnPicture;
lnPicture = p => { if (!p || p.k !== 'hand') return bjCorePicture(p);
  const X = bjPattern(p.mode, p.set, p.pat), w = lnWide ? 460 : innerWidth - 56, tab = bjTab(X, w, {max: 46}); tab.style.maxHeight = '290px';
  return {node: tab, play: ['Hear', done => bjPlay(X, tab, null, p.mode === 'claw' || /-c$/.test(X.P.id))(lnBpm(), done, () => {})]}; };
const bjCoreGo = learnGo;
learnGo = (pg, mode, set = {}) => { if (pg !== 'righthand') return bjCoreGo(pg, mode, set); const m = D.hand[mode] ? mode : 'roll'; keep('righthand', {mode: m}); if (set.set != null) keep('hand.' + m, {set: set.set, pat: set.pat || 0}); lnTurn(pg); };
LN_TOOLS.rollchart = () => { const t = h('table', {class: 'ln-rolls'}), five = D.hand.roll[0].patterns;
  const row = (P, i) => { const X = bjPattern('roll', 0, i), tds = X.steps.map(s => { const [q, , r] = s.n[0]; return h('td', {}, h('b', {style: `color:${BJ_COL[r]}`}, r), h('small', {}, String(NC - q))); });
    const start = done => Seq.run(X.steps.map((s, k) => ({at: k * 30 / lnBpm(), fn: x => bjSound(s, x), ui: () => tds.forEach((el, j) => el.classList.toggle('now', j === k))})), 0, () => { tds.forEach(el => el.classList.remove('now')); done(); });
    t.append(h('tr', {}, h('td', {}, h('button', {type: 'button', on: {click: () => { audio(); start(() => {}); }}}, P.name)), tds)); return start; };
  const starts = five.map(row); return {grow: 'x1.5', body: t, play: ['Hear the first', starts[0]], go: {page: 'righthand', mode: 'roll', set: {set: 0, pat: 0}}}; };
LN_TOOLS.capo = () => ({grow: 'x1.8', line: 'the shape on the left sounds in the key under the capo’s fret · the 5th string rises with it',
  body: h('table', {class: 'ln-table capo'}, h('tr', {}, h('th', {}, 'capo'), D.spikes.slice(1).map((_, f) => h('th', {}, String(f + 1)))), Object.keys(D.capo).map(sh => h('tr', {}, h('td', {class: 'k'}, sh), D.capo[sh].slice(1).map(n => h('td', {}, n)))),
    h('tr', {class: 'spike'}, h('td', {class: 'k'}, '5th at'), D.spikes.slice(1).map(f => h('td', {}, String(f))))), go: {page: 'chords', mode: 'open', set: {fam: 0, capo: 2}}});

/* ---------------- progressions in Learn are played the way a banjo backs a song: a roll or a bum-ditty over each chord */
const bjCoreLoop = loopProgression;
loopProgression = (chords, pattern, bpm, capo, onBar, onStop) => { if (!pattern.hand) return bjCoreLoop(chords, pattern, bpm, capo, onBar, onStop);
  const step = 30 / bpm, n = pattern.hand.length, ev = [], claw = pattern.name === 'Bum-ditty';
  chords.forEach((c, i) => { const sh = shapeOf((c.pc - capo + 12) % 12, c.q); if (!sh) return; ev.push({at: i * n * step, ui: () => onBar(i)});
    pattern.hand.forEach((s, j) => { ev.push({at: (i * n + j) * step, fn: t => bjSound({...s, n: s.n.map(([q, f, r]) => [q, q === 0 ? 0 : f == null ? sh.frets[q] : f, r])}, t, claw)}); if (j % 2 === 0) ev.push({at: (i * n + j) * step, fn: t => click(t, j === 0 && i === 0)}); }); });
  ev.sort((a, b) => a.at - b.at); Seq.run(ev, chords.length * n * step, onStop); };
