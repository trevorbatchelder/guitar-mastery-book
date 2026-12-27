// Kindred's data line (the D of index.html) for the voice: written to core/apps/kindred/data.js.
//   node core/apps/kindred/gen-data.mjs
// The theory every book shares (keys, scales, chords, progressions, song forms) is Fretloom's D. What belongs to the voice
// is voice.json: the first Kindred's data, exported and asserted by its own build (voice-atlas/pwa/export_voice.py):
// the vocalises, the coaching for every step, the sessions, breath, chants, ranges, the harmony tables, the 26 songs and
// the voice glossary. It sits under D.voice in its own shapes, and Kindred's code reads it as DV.
// Learn keeps only what can be said without an instrument in your hands: the cards drawn on a neck, a chord box or a strum
// grid go, and two subjects are the voice's own (The voice, Singing harmony).
import fs from 'fs'; import path from 'path'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url));
const line = fs.readFileSync(path.join(here, '../../../index.html'), 'utf8').split('\n').find(l => l.startsWith('const D = '));
const G = JSON.parse(line.slice(line.indexOf('=') + 1).replace(/;\s*$/, ''));   // Fretloom's
const V = JSON.parse(fs.readFileSync(path.join(here, 'voice.json'), 'utf8'));
const D = {...G, voice: V};

/* ---------------- the glossary: the voice's terms, then the shared ones that are not about a guitar */
const GUITARISH = /guitar|fret|\bstring|strum|\bpick|capo|chord box|\btab\b|fingerstyle|\bneck|headstock|soundhole|pickup|barre|caged|palm|thumb/i;
const vIds = new Set(V.concepts.map(c => c.id));
const shared = G.concepts.filter(c => !vIds.has(c.id) && !GUITARISH.test(`${c.term} ${c.short} ${c.more}`));
D.concepts = [...V.concepts, ...shared];
const have = new Set(D.concepts.map(c => c.id));
const coreIds = new Set(G.concepts.map(c => c.id));

/* ---------------- Learn */
const OFF = new Set(['neck', 'chords', 'strum']);      // pictures drawn on an instrument
const ideaOk = i => !(i.pic && OFF.has(i.pic.k)) && !GUITARISH.test(`${i.t} ${i.b}`);
const clean = i => { const o = {...i}; if (o.go && ['chords', 'scales', 'righthand'].includes(o.go.page)) delete o.go; return o; };
const TOOLS_OK = new Set(['cof', 'scalecontents', 'melody']);
const sub = (S, extraTerms = []) => ({...S, tools: S.tools.filter(t => TOOLS_OK.has(t.id)), ideas: S.ideas.filter(ideaOk).map(clean),
  cols: (S.cols || []).filter(c => !['families', 'shapes', 'tunings'].includes(c.id)), terms: [...new Set([...(S.terms || []), ...extraTerms])].filter(t => have.has(t))});
