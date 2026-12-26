# Electric replaces Synth; the count is a British man (KOA-SESSION PORT)

## Electric guitar (pwa/src/audio.js)
- `SM_SETS = {steel, nylon, electric}`. A stored `synth` choice becomes `electric`. `smLoad`/`smPick` skip `electric` (it has no recordings).
- `audio()`: a small amp after the strings. Input `A.ein`, one panner per string in `A.ebus`. The chain is:
  - a 70 Hz highpass, then a tanh drive (2.6, with a little even harmonic, 4× oversampled);
  - a cabinet: 85 Hz highpass, −2.5 dB at 750 Hz, +4 dB at 2.3 kHz, lowpasses at 4.8 and 6.5 kHz;
  - `A.eamp` at .37 into the compressor, plus a 95 ms slapback at .16 and .3 of the room.
- `pluck2(midi, kind, s, el)`: with `el` the string sustains longer (T0 ×1.7, T3 ×1.5, rings 3.4 s), the pick tick is softer, and a pickup
  comb `y[i] -= .85·y[i−D]` is applied, where D = period × .15·2^(fret/12) (max .45).
- `playMidi`'s synth branch: when `SM.voice === 'electric'`, plays `pluck2(..., true)` into `A.ebus[s]`.

## The count's voice
- `VOICE` is now macOS "Daniel" (en_GB). The words are one … six, "ee" (e), "and" (&) and "uh" (a), spoken at 190 wpm.
  They were resampled to 16 kHz and trimmed from the first sound to the end of the word (max 0.5 s). Each was matched to the old clips' level,
  and its `beat` was measured as the first 10 ms window at 40% of the word's peak energy.
- The source WAVs are in `voice-daniel/`. Put them in `pwa/voice` (same names) so build_book.py embeds them, or copy the `VOICE` line as is.

## Sound status line (in ⋯ under Sound)
- `SM.got[v]` / `SM.err[v]` are counted in `smLoad`; `smStatus()` writes `.sm-status`: loading n of 216, ready, or "didn't load … playing the synth" (in the accent colour). It is called from `smLoad`, `setVoice` and when ⋯ opens.
