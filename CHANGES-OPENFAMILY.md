# Open chords on the iPad: capo drop-down, narrow families rail, cards with a minimum size

Built file only (index.html). Copy into the source at the PC. Each spot is marked `KOA-SESSION PORT`.
(Replaces the earlier "Families as a drop-down" round: the families rail is back.)

## pwa/src/chordspad.js — `padOpen()`
- Capo: the labelled chip row (`.ch-chips.ch-capo`) is replaced by
  `dropdown(st.capo ? `Capo ${st.capo}` : 'Capo: none', () => chipRow([0..5], st.capo, pick), {cls: 'ch-capodd'})`,
  appended to `tools` right after the mode switch.
- Families rail unchanged in content (`chPanel('ch-fams', …)` first in `.pad-rail`).
- New `fit(el, n, guess)` for Same root and In the key of: measures the box and takes the `chCols` layout if its cards are at
  least `MIN = 100` px wide. Otherwise it fits as many 100 px columns as the width allows; if that still needs more than one row, the
  box gets class `ch-scroll` with fixed row height `--rh` (clamped 140–175 px) and scrolls.
- `cols(el, n, guess)` (measured `chCols`) also sizes the family's own grid after `v.append(pad)`.

## pwa/src/chords.css (`.pad-open` rules)
- Upright: `.pad-open .pad-rail{grid-template-columns:150px minmax(0,1.15fr) minmax(0,1fr)}`.
- Families rail: rows `minmax(38px,auto)`, a single `minmax(0,1fr)` column, button font 14.5px with padding 4px 8px, mood line 11px on one line
  ending in "…".
- `.ch-fit.ch-scroll{grid-auto-rows:var(--rh);overflow-y:auto;…}` with a soft fade at the bottom (mask-image) so it is clear there is more to scroll to.
- `.ch-capodd .ddbtn{min-width:118px}`.
- Sideways: `.pad-open{grid-template-columns:minmax(0,1fr) 350px 160px;grid-template-rows:minmax(0,1fr) 186px;grid-template-areas:"stage same fams" "key key fams"}`
  (the key row now runs under the stage and Same root together, so all seven fit in one row).

## Round 3 (upright iPad, capo button)
- New CSS block `@media (min-width:760px) and (orientation:portrait)` before the sideways block (KOA-SESSION PORT):
  - stage rows `.6fr / 1fr`;
  - families column 104px, names only (`small` hidden), rows `minmax(34px,1fr)` so the list fills its height;
  - `.ch-facts` hidden;
  - `.ch-big` at 25% with a panel background, a 2px ink inset outline and a 16px radius; name 38px.
- Capo: label "Capo · none" / "Capo N". `.ch-capodd{margin-left:auto}` puts it at the far right. Its `.ddbtn` is a pill (1.5px ink border, radius 999px, 44px tall)
  and the panel opens right-aligned.

# Scales · Join two plays every run (pwa/src/scales.js and scalespad.js)
- New `scJoinSeq(runs, from)`: all runs from the one showing onward, as one sequence, with `at(i)` → [run, index in run].
- The phone page and `scalesPad` play `all.seq`. As playing moves into the next run, the run buttons (iPad) or the step title (phone) and the tab follow.
