const CONNECT_HINT = {cof: 'tap the key the question asks for', intervals: 'listen, then name what you hear', key: 'tap the chord the question asks for', scales: 'build the scale by tapping its notes', capo: 'tap where the capo goes', fretboard: 'find every one of the note'};
/* Koa's Quest: the ukulele the way it is taught (see KOA-RESEARCH.md in the Koa repo). The first world gets four chords
   under the fingers (C, Am, F, G7) before any theory; the strum hand comes next, with the ukulele's own strokes (the
   island strum, the chunk, the triple and the roll) and its own fingerpicking (thumb on g and C, campanella, which the
   high g makes possible). Theory chapters are the book's shared ones, said for four strings. */
const MODULES = [
  {name: 'First Steps', acc: '#c0632e', lessons: [
    {topic: 'anatomy', name: 'Parts of the Ukulele'},
    {topic: 'strings', name: 'g C E A: My Dog Has Fleas'},
    {topic: 'sizes', name: 'Soprano to Baritone'},
    {topic: 'diagrams', name: 'Reading Chord Boxes'},
    {topic: 'firstchords', name: 'Four Chords: C, Am, F, G7'},
    {topic: 'tabread', name: 'Reading Ukulele Tab'}]},
  {name: 'Notes on the Neck', acc: '#c99a2e', lessons: [
    {topic: 'halfsteps', name: 'Half Steps & Whole Steps'},
    {topic: 'accidentals', name: 'Sharps, Flats & Naturals'},
    {topic: 'neck', name: 'Notes on the Fretboard'},
    {topic: 'landmarks', name: 'Dots, Octaves & the High g'},
    {topic: 'octaves', name: 'Tuning the Ukulele'}]},
  {name: 'Strum & Pick', acc: '#b8457a', lessons: [
    {topic: 'strumcount', name: 'Counting & the Island Strum'},
    {topic: 'strumfeel', name: 'The Chunk, Swing & Accents'},
    {topic: 'triple', name: 'The Triple, the Roll & the Split Stroke'},
    {topic: 'fingerstyle', name: 'Fingerpicking: Thumb, Index, Middle'},
    {topic: 'campanella', name: 'Campanella: Little Bells'}]},
  {name: 'Chords & Harmony', acc: '#3a5a9c', lessons: [
    {topic: 'triads', name: 'How Chords Are Built'},
    {topic: 'colours', name: 'Sixths, Sus & Add9: the Island Colours'},
    {topic: 'sevenths', name: 'Seventh Chords'},
    {topic: 'chordsinkey', name: 'Chords in a Key'},
    {topic: 'qualities', name: 'Roman Numerals & Qualities'},
    {topic: 'progressions', name: 'Common Progressions'},
    {topic: 'cadences', name: 'Cadences: How Phrases End'}]},
  {name: 'Intervals & Keys', acc: '#2f8f86', lessons: [
    {topic: 'interval', name: 'What Is an Interval'},
    {topic: 'intervalname', name: 'Naming Intervals'},
    {topic: 'intervalquality', name: 'Interval Quality & Inversion'},
    {topic: 'cof', name: 'The Circle of Fifths'},
    {topic: 'keysigs', name: 'Spelling Key Signatures'},
    {topic: 'keys', name: 'Keys & Relative Minors'}]},
  {name: 'Scales & Melody', acc: '#4f8f4a', lessons: [
    {topic: 'scalewhat', name: 'What Is a Scale'},
    {topic: 'majmin', name: 'Major vs Minor'},
    {topic: 'minorscales', name: 'The Three Minor Scales'},
    {topic: 'pentatonic', name: 'Pentatonics & the Blues Scale'},
    {topic: 'scaledegrees', name: 'Scale Degree Names'},
    {topic: 'modes', name: 'Scales & Modes'}]},
  {name: 'Up the Neck', acc: '#5a6878', lessons: [
    {topic: 'barre', name: 'Movable Shapes & the B♭'},
    {topic: 'caged', name: 'One Chord, Five Places'},
    {topic: 'capo', name: 'The Capo'},
    {topic: 'tunings', name: 'Low G, D Tuning & Baritone'}]},
  {name: 'Songs & Styles', acc: '#7a4a8a', lessons: [
    {topic: 'songform', name: 'Song Sections'},
    {topic: 'twelvebar', name: 'The 12-Bar Blues'},
    {topic: 'styles', name: 'Hawaiian, Swing, Formby & Reggae'}]},
  {name: 'Reading Music', acc: '#7a4a34', lessons: [
    {reading: ['open'], name: 'The Staff & Open Strings'},
    {reading: ['naturals', 'steps'], name: 'First-Position Notes'},
    {reading: ['rhythm', 'eighths'], name: 'Rhythm: Lengths, Rests & Beams'},
    {reading: ['waltz', 'jig'], name: 'Time Signatures: Waltz & Jig'},
    {topic: 'notation', name: 'Rhythm Math & Markings'},
    {reading: ['keyC', 'keyG', 'keyF'], name: 'Key Signatures: C, G & F'},
    {reading: ['ode', 'twinkle'], name: 'Read Real Tunes'},
    {exam: true, name: 'Final Challenge'}]},
];