const card = (t, b, pic) => ({id: 'V:' + t, t, b, ...(pic ? {pic} : {})});
const EMB = col => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M2 34V24C10 24 11 8 19 8S28 22 38 22V34Z" fill="${col}" opacity=".45"/><path d="M2 34V29C13 29 16 18 24 18S31 28 38 28V34Z" fill="${col}"/></svg>`;
const termsBy = re => V.concepts.filter(c => !coreIds.has(c.id) && re.test(`${c.id} ${c.term}`)).map(c => c.id);
const harmonyTerms = termsBy(/harmon|third|sixth|drone|blend|unison|parallel|contrary|oblique|similar|stack|descant|tenor|alto|soprano|bass|baritone|part|tuning|just|beat/i);
const voiceTerms = V.concepts.filter(c => !coreIds.has(c.id) && !harmonyTerms.includes(c.id)).map(c => c.id);
const voice = {id: 'voice', name: 'The voice', line: 'breath, the folds, registers, vowels and care', emblem: EMB('var(--teal)'), tools: [], cols: [], terms: voiceTerms, ideas: [
  card('Three parts', 'Breath is the engine, the vocal folds are the source, and the throat, mouth and nose are the loudspeaker. Almost every problem in singing is one of the three doing another one’s job.'),
  card('Support is steady air', 'The belly and lower ribs widen on the way in and give way slowly on the way out. The throat does none of the work: a steady hiss is a steady breath.'),
  card('Pitch is a speed', 'A higher note is the folds vibrating faster. The A above middle C is 440 times a second; the A above that, 880. Doubling is always an octave.', {k: 'notes', midi: [57, 69], gap: .5}),
  card('Chest, head and mix', 'Low notes buzz in the chest, high notes ring in the head; the mix is the blend that crosses the break without a flip. Sirens and lip trills smooth the join.'),
  card('Vowels carry the tone', 'The note lives on the vowel. Hold a pure “ah, eh, ee, oh, oo” and let consonants be quick and light around it.'),
  card('Closed sounds first', 'Lip trills, hums, “ng” and straw work keep the folds gently together with little effort: the safest way to wake the voice up.'),
  card('The break', 'Every voice has a passaggio, a few notes where chest hands over to head. Sing through it lightly and on narrow vowels; it smooths with practice, not force.'),
  card('Care', 'Warm up before you sing hard, cool down after, drink water, and stop at hoarseness or pain. A tired voice needs rest, not whispering.'),
]};
const harmony = {id: 'harmony', name: 'Singing harmony', line: 'thirds, sixths, drones and blending with another voice', emblem: EMB('var(--rust)'), tools: [], cols: [], terms: harmonyTerms, ideas: [
  card('A third above', 'The easiest harmony is the note two letters up the scale: under C sing E, under D sing F. In a major key some thirds are major and some minor; the scale decides, not you.', {k: 'notes', midi: [60, 64, 62, 65, 64, 67], gap: .45}),
  card('A third below', 'Two letters down: under E sing C. It sits under the tune and warms it; most duets alternate above and below to stay in both singers’ ranges.'),
  card('Sixths', 'A sixth is a third turned upside down: a third above, dropped an octave, is a sixth below. It sounds sweet and gives the voices more room.'),
  card('The chord decides', 'On a long note the safe harmony is another note of the chord under it. A note from the chord never clashes; a passing note between two may.'),
  card('Four motions', 'Parallel (same direction, same distance), similar (same direction), contrary (opposite ways) and oblique (one voice holds). Contrary motion keeps two parts independent.'),
  card('Blend', 'Match the vowel, the volume and the vibrato of the other voice, and listen more than you sing. A chord in tune rings; you hear it lock.'),
  card('Hold your part', 'Learn your line alone first, then sing it against the tune played softly, then against the other singer. Covering one ear helps you hear yourself.'),
]};
// the Chords and How-chords-move cards were all drawn on the neck: said again for a singer, with the notes to hear
const MORE = {
  chords: [
    card('A chord is stacked thirds', 'Take a note, skip one letter, take the next, skip, take the next: C E G. Three notes a third apart make a triad, the chord under nearly every song.', {k: 'notes', midi: [60, 64, 67], gap: .35}),
    card('Major or minor', 'From the root, a major third (four half steps) then a minor third makes major: bright. Flip them, minor third first, and it is minor: darker.', {k: 'notes', midi: [60, 64, 67, 60, 63, 67], gap: .35}),
    card('Sevenths', 'Add one more third on top and you have a seventh chord: G B D F is G7, which leans hard toward C.', {k: 'notes', midi: [55, 59, 62, 65], gap: .35}),
    card('Chords in a key', 'Build a triad on every note of the scale and you get the key’s family: in C, C Dm Em F G Am B°. Numbered I to vii, they work in every key.'),
    card('Sing the chord', 'An arpeggio is a chord sung one note at a time: do mi sol do. Singing arpeggios is how a singer learns what a chord sounds like from the inside.', {k: 'notes', midi: [60, 64, 67, 72, 67, 64, 60], gap: .3})],
  moves: [
    card('The V wants to go home', 'The fifth chord pulls hardest back to the I. That tension and release, V to I, is how most phrases land; sing ti and feel it want do.', {k: 'notes', midi: [55, 59, 62, 60, 64, 67], gap: .35}),
    card('IV to I, the amen', 'The four chord falling back to one is the soft ending of a hymn: the amen cadence.'),
    card('ii, V, I', 'The two chord leads to the five, the five to one: the most common move in jazz and a strong way into any chorus.'),
    card('Stopping short', 'A phrase that ends on the V sounds like a question; one that goes V to vi instead of I is the deceptive cadence, a surprise turn.')]};
const S0 = G.learn.subjects.filter(s => !['neck', 'tunings'].includes(s.id)).map(s => sub(s)).map(s => MORE[s.id] ? {...s, ideas: [...MORE[s.id], ...s.ideas]} : s);
// theory terms of the voice's glossary go to the subject that holds their cousins
const inSub = new Set(S0.flatMap(s => s.terms).concat(voice.terms, harmony.terms));
const rest = V.concepts.map(c => c.id).filter(id => !inSub.has(id));
const notes = S0.find(s => s.id === 'notes'); if (notes) notes.terms.push(...rest);
D.learn = {...G.learn, subjects: [voice, ...S0.filter(s => s.id === 'notes'), harmony, ...S0.filter(s => s.id !== 'notes')]};
for (const s of D.learn.subjects) s.terms = [...new Set(s.terms)].filter(t => have.has(t));

fs.writeFileSync(path.join(here, 'data.js'), 'const D = ' + JSON.stringify(D) + ';\n');
const n = D.learn.subjects.map(s => `${s.id} ${s.ideas.length}i/${s.terms.length}t/${s.tools.length}tools`).join(' · ');
console.log(`data.js ${(JSON.stringify(D).length / 1e3).toFixed(0)} kB · concepts ${D.concepts.length} · ${n}`);
