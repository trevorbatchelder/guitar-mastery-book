# Chords · Styles: changes made to the built index.html

These edits were made directly to the **built** `index.html`, because the source on the PC couldn't be reached.
They need copying into `pwa/src/` before the next `build_book.py` run, which would otherwise overwrite them.
Search `index.html` for `KOA-SESSION PORT` to find every touched region (9 marks).

## What it does
- Chords has a fifth mode, **Styles**, after Anchors. It shows the chords that suit a way of playing:
  - Travis picking
  - Bossa nova
  - Ballad arpeggio
  - Waltz 3/4
  - Boom-chick
- Each style has:
  - a terse mood line;
  - its own chord cards, with the bass strings the thumb hops between marked as Travis marks them;
  - a **Goes with** progression row (▶ plays it in the style's feel);
  - **Patterns →**, which opens the matching pattern on the existing Right Hand page. The Right Hand page itself is unchanged; only its kept state is set.
- A tap on a card, or Play on the practice bar, sounds the chords in the style's feel. The first time a style is picked, the bar's tempo and beats are set to the style's own; a tempo you change afterwards stays.
- **Layout:**
  - On the iPad (760 px and wider), Styles uses Open's stage-and-panels layout, with the styles list in place of Families.
  - On the phone, it uses Open's phone layout.
- **Travis picking has moved:** it is no longer a family of Open. Open now lists the chord families only. A kept `pg.chords.fam` that pointed at Travis falls back to the first family, Major.

## Regions, and where each belongs

| index.html region | belongs in | change |
|---|---|---|
| CSS after `.tv-mark.first text` | `pwa/src/styles.css` (new), or next to `.tv-mark` in the Travis CSS | `.st-goes` row (Goes with, ▶, Patterns →) |
| `CHORD_MODES` | the Chords page source (template's CHORDS section) | adds `['styles', 'Styles']` |
| Chords `draw()`: the line after `changesView` | same | `if (ui.mode === 'styles') return stylesView(v, tools);` |
| Chords header comment | same | describes Travis's move to Styles |
| Open (phone): `const fams = D.families, …` | same | was `D.families.concat(D.travis)` |
| `function padOpen(v, tools, opt = {})` | `pwa/src/chordspad.js` | takes `opt {fams, key, label}`: the list to show, its state key, and the list's panel label (defaults: `D.families`, `'chords'`, `'Families'`). Open calls it as before. |
| `travisCard`: step | `pwa/src/travis.js` | `60 / M.bpm / ((c.grid \|\| {}).div \|\| 2)`: a card plays at its own grid |
| `travisPlay` | `pwa/src/travis.js` | each chord's own `grid {div, per, bar}` (click every `per` steps, accent at `bar`); Travis's own data has no grid, so it keeps exactly its old eighths |
| block `STYLES, the fifth mode of Chords` (before LEARN) | `pwa/src/styles.js` (new), spliced after `pwa/src/travis.js` | `STYLE_PATTERNS`, `D.styles`, `styleTempo`, `styleOpenRH`, `styleGoes`, `stylesView` |

## Notes for the source
- `D.styles` is built at runtime from `D.travis`, so it must come after the Travis code:
  - Travis picking is `D.travis.chords`, plus G/B.
  - Waltz 3/4 uses `D.travis` shapes by name.
  - Bossa, Ballad and Boom-chick carry their own shapes in the block.
  - If you'd rather keep shape data in the export (`pwa/export_travis.py` style), move those three lists into the book data and keep the builders.
- The feel builders mirror Right Hand · Fingerstyle's step shape (`{notes: [[string, fret]], rh: [...]}` with `grid`):
  - Travis is "Travis, basic".
  - Ballad is "Up and back".
  - Waltz is "Waltz 3/4".
  - Boom-chick is bass on 1 and 3 with the chord on 2 and 4.
  - Bossa is the thumb on 1 and 3 with the fingers on the 3-2 bossa clave.
- "Patterns →" targets, by name:
  - Travis → Fingerstyle · Travis Picking · Travis, basic
  - Bossa → Fingerstyle · Going Further · Pinch (Right Hand has no bossa pattern)
  - Ballad → Fingerstyle · Six Basic Patterns · Up and back
  - Waltz → Fingerstyle · Six Basic Patterns · Waltz 3/4
  - Boom-chick → Strumming · Bass & strum · Boom-chick
- `sw.js`: the cache version was bumped. `build_book.py` sets it on the next build anyway.

## Round 2
- `chQ` (Chords page helpers, near `chMinor`): strips a slash bass only when a note follows the slash, so C6/9 keeps "6/9" (capo "sounds as" label). Marked KOA-SESSION PORT.

## Styles, upright
- `padOpen` adds class `ch-styles` when `opt.key === "styles"`. In the upright block: `.pad-open.ch-styles{grid-template-rows:minmax(0,3fr) minmax(0,1fr)}`.
# Styles: Metal, Flamenco, Folk, Jazz (pwa/src/styles.js) — KOA-SESSION PORT

- Four strummed styles after Boom-chick, built with `S(name, frets, fingers, root, 'note names')` (thumb `[]`).
  - Metal: E5 F5 G5 A5 B♭5 C5 D5 · goes E5 F5 E5 G5 B♭5 A5 · 150 bpm · Right Hand "Muted gallop".
  - Flamenco: Am G Fmaj7 E Dm E7 · goes Am G Fmaj7 E (the Andalusian cadence) · 110 bpm · "Rumba".
  - Folk: G Cadd9 Em7 Dsus4 D Dsus2 Asus4 Am7 (the 3rd-fret anchor grips) · goes G Cadd9 Em7 Dsus4 · 96 bpm ·
    "The one everyone learns".
  - Jazz: Dm7 G7 Cmaj7 A7 Fmaj7 Em7 · goes the ii–V–I(–VI) · 120 bpm · four to the bar · "All down".
- `STYLE_PATTERNS` gains strum patterns written as text (D down, U up, X chuck, d palm-muted down, - rest):
  metal (16th gallop), rumba, camp, jazz. Steps carry `dir` and `mute`.
- `tvNote`: a step with `dir` sounds its notes 12 ms apart (low→high, or high→low for U); `mute` is the length of a
  damped hit.
- `travisCard` draws no thumb row when `c.thumb` is empty.
- All voicings are checked: the sounded pitch classes equal the named notes (E7♯9 dropped with the funk set).

## Five more (same pass)
- Blues shuffle (A7 D7 E7 B7 A9 E9 · triplet shuffle · "Shuffle feel"), Rock (E5 G5 A5 C5 D5 B5 · chug then ring ·
  "Chug, then ring"), Funk (E9 A9 E7♯9 Em7 D9 B7 · 16ths with chucks · "Funk chucks"), Reggae (top-three-string triads
  Am D G C F Em · offbeat chops · "Reggae skank"), Celtic (D Dsus2 Dsus4 Asus4 G Bm · 6/8 · "6/8 roll").
- Patterns added: shuffle, rock, funk, reggae, jig. Fourteen styles in all; the iPad style bar is 7 across × 2 rows.

## Bluegrass + real muted hits
- "Boom-chick" style is titled **Bluegrass** (mood: "boom-chick · the bass on 1 and 3, the strum on 2 and 4"). The Right
  Hand pattern keeps its name Boom-chick.
- `tvNote`: an X step plays `chuck()` (Right Hand's scratch); a d step plays each string with `kind: 'mute'` (the
  book's palm-muted sound) instead of a shortened ringing note, which the electric amp's drive and echo smeared into a
  continuous wash. Strum stagger 8 ms.

## De-duplicated (13 styles)
- Waltz 3/4 removed (its chords were all Travis picking's; 3/4 lives on Right Hand). STYLE_PATTERNS.waltz removed.
- Rock: open rock grips E A D Asus4 Dsus4 B F♯m · goes A Asus4 A D Dsus4 D E. Power chords are Metal's alone.
- Celtic: Em, Em(add9), D/F♯, G5 (no third), Bm7 (open strings), A7sus4 · goes Em D/F♯ G5 A7sus4 Bm7 Em(add9).
  No longer shares grips with Folk or Ballad arpeggio.
- Blues shuffle: E7 A7 B7 C7 B♭7 · goes E7 A7 E7 B7 A7 E7 C7 B7 (the 9ths stay with Funk).
- No two styles share more than one voicing, except Travis picking (the 17 standard open chords) with a few.
