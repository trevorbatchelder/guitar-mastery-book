# Bringing an app up to Fretloom 1.0

Fretloom 1.0 was published on 1 Jan 2027 (commits 61d16ce and 268a3b5). It is the standard every string-instrument app
is brought up to, each keeping its own character. This is the checklist. How the build works is in `CORE-NOTES.md`; what
each feature does in code is in `CHANGES-QUEST.md`.

## What "1.0" means

**Every app**
- Home: a home page on top (hello, Up next, chord and rhythm of the day, Your journey with the level), and below it the
  quest showing one world in a window, with a full-screen World map.
- Learn: nine subjects. The playing pages (Chords, Scales, Right Hand) each have a mode switch and drop-downs, with one
  mood line under a scale or chord and no captions or instructions (see DESIGN-LANGUAGE.md).
- Outfit everywhere; lesson pages never heavier than semi-bold.
- The play bar fits on every iPad held sideways, and the battle bar fits at 390px.
- Create: record an idea, read its key and chords, and write the tab.

**Apps with the game (Fretloom, Koa, Sunburst)**
- Battles: the reference under the answers, chosen by the question (`refFor`); the parry (a wrong answer becomes the
  button); the quick-cast gauge, which stops while the reference is read; a victory scene, then the walk across the map.
- XP and levels (never spent); free hints, shown by themselves on a question missed twice; one free heal a battle.
- Missed questions come back: four questions later, the next day, then a week later.
- Daily practice: ☀ Daily on the map, and Home's first card once every world is cleared.
- "🎸 Go play it" after a lesson with a playing page.
- The instrument as an answer: an optional 🎸 toggle in the battle bar for notes, chords and tap-the-neck questions.
- A story: the hero changes with each world, the world themes play on the map, and battles, bosses and the last boss each
  have their own song. Each app tells its own tale, and its final boss is its own logo.

**Apps without the game (Kindred, Banjo)** take only the "every app" list: the game page is off their tab bar.

## Where each app stands (1 Jan 2027)

| App | Repo (built site) | On the core | Game | To reach 1.0 |
|---|---|---|---|---|
| Fretloom | guitar-mastery-book | is the core | yes | done (1.0) |
| Koa (ukulele) | ukulele-mastery-book | yes, `core/apps/koa` | yes | rebuild; its own hero looks, places, `STORY.form` and vow (below) |
| Banjo | banjo-mastery-book | yes, `core/apps/banjo` | no | rebuild; choose its name (Fifth Peg, Drumhead, Clawgrass) |
| Kindred (voice) | vocal-mastery-book | yes, `core/apps/kindred` | no | rebuild; check the Ridge-line pages still own their look |
| Sunburst (mandolin) | mandolin-mastery-book | **no** (a fork of Fretloom from 26 Dec) | yes (Trevor, 27 Dec) | port onto the core (below) |
| Octave mandolin, metal, bass | — | — | — | new apps on the core (below) |

## The steps, for an app already on the core

1. **Pull, and build to a scratch folder first.** `node core/build.mjs <app> <scratch>`. The build fails if the app's
   profile lacks a key the core's has: add the key (look at Fretloom's value and why it exists in CORE-NOTES.md).
2. **Content the new features need, for apps with the game:**
   - `STORY`: a `form` scene (the last boss's second half) and the vow, or leave them out and the last battle has one half.
   - `HERO_LOOKS`: the core's elf works as it is; an app may dress him for its instrument.
   - `PLACES`: a landmark for every stone. Worlds with more stones than places wrap around.
   - `CAN`: "What you can do now", one per world and only what that world teaches.
   - `BOOK_FOR` topics: "Go play it" follows them to Chords, Scales, CAGED or Right Hand. An app that hides CAGED
     (`chordModes`) gets the next door in the list.
   - The 🎸 item says "Guitar" (the label in `GAME.items`). For another instrument, put the instrument's word there or
     "Play", and check that it fits at 390px.
3. **Check it in a browser** (`python -m http.server` in the scratch folder, with the samples reachable):
   - no console errors on load, or while a battle is won, lost and replayed;
   - a daily practice won (the victory scene must appear);
   - the battle bar at 390px: `#pbar` scrollWidth must equal its clientWidth;
   - the 🎸 path: replace `getUserMedia` with a `MediaStreamDestination` and play the app's own recorded or borrowed
     samples into it. Single notes and open chords should be heard. A seventh may be heard as a plain triad, so
     shared-root questions are not played (`playAs`).
4. **Keep storage apart:** everything on trevorbatchelder.github.io shares one origin. Use the app's store prefix
   (`koa2.`, `sb2.`, …), its own cache names, its own IndexedDB for memos, and a service worker that deletes only its
   own caches.
5. **Build into the app's repo, bump its `sw.js` stamp, commit, push.** Then confirm GitHub Pages built that commit
   (`gh api repos/trevorbatchelder/<repo>/pages/builds/latest`) and that the live `index.html` matches.
6. **Never run** the old `pwa/publish_book.py` in `Projects/Archive/guitar-atlas` or `mandolin-atlas`: they publish the
   old apps over the new ones.

## Sunburst: the port onto the core

Sunburst is a copy of Fretloom from 26 Dec, so fixes don't reach it. Port it, don't patch it:
- Make `core/apps/sunburst/`: a `profile.js` (NC 4, GDAE, store `sb2.`, caches `sunburst-root-*`, IndexedDB
  `sunburst2-memos`, inlays with 10 where the guitar has 9), `data.js` (its `D`, with `D.mando` kept), `modules.js` and
  `quest` (the mandolin Quest curriculum from PORT-PLAN.md), `story.js`, `skin.css`, and `mark.js` (the f-hole logo).
- It keeps adventure mode (Trevor, 27 Dec).
- Build to a scratch folder and compare it side by side with the live Sunburst before replacing the root; the old app
  stays at `/classic/`.

## A new instrument on the core

Start from the closest app's folder (octave mandolin from Sunburst once it is on the core, metal from Fretloom, bass
from Fretloom with its own pages), then write its profile first. CORE-NOTES.md "What the core must handle" lists what each
instrument needs. Research how the instrument is really taught before writing its curriculum (Trevor, 26 Dec).
