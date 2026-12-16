# The Astronaut's Accidental Landing

## Lesson v3 — cut-out (current)
| File | What it is |
|---|---|
| `2_Presenter_Lesson_v3_cutout_1920x1080_30fps.mp4` | Her background removed for the whole lesson (Robust Video Matting, on this PC), shown full-height on the cream background, with no panel. 2:02.9, 3,687 frames |
| `3_COMBINED_Cartoon_v3_plus_Lesson_v3_cutout_1920x1080_30fps.mp4` | Cartoon v3 + lesson v3 cut-out. 3:55.9, 7,077 frames, −16.6 LUFS, peak −1.3 dB |

- **Apple in her hand** sits behind her whole hand (palm, fingers and wrist painted back over it). It is tracked in four windows: 47.4–49.6, 50.1–55.0, 66.8–70.6 and 74.9–77.9 s. It is about the size of the editor's red ball, with a bite at 48.25 s and another at 53.32 s. Code: `source/apple_hand_pass.py`.
- **Game words** are now a picture with its word underneath, popping at the editor's marked spots: above her head, with the alligator top-left. The red "a" of alligator comes first, on her first "a". The pictures are placeholders from the show stickers (`source/cards/objects/`), so swap in the client's images there.
- **Capital A** sits just above her raised fingertip, at the editor's circled spot.
- **Song:** an apple picture and the word "apple" pop at the top right on each sung "apple".
- Matte: `source/assets/presenter_matte_RVM_540x960.mkv` (made by `source/matte_presenter.py`). Composite: `source/lesson_composite_v3_cutout_filter.txt`.
- Known limit: when her fingers move fast, the original recording blurs them into the white wall, so a pale fringe can show around them on the cream background. A hand-drawn roto pass in After Effects would clean those few frames.

## 03_FINAL_EPISODE — v2 (current; built to the client's brief plus the two review documents)
| File | What it is |
|---|---|
| `1_Intro_and_Cartoon_v3_NORM_1920x1080_30fps.mp4` | **Current cartoon** (−16.2 LUFS, peak −1.5 dB). The same picture as `1_Intro_and_Cartoon_v3_…mp4`, whose audio is not normalised. Logo intro + 6-scene cartoon + the v3 sticker end card (supplied Apple/Alligator/Ant stickers with word labels, from 1:46.8). **1:53.0** (3,390 frames), audio loudness-normalised to −16 LUFS |
| `v1_superseded/1_Intro_and_Cartoon_v2_…mp4` | The same cartoon with the earlier end card |
| `2_Presenter_Lesson_v2_client_edits_1920x1080_30fps.mp4` | Her full take with the client's edits and the review fixes, plus a 2 s end tail. **2:02.9** (3,687 frames), −16.6 LUFS, peak −1.4 dB |
| `3_COMBINED_Cartoon_v3_plus_Lesson_v2_1920x1080_30fps.mp4` | 1 (v3) + 2 back to back |
| `4_Song_clip_apple_AS_SUNG_3_crunches.mp4` | Stand-alone singing-apple clip (no presenter), her voice exactly as sung |
| `4b_Song_clip_apple_ALT_2_crunches_lyric_match.mp4` | Same, with her 3rd "crunch" cut out so it matches the lyric "goes crunch crunch" (a cut only; no change to speed or pitch) |
| `Lesson_v2_graphics_OVERLAY_alpha_ProRes4444.mov` | All lesson graphics with alpha. Place at 0:00 over the v2 lesson edit (it is timed to the edited clock, not to the raw camera file) |
| `v1_superseded/` | Previous versions |

### Cartoon v2: what changed
- The astronaut uses the client's `Astronaut-Apple.svg` head and helmet, with procedural eyes, brows, mouth and cheeks; chunkier rounded limbs.
- Supplied art used: the space background, the green-hill sky, the top-down swamp, the 9 water-splash frames (on the 0:33.9 impact) and the red ant design.
- Cockpit: framed Earth, planet mobile, stars, flag, plant, joystick, porthole showing space, spare apple on the dash and a spring seat.
- Apple: bitten silhouette on the side he bites from, cream flesh with teeth marks, two chews.
- Ant: emerges antennae-first, then marches with his eyes following it.
- Sneeze: three growing inhales, a silent hold, then ACHOO.
- Swamp: cloud pass, top-down view, one-frame splash, bent-knee landing, head scratch with a raised brow.
- Log: a leaf on the log, a POV shot, eyes that start as knob bumps.
- Ride: leg-swing mount, hands locked on the bumps, rider lean, cheek lag.
- Arrival: shared wide shot.
- Boarding: glove on the rim and a boot push.
- Gift: the apple is released into the open jaw, followed by one snap and a grin.
- End card (v3): the supplied stickers pop in one after another around a centred "a", each followed by its word (cues `EC` in `episode.js`).
- Mix: no notification-style chimes, softer chews and ant ticks, a lower splash and ride water, a single crunch.

### Lesson v2: what changed
- Her video now sits in a framed portrait panel (rounded border and shadow) instead of a feathered strip.
- Her audio is loudness-normalised to −16 LUFS; the voice has no pitch or speed change.
- "Watch my mouth" (0:32.7–0:39.7): punch-in on her face while she demonstrates.
- The old mouth close-up (0:41.57–0:44.1) is replaced by her own listening-pose picture from 1:19.4 and 1:27.6. Her audio there is untouched.
- Apple in hand:
  - tracked frame by frame from her hand, using skin detection at 30 fps smoothed over 3 frames;
  - appears on "hold your apple" after the 0:50.1 cut, and her fingertips sit in front of it (matte);
  - one bite at mouth contact (0:53.32), and it leaves with her hand at the 0:55.03 cut.
  - The earlier empty-hand "eating" mime at 0:48.7 is left with no apple, because her hand leaves the area that can be tracked.
