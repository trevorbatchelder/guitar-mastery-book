# Recorded guitar (KOA-SESSION PORT)

Fretloom now plays recorded steel-string or nylon guitar instead of the Karplus-Strong synth, with Synth still available.
Search index.html and sw.js for `KOA-SESSION PORT: recorded guitar`.

## Files
- `samples/steel/`, `samples/nylon/`: 430 AAC files, `<string>-<fret>-<layer>.m4a` (string 0 = low E), frets 0-17,
  layer `s` (steel Vel02 / nylon Vel01Finger) and `h` (steel Vel03 / nylon Vel02Pick). About 5 MB per set.
- `samples/LICENSE` (CC0 1.0) and `samples/README.md` (source: Meta Open Sound, Meta Steel / Nylon Guitar v1.0.1; how they were cut).
  Copy `samples/` into the PC project as a static folder the build publishes unchanged.

## index.html (belongs in pwa/src/audio.js)
- `audio()`: a second bus `A.sout` / `A.sbus` (six string panners) straight to the compressor plus a 0.22 send to the room,
  bypassing the synth's body EQ; `audio()` also calls `smLoad(SM.voice)`.
- New block before `playMidi`: `SM_SETS`, `SM`, `smLoad(v)` (fetch + decode, 6 at a time; start offset at the pick; level
  matched to pluck2's formula, capped at 2.5x the set median), `smPick(midi, string, kind, gain)` (own string and fret,
  nearest fret retuned if missing, layer `h` when gain >= .36), `setVoice(v)` (stored as `gm.voice`), and a one-time
  first-pointerdown `audio()` so loading starts early.
- `playMidi`: plays the recording when one is loaded; palm mute = lowpass 1.1 kHz + 160 ms decay; `note` fades at 1.3-1.6 s;
  voice stealing per string as before. Falls back to pluck2 otherwise. `strum`, `chuck` and callers are unchanged.
- Practice bar ⋯: a "Sound" row: Steel / Nylon / Synth.

## sw.js
- `SAMPLES = 'guitar-samples-v1'` cache, cache-first for `/samples/`, kept when old build caches are deleted.
  build_book.py only rewrites the version string, so this survives a rebuild if the PC's sw.js gets the same change.
