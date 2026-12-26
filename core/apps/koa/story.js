const LUTHIER = {kind: 'luthier', col: ['#2a1a10', '#6a4a2a', '#f0c8a0'], name: 'The Luthier', boss: null};
const bossOf = k => ({kind: BOSSES[k].key, col: BOSSES[k].col, name: BOSSES[k].name, boss: 'world'});
const FRET_ACTOR = {kind: 'fretloom', col: FRETLOOM_BOSS.col, name: 'Koa', boss: 'final'};
// who: '' the telling · 'you' the hero · 'luthier' · 'foe' whoever stands on the right
// Koa's tale: a ukulele carved from the last koa tree, its four strings stolen, and the hero who becomes the Wizard of the Ukulele
const STORY = {
  intro: {title: 'The Four Strings', world: 0, actor: LUTHIER, lines: [
    ['', 'Long ago, when the islands rose from the sea, the first Luthier carved a ukulele from the heart of the last koa tree.'],
    ['', 'They called it Koa. Its four strings ran from the Meadow to the Frost, and the whole land swayed to its strum.'],
    ['', 'Then the Dissonance came. It plucked the four strings off Koa and scattered them across the land, and everything they touched fell out of tune.'],
    ['luthier', 'You there, with the little ukulele. Yes, you. I’ve been waiting.'],
    ['luthier', 'That ukulele is no toy. It casts. Every chord you learn is a spell — and on four strings, spells come quickly.'],
    ['luthier', 'Win back the four strings, string Koa again, and you’ll be what this land hasn’t had in an age: a Wizard of the Ukulele.'],
    ['you', 'Me? I only know C.'],
    ['luthier', 'C is one finger. Then three more chords, and you’re away. Mind the blobs: they’ve gone sharp.']]},
  w1: {title: 'The High g', world: 1, actor: LUTHIER, lines: [
    ['', 'The Clover Toad coughs up something thin and bright: the g string, the one that sings higher than it should.'],
    ['luthier', 'The high g! The strangest string of all — tuned above the C beside it. It’s what makes a ukulele sound like a ukulele.'],
    ['luthier', 'Next, the Sunbaked Dunes. The Sand Wyrm has the C string, and it knows every note on the neck.']]},
  w2: {title: 'The C String', world: 2, actor: LUTHIER, lines: [
    ['', 'The Sand Wyrm sinks beneath the dunes and leaves the C string behind, humming middle C.'],
    ['luthier', 'The lowest voice, home of every chord. Two strings now.'],
    ['luthier', 'The Giant’s Garden is next, and everything there grows to a beat. Down, down-up, up-down-up — keep that hand moving.']]},
  w3: {title: 'The E String', world: 3, actor: LUTHIER, lines: [
    ['', 'The Great Snapper’s vines unwind to the island strum. Tangled in them: the E string.'],
    ['luthier', 'Halfway there. Down in the Shoals, an octopus plays chords with all eight arms.'],
    ['you', 'I have four fingers. And C only needs one.'],
    ['luthier', 'Then you’ve three to spare.']]},
  w4: {title: 'The A String', world: 4, actor: LUTHIER, lines: [
    ['', 'The Eightfold Octopus lets go of the A string: reluctantly, one arm at a time.'],
    ['luthier', 'All four strings — g, C, E, A. My dog has fleas!'],
    ['luthier', 'But strings alone won’t hold a tune. The Thunderhead in the Cloudtops stole Koa’s tuning pegs. Learn the keys of the sky and win them back.']]},
  w5: {title: 'The Tuning Pegs', world: 5, actor: LUTHIER, lines: [
    ['', 'The lightning fizzles out. Four tuning pegs drift down like seeds.'],
    ['luthier', 'Now the strings can be brought to pitch. Next, the nut and saddle, frozen deep in Frostfall.'],
    ['luthier', 'Walk every scale, and the Frost Yeti will melt.']]},
  w6: {title: 'The Nut & Saddle', world: 6, actor: LUTHIER, lines: [
    ['', 'The Frost Yeti thaws into a puddle of very embarrassed snow. In the ice: a nut and a saddle of white bone.'],
    ['luthier', 'Where the strings begin and where they end. But a bare neck won’t play a chord.'],
    ['luthier', 'In the Copperworks, the Metronome Engine forged Koa’s frets, and keeps them. Go up the neck and earn them back.']]},
  w7: {title: 'The Golden Frets', world: 7, actor: LUTHIER, lines: [
    ['', 'The Metronome Engine ticks once more, and stops. Its gears spill out a handful of golden frets.'],
    ['luthier', 'Now Koa needs its body back. The Old Hollow Oak keeps a block of koa wood that washed up from the islands.'],
    ['luthier', 'It knows every song’s shape — verse, chorus, vamp. Ask it nicely. Then strum louder.']]},
  w8: {title: 'The Koa Heartwood', world: 8, actor: LUTHIER, lines: [
    ['', 'The Old Hollow Oak bows, and offers a block of golden koa that hums when you hold it.'],
    ['luthier', 'That’s everything. Koa waits in the Shadow Keep, where the Dissonance has written over every song.'],
    ['luthier', 'To get in, you’ll have to read its music.'],
    ['you', 'Read music? Like… the dots?'],
    ['luthier', 'Like the dots. Good news: a ukulele reads exactly where it sounds.']]},
  final: {title: 'Koa', world: 8, actor: FRET_ACTOR, lines: [
    ['', 'Deep in the Keep, Koa hangs in the dark, strung with nothing but shadow.'],
    ['', 'You string it: the high g, C, E, A. Pegs, nut and saddle, golden frets, a body of koa.'],
    ['', 'Its soundhole opens like an eye. The Dissonance is still inside.'],
    ['foe', 'OUT… OF… TUNE.'],
    ['you', 'Everything I’ve learned, then. All at once.']]},
  end: {title: 'The Wizard of the Ukulele', world: 8, actor: LUTHIER, lines: [
    ['', 'Koa rings out: one bright island strum, from the Meadow to the Frost. Every string in the land comes back into tune.'],
    ['luthier', 'Listen to that. In tune, and swaying, for the first time in an age.'],
    ['luthier', 'You’ve earned the name: Wizard of the Ukulele.'],
    ['', 'And the Wizard of the Ukulele played on. Every page of this book is still yours to explore.']]},
};
