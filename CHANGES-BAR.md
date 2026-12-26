# The 1.0 transport bar (pwa/src/bar.js `drawBar`; styles: the "TRANSPORT" block at the end of the last stylesheet)

Built file only; marked `KOA-SESSION PORT`. `drawBar()` is replaced whole. The game's own footer (drawGameBar) is unchanged.

One row of groups divided by hairlines, left to right:
1. **Play / Stop.** The button swaps icon and word while playing. Beside it: READY / PLAYING over what Play plays (`focus.label`).
2. **The beat.** Numbered cells, one per beat of the bar. The sounding beat lights up in rust, the 1 in gold. Driven by both Play and the click.
3. **The tempo.** −/+ step by 1 and repeat when held. Under the number: BPM plus the Italian tempo name (Largo … Presto). A filled slider runs 30–240.
   When the tempo changes mid-play, what is playing restarts once, 260 ms after the last change.
4. **Click and Count.** Icon toggles for the metronome and the spoken count.
5. **Sound (Steel/Nylon/Synth) and Tap.** iPad sideways only; Tap is hidden below 1100 px wide.
6. **⋯ menu.** Sound, Tap the tempo, the new **Beats in a bar** chooser (2/3/4/6, stored in `metro.beats`), and the page's own settings (`focus.settings()`).

By screen size:
- **iPad upright:** Sound and Tap move into ⋯; the slider moves into ⋯ too.
- **Phone:** Play is a round icon. The beat shrinks to small pips, and the tempo is compact. The slider, Click and Count go into ⋯; the beat is hidden under 360 px.
