THE PRACTICE ROOM — iPad-first personal guitar practice app

Live site: https://ethen123-design.github.io/practice-room/PracticeRoom-iPad/
Repository path: PracticeRoom-iPad/

TODAY
- Weekly practical guitar curriculum, with progress tracking.
- Four user-supplied image-based spider warm-ups, imported privately via the corrected SpiderWarmups ZIP.
- Warm-ups rotate daily. Each image is displayed without rewriting the music; there are zoom and metronome controls.
- Warm-up image files are stored in IndexedDB on the user's iPad, not in GitHub.

WORKBENCH
- Advanced Web Audio metronome: 2/4, 3/4, 4/4, 5/4, 6/8, 7/8, 9/8 and 12/8; beat, eighth, sixteenth, and triplet subdivisions; straight, rock backbeat, offbeat, shuffle, gallop and two-bar clave patterns. Includes first-beat accents, volume, one-bar count-in and tap tempo.
- The Today warm-up start/stop buttons use the same metronome engine and its current time-signature and rhythm settings.
- Practice generator and indexed original/user exercises.

TEXTBOOK
- Guitar Aerobics: 365 original individually indexed practice cards, imported privately and stored on-device.
- Guitar Theory, TAB & Licks: 30 curated original-source lessons with five practical paths: intervals and fretboard; chords, progressions and turnarounds; modes and improvisation; rock and blues licks; chicken pickin’ and country. FretJam and additional publishers provide fretboard diagrams, TAB where available, playable examples, or audio/video demonstrations. Staff notation reading is not required. Copyrighted lessons remain on publisher websites.
- The general Open Music Theory textbook and source importer have been removed. On first app launch after v25, app-local Open Music Theory imports and reading progress are cleared. Originals in Apple Files are not affected.

PRIVACY & DATA
- User-imported books, PDFs, recordings, reference images, practice notes and musical examples are kept in IndexedDB and local storage, not committed to the public repo.
- Original files and ZIPs should be backed up in Apple Files. Deleting Safari website data may erase local app content.
- Old retired private drill pack entries are removed from app storage during first load of v24. This does not delete files in Apple Files.
- The offline service worker caches public app code and updates it network-first when online.
