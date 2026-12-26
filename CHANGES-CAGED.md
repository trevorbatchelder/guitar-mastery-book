# CAGED: four ways in (Learn · Climb it · Stay put · Solo over it)

Built file only (index.html). Copy into pwa/src/caged.js (+ its CSS) at the PC. Each spot is marked `KOA-SESSION PORT`.

## caged.js
- New block before `cagedView`: `CG_MODES`, `CG_PROGS`, `CG_ROMAN`, `CG_STEP`, `cgSpan`, `cgGrips(pc, minor)`, `cgWindowNeck(lo, hi, chord, col)`,
  `cagedPractise(v, tools, st, set, modes)`.
- `cagedView`: builds `modes` (a chip row of CG_MODES, saved as `st.mode`). Any mode but Learn hands off to `cagedPractise`.
  In Learn, the chip row goes in `tools` (iPad) or at the head of the page (phone), and the CAGED_WHAT sentence moves from `tools` into the stage.
- New state keys on 'caged': `mode`, `cs` (climb step), `hide`, `prog`, `pos`, `sc` ('penta' | 'major').

### Climb it
- Path: the key's five grips low to high, then grip 0's `octave` (12 frets up): six steps.
- The ‹ › arrows with letter/fret chips between them; one sentence (this grip, the next one); the grip large (named by the key); the whole-neck view with the current grip lit.
- "Test yourself → Hide it" replaces the grip with a dashed card (letter + fret); tap it to reveal.
- "Say it as you play" lists e.g. C open · A at 3 · G at 5 · E at 8 · D at 10 · C at 12.
- Play: cycleChords over the six; the stage and neck follow.

### Stay put
- Progressions: I–IV–V–I, I–V–vi–IV, I–vi–IV–V, vi–IV–I–V, ii–V–I. Where on the neck = the tonic's five grips (window centre = (lo+hi)/2).
- Each chord takes the candidate nearest that centre, plus 1.5 for a moved C or G shape (stretchy grips).
  Major candidates: D.caged grips of that root (+ grip 0's octave). Minor candidates: E-shape Fm, A-shape Bm and D-shape Em from D.barre,
  slid by d and d+12 (max fret 15), plus the open Am/Em/Dm.
- Names come from `chordName(K.key, false, [deg, 0, q])`. The neck panel ("Your hand stays in the box") shows the window and the sounding chord.

### Solo over it
- The scale shape with the grip's CAGED letter (Major Pentatonic or Major Scale), shifted -12/0/+12 so it holds every note of the grip
  (checked: all 60 grips x 2 scales, 0 misses), with notes outside frets 0–17 dropped.
- Degrees on the dots, the grip's notes ringed. Play runs the shape up and back by pitch. There's a link into Scales (same key, scale and shape).

## CSS
- New `.cg-*` block placed before the CAGED comment. In upright, `.pad-caged.cg-*` rails use an auto-fit grid with `grid-template-areas:none`.

## Layout pass: every way in has Learn's rail
- In `cagedPractise`, a new `list(name, items, cur, pick)` builds a `caged-steps cg-list` panel of numbered rows. The rail of each mode is:
  that list, then Key, then a `caged-shapes` panel. So the grid areas Learn uses ("steps keys" / "steps shapes", 300px tall when upright)
  lay out all four, and the stage picture takes only what is left.
  - Climb: "The climb · say it as you play" list (replaces the path chips on the stage and the "say it" line); Test yourself with a short note.
    The stage title is "‹ n · X shape, fret ›".
  - Stay put: the Progression list, Key, Where on the neck (5 even chips).
  - Solo: a Scale list (pentatonic / major scale, each with a line), Key, Grip thumbnails.
- The old override CSS for the practice rails is removed. New: `.cg-note`, an even `.cg-wherechips` grid, the climb card's max-width 260px.
