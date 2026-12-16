"""Apple held in her hand, BEHIND the whole hand (palm, fingers, wrist).
For each frame in the apple windows:
  1. her frame + her cut-out matte (Robust Video Matting) at layout size (608x1080)
  2. skin key inside the matte -> skin regions; her face is removed with an ellipse taken from the last clean frame
     (so when her fingers are in front of her mouth the apple sits in front of the face but behind the hand)
  3. the apple is drawn at the hand, then her own hand pixels are painted back on top of it
Writes into the overlay frames (o%05d.png) rendered by lesson_client.js. Lesson clock = source clock after 44.1 s.
Usage: python apple_hand_pass.py <source.mov> <alpha.mkv> <overlayDir> <applePNGdir> [--debug dir]"""
import sys, os, subprocess, json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
V, A, OV, AP = sys.argv[1:5]; DBG = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None
PX, PY, LW, LH = 528, -40, 864, 1536
K = LW / 608.0                                 # layout scale relative to the first tuning          # presenter layer placement in the 1920x1080 frame (matches lesson_client.js)
WINDOWS = [(48.45, 49.6), (50.12, 55.03), (66.8, 70.6)]   # editor: no apple in her hand at 3:08 (game 'Apple')   # 'eating an apple' / 'hold your apple, a a' / 'make an a, a, apple' / game 'Apple, a, a, apple'
BITES = [(48.25, 1), (53.32, 2)]
APPLE_W = 150                                  # apple width in frame px (size of the editor's red ball)
FPS = 30

def frames(src, t0, t1, w, h, gray=False):
    pf = 'gray' if gray else 'rgb24'; n = 1 if gray else 3
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{t0:.4f}', '-i', src, '-t', f'{t1 - t0:.4f}', '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', pf, '-'], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(w * h * n)
        if len(b) < w * h * n: break
        yield np.frombuffer(b, np.uint8).reshape((h, w) if gray else (h, w, 3))

def skin_mask(rgb):
    R, G, B = [rgb[..., i].astype(np.float32) for i in range(3)]
    Y = .299 * R + .587 * G + .114 * B; Cr = 128 + .5 * R - .4187 * G - .0813 * B; Cb = 128 - .1687 * R - .3313 * G + .5 * B
    return (Cr > 136) & (Cr < 178) & (Cb > 78) & (Cb < 130) & (Y > 60)

def analyse(rgb, alpha, face_prev):
    sk = skin_mask(rgb) & (alpha > 140)
    sk = ndi.binary_opening(sk, iterations=2)
    lab, n = ndi.label(sk)
    if n == 0: return None, None, face_prev, None
    sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
    coms = ndi.center_of_mass(sk, lab, range(1, n + 1))
    # head point: centre of the matte's top region
    ys = np.nonzero(alpha.max(1) > 140)[0]; top = ys[0] if len(ys) else 0
    band = alpha[top:top + int(260 * K)] > 140; hx = np.nonzero(band.any(0))[0].mean() if band.any() else LW / 2
    hp = (top + 200 * K, hx)
    fi = int(np.argmin([((c[0] - hp[0]) ** 2 + (c[1] - hp[1]) ** 2) / max(s, 1) ** .3 for c, s in zip(coms, sizes)]))
    fl = lab == fi + 1; fy, fx = np.nonzero(fl); bw, bh = fx.max() - fx.min(), fy.max() - fy.min()
    clean = 120 * K < bw < 260 * K and 1.0 < bh / max(bw, 1) < 1.9
    if clean or face_prev is None: face = ((fy.min() + fy.max()) / 2, (fx.min() + fx.max()) / 2, bh / 2 * 1.06, bw / 2 * 1.04)
    else: face = face_prev
    # her MOUTH comes from the head top instead (blonde hair passes the skin test, so skin regions can't place it)
    hb = alpha[top + int(40 * K):top + int(120 * K)] > 140; hcx = float(np.nonzero(hb.any(0))[0].mean()) if hb.any() else float(hx)
    MOUTH[0] = (top + 205.0 * K, hcx - 30.0 * K)                                 # left corner of her mouth, layout px
    yy, xx = np.mgrid[0:LH, 0:LW]
    fe = ((yy - face[0]) / face[2]) ** 2 + ((xx - face[1]) / face[3]) ** 2 <= 1
    hand = sk & ~fe & (yy > face[0] - face[2] * 1.6) & (xx < face[1] - face[3] * 0.35)   # her apple hand is always on picture-left of her face
    hand = ndi.binary_opening(hand, iterations=2)
    lab2, n2 = ndi.label(hand)
    if n2 == 0: return None, None, face, None
    s2 = ndi.sum(np.ones_like(lab2), lab2, range(1, n2 + 1)); k = int(np.argmax(s2))
    if s2[k] < 900 * K * K: return None, None, face, None
    hm = lab2 == k + 1
    # keep everything hand-like (other big skin bits too, e.g. fingers split by the key)
    keep = np.isin(lab2, [i + 1 for i, v in enumerate(s2) if v > 250 * K * K])
    hy, hxs = np.nonzero(hm); ytop = hy.min(); ybot = hy.max()
    upper = hy < ytop + 0.62 * (ybot - ytop)      # palm + fingers (wrist/forearm excluded from the anchor)
    anc = (hy[upper].mean(), hxs[upper].mean())
    xs_u = hxs[upper]; feat = (float(ytop), float(np.percentile(xs_u, 50)), float(np.percentile(xs_u, 95) - np.percentile(xs_u, 5)))   # fingertip line, grip centre x, hand width
    return anc, keep, face, feat + MOUTH[0]

