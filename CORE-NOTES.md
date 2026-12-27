# Notes for the shared core (the string-instrument family)

A running list, kept while Fretloom keeps changing, of what the shared core must handle. The plan itself is in the
conversation of 2026-12-26: a core plus a profile and a content pack per instrument, built into one `index.html` per app,
each app at its own URL.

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
  Redesign (branch kindred-redesign): everything sung is drawn as land. `kvStage` holds a page's one picture; `kvRidge` draws a
  melody's contour, `kvLane` a vocalise with the half steps still to climb behind it (white is the guide, gold the voice),
  `kvBreath` a breath as a hill, `kvWater` call and answer as a hill and its reflection; Harmony is two ridges. Each page has
  its own sky through `html[data-pg]`; the tab bar sits at the foot; choices open in `kvSheet`/`kvChoose`. The core is unchanged.
- After changing the core: rebuild every app (`node core/build.mjs koa ~/ukulele-mastery-book`, `node core/build.mjs kindred ~/vocal-mastery-book`), bump each sw.js.

## What the core must handle (by instrument)
- Ukulele: re-entrant tuning (high g: the 4th string is not the lowest note), four strings, low-G option.
- Banjo: a short 5th string that starts at fret 5, re-entrant; rolls and clawhammer.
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
