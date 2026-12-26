# Quest + Learn pass (1.0) — port notes for pwa/src

All edits in index.html are marked `KOA-SESSION PORT`.

## Quest tab (the game)
- `TABS` gains `'game'`; the page is named **Quest**. `page()` no longer skips it, the nav no longer maps game → learn,
  `PAGE_ORDER = [...TABS]`.
- Streaks (new block after `buildQuiz`, pwa/src/quest.js):
  - `store 'quest.days'` = {YYYY-MM-DD: wins}; `'quest.best'`; `'quest.miles'` (milestones paid).
  - `questWin()` is called from `finish(won)`; the first win of a day extends the streak.
    Milestones `QUEST_MILES` 3/7/14/30/60/100 days pay 1/2/3/5/8/12 turquoise (`course.gems`) once each.
  - `questStreak()` counts back from today (or from yesterday if today isn't done yet).
  - `questCard(cls)`: flame + streak, last 7 days, status line, "Next battle" (`questGo(i)`).
    Shown at the top of the map (`qc-map`) and in Learn's tenth place (`qc-learn`; phone: under the grid).
  - The victory screen shows the day's streak and a "Next battle →" button.
- New question kinds (`QZ_EXTRA`, mixed into `QBANK` topics by `QZ_FOR`):
  - tapNote, tapAny, tapOctave: answer on a neck (`Q.tap = {frets, lit, good(s,f)}`, drawn by `qNeck`);
  - hearQuality, hearSeventh, hearInterval: `Q.listen()` plays on open and on "Hear it again";
  - staffName, staffTap: `Q.pic()` draws `gStaffCard`;
  - nameShape: a chord box without the note names.
  - `Q.key` (optional) is used for de-duplication instead of `Q.q`.
- quizView: wrap gets class `qz` (+ `has-vis`, `is-tap`); new `.qz-vis` slot between the question and the answers;
  the feedback scrolls into view after an answer.
- CSS "Quest" block (end of the last style block): iPad battle is a full-width grid — big scene, 30–34px question,
  2×2 answer tiles 86–120px tall, picture beside the answers; landscape caps the scene at 860px.
- Game bar: labels hide below 900px (was 820); on phones the arrows and bar hearts hide so it fits.

## Learn
- The Courses row is gone (iPad and phone). Learn's tenth place is the Quest card.
- **Tab to staff** is a tool in Notes & intervals (`LN_TOOLS.tabstaff`): pick a tune from `D.staff`, toggle layers
  (rhythm, names, staff, bars, key), Read along; "One note": tap a first-position fret, see it on the staff.
  State: `LS.t.tsl`, `LS.t.tsly`, `LS.t.tsn`.
- Trimmed repeats (runtime, after `LN_SUB`): dropped Rhythm "The strumming hand", How chords move "The V wants to go
  home", Tunings "Each fret is a semitone"; moved "Tab and staff together" and "Guitar sounds an octave low" from
  Rhythm to Notes & intervals. Port by editing the learn data instead.
- The game's Reading Music world (the reading chapters) is unchanged.
