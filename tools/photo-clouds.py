"""Takes the clouds out of a photographed sky (Poly Haven, CC0): how solid they are and how bright, without the blue or the sun."""
import sys, subprocess, os
import numpy as np
from PIL import Image
src, out, prev = sys.argv[1:4]
f = open(src, 'rb')
while f.readline().strip(): pass
_, h, _, w = f.readline().split(); h, w = int(h), int(w)
data = np.frombuffer(f.read(), np.uint8); p = 0
img = np.zeros((h, w, 4), np.uint8)
for y in range(h // 2 + 8):
    p += 4
    for ch in range(4):
        x = 0
        while x < w:
            n = int(data[p]); p += 1
            if n > 128: img[y, x:x + n - 128, ch] = data[p]; p += 1; x += n - 128
            else: img[y, x:x + n, ch] = data[p:p + n]; p += n; x += n
img = img[:h // 2]
rgb = img[..., :3].astype(np.float32) * np.exp2(img[..., 3:].astype(np.float32) - 136)
rgb = rgb.reshape(h // 4, 2, w // 2, 2, 3).mean((1, 3))
H, W = rgb.shape[:2]
lum = rgb @ np.array([.2126, .7152, .0722])
sun = np.unravel_index(np.argmax(lum), lum.shape); print('sun row col', sun, 'elev', 90 - sun[0] / H * 90, 'size', W, H)
ratio = rgb[..., 0] / np.maximum(rgb[..., 2], 1e-6)
rows = np.percentile(ratio, [5, 25, 50, 75, 95], axis=1)
for y in range(0, H, 48): print(y, rows[:, y].round(2), 'lum', np.percentile(lum[y], [5, 50, 95]).round(2))
np.savez(prev + '.npz', ratio=ratio.astype(np.float32), lum=lum.astype(np.float32))
t = (rgb / (rgb + .6)) ** .45
Image.fromarray((t.clip(0, 1) * 255).astype(np.uint8)).resize((1600, 400)).save(prev + '_rgb.jpg')
Image.fromarray((ratio.clip(0, 1.2) / 1.2 * 255).astype(np.uint8)).resize((1600, 400)).save(prev + '_ratio.jpg')
base = np.minimum(np.percentile(ratio, 22, axis=1), .42)
base = np.convolve(np.pad(base, 12, 'edge'), np.ones(25) / 25, 'valid')[:, None]
a = np.clip((ratio - base - .07) / .27, 0, 1); a = a * a * (3 - 2 * a)
yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot(yy - sun[0], xx - sun[1])
a = np.where(r < 46, np.maximum(a, np.clip((46 - r) / 12, 0, 1) * .9 * (yy < sun[0] + 14)), a)
low = np.clip((H - yy) / 40, 0, 1) # the last haze above the horizon stays sky
g = np.sqrt(np.clip(lum / 2.4, 0, 1))
g = np.where(r < 60, np.minimum(g, .86), g)
o = np.stack([a * low, g, np.zeros_like(a)], -1)
Image.fromarray((o * 255 + .5).astype(np.uint8)).save(out + '.png')
subprocess.run(['avifenc', '-y', '444', '-q', '62', '-s', '5', out + '.png', out + '.avif'], check=True, stdout=subprocess.DEVNULL)
print(os.path.getsize(out + '.avif')); os.remove(out + '.png')
