# Notes for the shared core (the string-instrument family)

A running list, kept while Fretloom keeps changing, of what the shared core must handle. The plan itself is in the
conversation of 2026-12-26: a core plus a profile and a content pack per instrument, built into one `index.html` per app,
each app at its own URL.

**To bring an app up to Fretloom 1.0, follow `core/UPGRADE-TO-1.0.md`:** what 1.0 means, where each app stands, the steps.

## The order (decided by Trevor, 2026-12-26)
1. Finish Fretloom's current feedback first: the Create tab, enemy variety and bosses, the parry, then the story (an
   intro cutscene, and between each world the tale of the hero becoming the wizard of guitar).
2. Build the core from Fretloom; prove it by rebuilding Fretloom and Sunburst on it.
3. **The first app rebuilt on the core is the ukulele (Koa, ~/ukulele-mastery-book)**: it is the instrument Trevor has
   with him. Before rebuilding it, research how the ukulele is taught and played from freely available lessons, in all
   its styles, so Koa follows the ukulele's own way (not guitar logic on four strings). Then octave mandolin, banjo, metal edition, bass.

## How the core works now (built 2026-12-26)
- The core is this repo's `index.html` (Fretloom). Instrument facts live in one profile, `APP` (name, store prefix,
  tuning, string names, inlays, capos, samples, reader range, picking-hand homes, Chords sides); `NC` is the string
  count and everything is drawn from it. `LOW_S` and `stringOf` rank strings by pitch, so re-entrant tunings work.
- App-specific parts are marked regions: `/*@core:name*/ … /*@end:name*/` (profile, data, mark, modules, quest, qz,
  refs, boss, story, skin). `node core/build.mjs <app> <out-dir>` builds an app from `core/apps/<app>/`: `name.js|css`
  replaces a region, `name.after.js` keeps the core's and adds after it. Fretloom builds to itself byte for byte. The
  build checks that an app's profile names every key the core's does, and that the result parses.
- An app without recordings borrows Fretloom's (`samples.borrow`): each note plays the guitar string and fret at that
  pitch, from `../guitar-mastery-book/samples`, cached in the shared `guitar-samples-v1`.
- Koa (`core/apps/koa/`): `gen-data.mjs` makes its D (chords by Koa's voicing search, scale shapes on four strings,
  strums, picking, tunings, staff lessons); the Quest's instrument chapters are replaced and new ones added; the
  shared theory banks drop any question that names guitar strings.
- Not yet on the core: Sunburst (a fork from before the core; its regions would be its curriculum, data, skin and
  course voice). The CAGED, Anchors and "Find the root" tools are guitar-only; an app hides them (`chordModes`).
