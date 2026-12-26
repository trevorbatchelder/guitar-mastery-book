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

## Round 4: the stage chord heads the grid (Open and Barre upright, Styles always)
- `padOpen`: `flow = styles || !CH_WIDE.matches`. With flow, `big` gets class `ch-bigcell` and becomes the first child of the family grid
  (`.ch-grid.ch-flow`, spanning 2×2), and the pad gets `ch-flowpad`. Columns come from the new `chFlowCols(grid, n)`: 3–10 columns, at least
  three rows (so a full row runs under the big chord), with the largest card that fits.
- Styles (`opt.key === 'styles'`): no rail at all (no Families, Same root or key). Instead a `.ch-stylebar` of five buttons (name and mood,
  with a coloured left edge) heads the stage. `.pad-open.ch-styles` is a single "stage" area.
- `stylesView` (pwa/src/styles.js): the cards are now `.ch-fam .ch-grid > .tv-card`, so the stage card is not counted.
- `padBarre`: the same flow upright, with `chFlowCols`.
- CSS: a new block before the sideways block styles `.ch-flow .ch-bigcell` (span 2×2, align-self stretch, height 100%, panel background, 2px ink inset,
  tight 3px padding, facts hidden, name 34px), `.ch-stylebar` and the upright rows: Open `1fr / .85fr`; Barre `1fr auto auto` with the Shapes list
  in 2 columns, names only, and Slide-it-to rows 44px.

## Round 5: the stage box is one size on every page
- With flow, `--n` is fixed: 5 upright, 7 sideways (Open, Barre, Styles). `chFlowCols` is no longer used.
- `.ch-fit.ch-flow{grid-auto-rows:156px;align-content:start;overflow-y:auto}`: fixed rows, so the 2×2 box is always 316×318 upright and 326×318 sideways.
  A long group scrolls inside its grid.
- Open upright: pad rows `auto minmax(0,1fr)`, with the grid `flex:0 1 auto;max-height:480px` (three rows).
