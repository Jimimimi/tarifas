"""Sprays of foliage put together from photographed leaves (ambientCG LeafSet022 and 024, CC0)."""
import sys, os, subprocess, glob, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from collections import deque
RAW, OUT = sys.argv[1], sys.argv[2]
N = 1024
def cut(name, grid, use):
    d = f'{RAW}/{name}/'
    c = Image.open(glob.glob(d + '*_Color.jpg')[0]).convert('RGB'); a = Image.open(glob.glob(d + '*_Opacity.jpg')[0]).convert('L')
    W, H = c.size; out = []
    for i in use:
        x, y = i % grid[0], i // grid[0]
        box = (x * W // grid[0], y * H // grid[1], (x + 1) * W // grid[0], (y + 1) * H // grid[1])
        al = a.crop(box).point(lambda v: 255 if v > 110 else int(v * 2.0) if v > 60 else 0); bb = al.getbbox()
        im = c.crop(box).convert('RGBA'); im.putalpha(al); out.append(im.crop(bb))
    return out
def tone(im, rgb, k):
    a = np.asarray(im).astype(np.float32); c = a[..., :3] / 255
    c = c ** 2.2; l = c @ np.array([.3, .6, .1]); m = l[a[..., 3] > 128].mean()
    c = (l[..., None] / m) ** 1.15 * np.array(rgb) * k * .75 + c / m * .25 * np.array(rgb).mean() * k
    a[..., :3] = (c.clip(0, 1) ** (1 / 2.2)) * 255
    return Image.fromarray(a.astype(np.uint8), 'RGBA')
def spray(leaves, seed, count, length, palette, young, fruit, name):
    r = random.Random(seed); S = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    for i in range(count):
        a = r.random() * 6.283; d = math.sqrt(r.random()) * 352; depth = i / count
        cx, cy = N / 2 + math.cos(a) * d, N / 2 + math.sin(a) * d; t = a + (r.random() - .5) * 2.2
        n = 7 + int(r.random() * 4); fresh = depth > .65 and r.random() < .38
        dr = ImageDraw.Draw(S); q = lambda u: (cx + math.cos(t) * u, cy + math.sin(t) * u)
        dr.line([q(-34), q(43)], fill=(70, 74, 40, 255), width=4)
        for k in range(n):
            L = length * (.72 + .5 * r.random()) * (.8 if fresh else 1); side = 1 if k % 2 else -1
            im = leaves[r.randrange(len(leaves))]; w = im.width * L / im.height * (.86 + .2 * r.random())
            im = tone(im, young if fresh else palette, (.45 + .75 * depth) * (.75 + .5 * r.random()))
            im = im.resize((max(4, int(w)), int(L)), Image.LANCZOS)
            pad = Image.new('RGBA', (int(L * 2) + 8, int(L * 2) + 8), (0, 0, 0, 0)); pad.paste(im, (pad.width // 2 - im.width // 2, pad.height // 2 - im.height))
            ang = t + side * (.5 + r.random() * .75) # which way the tip points
            pad = pad.rotate(-math.degrees(ang) - 90, Image.BICUBIC)
            x, y = q(-33 + k / n * 80)
            # a leaf above throws a soft shadow on those below
            sh = Image.new('RGBA', pad.size, (6, 12, 3, 0)); sh.putalpha(pad.split()[3].filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * .5)))
            base = S.split()[3]
            S2 = S.copy(); S2.alpha_composite(sh, (int(x - pad.width / 2) + 4, int(y - pad.height / 2) + 7)) if 0 <= int(x - pad.width / 2) + 4 and 0 <= int(y - pad.height / 2) + 7 else None
            S2.putalpha(base); S = S2
            px, py = int(x - pad.width / 2), int(y - pad.height / 2)
            if px >= 0 and py >= 0: S.alpha_composite(pad, (px, py))
        if fruit and r.random() < .07:
            x, y, R = cx, cy, 25; yy, xx = np.mgrid[-R:R + 1, -R:R + 1] / R; rr = xx * xx + yy * yy; z = np.sqrt(np.clip(1 - rr, 0, 1))
            l = np.clip(-.45 * xx - .5 * yy + .74 * z, 0, 1) * .85 + .15; o = np.zeros((2 * R + 1, 2 * R + 1, 4))
            for c, v in enumerate((250, 138, 22)): o[..., c] = v * l ** .7
            o[..., 3] = (rr < 1) * 255; S.alpha_composite(Image.fromarray(o.astype(np.uint8), 'RGBA'), (int(x - R), int(y - R)))
    a = np.asarray(S).copy(); al = a[..., 3]
    # leaf colour runs on under the cut-out, so edges never turn pale
    f = np.where(al[..., None] > 120, a[..., :3], 0).astype(np.float32); w = (al > 120).astype(np.float32)
    for s in (2, 6, 20, 80):
        B = lambda v: np.asarray(Image.fromarray(v.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32)
        ww = B(w * 255) / 255; ff = np.stack([B(f[..., c] * w) for c in range(3)], -1) / np.maximum(ww, .02)[..., None]
        m = (w < .5) & (ww > .02); f[m] = ff[m]; w[m] = 1
    f[w < .5] = f[w > .5].mean(0); a[..., :3] = f.clip(0, 255); a[..., 3] = al
    a[:92, :92] = 255
    im = Image.fromarray(a[::-1].copy(), 'RGBA'); p = f'{OUT}/{name}.png'; im.save(p)
    subprocess.run(['avifenc', '-y', '444', '-q', '60', '--qalpha', '85', '-s', '5', p, p[:-3] + 'avif'], check=True, stdout=subprocess.DEVNULL)
    bg = Image.new('RGBA', (N, N), (150, 170, 190, 255)); bg.alpha_composite(Image.fromarray(a, 'RGBA')); os.remove(p)
    print(name, os.path.getsize(p[:-3] + 'avif'), 'cover', round(float((al > 100).mean()), 2)); return bg.convert('RGB')
A = spray(cut('LeafSet022', (3, 2), [1, 2, 4, 5]), 5, 125, 76, (.055, .115, .026), (.13, .22, .04), True, 'leaf0')
B = spray(cut('LeafSet024', (3, 3), range(9)), 9, 120, 72, (.085, .16, .04), (.16, .25, .06), False, 'leaf1')
s = Image.new('RGB', (2 * N, N)); s.paste(A, (0, 0)); s.paste(B, (N, 0)); s.resize((1400, 700)).save(sys.argv[3])
