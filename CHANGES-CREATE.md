# Create 1.0 (pwa/src/memos.js + create.css), marked `KOA-SESSION PORT`

## The iPad page (`padDraw` replaced whole, plus `padRecorder`)
- **Rail** (right side, sideways; under the stage, upright):
  - **Record:** a dark panel ("Record an idea"). While recording it turns rust, with a pulsing stop square, the time, and a live meter
    (`meterStart`/`meterStop`, an AnalyserNode on `Mic.stream`).
  - **Memos:** every idea, newest first. Each row shows its name, key, length, its chords (or first notes for a melody) and whether it's in a
    song. The selected row has a pencil button to rename it in place.
  - **Songs:** where the circle of fifths was. Each row shows its name, length and a mini form bar. Tap to open; drop a memo on a row to add it.
- **Stage** shows what's selected (`sel.view` = 'memo' | 'song'):
  - **A memo:**
    - Left: Play, a name you can edit, a waveform you can tap to jump around (peaks kept on the memo as `m.peaks`, from `peaksOf`),
      capo, note, the songs it's in (tap to open), and a "Drag into a song" handle.
    - Right: the key (and its runner-up), the chords heard once each with the full progression in numerals, and the notes heard with the neck.
    - ⋯: Listen again, Copy, Save to Files, Delete (it is taken out of every song too).
  - **A song:** Play song, name, parts and length, the keys in it, capo, and ⋯ (Save to Files, Delete song).
    - Below that: the form bar (each section as long as its memos, in its colour), then the sections as rows. Each row has a grip to reorder,
      a type picker, its length, the memo tiles (play, ×, tap to open the memo), and ⋯ (Repeat this section, Remove).
    - "Add a section" chips: tap one to add an empty section, or drop a memo on it.
  - **Nothing yet:** a blank page with a small drawing of the flow (recording → ideas → song).
- **Dragging** (`draggable`): a memo row starts dragging on a sideways move or a 0.33 s hold; the stage's handle drags straight away.
  - Drop on a section (it goes where the tile under your finger is), on an "Add a section" chip, on a song row, or drag a placed tile back
    onto Memos to take it out.
  - While dragging, `DRAG.on` stops the page scrolling (a non-passive touchmove listener).
- The circle of fifths, the "Next" chords and the tag buttons are gone from the iPad page.

## Data
- `song.sections = [{id, kind, ideas: [memoId]}]`, with kind one of intro, verse, pre, chorus, bridge, solo, outro (`SEC` holds names and colours).
  A memo stays in Memos and can be in any number of places.
- `migrate()` runs on every draw and converts any old song `{order, memo.song}` once. Consecutive parts with the same first tag become one
  section (no tag means verse), then `memo.song` is cleared.
- `songParts()` flattens the sections, and `addTo()` adds a memo to a song's last section, so the phone pages keep working:
  - "Add a memo" and the Song picker place the memo in the song's last section;
  - deleting a memo takes it out of every song (`dropEverywhere`);
  - a song made of sections shows no reorder grips on the phone.

## Wording: "Ideas", not "Memos"
- Every label you see now says idea/ideas (the Ideas panel, "Add an idea", "Drop an idea here", "Idea options", the hints). Record's line reads "play or sing: Fretloom hears the key, chords and notes". The code and stored data keep the name memo.
