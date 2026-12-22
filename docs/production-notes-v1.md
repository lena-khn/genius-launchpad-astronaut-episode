# The Astronaut's Accidental Landing

## 03_FINAL_EPISODE: built to the CLIENT'S brief (current)
| File | What it is |
|---|---|
| `1_Intro_and_Cartoon_…mp4` | The Genius Launchpad intro plus the full 6-scene cartoon and the big-a end card. **1:53.0** (≤ 2:00), 1920×1080, 30 fps, AAC |
| `2_Presenter_Lesson_with_client_edits_…mp4` | Her full take (2:00.9, her original audio) with ONLY the client's listed edits |
| `3_COMBINED_Full_Episode_…mp4` | Intro + cartoon going straight into her lesson, 3:53.9 |
| `Lesson_client_edits_OVERLAY_alpha_ProRes4444.mov` | The lesson graphics alone, with alpha, to drop over her clip in After Effects at 0:00 |
| `Recall_picture_1/2_…png` | Real cartoon frames: the ant tickling his nose (ep 0:22.5) and the alligator helping him to the spaceship (ep 1:34.6) |

**v3 (current cartoon file: `1_Intro_and_Cartoon_v3_...mp4`):** new end card from 1:46.8. Soft cross-fade onto the supplied pastel clouds, then one pop after another with a damped spring: the big a 1:47.05, apple 1:47.75, astronaut 1:48.3, alligator 1:48.85 (in the rocket's place in the reference), ant 1:49.4. Each word pops in 0.22 s after its picture. Uses the supplied Apple/Alligator/Ant SVG stickers (`source/assets/sticker_*_supplied.svg`). Cues are `EC` in `episode.js`, and the pop sounds were re-timed in `audio_episode.py`. v2 sources are kept as `*_v2_backup`.

**Cartoon timing (episode clock):**
- 0:00 Intro: the logo flies in, the rocket docks on top, whoosh, click and two notes.
- 0:05 S1: the ship zooms through space; the cockpit apple, with the bite after "apple"; the spare apple on the dash.
- 0:14.6 S2: the ant out of the apple, up his arm to his nose; the close-up of crossed eyes, nose wiggle, squeeze, three inhales and ACHOO (0:27.56) while the ant clings to the rim.
- 0:29 S3: spin round and round, the fall, SPLASH (0:33.9), he bounces out of his seat onto the island, the ship floats to the far side.
- 0:45 S4: head scratch, "How will he get back?", the log. The approved log acting test is time-warped with a held beat so "Two enormous eyes pop open!" finishes before the jump. Then "a-a-ALLIGATOR!" and the grin.
- 1:10.6 S5: he sits astride gripping the bumps (with a grip change), the tail wiggles, faster and faster with the wake and splashes; the close-up of cheeks wobbling and the happy ant on his helmet.
- 1:35 S6: they pull up at the ship, he climbs aboard, takes the spare apple, releases it before the bite, CRUNCH (1:43.45), and the alligator smiles.
- 1:46.8 End card: the big lowercase "a" with apple, astronaut, alligator and an enlarged ant, held 6 s.

**Narration is TEMPORARY:** it uses the Windows speech voice reading the client's exact words, with /æ/ forced for the a-a- stutters. Lines are in `audio_stems/TEMP_narration/n01–n25.wav` and placed by `NARR` in `source/episode.js`. Replace them with the real narrator: keep the same start times or re-time `NARR`. The picture is keyed to these times.

**Lesson edits (client's list only):**
1. The ant-on-nose picture, 0:06.4–0:11.3.
2. The ride picture, 0:12.4–0:17.3.
3. ant / alligator / astronaut as she says them, with the red initial a revealed together at 0:27.95.
4. One "a" at 0:32.0.
5. The apple in her hand from 0:50.6, bitten at mouth contact 0:53.32.
6. The capital A where she points, 0:57.6–1:01.4.
7. Game words as she says them: apple 1:15.0, sun 1:19.0, alligator 1:24.6, Fish 1:26.9, astronaut 1:32.6. Only the initial a is red (#C62828); everything else is black.
8. A talking apple comes on at 1:38.9, then the separate full-screen singing-apple clip (1:40.2–1:49.87) with its mouth synced to HER chanted take (lips close on the p, a chomp on each crunch). Her voice is unchanged: no pitch correction was applied.

**Audio:** `audio_stems/episode/` holds EP_NARRATION_TEMP, EP_SFX, EP_MUSIC and EP_MIX (48 kHz). The music and effects are original, synthesized by `source/audio_episode.py`. The music ducks under the narration and stops just before the ACHOO and during the log hold.

**Source:**
- `source/episode.js` builds the scenes; `scene_log.js` holds the shared rigs: astronaut, alligator, ant and swamp.
- Render: `node episode.js <out> [--from s --to s]`, then encode with ffmpeg plus `EP_MIX.wav`.
- Lesson: `source/lesson_client.js`, then `lesson_composite_filter.txt`.
- The earlier reference-style lesson is kept in `02_presenter_lesson/reference_style_v01_superseded/`.

---

Status: **ACTING TEST FOR APPROVAL. Not the finished film.** Review stop: visual approval of the log test before polishing the full episode.

## 01_acting_test_log_scene — v05 DESKTOP (current)
1920×1080 at 30 fps, 240 frames, 8.00 s. `LogScene_DESKTOP_1920x1080_30fps_v05.mp4`, `LogScene_DESKTOP_player.html`, `LogScene_DESKTOP_v05_still_key092_3840x2160.png`.
v05: back to desktop 16:9 (camera `CAM = {cx:860, cy:525, z:1.38}`, wider background with more of the supplied trees). The alligator's closed eyes start as two knob bumps on the "log" (part of the single body outline), then swell and pop open at key 80/83. All v04 fixes are kept (single gator outline, clean limbs, thin lines). Earlier versions are in the `*_superseded` folders; the reel scene is `source/scene_log_v04_reel_backup.js`.

## 02_presenter_lesson — lesson video v01 (reference style)
- `Lesson_PRESENTER_DESKTOP_1920x1080_30fps_v01.mp4`: her full take (120.90 s, original audio, never re-timed) composited in the style of the editor's references (Tora the Teacher): teacher centred on clean white, the lowercase letter row top-left appearing on each spoken "a" (0:32.0, 0:37.48, 0:38.36), the object + word top-right, and the Genius Launchpad logo bottom-left.
  - **Recall:** ant-on-nose card (0:07.0) with the answer word at 0:10.46; ride card (0:13.6) with "alligator" at 0:15.96.
  - **Word column:** pictures, then ant / alligator / astronaut as spoken, with the shared red a revealed together at 0:27.95.
  - **Apple:** appears at 0:48.6, then flies into her raised hand and is tracked by hand-placed keys. It swaps to a bitten apple at the mouth contact (0:53.32).
  - **Capital A:** appears beyond her fingertip, 0:57.6–1:01.4.
  - **Game:** the rule card, then words at 1:15.0 / 1:19.0 / 1:24.6 / 1:26.9 / 1:32.6, with the red initial a only on apple / alligator / astronaut.
  - **Song:** a smiling apple enters at 1:39; the full-screen singing apple (1:40.2–1:49.87) has its mouth timed to her syllables, lips closed on the "p", a chomp on each crunch.
  - **Ending:** a big "a" at 1:53.52; "a a a" at 1:57.8 / 1:58.42 / 1:59.28; the apple at 1:59.84.
- `Lesson_GRAPHICS_OVERLAY_alpha_ProRes4444.mov`: graphics only, with alpha, 3,627 frames at 30 fps. Drop it over her clip in After Effects at 0:00.
- `Recall_still_1_ant_on_nose_PLACEHOLDER.png`, `Recall_still_2_alligator_helped_PLACEHOLDER.png`: built from the log-scene models. Replace them with frames from the finished cartoon.
- Source: `source/lesson_overlay.js` (all cue times at the top) and `source/lesson_composite_filter.txt` (ffmpeg composite: wall lifted to white, 56 px edge feather).
- Font: Andika Bold (SIL, OFL licence in `source/fonts`); it has a single-storey a, like the drawn glyphs.
- **Still to do by an editor:**
  - a person matte (AE Roto Brush) so her sleeves are not softened at the strip edges;
  - finger occlusion over the held apple;
  - frame-accurate hand tracking (keys are every 0.3–0.4 s);
  - optionally, the mouth close-up (0:41.6–0:44.1) scaled to full frame;
  - confirming the game word onsets by ear.
- Phonetic /æ/ labels (seen in the references) are left off until the teacher confirms them, as the brief asks.
- The earlier draft cue sheet, transcript and layout preview are still here.

## audio_stems (48 kHz mono WAV)
`log_test_SFX.wav` (effects + ambience), `log_test_MUSIC.wav`, `TEMP_log_test_VO_scratch.wav`, `log_test_MIX_review.wav`.
All effects and music are synthesized originals made by `source/audio_log.py`. **The voice is a TEMPORARY Windows speech scratch** (Microsoft Zira, IPA /æ/ forced). It is for timing only and must be replaced.

## source (editable)
- `scene_log.js`: all artwork, rigs, keyframes, palette, camera (`CAM`) and mouth/VO cues. One file drives both the MP4 and the player.
- `render_log.js`: `node render_log.js <outDir> [--mode silhouette] [--counter] [--frames 0-191] [--scale 2]` (needs `npm i @resvg/resvg-js`).
- `audio_log.py`: `python audio_log.py` (needs numpy and scipy).
- `lesson_layout.js`: `node lesson_layout.js <frame.png> <out.png> <1|3 glyphs> [wallHex]`.
- `paper_texture.png`: multiplied at 60% during encode (see the ffmpeg line below).
- Encode: `ffmpeg -framerate 24 -i f%04d.png -loop 1 -framerate 24 -i paper_texture.png -i mix.wav -filter_complex "[1:v]format=gbrp[p];[0:v]format=gbrp[v];[v][p]blend=all_mode=multiply:all_opacity=0.6:shortest=1,format=yuv420p" -c:v libx264 -crf 15 -tune animation -c:a aac out.mp4`

After approval, the After Effects handoff will be layered SVG/PNG parts per character plus a JSX that builds named comps. Nothing here is a renamed .aep.

## Fonts, art and licences
- Background trees: the editor-supplied Freepik pack #6060265. Freepik's free licence usually requires attribution (e.g. "Designed by Freepik") unless the account is Premium; check before publishing.
- No fonts appear in the cartoon. The lesson "a" is a hand-drawn vector stroke (editable). Segoe UI and Consolas appear only on the review sheets and counter.
- All characters, backgrounds, ship and apple are original vector drawings (v02 palette replaces the brief's muted palette at the editor's request). The supplied stock astronaut files (3800_5_04 and 6300_2_08) were used only as a proportion reference, because their opaque visors hide the face the brief needs. The client logo SVG layers (Yellow-Circle, Rocket/Exhaust, Text) were inspected and are ready for the intro, which is not built yet.
- References: YouTube links resolved to titles only (ABC Phonics Chant by Tora the Teacher; Super Simple ABCs "The Letter D"; Peppa Pig "ABC Phonics Song"). The video content was not reviewed. The 0:19 layout screenshot named in the brief was not among the supplied files.

## Not done yet / needs an editor
Full film, logo intro, story narration (not recorded), finished vocals, apple and hand tracking, rotoscope matte of the presenter, recall stills (they come from the final cartoon), singing-apple clip, AE project/JSX, combined edit.
