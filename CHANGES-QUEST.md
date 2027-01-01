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

## Home (1.0)
- The game page is **Home**: first in `TABS` (`['game', 'chords', 'scales', 'righthand', 'create', 'learn']`), named Home.
- Start-up opens Home unless the URL names a page, and resets `course.open/challenge` so it lands on the map.
- `homeHead()` (pwa/src/home.js) heads the map:
  - first visit (`store 'home.welcomed'` unset): a welcome, three first steps (Chords, first battle, Create), "Got it";
  - afterwards: a greeting by time of day, "Back to" the last section used (`store 'home.last'`, set in `page()`),
    and the last Learn item (`lnLast()`);
  - the streak card (`qc-home`), five section tiles (`HOME_SECS`), and "The Quest · n of 51 battles won".
- The map only scrolls to the wizard when it is out of sight, and never on the first visit.
- CSS "Home" block (`hm-*`).

## Learn topics pass
- The ideas that follow the open one are no longer repeated under it (`lnFit` no longer shows `.ln-ahead`).
- How chords move: the two-column list stays inside its pane.
- Trimmed (runtime, after `LN_SUB`):
  - Keys: dropped "Chords in a key" (the tool shows it), "Neighbors are friends", "The top and bottom" (13 → 10);
  - Chords: dropped "CAGED 2 · Move one up the neck" and "CAGED 4 · Each one joins the next"; the rest renumber as
    CAGED 1–3 (9 → 7);
  - The neck: the "The fretboard" tool is removed (its ideas draw the same fretboard), and Find the root no longer
    shows the fretboard under itself (`also` removed).

## CAGED, focused
- `CG_MODES` is Learn and Climb it. Stay put and Solo over it are no longer offered (their code stays in
  `cagedPractise`); a stored mode that no longer exists opens Learn.
- Learn has three steps: Five open chords · Move one up the neck · One chord, five places. "Each one joins the next"
  folds into step 3's text; "The scale lives around it" is left to Scales and to Learn's CAGED 3 idea.
- Step 3 ends with "Now climb {key} up the neck ›" (opens Climb it). `CAGED_WHAT` drops "each shares notes with the next".

## Map and battle polish (16-bit windows, fog of war)
- Home: the five section tiles and the "Back to" / Learn shortcuts are gone (the tabs do that). The greeting names the
  next battle.
- The map shows only cleared worlds, the current one, and the next one under cloud ("? ? ?", "Beyond the clouds",
  n more worlds). Later worlds are not drawn. `paintFog`, `landInside`, `WHASH`.
- iPad (≥760px): the lands run left to right as one horizontally scrolled trail (`.scene.world.trail`, `.wmap.row`),
  each land one winding row of lessons (`.isle-row.wave`), opened on the current land. Phone: stacked as before.
- Painting: sea swell, shallows round each coast, a cliff face under each land, shadows under props and the road.
- Styling after the SNES role-playing menus: blue gradient windows with a light bevel for land banners, labels, the
  battle question (blinking cursor) and answers (cursor on hover); the map and the battle stage framed; nodes are
  shaded orbs, the open one pulses, locked ones show a padlock.

## Home: one slim bar, one Up Next
- Returning visits: `homeHead()` returns `.hm-bar` — greeting, battles won, streak (flame, count, one-line message that
  says "tonight" after 6pm, next milestone), the week dots (hidden 760–980px), and one `.hb-next` "Up next · World n"
  card (menu-window style, gold ▶). The streak card (`questCard`) is no longer on Home (Learn keeps it); the greeting
  no longer names the battle; the "The Quest · n of 51" label is folded into the bar.
- First visit: the welcome alone, above the map.

## Home: chord of the day, a map that fills the screen
- `.hb-cod` in the bar: a new chord each day from the Styles families (day number × 37 over every style voicing).
  Tap the diagram to hear it (gold ring); "<Style> ›" opens Chords › Styles on that family and chord.
- iPad: the map fills the page below the bar (`fit`: inner min-height), the trail is centred vertically and zoomed up
  to 1.45× to use the height, capped so one land never overflows the width. ◀ ▶ window-style arrows step a land at
  a time and fade at either end. Scrolling uses screen rects (zoom-safe).
- Sea dressing: a few rocks with foam away from the lands. Fewer props inside each land (n % 5).

## Worlds of their own, upright map, battle action
- Upright iPad stacks the lands top to bottom (`phone || tall` = narrow); each land is one winding row, lands alternate
  left and right (`.wmap.one.tall`). No open-sea filler.
- Each world has its own foe (FOES: scorp, thorn, crab, storm, golem, bot, bat; meadow blob, grove ghost) and its own
  landmark on the map (`LANDMARK`: windmill, step pyramid, beanstalk, lighthouse, sky castle, ice spires, works with
  smokestack and cog, hollow tree, dark tower), placed in the first clear spot. Ground detail per world: mown stripes,
  wind ripples, clover patches, ice glints, fireflies. Prop rows have gaps.
