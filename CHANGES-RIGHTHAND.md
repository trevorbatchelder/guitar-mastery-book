# Changes to port back to the source tree

Only the built `index.html` was edited. Every new region sits in a block headed
`KOA-SESSION PORT`. The pattern data, the lesson text and the other pages are unchanged.

## Right Hand

| Region in index.html | Belongs in |
|---|---|
| JS block `KOA-SESSION PORT: RIGHT HAND · how it moves`, placed just before the `RIGHT HAND (Strumming · Fingerstyle)` banner. It holds `RHV_COL`, `rhPairs`, `RHV` and `rhvTempo` (Slow), `RH_CUE` and `rhCues` (cues), `rhView` (strings view), `rhControls` (Step and Slow), and the `#pbar` observer that keeps the Slow chip's tempo current. | `pwa/src/righthand.js` |
| Strum branch of the Right Hand page: it builds `rhv`/`rhc`, passes `view`/`ctl` to `rhStrumPad`, appends them before the grid on phone, wraps `setFocus` play with `rhvTempo`, and calls `rhv.at(j, step)` in each step's ui callback and `rhv.at(-1)` on stop. | `pwa/src/righthand.js` (the Right Hand page render) |
| Finger branch: it builds `rhv`/`rhc` (Step plays each note with `playMidi`), passes `view`/`ctl` to `rhFingerPad`, appends them before the finger row on phone, and wraps `tabPlay` with Slow plus `rhv.at`. | `pwa/src/righthand.js` |
| `rhStrumPad(…, view, ctl)`: the stage is now set, title, mood, `.rhv-row` (view with controls), grid, marks. | `pwa/src/righthand.js` |
| `rhFingerPad(…, view, ctl)`: the stage is now set, title, mood, view, `.rh-tabrow` (tab with controls). The small left-hand chord diagram and the p-i-m-a key are no longer appended to the stage; the view now shows both. | `pwa/src/righthand.js` |
| CSS block `KOA-SESSION PORT: RIGHT HAND · how it moves`, placed after `.st-goes .st-rh{margin-left:auto}`. It holds the `.rhv-*` styles and the iPad landscape/portrait fit rules, with selectors raised to `.pad.rh…` so they beat pad.css. | `pwa/src/righthand.css` |
| `sw.js` cache version bumped. | `sw.js` (or the build's version stamp) |

### Notes
- **Orientation:** the strings view is the player's view looking down at the guitar: low E on top, so a downstroke moves down the picture. The caption says "as you see it, looking down". This is the **reverse** of the tab and the Chords-page neck, which put high e on top.
- **Strumming** draws exactly what `strum()` plays:
  - D, X and M cover every sounding string of the chord.
  - U covers the sounding strings from D up.
  - B hits the lowest sounding string.
  - x is a chuck: the strings go dead and the fretting fingers loosen.
  - M also lays the palm on the bridge.
  - X is drawn with a heavier stroke.
  - On a gap (`-`) the hand swings past without touching the strings. Its direction comes from the grid parity on even grids; otherwise it goes against the last stroke.
- **Fingerstyle:**
  - Each named finger plucks its string; a pinch draws a line between p and the finger. p is rust, i navy, m teal and a plum.
  - A dotted ghost shows the next string the thumb goes to.
  - The plucked string turns gold; the one before keeps ringing in a paler colour.
- **Finger-to-string pairing:** the data lists `rh` from the top string down (the same order the tab stacks them) and `notes` from the bass up. `rhPairs` sorts the notes high to low before pairing them. I checked this on all 32 multi-note steps, and every one gives a valid p-below-i-below-m-below-a order.
- **Cues** are 2–3 lines per pattern. They are taken only from existing text (the Learn quiz "why" sentences) and picked by the pattern's features. A pattern with nothing that applies gets no cues.
- **Step** (‹ ›) plays one step with sound. **Slow** plays at half the bar's tempo, never under 40; its setting is kept in `gm.rh.slow`.
