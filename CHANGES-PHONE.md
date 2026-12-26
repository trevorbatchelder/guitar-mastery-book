# Phone pass (under 760 px only; the iPad is untouched, checked pixel for pixel on 7 pages in both orientations)

Built file only. Copy at the PC; each spot is marked `KOA-SESSION PORT`.

## CSS: one block at the end of the last stylesheet, `@media (max-width:759px)` ("PHONE PASS")
- The Chords mode switch fits all five modes (buttons 14px, padding 5px 9px).
- CAGED's four ways in sit in one row (flex, nowrap, chips 13.5px).
- CAGED practice panels (`:is(.cg-list,.caged-shapes).pad-panel`): a top rule and a small uppercase label. The lists read as rows
  (number in the display face, name over its line), matching the iPad's.
- Solo over it: the five grips as one row of thumbnails.
- Climb it: the grip card centred at max 230px (svg 190px); the dashed cover is smaller; `.cg-note` styled.
- `.rhv-cut`/`.rhv-cutname` for the Right Hand crop.

## pwa/src/righthand.js, `rhView`
- `RHV_PHONE = matchMedia('(max-width: 759px)')`. On a phone the svg's viewBox starts at x=300 (the 4th fret to the bridge), so the guitar,
  pick and fingers draw about twice as large. A cream strip with the string names sits at the cut.

## Header tabs on a phone
- In the header block's `@media (max-width:760px)` rule (CHANGES-NAV.md): `.nav{justify-content:space-between}` and `.nav button{flex:1 1 auto;min-width:0;padding:0 2px;font-size:clamp(12px,3.6vw,15px);letter-spacing:-.01em}`, with the underline inset 4px. The text-tab rule had been overriding the phone sizing, so the labels overlapped.