- Battle: the quick-cast gauge (`.qz-atb`, 9 s, 14 s for listen/picture/tap questions; answer right before it empties
  = critical: +PTS_QUICK, big spell, white flash, CRITICAL! pop; no penalty when it runs out). Three or more right in a
  row pops COMBO ×n. A hit shakes the arena with a red edge. A foe at low HP trembles. Keys 1–6 answer (numbers
  shown on hover devices), Enter/Space goes on. Answered buttons dim; the right one glows.

## Organic overworld
- `landInside` is now a superellipse (p=8) round each land's content, pushed out by fbm noise (`vnoise`, `fbm`) into
  headlands and bays, seeded per world (`data-seed`), cached per land. Reach varies by world (amp 10–18 art px; 8 for
  Cloudtops; 0 for walled Copperworks; ×0.45 on phones).
- `TERRAIN`: broad high and low ground per world from smooth 2-octave fbm: meadow copses and ponds, dunes red mesas
  and oases, garden tall grass and ponds, frost bare rock and frozen lakes, grove deep wood and swamp pools, keep
  black rock and lava pools.
- Islets off each coast in the world's own ground. Cliffs run under every south-facing coast, headlands included.
- Layout varies land by land: sideways, each land has its own rise or fall, side padding and gap; upright, its own
  indent and depth. Gaps between stacked lands widened (upright iPad 120px, phone 150px) so the sea shows.
- Lands never meet: a coast only reaches points at least GAP (14 art px) closer to its own land's base shape than to
  any neighbour's (`L.nb`, `dOf`). Measured narrowest sea between neighbours, all 9 worlds shown: iPad sideways
  88–146px, iPad upright 60px, phone 72–84px. `scene._lands` is kept for that check.

## Home refinements: speed, chests, back-to-quest
- Map paint ~2.7× faster (≈300 → ≈110 ms on a Mac): `pixelCtx` writes the ground into one ImageData; each land's
  coast is one cached number per pixel (`F`, inside iff F <= grow). Output unchanged (same measured straits).
  `scene.dataset.paintMs` records the last paint.
- A chest at the end of every cleared world (`chestButton`, `chestSprite`): bobs and glows until opened, pays
  1–3 turquoise once (`quest.chests`), pops "+n ✦" and updates the bar.
- Stacked maps (phone, upright iPad): a "▲/▼ Back to your quest" pill appears when your place is off screen.
- Upright iPad lands are at most 86% wide, so sea shows at the sides. Night frame toned down.
- Lesson-kind badges on the stones (`lessonKind`, `KIND_ICON`, `.wkind`): listening, tap the neck, read the staff,
  name the chord shape, final challenge (★, except on the open stone, which already shows ★). Plain question
  battles have no badge. Each badged stone's title/aria-label names its kind.
- Phone: the map has 46px of side room, smaller coast reach (×0.3, pad 3) and slimmer labels, so sea shows on both
  sides.

## Nine refinements
1. The wizard's walk after a win now plays (it never had: `walkAnim` was set but unread). roadView animates `.wwiz`
   from the cleared stone to the new one, then the stone bounces (`.arrive`).
2. `stonePreview(idx, st)`: tapping a stone opens a menu window (world, lesson, kind, stars and best, Start / Replay /
   Not now; Esc closes, Enter starts). Closed by `page()` and on redraw.
3. Stars: `course.stars[key]` = 1 win, 2 flawless, 3 flawless with half or more quick casts; shown under cleared
   stones (`.wstars`), in the preview and the victory window. Older wins show 1.
4. Victory window (`.qz.over`, `.qv`): stars pop in, four stats (spells, hits, quick casts, best combo), the reward,
   a tip toward the next star, streak, and bevelled buttons.
5. First visit: one slim line (welcome, one sentence, "Start here" on the first battle, "Look around first").
6. Reading chapters render inside `.qz.rd`: framed arena, menu-style segmented buttons, framed lesson card.
7. Map keys: on a stone, arrows move between open stones (capture phase, ahead of the page-turning arrows), Enter
   opens the preview; off a stone, ← → still turn the page. Focus ring on stones.
8. Debug hooks removed (`scene._lands`, `paintMs`).

## Reference on the battle page; the quest window
- Battles show the quick reference under the answers (`.qz-ref`, `refShow(Q)`): tabs for each REFS chart in
  REF_FOR[topic], following the question's topic; hidden on the result. The 📋 Chart item is gone from the bar.
  Empty hint/feedback rows collapse; sideways, a shorter scene and answer buttons leave room for it.
- The map has a title bar (`.w-head`): THE QUEST, "World n of 9 · name", nine world tiles (cleared green, current
  gold ring filling with progress, next misty, the rest dark; ??? titles stay hidden), and battles won.
- Upright iPad: the map is a contained window (`.scene.world.boxed`) sized to the page below the bar; the lands
  scroll inside it, as does the Back to your quest pill. Sideways fit measures from below the title bar.

## The logo goes Home
- `.brand` in the top bar is now a button: it clears any open battle (`course.open/challenge = -1`, `LIVE = null`)
  and goes to Home. Hover underlines the name; focus ring for keyboards.