- An app picks its tab bar (`tabs`), its playing pages (`playing`), the page it opens on (`home`) and what Create writes
  (`writes`: 'tab', or 'melody' for a voice); its own pages go in the `pages` region. Each app keeps Create's
  recordings in its own IndexedDB (`<id>-memos`; Fretloom's stays `fretloom-memos`): the family shares one origin.
- Kindred (`core/apps/kindred/`, 27 Dec 2026): the voice, no game (Trevor). Tabs Practice · Chant (kirtan, mantra, breath, sit) · Harmony (ten styles) · Create ·
  Learn; `pages.js` holds the three voice pages, the sung tone (`singTone`), the mic follower (`Listen`) and the voice
  meter that replaces the tuner. `voice.json` is the first Kindred's D, kept under `D.voice`; `gen-data.mjs` adds it to
  the core's theory and rewrites Learn for a voice. The string pages are built but off the tab bar.
  Redesign (27 Dec 2026): everything sung is drawn as land. `kvStage` holds a page's one picture; `kvRidge` draws a
  melody's contour, `kvLane` a vocalise with the half steps still to climb behind it (white is the guide, gold the voice),
  `kvBreath` a breath as a hill, `kvWater` call and answer as a hill and its reflection; Harmony is two ridges. Each page has
  its own sky through `html[data-pg]`; the tab bar sits at the foot; choices open in `kvSheet`/`kvChoose`. The core is unchanged.
- The banjo (`core/apps/banjo/`, 27 Dec 2026, working name Banjo): no game, opens on Right Hand. `gen-data.mjs` makes and asserts its D
  (`source.json` holds the first banjo book's words, tunes and clawhammer bars); `pages.js` replaces Right Hand (Rolls · Clawhammer ·
  Licks & tunes, patterns in `D.hand`) and Learn's right-hand pictures; the game page is taken out of PAGES there.
- **A short string** (`APP.short`, {string: the fret it starts at}): frets are counted from the nut everywhere, so on a banjo's 5th
  string 0 is open, 1–5 do not exist and 6 is a half step up. Never write `OPEN_MIDI[s] + f`: use `midiAt(s, f)` / `pcAt(s, f)`,
  `onNeck(s, f)` when offering frets, `seat(s, f)` for where a note is drawn. `neckBoard` narrows the neck below the short string.
- Four profile keys came with it, every app names them: `short`, `gaps` (spaces between strings a diagram leaves room for), `dots`
  (inlays drawn on a neck) and `roots` (the strings that name a movable chord). Koa keeps the guitar's values so nothing moved; `gaps: 3`,
  `dots: [5, 7, 10, 15]` and its own `roots` would fit it better.
- A voice with no recordings: `samples.modelled` ({voice: numbers}), played by `pluckHead()`, a string over a skin head.
- After changing the core: rebuild every app (`node core/build.mjs koa ~/ukulele-mastery-book`, `node core/build.mjs kindred ~/vocal-mastery-book`, `node core/build.mjs banjo ~/banjo-mastery-book`), bump each sw.js.

## What the core must handle (by instrument)
- Ukulele: re-entrant tuning (high g: the 4th string is not the lowest note), four strings, low-G option.
- Banjo: done (above). Create's reader hears the drone's g as an overtone of the 3rd string at times, and leaves the 5th string open in every tab it writes.
- Metal edition: 7 or 8 strings, drop tunings, distortion and palm-mute sounds, its own skin.
- Octave mandolin: long scale, wider stretches (fingerings differ from Sunburst's).
- Bass: bass clef, single notes, different pages (arpeggios and grooves instead of strummed chords).

## Things in Fretloom that are instrument-specific today (move them into the profile)
- `OPEN_MIDI`, `OPEN_PC`, `STRINGS`; about 57 places with six strings built in (`5 - s`, `6 - s`, `length: 6`, `sy(5)`).
- Inlay frets `[3, 5, 7, 9, 12]` (mandolin: 10, not 9).
- Create: `MemoRead` RANGE (`lo`, `hi`) and `DEFAULTS.chops`; `noteStrip` and the tab (`Transcribe`) use `OPEN_MIDI`
  and `STRINGS`, so they follow the profile already. `Transcribe.fingering` assumes the lowest string is the lowest
  note: re-entrant tunings need it to rank strings by pitch, not by number.
- The Quest: `MODULES`, question banks, the story (`STORY`: each app tells its own tale, e.g. the hero becoming the
  wizard of the ukulele; the relics are its strings and parts), `REFS`, the reading chapters, the story text, foe rosters and bosses
  (`ROSTER`, `BOSSES`, `FRETLOOM_BOSS` is the app's own mark: each app's final boss should be its own logo).
- Wording: the app name in the greeting, backups, pixel title, Create texts, the tuner.
- Storage keys and cache names must be per app (`sb2.`, `sunburst-root-*`, …), and a service worker deletes only its own
  caches.

## Shared code that should stay identical across apps
- The frame, Home, practice bar, motion, the battle engine (foes, bosses, strikes and parry, critical window), Create
  (memos, songs, the reader, Transcribe), Learn's machinery, the tuner, backups.

## Fixes made in one app that the core must carry
- `table.ref.grid{display:table}` (reference tables were scrambled by `.grid`).
- Service workers clear only their own caches.
- Learn subjects need at least one tool (an empty `tools` crashes `lnColNode`).

## The hero, the story, the places, the road (28 Dec 2026)
- `@core:hero`: an elf drawn in layers, ten looks (`HERO_LOOKS`, `HERO_HAS`): 5 the wizard, 7 and 8 gold (8 much the stronger), 9 long black hair and a
  rose light, reached in the 'form' scene. `auraOf` makes the fire round any sprite. The stock 16 x 16 mage is gone.
- `@core:stage`: plays a story line's cues (its third part, e.g. `'grow cam:hero'`; the list heads the region). A cue whose outcome matters must use `later(fn, ms, true)`, so tapping ahead still lands it. A story with no cues plays plainly.
- The story's voices are `Music.say` (made live, no recordings): `VOICE` is who sounds like what; `gm.story.voice` is the Voices button.
- `@core:story`: an Obelisk took everyone's attention; Fretloom is the blade that breaks it (gathered in pieces, whole in w8). `CAN`: what each world lets you do, one per module, only what it teaches. `VOW` is Trevor's own line and the game's last words: never reword it, never put anything
  after it. He finds it a piece at a time in worlds 1, 3, 5, 7 and 8. Line marks: 'grow', 'reveal', 'vow'.
- `opening` is one scene with the unwinnable fight inside it: `playStory(ids, done, {fight: true})` stops at the `fight` line, runs `OMEN`, and `RESUME` goes on. `BLIGHT(world)` paints the sickness over unwon lands (arena, stage, map). `foeSprite(..., free)`: every creature has a splinter in its brow unless free; `el.beaten` sets it free. `dawn` then `end` close the game.
- References are chosen by the question: `refFor(Q)` looks at its kind (`REF_KIND`), then its words (`REF_ASK`), then its topic (`REF_FOR`). `REF_SIX` are charts for six strings in standard tuning only. `tabStaffWindow()` is the full tab to sheet music breakdown.
- A win: `victoryScene()` (its own `Music.stinger`), then the victory window; "Next battle" goes by `walkToNext(from)` over the world map. Reduced motion skips both.
- The last battle has two halves: at half its strength the Scroll leaves Fretloom and is a phone (`STORY.form`; an app without that scene has one half).
- Foes grow with the worlds (`foePixels`, power 0 to 10: shading, horns, red eyes, spikes, fire). A wrong answer becomes the PARRY button in place.
- `@core:places`: `PLACES`, a landmark for every stone in lesson order, on the map and behind its battle; `WAYS`/`wayLine`/`paintWay`, a path per world.
- Developer mode (`DEV`, stored as `gm.dev`, switch in the Backup panel): every world and stone open; progress is not written to open them.
- `@core:idle`: PUT AWAY since 28 Dec 2026 (`IDLE_SHOWN = false`); set it to true to bring it all back. The tile on every page and its shop (`IDLE_ON`, Fretloom only). Picks come three times as fast while notes are being played
  (`audio()` stamps `idlePlayed`; the 8-bit music does not count). Hearts, strings, armour and boots count in battles; stars still need an unhit win.
- A battle no longer ends for want of questions when hits are parried or turned aside: more are asked.
- Koa shares all of this at its next rebuild, except the road; its story and boss are its own. Its worlds go round `PLACES` again if they have more stones.
- 1.0 (1 Jan 2027), all outside the regions, so every app gets them at its next rebuild: XP and `levelOf`, free hints, one free
  heal, `course.due` (missed questions come back), the daily practice, "Go play it", the Quick gauge held by the reference, and
  the guitar as an answer (`GUITAR`, `playAs`, `tapAt`). See CHANGES-QUEST.md. Kindred and Banjo have no game: nothing shows.
