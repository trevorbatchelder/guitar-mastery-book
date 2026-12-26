# Open chords on the iPad: Families as a drop-down

Built file only (index.html). Copy these into the source when back at the PC. Each spot is marked `KOA-SESSION PORT`.

## pwa/src/chordspad.js — `padOpen()`
- The families list panel (`chPanel('ch-fams', …)`) is removed from `.pad-rail`. The rail now holds only Same root and In the key of.
- A drop-down goes into `tools` before the capo: `.ch-chips.ch-famdd` with the label "Family" ("Style" on the Styles tab) and
  `dropdown(f.title, () => ddList(fams…, fi, pick, 'two'), {cls: 'ch-famsel'})`, a two-column list with each family's mood line.
- New helper `cols(el, n, guess)`: measures the box (`getBoundingClientRect`) and calls `chCols(n, width / height)`,
  using `guess` while the box is not yet on the page. Same root, the key and the family's own grid (after `v.append(pad)`) use it,
  so the cards take the biggest size that fits.

## pwa/src/chords.css (or wherever the `.pad-open` rules live)
- Upright: `.pad-open .pad-rail{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}` (was three columns).
- New: `.ch-famdd .ddbtn{min-width:120px}`.
- Sideways: `.pad-open{grid-template-columns:minmax(0,1fr) 440px;grid-template-rows:minmax(0,1fr) 186px;grid-template-areas:"stage same" "key same"}`,
  and `.pad-open .ch-fams{grid-area:fams}` removed.
- New block before the sideways media query: upright, `.tools:has(>.ch-famdd)` becomes a grid so the mode switch has the
  first row and Family and Capo share the second.

## Result (iPad 11")
- Same root cards on their side: 85×193 → 141×193 px. Upright: 95×165 → 133×156 px, in 3 columns instead of 2.
- In the key of, upright: 3 columns at 0.75 of the box instead of 0.6.
- Barre is unchanged (it keeps its Shapes list).