## Home is a home page; the quest shows one world; the World map opens full screen
- `roadView` now appends `homeHead()` + `questPanel()`. The map renderer is `mapScene({solo|full, frame, relayout})`:
  `solo: mi` draws one land, zoomed to fit (`fitS`) and centred; `full: true` draws the whole map (trail sideways,
  stacked and scrolling inside the window upright and on a phone). Node lookups use `nodeBy[globalIdx]`; the wizard's
  frame timer is per scene; the walk after a win plays only in the Home window.
- `questPanel()`: title bar (THE QUEST, world name, world tiles that switch worlds, gold World map button), ◀ ▶ step
  through the worlds you have seen (hidden on phones; tiles do it). Window height = half the page minus its bar on
  the iPad (300 min), ~55% on phones. `HOME_W`/`HOME_AT` keep the chosen world until you move on.
- `openWorldMap()`: fixed overlay `.wmap-ov` (Esc, ×, any page change closes it; `page()` removes it).
- `homeHead()` rewritten (`.hm2`): hello + headline that reads your state (Ready to play? / Nice work today. /
  Welcome back. after 3+ days away), streak and week on the right; four cards: Up next (blue, world progress bar,
  Play), Chord of the day, Rhythm of the day (a `_strums` pattern by date, played twice on the day's chord at 84 bpm
  with the boxes lighting, Practise › opens it on Right Hand), Your journey (ring, battles, stars, worlds, best
  streak). First visit uses the same layout (Start here, Look around first).
- Learn: the Quest card is gone; nine subjects three by three in both orientations (landscape hides the
  "ideas · terms" footer so the lines fit).

## World themes on the map; one song for battles, one for bosses, one for the last boss (27 Dec 2026)
- The nine world themes moved from the battles to the map: `Music`'s `want()` plays the theme of the world on show, and
  `questPanel`'s `go()` calls `Music.sync()`, so the tiles and arrows change the song. The old day and night road songs are gone.
- Battles: `SONGS.battle` ("Crossed Picks") in every world; `SONGS.boss` ("The Gatekeeper") for a world's boss and its Test
  out; `SONGS.final` ("The Last String") for the Final Challenge alone. `foeFor(ch, idx).boss` decides. Its first eight bars are
  the Meadow's tune in the minor (asserted). Reading lessons are no battle and keep their world's theme.
- World 9 has no boss of its own in the road: it ends in the Final Challenge.

## 1.0: XP and levels, free hints, missed questions come back, daily practice, the guitar as an answer (1 Jan 2027)
- ◆ points are XP now (`course.points`, never spent; `addPoints` ignores negatives). `levelOf(x)`: level n needs
  `LEVEL_STEP` (300) × n(n−1)/2. Shown in the battle bar (Lv · XP), on Home's Your journey card, and counted up in the victory
  scene; a level gained is named in the victory window. `PTS_START` is 0.
- Hints are free; a question missed twice (`course.due[id].n >= 2`) shows its hint at once. One free heal a battle.
- Missed questions come back: `dueMark(Q, ok)` and `dueNow(topics, n)`. A miss is asked again four questions on (once, as a
  copy marked `again`), then in 18 hours, then in 6 days; right when due moves it on, wrong starts it again. A battle takes up to
  two that are due, in place of new ones; the daily practice up to six. Ids are topic + (key or text); a factory that will not
  give the same question again lends another on that topic (`dueId` keeps the entry).
- Daily practice (`course.daily`, `dailyOf()`, `goDaily()`): 8 questions from every topic won plus what is due. Counts for
  the streak, pays `PTS_DAILY` (+ flawless), stores no stars and opens nothing. On the map's head (☀ Daily, once a battle is
  won) and as Home's first card once every world is cleared.
- After a lesson's win, `playDoor(topic)`: "🎸 Go play it" to the first of `BOOK_FOR[topic]` that is a playing page
  (Chords, Scales, CAGED, Right Hand). Theory lessons have none.
- The Quick gauge stops while the reference is read (`atbHold`/`atbGo`): opening it or turning to another chart holds it
  until it is closed or the question is answered; the held time does not count against a quick cast.
- The guitar (`GUITAR`, `quest.guitar`, the 🎸 item in the battle bar; off unless turned on): `playAs(Q)` is 'note' when every
  answer is a note name, 'chord' when every one is a chord name, and the roots are all different; tap-the-neck questions are
  'note' (`tapAt`). Notes: the tuner's `autoCorrelate` over a `ScriptProcessor` ring, the same pitch class for 6 blocks of 2048.
  Chords: `MemoRead.read` over 1.4 s from just before a strum, vocabulary = the answers' qualities, matched by root (it heard
  D7 as D on the recorded steel set, so shared-root questions are not played). Anything heard that is not an answer is only
  shown ("🎸 G"). With the guitar on, `buildQuiz` looks a little harder (half the time, four draws) for playable questions.
  Tested on the recorded samples through a stand-in microphone: A, F♯, G, Am, C, Em heard right; D7 as D. Not yet on a real guitar.
- Phones: the bar's items are 41px wide under 430px, so four items, the music and both arrows fit at 390px.