- Capital A: lower-left corner just beyond her fingertip from 0:57.75, held still.
- Recall pictures: now from the v2 cartoon, shown after each question and her pause (0:09.35 and 0:14.85), at the same size and position.
- The lowercase "a" sits at her eye line with one pop and no bouncing.
- Game cards:
  - inset from the right edge, with clean swaps (no shrinking to a speck);
  - the red "a" of "alligator" appears on her first "a" sound (1:23.5), and the rest of the word at 1:24.6.
- Singing apple:
  - uses the same apple design as the cartoon, growing from the small apple;
  - brows, blinks between phrases, leaf flick on each beat, squash and stretch, and three distinct crunches.
- End tail (2:00.9–2:02.9): she holds her smile, the small apple and "a" stay on screen, and room tone fades out.

### Not fixed / needs you or the client
- **Story narration is still TEMP** (Windows TTS). Only the "a-a-ALLIGATOR!" line uses the supplied ElevenLabs file. A real narrator, or a full ElevenLabs read of the script, should replace `audio_stems/TEMP_narration/`; the picture is timed by `NARR` in `source/episode.js`.
- **Clipped words in her take** ("Fantastic" and "Today" onsets, the end of "astronaut"): the clip she supplied is already cut there, so only the uncut original recording can restore them.
- **Pitch correction of her song: not done.** It needs her OK and a tuning tool such as Melodyne or Auto-Tune in your DAW. I won't clone or re-synthesise her voice. Her voice is used as recorded.
- The fish EPS couldn't be opened (no Ghostscript), so it isn't used.
- The logo lockup is kept exactly as supplied; the rocket overlapping the lettering is in the client's own file.
- The finger matte is an automatic skin key. Check 0:50–0:55 at full size; a hand-drawn roto in After Effects would be cleaner on a few frames.
- No .aep is included. Editable sources are the JS and Python scripts plus the layered assets in `source/`.

## v1 notes (superseded, kept for reference)
**v3 end-card detail (current cartoon file: `1_Intro_and_Cartoon_v3_...mp4`):** new end card from 1:46.8. Soft cross-fade onto the supplied pastel clouds, then one pop after another with a damped spring: the big a 1:47.05, apple 1:47.75, astronaut 1:48.3, alligator 1:48.85 (in the rocket's place in the reference), ant 1:49.4. Each word pops in 0.22 s after its picture. Uses the supplied Apple/Alligator/Ant SVG stickers (`source/assets/sticker_*_supplied.svg`). Cues are `EC` in `episode.js`, and the pop sounds were re-timed in `audio_episode.py`. v2 sources are kept as `*_v2_backup`.

**Lesson v3 (`2_Presenter_Lesson_v3_scenes_...mp4`, `3_COMBINED_Full_Episode_v3_...mp4`):** in the Tora-the-Teacher style, she is in a white circle over the cartoon. 0:00-11.5 shows the ant-to-nose shot (cartoon 14.0-25.5). Red barn doors shut at 11.5 and swing open on the alligator ride (cartoon 83.6-90.5). Doors again at 18.4 bring back the v1 lesson layout, which is unchanged from there. Her take and audio are not re-timed. A door thud is added at each wipe. Source: `source/lesson_scenes.js` (art) and `source/lesson_scenes_build.ps1` (comp).

**Lesson v4 (`2_Presenter_Lesson_v4_fullbody_...mp4`, `3_COMBINED_Full_Episode_v4_...mp4`):** same as v3, but she stands full-size in the scenes (bottom-right, cropped by the frame bottom) instead of in a circle. The cut-out was made by RobustVideoMatting (`rvm_mobilenetv3_fp32.onnx`, GPL-3.0, run locally by `source/matte_teacher.py`) and saved as `02_presenter_lesson/teacher_cutout_0-18.5s_RGBA_ffv1.mkv`. Build: `lesson_scenes_build.ps1 -Matte <that mkv>`.

**Lesson v5 (`2_Presenter_Lesson_v5_...mp4`, `3_COMBINED_Full_Episode_v5_...mp4`, current):** 0:00-5.2 she stays on the white lesson background ("Wow, what an adventure... what happened to the astronaut?"), then a hard cut into the ant scene. She is smaller (75% of v4), standing bottom-right with her lower-left shoulder softly faded where her original frame cut her arm. `lesson_scenes_build.ps1 -Matte <cut-out> [-Start 5.2]`.

**Lesson v6 (`2_Presenter_Lesson_v6_launchpad_...mp4`, `3_COMBINED_Full_Episode_v6_...mp4`, current for this line):** all the white-background parts now use the supplied Launchpad background, with her centred (full-take RVM cut-out). Word list (24.5-32.75) pops up on the left with pictures while the camera zooms toward her, and the initial a's turn red on "the sound a" (32.0). Game words pop up at her side with pictures. Scenes and doors are as in v5. **v7** (`..._v7_halfbody...`, current): she is big and half-body, a little right of centre, in the Launchpad parts (scale 0.95). Game words and the talking apple moved to the left. Merge notes: `03_FINAL_EPISODE/FOR_MERGE_README_lesson_v7.md`.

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

## Fonts (v2)
- Lesson words: Andika Bold (SIL Open Font License), chosen for its school-style single-storey "a". It is in `source/fonts/`.
- Supplied backgrounds and splash frames are Freepik assets, so check the attribution requirements of the licence before publishing.