BITE_N = 0
MOUTH = [(np.nan, np.nan)]
DIAG = []
def main():
    apples = {b: Image.open(os.path.join(AP, f'apple_b{b}.png')).convert('RGBA') for b in (0, 1, 2)}
    log = []
    for (t0, t1) in WINDOWS:
        f0 = int(round(t0 * FPS)); nfr = int(round((t1 - t0) * FPS))
        src = frames(V, f0 / FPS, (f0 + nfr) / FPS, LW, LH)
        alp = frames(A, f0 / FPS, (f0 + nfr) / FPS, LW, LH, gray=True)
        face = None; recs = []; feats = []; faces = []
        for j, (rgb, al) in enumerate(zip(src, alp)):
            anc, hm, face, ft = analyse(rgb, al, face)
            recs.append((f0 + j, rgb, al, anc, hm)); feats.append(ft if ft else (np.nan,) * 5); faces.append(face if face else (np.nan,) * 4)
        vis = np.array([r[3] is not None and r[3][0] < 0.64 * LH for r in recs])
        vis = ndi.binary_closing(vis, iterations=3) & ndi.binary_opening(vis, iterations=2)
        def smooth(arr):
            arr = np.array(arr, float)
            for c in range(arr.shape[1]):
                v = arr[:, c]; ok = ~np.isnan(v)
                if ok.sum() == 0: continue
                v[~ok] = np.interp(np.nonzero(~ok)[0], np.nonzero(ok)[0], v[ok])
                arr[:, c] = ndi.uniform_filter1d(ndi.median_filter(v, 5), 5)
            return arr
        FT = smooth(feats); FC = smooth(faces)
        # ---- grip rig: apple size from her hand, held by the fingers when raised, resting on the palm when low,
        #      pulled to her lips when the hand comes to the mouth; a bite is taken each time it leaves the mouth
        place = []
        for j in range(len(recs)):
            top, gx, hw, my, mx = FT[j]
            w = float(np.clip(1.12 * hw, 145 * K, 195 * K)); h = w * 720 / 584
            mouth = (my, mx); chin = my + 70 * K
            grip = float(np.clip((chin + 140 * K - top) / (140 * K), 0, 1))          # 1 = hand up at face height, 0 = low, palm up
            cx = gx + 0.08 * w; cy = grip * (top + 0.42 * h) + (1 - grip) * (top - 0.28 * h)
            ex, ey = cx + 0.5 * w, cy                                        # right edge (bitten side) of the apple
            d = np.hypot(ex - mouth[1], ey - mouth[0]); k = float(np.clip(1 - d / (1.7 * w), 0, 1)) ** 0.8
            DIAG.append((round((f0 + j) / FPS, 2), int(d), int(w), round(k, 2), int(top), int(mouth[0]), int(gx), int(mouth[1])))
            tx, ty = (mouth[1] - 0.44 * w) - cx, mouth[0] - cy; tl = np.hypot(tx, ty); lim = min(1.0, 0.6 * w / max(tl, 1))   # stays within reach of her fingers
            cx += k * lim * tx; cy += k * lim * ty
            cx = min(cx, mouth[1] - 0.46 * w)
            place.append((cx, cy, w, h, k))
        global BITE_N
        bites = []; peak = 0.0
        for j in range(len(place)):
            k = place[j][4] if vis[j] else 0
            peak = max(peak, k)
            if peak > 0.6 and k < peak - 0.25: BITE_N = min(2, BITE_N + 1); peak = 0.0   # bite shows as it comes away from her mouth
            bites.append(BITE_N)
        sc = np.zeros(len(recs)); on = 0.0
        for j in range(len(recs)):
            on = min(1.0, on + 0.2) if vis[j] else max(0.0, on - 0.25); sc[j] = on
        for j, (fi, rgb, al, a_, hm) in enumerate(recs):
            p = os.path.join(OV, f'o{fi:05d}.png')
            if sc[j] <= 0.02 or not os.path.exists(p): continue
            b = bites[j]; cx, cy, w0, h0, kk = place[j]
            u = sc[j]; ease = 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2   # back-out
            ap = apples[min(b, 2)]; w = max(8, int(w0 * ease)); h = int(ap.height * w / ap.width)
            api = ap.resize((w, h), Image.LANCZOS).rotate(-12 * kk, resample=Image.BICUBIC, expand=True)   # tips toward her mouth as it reaches the lips
            X, Y = int(PX + cx - api.width / 2), int(PY + cy - api.height / 2); w, h = api.size
            ov = Image.open(p).convert('RGBA')
            def paste(im, x, y):
                l, t_, r, b_ = max(0, -x), max(0, -y), min(im.width, 1920 - x), min(im.height, 1080 - y)
                if r > l and b_ > t_: ov.alpha_composite(im.crop((l, t_, r, b_)), (x + l, y + t_))
            paste(api, X, Y)
            if hm is not None:
                m = Image.fromarray((hm * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
                m = Image.fromarray((np.array(m, np.float32) * (al.astype(np.float32) / 255)).astype(np.uint8))
                box = (max(0, X - PX - 10), max(0, Y - PY - 10), min(LW, X - PX + w + 10), min(LH, Y - PY + h + 10))
                if box[2] > box[0] and box[3] > box[1]:
                    patch = Image.fromarray(rgb).convert('RGBA').crop(box); patch.putalpha(m.crop(box))
                    paste(patch, PX + box[0], PY + box[1])
            ov.save(p); log.append([fi, round(float(cx), 1), round(float(cy), 1), round(float(u), 2), b])
            if DBG and fi % 6 == 0:
                os.makedirs(DBG, exist_ok=True)
                bg = Image.new('RGBA', (1920, 1080), (251, 247, 240, 255)); lay = Image.fromarray(rgb).convert('RGBA'); lay.putalpha(Image.fromarray(al))
                bg.alpha_composite(lay.crop((0, -PY, LW, 1080 - PY)), (PX, 0)); bg.alpha_composite(ov); bg.crop((PX - 40, 0, PX + LW + 40, 1080)).save(os.path.join(DBG, f'd{fi:05d}.png'))
    json.dump(log, open(os.path.join(OV, 'apple_track_log.json'), 'w'))
    print('apple frames:', len(log)); json.dump(DIAG, open(os.path.join(OV, 'apple_diag.json'), 'w'))

main()
