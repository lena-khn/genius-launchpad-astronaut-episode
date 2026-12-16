"""Finger occlusion for the apple in her hand.
For each overlay frame where the apple is visible, take her real (panel-composited) frame, detect skin
in the LOWER part of the apple's footprint (where fingers wrap round it) and punch those pixels out of the
overlay so her own fingers sit in front of the fruit.
Usage: python apple_finger_occlusion.py <overlayDir> <baseFramesDir> <t0> <t1>
  baseFramesDir holds b%05d.png = the composited panel WITHOUT graphics, same frame numbering (30 fps).
"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
ov_dir, base_dir, t0, t1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
done = 0
for i in range(int(round(t0 * 30)), int(round(t1 * 30))):
    of, bf = os.path.join(ov_dir, f'o{i:05d}.png'), os.path.join(base_dir, f'b{i:05d}.png')
    if not (os.path.exists(of) and os.path.exists(bf)): continue
    ov = np.array(Image.open(of).convert('RGBA'))
    a = ov[..., 3]
    ys, xs = np.nonzero(a > 10)
    if len(xs) == 0: continue
    # apple footprint: restrict to the panel area (the only graphic on screen in this window is the apple)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    ycut = y0 + 0.66 * (y1 - y0)                     # fingertips wrap only the bottom third
    base = np.array(Image.open(bf).convert('YCbCr')).astype(np.int16)
    Y, Cb, Cr = base[..., 0], base[..., 1], base[..., 2]
    skin = (Cr > 138) & (Cr < 178) & (Cb > 75) & (Cb < 128) & (Y > 70)
    m = np.zeros_like(skin); m[int(ycut):y1 + 1, x0:x1 + 1] = True
    hole = skin & m
    hole = np.array(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.5))) / 255.0   # open: keep solid finger blobs, drop speckle
    ov[..., 3] = (a * (1 - hole)).astype(np.uint8)
    Image.fromarray(ov).save(of); done += 1
print('occluded frames:', done)
