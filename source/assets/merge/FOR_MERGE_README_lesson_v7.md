# Merge note: lesson v7 "Launchpad, half-body" (from the scenes/doors session) -> for the final export

Everything here is timed to her ORIGINAL take (source seconds). Your client-edit stream keeps 0-41.5667 s unchanged
(trim a = 0:41.5667), so the first 41.5667 s can be swapped in 1:1 with no re-timing.

## Drop-in clip (easiest)
`03_FINAL_EPISODE/FOR_MERGE_Lesson_v7_OPENING_0-41.567s_1920x1080_30fps.mp4`
Use its first 1247 frames (0-41.5667 s) in place of the same span of your lesson, then continue with your own
edit from 41.5667 s (your inserts 79.4-81.1 / 87.6-88.43 and 44.1-120.9). Its audio is her original take (from the v1 lesson mix).
It contains:
- 0.0-5.2   she stands big and half-body, a little right of centre (like the client frame), on the supplied Launchpad background (Launchpad-Background-No-Cloud.svg)
- 5.2       hard cut -> she stands bottom-right over the cartoon's ant-to-nose shot (cartoon 19.2-25.5)
- 11.5      red barn doors shut and swing open (door thud in the audio) -> alligator ride (cartoon 83.6-90.5)
- 18.4      doors again -> back to Launchpad + her centred
- 24.2-24.85 camera zooms 1.1x toward her; ant / alligator / astronaut pop up on the left
             (picture first, then the word, yellow pill while she says it), text black #1E1A1C
- 32.0      on "the sound a" each initial a turns red (#C62828) with a small pulse; 32.75 list leaves, camera returns
- 33.0      the big yellow a
- 41.567    (the original take's close-up shot starts here; graphics are blank, as in your edit)

## Layers, if you would rather rebuild it in your own comp
- Full-take cut-out, full resolution: `02_presenter_lesson/teacher_cutout_FULL_0-120.9s_1080x1920_RGBA_ffv1.mkv`
  (RobustVideoMatting mobilenetv3, decontaminated foreground; 1080x1920 yuva420p FFV1)
- Placement (Launchpad parts): scale 0.95 -> 1026x1824 at (757,-190); small corner fade: `source/assets/launchpad/edge_ramp_halfbody.png`. In the scenes (5.2-18.4) she is smaller: 0.75 at (1130,105)
- Background PNG: `source/assets/launchpad/bg_launchpad_1920.png`
- Graphics: `node source/lesson_launchpad.js <dir>` (cue times at the top; CAM = camera move)
- Comp: `source/lesson_launchpad_build.ps1`, then `source/lesson_scenes_build.ps1 -Base <that> -Matte <0-18.5 s cut-out> -Start 5.2`

