# Lesson v3 comp: teacher-in-the-scene opening + barn-door wipes, then the existing lesson from 18.4 s.
# Usage: .\lesson_scenes_build.ps1 -Art <dir from lesson_scenes.js> -Out <mp4>
param([string]$Art, [string]$Out,
      [string]$Base = "$PSScriptRoot\..\03_FINAL_EPISODE\v1_superseded\2_Presenter_Lesson_with_client_edits_1920x1080_30fps.mp4",
      [string]$Cartoon = "$PSScriptRoot\..\03_FINAL_EPISODE\1_Intro_and_Cartoon_v3_1920x1080_30fps.mp4",
      [string]$Take = "$env:USERPROFILE\Downloads\copy_CFDC723A-D8B3-49F3-803E-F5F99278A91A.mov",
      [string]$Matte = "",   # RGBA cut-out from matte_teacher.py; when given, she stands in the scene instead of the circle
      [double]$Start = 5.2)  # before this she stays on the white lesson background ("Wow, what an adventure... what happened to the astronaut?"), then a hard cut into the scene
# Scene A = cartoon (14.0+Start)–25.5 (ant climbs to his nose, before the ACHOO) for lesson Start–11.5
# Scene B = cartoon 83.6–90.5 (the alligator ride) for lesson 11.5–18.4
if ($Matte) {
# Full-body: her RVM cut-out (matte_teacher.py) stands at the right of the scene, right side running off-frame,
# left edge of the original frame feathered (edge_ramp.png), soft contact shadow behind her.
$her = @"
[3:v]trim=${Start}:18.4,setpts=PTS-STARTPTS,fps=30,format=yuva444p,split[c][a0];
[a0]alphaextract[al];[6:v]format=gray[ramp];
[al][ramp]blend=all_mode=multiply:shortest=1[al2];
[c][al2]alphamerge,eq=saturation=1.06:gamma=1.03,scale=810:1440,format=rgba,split[h][hs];
[hs]colorchannelmixer=rr=0:gg=0:bb=0,boxblur=18:2,colorchannelmixer=aa=0.22[sh];
[bg][sh]overlay=1114:121:shortest=1[x1];
[x1][h]overlay=1130:105:shortest=1,format=yuv420p,setsar=1[scn];
"@
} else {
$her = @"
[3:v]trim=${Start}:18.4,setpts=PTS-STARTPTS,fps=30,crop=1080:1080:0:170,curves=all='0/0 0.5/0.53 0.922/0.985 1/1',scale=570:570,format=rgba[p];
[6:v]format=gray,scale=570:570[m];
[p][m]alphamerge[pc];
[bg][4:v]overlay=0:0:shortest=1[x1];
[x1][pc]overlay=1245:275:shortest=1[x2];
[x2][5:v]overlay=0:0:shortest=1,format=yuv420p,setsar=1[scn];
"@
}
$fc = @"
[0:v]trim=0:${Start},setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[head];
[1:v]trim=$(14.0 + $Start):25.5,setpts=PTS-STARTPTS,fps=30[A];
[2:v]trim=83.6:90.5,setpts=PTS-STARTPTS,fps=30[B];
[A][B]concat=n=2:v=1:a=0,format=yuv420p[bg];
$her
[0:v]trim=start=18.4,setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[tail];
[head][scn][tail]concat=n=3:v=1:a=0[v0];
[7:v]format=rgba,setpts=PTS-STARTPTS+(333/30)/TB[d1];
[8:v]format=rgba,setpts=PTS-STARTPTS+(540/30)/TB[d2];
[v0][d1]overlay=0:0:eof_action=pass[v1];
[v1][d2]overlay=0:0:eof_action=pass,format=yuv420p[v];
aevalsrc='0.5*sin(2*PI*(70+90*exp(-t*18))*t)*exp(-t*11)':s=48000:d=0.5,asplit=2[t1][t2];
[t1]adelay=11500|11500[th1];[t2]adelay=18400|18400[th2];
[0:a]aresample=48000[base];
[base][th1][th2]amix=inputs=3:duration=first:normalize=0[a]
"@
$herIn = if ($Matte) { $Matte } else { $Take }; $maskIn = if ($Matte) { "$Art\edge_ramp.png" } else { "$Art\circle_mask.png" }
ffmpeg -v error -y -i $Base -i $Cartoon -i $Cartoon -i $herIn `
  -loop 1 -framerate 30 -i "$Art\circle_shadow.png" -loop 1 -framerate 30 -i "$Art\circle_rim.png" -loop 1 -framerate 30 -i $maskIn `
  -framerate 30 -start_number 333 -i "$Art\door_%05d.png" -framerate 30 -start_number 540 -i "$Art\door_%05d.png" `
  -filter_complex $fc -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset slow -tune film -r 30 -c:a aac -b:a 192k -movflags +faststart $Out
