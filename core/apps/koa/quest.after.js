/* ---- Koa: the ukulele's own chapters. The shared banks above stay (intervals, keys, scales, harmony, rhythm, form);
   the chapters about the instrument are replaced here, and new ones added for what only the ukulele does. Sources:
   KOA-RESEARCH.md (freely available lessons: Ukulele Magazine, Ukulele Hunt, Fender Play, Kala, UkuTabs, JustinGuitar). */
const _UQ = (q, a, wrong, hint, why) => () => ({q, a, opts: shuffle([a, ...wrong]), hint, why});
const _UN = ['g', 'C', 'E', 'A'];   // the strings as they sit on the neck, 4th to 1st
const _uOpen = s => SH[OPEN_PC[s] % 12];
const _KOA = {
  basics: [
    _UQ('On the neck, from the string nearest your chin to the one nearest the floor, a ukulele is tuned:', 'g C E A', ['G D A E', 'E A D G', 'A E C g'], 'My Dog Has Fleas.', 'Standard tuning is G C E A, 4th string to 1st. The g is usually tuned high, above the C beside it.'),
    _UQ('Which string is the lowest note on a standard (high-g) ukulele?', 'the C string (3rd)', ['the g string (4th)', 'the A string (1st)', 'the E string (2nd)'], 'The g is tuned up, not down.', 'With a high g, the C string is the lowest pitch: middle C. The g string sits between the E and the A in pitch.'),
    _UQ('When you press a string down behind a fret, the pitch:', 'goes up', ['goes down', 'stays the same', 'is muted'], 'A shorter string vibrates faster.', 'Fretting shortens the vibrating part of the string: one half step higher per fret.'),
    _UQ('The position dots on most ukuleles sit at frets:', '5, 7, 10 and 12', ['3, 5, 7, 9, 12', '2, 4, 6, 8', '1, 5, 9, 12'], 'The 12th, the octave, usually gets a double dot.', 'Most ukuleles mark frets 5, 7, 10 and 12 (some add 3 and 15): the 12th is the octave.'),
    _UQ('Playing the 12th fret of any string gives you:', 'the open note, one octave higher', ['a new note', 'the same pitch as open', 'one half step up'], 'The 12th fret halves the string.', 'Halving the string doubles the frequency: the open note an octave up.'),
  ],
  fretboard: [
    () => { const s = rnd(NC), f = 1 + rnd(11), open = _uOpen(s), a = SH[(OPEN_PC[s] + f) % 12];
      return {q: `What note is at the ${_UN[s]} string, fret ${f}?`, a, opts: nOpts(a), hint: `Start at the open ${_UN[s]} (${open}) and count up ${f} — but B–C and E–F have no note between them.`,
        why: `The open ${_UN[s]} string is ${open}; ${f} fret${f > 1 ? 's' : ''} up is ${a}.`}; },
    () => { const s = rnd(NC), a = _uOpen(s);
      return {q: `What note does the open ${_UN[s]} string play?`, a, opts: nOpts(a), hint: 'No finger down: My Dog Has Fleas.', why: `The open strings are g C E A, so the ${_UN[s]} string is ${a}.`}; },
    _UQ('Moving up one fret changes the pitch by:', 'a half step', ['a whole step', 'an octave', 'a fifth'], 'One fret is the smallest move on the neck.', 'Each fret is a half step; two frets make a whole step.'),
  ],
  anatomy: [
    _UQ('The four tuning pegs sit on the:', 'headstock', ['bridge', 'soundhole', 'heel'], 'The top of the neck.', 'The headstock holds the tuners; turning a peg tightens or loosens its string.'),
    _UQ('The strip of bone or plastic the strings cross at the top of the neck is the:', 'nut', ['saddle', 'fret', 'bridge'], 'It holds the strings in their slots and sets their spacing.', 'The nut is where the open string starts vibrating; the saddle on the bridge is where it ends.'),
    _UQ('On a ukulele the strings are tied or knotted at the:', 'bridge', ['nut', 'headstock', 'twelfth fret'], 'On the body, below the soundhole.', 'Most ukulele bridges are tie-bars: the string is looped and knotted, or ends in a bead or knot behind a slot.'),
    _UQ('Ukulele strings are usually made of:', 'nylon or fluorocarbon', ['steel', 'bronze-wound steel', 'gut and steel'], 'They are soft on the fingers.', 'Ukuleles use nylon or fluorocarbon strings (a low-G string may be wound): soft, warm, and kind to new fingertips.'),
    _UQ('Which hand strums or picks the ukulele (for a right-handed player)?', 'the right hand, over the neck joint', ['the left hand, at the headstock', 'the right hand, at the bridge only', 'either, it doesn’t matter'], 'Most ukulele players strum where the neck meets the body.', 'The strum hand plays over the neck–body join (around the 14th fret), where the strings feel soft and the sound is sweet.'),
    _UQ('The word ‘ukulele’ is usually translated from Hawaiian as:', 'jumping flea', ['little guitar', 'island song', 'four strings'], 'Think of fast fingers.', '‘Uku’ (flea) and ‘lele’ (jumping): the instrument came to Hawai‘i with Portuguese immigrants in 1879, from the machete and rajão.'),
  ],
  strings: [
    _UQ('Which phrase helps you remember the ukulele’s strings, g C E A?', 'My Dog Has Fleas', ['Eddie Ate Dynamite', 'Good Dogs Always Eat', 'Every Good Boy Does Fine'], 'Sing it to the open strings.', '“My dog has fleas” is sung to g C E A — the classic way ukulele players have tuned for a century.'),
    _UQ('Standard ukulele tuning is called re-entrant because:', 'the 4th string is tuned higher than the 3rd', ['it repeats every 12 frets', 'the strings are paired', 'the 1st string is the lowest'], 'The g ‘re-enters’ above the C.', 'The g string is tuned up, between the E and the A in pitch, so the strings don’t run low to high: that is re-entrant tuning.'),
    _UQ('With a high g, the lowest note on the open strings is:', 'C (middle C)', ['g', 'E', 'A'], 'The 3rd string.', 'The open C string is middle C; the high g is a fifth above it.'),
    _UQ('A low-G string tunes the 4th string:', 'an octave down, below the C', ['a step down to F', 'the same, but louder', 'up to A'], 'Low G = linear tuning.', 'A low-G string drops the 4th string an octave: the strings then run low to high, for a fuller bass. Chord shapes stay the same.'),
    _UQ('The strings are numbered from 1 to 4 starting at the:', 'A string, nearest the floor', ['g string, nearest your chin', 'C string, the lowest', 'thickest string'], 'As on a guitar, 1 is the string nearest the floor.', 'String 1 is the A, 2 the E, 3 the C, 4 the g.'),
    () => { const s = rnd(NC), num = 4 - s, a = _UN[s];
      return {q: `Which string is string ${num}?`, a: `the ${a} string`, opts: shuffle(_UN.map(x => `the ${x} string`)), hint: 'String 1 is the A, nearest the floor.', why: `Counting from the A (1), E (2), C (3), g (4): string ${num} is the ${a}.`}; },
  ],
  sizes: [
    _UQ('From smallest to largest, the four main ukulele sizes are:', 'soprano, concert, tenor, baritone', ['concert, soprano, baritone, tenor', 'tenor, soprano, concert, baritone', 'soprano, tenor, concert, baritone'], 'The soprano is the classic little one.', 'Soprano (about 21 in.), concert (23), tenor (26) and baritone (30).'),
    _UQ('Soprano, concert and tenor ukuleles are tuned:', 'the same: g C E A', ['each a step lower', 'soprano A D F♯ B, the rest g C E A', 'like a guitar'], 'One set of chord shapes for three sizes.', 'All three share G C E A, so every chord shape works on each; the bigger bodies just sound fuller.'),
    _UQ('A baritone ukulele is tuned:', 'D G B E, like a guitar’s top four strings', ['g C E A', 'A D F♯ B', 'G D A E'], 'Biggest uke, lowest tuning.', 'Baritones are tuned D G B E: the shapes you know sound a fourth lower and take guitar chord names.'),
    _UQ('Why do players often move to a concert or tenor?', 'more room between frets, more sound', ['they are higher-pitched', 'they use steel strings', 'they have five strings'], 'Bigger body, longer neck.', 'A longer scale spaces the frets out for bigger hands and gives a fuller, louder tone in the same tuning.'),
    _UQ('The old ‘D tuning’ (A D F♯ B) is common on:', 'sopranos, for a brighter sound', ['baritones', 'bass ukuleles', 'tenors with low G'], 'Every string a whole step up.', 'D tuning raises each string a whole step; the shapes are the same, but a C shape now sounds D. Older songbooks use it.'),
  ],
  diagrams: [
    _UQ('In a ukulele chord box, the vertical lines are:', 'the four strings, g on the left', ['the frets', 'the fingers', 'the beats'], 'Picture the uke standing up, facing you.', 'Strings run up and down — g, C, E, A from left to right — and the frets run across.'),
    _UQ('An O above a string in a chord box means:', 'play it open', ['skip it', 'barre it', 'play it at the 12th fret'], 'O = open.', 'The string rings with no finger on it, but it is part of the chord.'),
    _UQ('An X above a string means:', 'don’t play that string', ['play it open', 'mute the whole chord', 'press it hard'], 'X crosses it out.', 'Leave it out: rare on the ukulele, where most chords use all four strings.'),
    _UQ('The numbers in the dots tell you:', 'which finger to use: 1 index … 4 pinky', ['which fret', 'which string', 'how many beats'], 'The thumb is not numbered.', '1 index, 2 middle, 3 ring, 4 pinky.'),
    _UQ('In the C chord (0 0 0 3), the one fretted note is:', 'the A string at fret 3, ring finger', ['the g string at fret 3', 'the C string at fret 3', 'the E string at fret 3'], 'The rest ring open.', 'C is one finger: the ring finger on the 3rd fret of the A string, the other three strings open — g C E plus C on top.'),
  ],
  firstchords: [
    _UQ('Most ukulele teachers start with which four chords?', 'C, Am, F and G7', ['E, A, D and B7', 'G, D, Em and C', 'Bm, F♯, E and A'], 'They cover hundreds of songs in C.', 'C, Am, F and G7 are the first four in almost every method: one, one, two and three fingers, and together they make I, vi, IV and V7 in C.'),
    _UQ('Am on the ukulele is:', 'the middle finger on the g string, 2nd fret', ['the ring finger on the A string, 3rd fret', 'all strings open', 'a barre at the 2nd fret'], 'Frets 2 0 0 0.', 'Am is 2 0 0 0: one finger on the 2nd fret of the g string.'),
    _UQ('To go from Am to F, you:', 'keep the middle finger and add the index on the E string, 1st fret', ['move every finger', 'barre the 1st fret', 'add the pinky on the A string'], 'Am is inside F.', 'F is 2 0 1 0: the Am finger stays, and the index adds the 1st fret of the E string.'),
    _UQ('G7 on the ukulele is fretted:', '0 2 1 2', ['0 2 3 2', '2 0 1 0', '0 0 0 3'], 'A little triangle of three fingers.', 'G7 is 0 2 1 2: index on the E string at fret 1, middle on the C string and ring on the A string at fret 2.'),
    _UQ('C, Am, F and G7 in the key of C are which Roman numerals?', 'I, vi, IV and V7', ['I, ii, iii, IV', 'I, IV, V, vi', 'i, iv, v, VII'], 'C is home.', 'C is I, Am vi, F IV and G7 the V7 that pulls home to C.'),
    () => { const chs = [['C', '0 0 0 3'], ['Am', '2 0 0 0'], ['F', '2 0 1 0'], ['G7', '0 2 1 2'], ['G', '0 2 3 2'], ['A7', '0 1 0 0'], ['Dm', '2 2 1 0']], [n, f] = chs[rnd(chs.length)];
      return {q: `Which chord is fretted ${f} (g C E A)?`, a: n, opts: shuffle([n, ...sample(chs.filter(c => c[0] !== n).map(c => c[0]), 3)]), hint: 'Read the frets from the g string to the A.', why: `${f} is ${n}.`}; },
  ],
  tabread: [
    _UQ('Ukulele tab has how many lines?', 'four: one per string, A on top', ['five, like the staff', 'six, like guitar tab', 'four, g on top'], 'The top line is the string nearest the floor.', 'Four lines, read as if the uke lay face up in your lap: A on top, then E, C and g.'),
    _UQ('A 0 on a tab line means:', 'play that string open', ['don’t play it', 'mute it', 'fret 10'], 'No fret.', 'Zero is the open string.'),
    _UQ('Numbers stacked straight up and down in tab are:', 'played together', ['played one after another, low first', 'alternate fingerings', 'harmonics'], 'One column = one moment.', 'A stack is a chord or a pinch: every number in the column sounds at once.'),
    _UQ('An ‘h’ between two numbers in tab means:', 'hammer-on', ['harmonic', 'hold', 'half note'], 'Pluck once, then the fretting finger hits the string.', 'Pluck the first note, then hammer the finger down for the second without plucking again.'),
    _UQ('Tab shows you:', 'where to play — but often not the rhythm', ['the rhythm, but not where', 'only the chords', 'the key signature'], 'That is why tab is often printed under the staff.', 'Tab gives strings and frets; the rhythm comes from the staff, stems under the tab, or the song in your ear.'),
  ],
  neck: [
    () => { const s = rnd(NC), f = 1 + rnd(11), a = SH[(OPEN_PC[s] + f) % 12];
      return {q: `What note is at fret ${f} of the ${_UN[s]} string?`, a, opts: nOpts(a), hint: `Count up from ${_uOpen(s)}.`, why: `${_uOpen(s)} up ${f} fret${f > 1 ? 's' : ''} is ${a}.`}; },
    _UQ('The 7th fret of the C string plays:', 'G — the same pitch as the open high g', ['C an octave up', 'A', 'E'], 'Re-entrant tuning puts the g right there.', 'C up 7 half steps is G4: the same note as the open high g string. That is the ukulele’s built-in unison.'),
    _UQ('The 5th fret of the E string matches:', 'the open A string', ['the open g string', 'the open C string', 'nothing'], 'The classic tuning check.', 'E up five half steps is A: tune the A string to the E string’s 5th fret.'),
    _UQ('The 4th fret of the C string matches:', 'the open E string', ['the open A string', 'the open g', 'the 5th fret of the g'], 'C to E is a major third.', 'C up four half steps is E, so the C string’s 4th fret tunes the E string.'),
  ],
  landmarks: [
    _UQ('The double dot at the 12th fret marks:', 'the octave of every open string', ['the middle of the body', 'the last fret', 'where barre chords start'], 'Halfway along the string.', 'At the 12th fret every string plays its open note an octave up.'),
    _UQ('The C string’s 7th fret and the open g string are:', 'the same pitch (a unison)', ['an octave apart', 'a fifth apart', 'a half step apart'], 'High g = G4.', 'Both are G4: the high g sits inside the neck’s range instead of below it.'),
    _UQ('Why can a high-g ukulele play a melody without moving up the neck?', 'the g string gives notes between the E and A strings', ['it has more frets', 'it uses capos', 'the C string is higher'], 'Re-entrant tuning crowds four strings into one octave and a bit.', 'All four open strings sit within a sixth (C to A): melody notes are always close, on a string you can let ring.'),
    _UQ('An octave above the open C (middle C) is at:', 'the A string, 3rd fret', ['the g string, 5th fret', 'the E string, 5th fret', 'the C string, 5th fret'], 'Two strings over.', 'C5 is A string, fret 3 — the note on top of the C chord.'),
  ],
  octaves: [
    _UQ('To tune by ear, the ukulele’s open strings sing:', '“My dog has fleas”', ['“Do re mi fa”', '“Happy birthday”', '“Twinkle twinkle”'], 'g C E A.', 'Sung to g C E A, it has been the ukulele player’s tuning song for a hundred years.'),
    _UQ('Tuning the ukulele to itself, the E string should match:', 'the C string at fret 4', ['the C string at fret 5', 'the g string at fret 4', 'the A string open'], 'C to E is four half steps.', 'Fret the C string at 4 and match the open E to it.'),
    _UQ('The open g string should match:', 'the E string at fret 3', ['the C string at fret 5', 'the A string at fret 2', 'the E string at fret 5'], 'E up three half steps.', 'E + 3 is G: the E string’s 3rd fret matches the high g (and so does the C string’s 7th).'),
    _UQ('The open A string should match:', 'the E string at fret 5', ['the C string at fret 9', 'the g string at fret 4', 'the E string at fret 4'], 'Most string pairs meet at the 5th fret.', 'E up five half steps is A.'),
    _UQ('New nylon strings:', 'stretch and go flat for a few days', ['never need tuning', 'go sharp', 'only need tuning once'], 'Tune often in the first week.', 'Nylon and fluorocarbon stretch a lot when new; retune every time you pick up the ukulele until they settle.'),
  ],
  strumcount: [
    ...QBANK.strumcount.filter(f => !/guitar|\bpick\b/i.test(String(f))),
    _UQ('The island strum is usually written:', 'D, D U, U D U', ['D D D D', 'D U D U D U D U', 'U U D D'], 'Down, down-up, up-down-up.', 'D · D U · U D U: the best-known ukulele strum, with a skip on beat 3 that gives it its bounce.'),
    _UQ('Most ukulele players strum with:', 'the index finger (or thumb), no pick', ['a heavy pick', 'a bow', 'the whole palm'], 'Nylon strings want flesh and nail.', 'Down with the nail of the index finger, up with its pad — or the thumb for a softer sound. Felt picks are an option.'),
    _UQ('In the island strum, which beat is skipped?', 'beat 3 (the hand swings past)', ['beat 1', 'the & of 4', 'none'], 'D · D U · U D U.', 'The hand moves down on 3 without touching the strings, so the up on the & of 2 ties over into it.'),
  ],
  strumfeel: [
    _UQ('A ‘chunk’ (or ‘chuck’) on the ukulele is:', 'a strum muted by the strum hand as it hits', ['a very loud strum', 'a single plucked note', 'a strum with a capo'], 'Percussive, like a snare.', 'The side or heel of the strumming hand lands on the strings as it strikes them: no notes, just a click on the backbeat.'),
    _UQ('Chunks usually land on:', 'beats 2 and 4, the backbeat', ['beat 1 only', 'every &', 'beat 3'], 'Where a drummer hits the snare.', 'Chunking 2 and 4 turns a plain strum into a groove: D chunk U D chunk U.'),
    _UQ('In a swing (shuffle) feel, each pair of eighths is played:', 'long-short', ['short-long', 'even', 'as triplets of three strokes'], 'Think of a triplet with the middle left out.', 'Each beat splits into three; the down takes the first two parts and the up the third, so it goes long-short.'),
    _UQ('Island-style strums are written in even eighths but often played:', 'swung, with a lilt', ['faster', 'with all downstrokes', 'muted'], 'Hawaiian music sways.', 'Much island music is swung: the &s come a little late, which gives the strum its lilt.'),
    _UQ('Reggae on the ukulele puts the chop on:', 'the offbeats (the &s)', ['beat 1', 'beats 1 and 3', 'every sixteenth'], 'The ‘skank’.', 'A short, damped chord on every & — the downbeats are left empty for the bass and drum.'),
    () => { const P = sample(_strums.filter(s => s.pat.includes('x')), 1)[0]; const j = P.pat.indexOf('x'), a = _countAt(P, j);
      return {q: `In “${P.name}” (${P.pat.map(k => k === '-' ? '·' : k).join(' ')}), the first chunk (x) lands on:`, a, opts: shuffle([a, ...sample(_COUNTS.filter(x => x !== a), 3)]), hint: 'Count 1 & 2 & 3 & 4 & under it.', why: `It falls on ${a}.`}; },
  ],
  triple: [
    _UQ('George Formby’s triple strum is:', 'down with the nail, down with the thumb, up with the finger', ['three downstrokes with a pick', 'down, up, mute', 'three plucked notes'], 'Three strokes to a beat.', 'Index down, thumb down right behind it, index up: three even strokes, like a triplet.'),
    _UQ('The fan stroke is:', 'a triple strum with the fingers fanning out one after another', ['a slow arpeggio', 'a chord with every string muted', 'strumming above the 12th fret'], 'It looks as good as it sounds.', 'The fingers flick out in turn — pinky, ring, middle, index — then the thumb: a roll that rattles the strings.'),
    _UQ('A ‘roll’ in strumming is:', 'the fingers striking one after another in one long stroke', ['a fast tremolo on one string', 'a hammer-on', 'tuning while playing'], 'Like a drum roll.', 'A roll spreads one strum across the fingers (or thumb then fingers) so it rattles instead of hitting all at once.'),
    _UQ('In the split stroke, after a downstrum you:', 'pluck single strings (often A and g) before the next strum', ['stop the strings', 'play harmonics', 'strum upward twice'], 'Formby’s syncopation.', 'Down-strum, then still holding the chord pick a string or two alone: a syncopated rhythm from the vaudeville ukulele.'),
    _UQ('A triplet fits how many even strokes into one beat?', 'three', ['two', 'four', 'six'], 'Say “tri-pl-et”.', 'Three equal parts per beat: the triple strum and the 6/8 roll both live on triplets.'),
  ],
  fingerstyle: [
    _UQ('In most ukulele fingerpicking, the thumb plays:', 'the g and C strings', ['only the A string', 'every string', 'none: thumbs strum only'], 'One finger per string.', 'p takes the 4th and 3rd strings (g and C); the index takes E, the middle A.'),
    _UQ('The index finger (i) usually plays the:', 'E string', ['g string', 'C string', 'A string'], 'Thumb, index, middle — from the chin outwards.', 'p on g and C, i on E, m on A.'),
    _UQ('A ‘pinch’ is:', 'the thumb and a finger plucking at the same time', ['a muted strum', 'a fast hammer-on', 'squeezing the neck'], 'Two notes at once, from opposite sides.', 'Thumb and middle together (g or C with A) mark the beat: the backbone of most picking patterns.'),
    _UQ('p, i, m and a stand for:', 'thumb, index, middle, ring', ['pinky, index, middle, all', 'pick, in, middle, out', 'pull, in, mute, accent'], 'Spanish names: pulgar, índice, medio, anular.', 'The classical labels for the picking hand.'),
    _UQ('In an alternating-thumb pattern on the ukulele, the thumb rocks between:', 'the g and C strings', ['the E and A strings', 'the C and A strings', 'the 5th and 7th frets'], 'Travis picking on four strings.', 'The thumb alternates C and g on the beats; the fingers fill in on E and A between them.'),
  ],
  campanella: [
    _UQ('Campanella means:', '“little bells”', ['“little uke”', '“slow song”', '“the open strings”'], 'Italian.', 'Notes on different strings ring over each other like bells.'),
    _UQ('In campanella style, consecutive notes are played:', 'on different strings, so they ring together', ['on the same string, one by one', 'only on open strings', 'with a capo'], 'Avoid two notes in a row on one string.', 'Each new note goes on a new string while the last one keeps ringing.'),
    _UQ('What makes campanella easy on the ukulele?', 'the high g: an open note between the E and A in pitch', ['the low C', 'four frets per finger', 'steel strings'], 'Re-entrant tuning.', 'With the g tuned high, a scale can step from string to string — C, E, g, A — with every note left ringing.'),
    _UQ('Which ukulele arranger is known for bringing campanella to the uke?', 'John King', ['George Formby', 'Jake Shimabukuro', 'Israel Kamakawiwo‘ole'], 'Classical ukulele.', 'John King adapted the baroque technique of re-entrant instruments to the ukulele, in Bach and Sor arrangements.'),
    _UQ('To keep campanella notes ringing, you:', 'hold the fretted notes down as long as you can', ['lift each finger at once', 'palm mute', 'strum after each note'], 'Let them overlap.', 'Leave fingers down and use open strings: the overlap is the sound.'),
  ],
  barre: [
    _UQ('B♭ on the ukulele (3 2 1 1) uses:', 'the index barred across the E and A strings at fret 1', ['a full barre at fret 3', 'only open strings', 'the thumb over the neck'], 'The first barre chord most players learn.', 'B♭ is 3 2 1 1: the index lies across the 1st fret of the E and A strings, with the middle and ring on the C and g.'),
    _UQ('A movable chord shape:', 'has no open strings, so it slides to any root', ['only works at the 1st fret', 'needs a capo', 'uses all open strings'], 'Every note is fretted.', 'With nothing open, sliding the whole shape up one fret moves the chord up a half step.'),
    _UQ('Slide A (2 1 0 0) up one fret, barring the open strings, and you get:', 'B♭ (3 2 1 1)', ['B', 'A7', 'C'], 'One half step up.', 'A up a half step is B♭: the open E and A become the index barre at fret 1.'),
    _UQ('Am (2 0 0 0) moved up two frets with a barre is:', 'Bm (4 2 2 2)', ['B♭m', 'Cm', 'Dm'], 'A, B♭, B.', 'Two half steps above A is B: Bm is 4 2 2 2.'),
    _UQ('In the barre shape 4 3 2 2, the root is on:', 'the g string', ['the C string', 'the A string', 'the E string'], 'It is the A shape: A has its root on the g string’s 2nd fret.', 'B (4 3 2 2) is the A shape moved up: the root sits at fret 4 of the g string.'),
  ],
  caged: [
    _UQ('On the ukulele, the open chord shapes that move up the neck as one system are:', 'C, A, G, F and D', ['C, A, G, E and D', 'E, A and D only', 'G, D, A and E'], 'The guitar calls it CAGED; the ukulele’s shapes are its own.', 'Each open shape — C, A, G, F, D — moved up and barred plays the same chord in a new place, and they join end to end up the neck.'),
    _UQ('C played 5 4 3 3 (barre at fret 3) is which open shape moved up?', 'the A shape (2 1 0 0)', ['the G shape (0 2 3 2)', 'the D shape (2 2 2 0)', 'the F shape (2 0 1 0)'], 'Take 3 off every fret.', '5 4 3 3 minus three frets is 2 1 0 0: the open A, moved up three frets to C, its root on the g string at fret 5.'),
    _UQ('Why learn one chord in five places?', 'to play it near whatever you are already playing', ['because open chords are wrong', 'to tune the ukulele', 'it is only for jazz'], 'Shorter moves, new colours.', 'Each place voices the chord differently and keeps the hand close to the melody or the next chord.'),
    _UQ('The highest C on the ukulele’s C-shape at the nut (0 0 0 3) is on:', 'the A string, fret 3', ['the g string', 'the C string', 'the E string'], 'Top note of the chord.', 'C on top: A string, 3rd fret.'),
  ],
  capo: QBANK.capo.filter(f => !/guitar|6th|low E|E shape|E-shape/i.test(String(f))),
  tunings: [
    _UQ('A low-G ukulele differs from standard because:', 'the 4th string is an octave lower', ['all strings are a step down', 'it has five strings', 'the C string is higher'], 'Same shapes, deeper bass.', 'Low G turns re-entrant tuning into linear tuning: G C E A from low to high.'),
    _UQ('D tuning on a soprano ukulele is:', 'A D F♯ B', ['D G B E', 'G C E A', 'D A D E'], 'Every string up a whole step.', 'A D F♯ B: the old British and vaudeville tuning, brighter than C tuning.'),
    _UQ('On a baritone ukulele (D G B E), the C-chord shape (0 0 0 3) sounds:', 'G', ['C', 'F', 'D'], 'A fourth lower than standard.', 'The baritone is tuned a fourth below G C E A, so every shape takes the name a fourth lower: C becomes G.'),
    _UQ('In Hawaiian slack-key style, the strings are loosened so that:', 'the open strings ring a chord', ['the ukulele plays quieter', 'it matches a guitar', 'only one string sounds'], 'Kī hōʻalu: loosen the key.', 'Slack key retunes so the open strings make a major chord — G C E G rings C — for ringing open-string melodies.'),
    _UQ('Most ukulele chord books are written for:', 'C tuning: g C E A', ['D tuning', 'baritone tuning', 'low-G only'], 'The common tuning.', 'C tuning is the standard; the shapes are the same with a high or a low g.'),
  ],
  styles: [
    _UQ('The ‘Hawaiian vamp’ is:', 'a short turnaround (II7–V7–I) between verses', ['a strum pattern', 'a tuning', 'a fingerpicking roll'], 'Hawaiian songs repeat their verses with a two-bar link.', 'Hawaiian songs end each verse with a vamp — in G, A7 D7 G — repeated before the next verse.'),
    _UQ('Swing and jazz ukulele lean on:', 'sixth, seventh and ninth chords', ['power chords', 'drop tunings', 'open tunings only'], 'Think 1920s.', 'Jazz-age ukulele colours chords with 6ths, 7ths and 9ths and plays them in swung rhythm.'),
    _UQ('George Formby’s ukulele style is known for:', 'the split stroke and the triple strum', ['slack-key tunings', 'reggae chops', 'campanella'], 'Vaudeville, 1930s Britain.', 'Formby’s banjo-ukulele drove songs with the split stroke, the triple and the fan.'),
    _UQ('Clawhammer on the ukulele:', 'strikes down with the back of a nail, then plucks with the thumb', ['strums with a pick', 'taps the fretboard', 'bows the strings'], 'It came from the banjo.', 'The nail strikes down, the thumb catches a string: banjo clawhammer — best with a high g, the uke’s ‘drone’ string.'),
    _UQ('Chord melody means:', 'playing the tune on top of the chords at once', ['strumming without a melody', 'singing the chords', 'only playing bass'], 'One ukulele, the whole song.', 'The melody note is the top of each chord, so the ukulele plays both together — a jazz and Hawaiian favourite.'),
  ],
};
// the shared chapters keep only questions that make sense on four strings; then the ukulele's own
for (const k of Object.keys(QBANK)) if (!_KOA[k]) QBANK[k] = QBANK[k].filter(f => !/guitar|six strings|6th string|5th string|low E|high e|E A D G B E|Drop D|power chord|bend/i.test(String(f)));
Object.assign(QBANK, _KOA);
