# Lesson v6 "Launchpad" layer: supplied Launchpad background + her RVM cut-out centred + lesson_launchpad.js graphics.
# The camera zooms 1.1x toward her (she slides a little right) while the word list is up; numbers match CAM in lesson_launchpad.js.
# Usage: .\lesson_launchpad_build.ps1 -Bg <bg 1920x1080 png> -Matte <full-take RGBA mkv> -Ovl <overlay png dir> -Ramp <edge ramp png> -Out <mp4>
param([string]$Bg, [string]$Matte, [string]$Ovl, [string]$Ramp, [string]$Out,
      [string]$Audio = "$PSScriptRoot\..\03_FINAL_EPISODE\v1_superseded\2_Presenter_Lesson_with_client_edits_1920x1080_30fps.mp4")
function SS([double]$a, [double]$b) { "(st(0,clip((t-$a)/($b-$a),0,1))*ld(0)*ld(0)*ld(0)*(ld(0)*(ld(0)*6-15)+10))" }
$E = "($(SS 24.2 24.85)-$(SS 32.75 33.4))"
$Z = "(1+0.1*$E)"
$fc = @"
[0:v]format=rgba,scale=w='trunc(1920*$Z/2)*2':h='trunc(1080*$Z/2)*2':eval=frame[bgz];
color=c=0xFEF3DC:s=1920x1080:r=30:d=120.9[base];
[base][bgz]overlay=x=0:y='1080-h':eval=frame:shortest=1[b0];
[1:v]fps=30,format=yuva444p,split[c][a0];
[a0]alphaextract[al];[3:v]format=gray[ramp];
[al][ramp]blend=all_mode=multiply:shortest=1[al2];
[c][al2]alphamerge,format=rgba,scale=w='trunc(1026*$Z/2)*2':h='trunc(1824*$Z/2)*2':eval=frame[her];
[b0][her]overlay=x='(757-960)*$Z+960+90*$E':y='(-190-300)*$Z+300':eval=frame:shortest=1[b1];
[2:v]format=rgba[ov];
[b1][ov]overlay=0:0:shortest=1,format=yuv420p[v]
"@
ffmpeg -v error -y -loop 1 -framerate 30 -t 120.9 -i $Bg -i $Matte -framerate 30 -i "$Ovl\o%05d.png" -loop 1 -framerate 30 -i $Ramp -i $Audio `
  -filter_complex $fc -map "[v]" -map 4:a -c:v libx264 -crf 16 -preset medium -tune film -r 30 -c:a copy -t 120.9 -movflags +faststart $Out
