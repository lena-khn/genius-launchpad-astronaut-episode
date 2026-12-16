"""Cut the teacher out of her take with RobustVideoMatting (ONNX, CPU) -> RGBA video (FFV1 .mkv, lossless alpha).
Usage: python matte_teacher.py <take.mov> <rvm_mobilenetv3_fp32.onnx> <out.mkv> [start_s] [dur_s]
Uses RVM's decontaminated foreground (fgr) so the light wall does not fringe her blonde hair.
"""
import sys, subprocess, numpy as np, onnxruntime as ort

take, model, out = sys.argv[1:4]
t0 = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
dur = float(sys.argv[5]) if len(sys.argv) > 5 else 18.5
W, H = 1080, 1920
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(dur), '-i', take, '-vf', 'fps=30', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'ffv1', '-pix_fmt', 'yuva420p', out], stdin=subprocess.PIPE)
so = ort.SessionOptions(); so.intra_op_num_threads = 0
sess = ort.InferenceSession(model, so, providers=['CPUExecutionProvider'])
rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
ds = np.array([0.25], np.float32)
n = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    src = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32) / 255.0
    fgr, pha, *rec = sess.run(None, {'src': src.transpose(2, 0, 1)[None], 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': ds})
    a = np.clip(pha[0, 0], 0, 1)
    a = np.where(a < 0.04, 0, a)                                   # kill faint wall haze
    rgb = np.clip(fgr[0].transpose(1, 2, 0), 0, 1)
    rgba = np.dstack([rgb, a])
    enc.stdin.write((rgba * 255 + 0.5).astype(np.uint8).tobytes()); n += 1
    if n % 60 == 0: print('frames', n, flush=True)
enc.stdin.close(); enc.wait(); dec.wait()
print('done', n)
