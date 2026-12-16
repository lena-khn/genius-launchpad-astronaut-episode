"""Cut the presenter out of the wall: Robust Video Matting (MobileNetV3, ONNX, CPU).
Reads the EDITED presenter stream (same cuts/punch-in/tail as the lesson) from ffmpeg, writes a grey alpha video.
Usage: python matte_presenter.py <video> <filter_txt> <model.onnx> <out_alpha.mkv> [max_frames]"""
import sys, subprocess, numpy as np, onnxruntime as ort, time
V, FT, M, OUT = sys.argv[1:5]; MAXF = int(sys.argv[5]) if len(sys.argv) > 5 else 10**9
W, H = 540, 960
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', V, '-/filter_complex', FT, '-map', '[e]', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'ffv1', OUT], stdin=subprocess.PIPE)
so = ort.SessionOptions(); so.intra_op_num_threads = 4
sess = ort.InferenceSession(M, so, providers=['CPUExecutionProvider'])
rec = [np.zeros((1, 1, 1, 1), np.float32)] * 4; dr = np.array([0.4], np.float32)
n, t0 = 0, time.time()
while n < MAXF:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    src = np.frombuffer(buf, np.uint8).reshape(H, W, 3).transpose(2, 0, 1)[None].astype(np.float32) / 255
    fgr, pha, *rec = sess.run(None, {'src': src, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': dr})
    enc.stdin.write((np.clip(pha[0, 0], 0, 1) * 255).astype(np.uint8).tobytes()); n += 1
    if n % 300 == 0: print(n, f'{(time.time() - t0) / n:.3f}s/frame', flush=True)
enc.stdin.close(); enc.wait(); dec.kill(); print('frames', n, f'{(time.time() - t0) / max(n,1):.3f}s/frame')
