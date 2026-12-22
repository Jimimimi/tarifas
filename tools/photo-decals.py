"""One sheet of things stuck to, sprayed on or lying in an Athens street. Cells are 256 px; see src/world/decals.js for the places."""
import sys, os, subprocess, glob, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
RAW, OUT, PREV = sys.argv[1:4]
R = random.Random(11); rs = np.random.RandomState(4)
S = Image.new('RGBA', (2048, 2048), (0, 0, 0, 0))
circle = [(.5 + .5 * math.sin(t), .5 - .5 * math.cos(t)) for t in np.linspace(.3, 6.7, 14)]
G = {'Α': [[(0, 1), (.5, 0), (1, 1)], [(.15, .68), (.9, .62)]], 'Β': [[(0, 1), (0, 0), (.7, .05), (.72, .38), (.05, .48), (.85, .6), (.8, .95), (0, 1)]], 'Γ': [[(0, 1), (0, 0), (.85, .02)]],
     'Δ': [[(0, 1), (.5, 0), (1, 1), (-.05, 1)]], 'Ε': [[(.85, 0), (0, 0), (0, 1), (.9, 1)], [(0, .5), (.7, .48)]], 'Ζ': [[(0, 0), (.9, 0), (0, 1), (1, 1)]], 'Η': [[(0, 0), (0, 1)], [(.85, 0), (.85, 1)], [(0, .5), (.85, .45)]],
     'Θ': [circle, [(.1, .5), (.9, .5)]], 'Ι': [[(.2, 0), (.2, 1)]], 'Κ': [[(0, 0), (0, 1)], [(.85, 0), (0, .55), (.9, 1.05)]], 'Λ': [[(0, 1), (.5, 0), (1, 1)]], 'Μ': [[(0, 1), (.05, 0), (.5, .6), (.95, 0), (1, 1)]],
     'Ν': [[(0, 1), (0, 0), (.85, 1), (.85, -.05)]], 'Ξ': [[(0, 0), (.9, 0)], [(.1, .5), (.8, .5)], [(0, 1), (.95, 1)]], 'Ο': [circle], 'Π': [[(0, 1), (0, 0), (.9, 0), (.9, 1)]], 'Ρ': [[(0, 1.1), (0, 0), (.75, .08), (.75, .42), (0, .52)]],
     'Σ': [[(.9, 0), (0, 0), (.5, .5), (0, 1), (1, 1)]], 'Τ': [[(0, 0), (1, 0)], [(.5, 0), (.5, 1.05)]], 'Υ': [[(0, 0), (.5, .5), (1, 0)], [(.5, .5), (.5, 1)]], 'Φ': [[(.5 + .45 * (x - .5) * 2, .2 + .55 * y) for x, y in circle], [(.5, 0), (.5, 1.1)]],
     'Χ': [[(0, 0), (.9, 1)], [(.95, 0), (0, 1)]], 'Ψ': [[(0, 0), (.1, .5), (.5, .62), (.9, .5), (1, 0)], [(.5, 0), (.5, 1)]], 'Ω': [[(0, 1), (.3, 1), (.05, .55), (.2, .05), (.5, 0), (.8, .05), (.95, .55), (.7, 1), (1, 1)]], ' ': []}
def curve(p, soft):
    if len(p) < 3 or not soft: return p
    out = []; P = [p[0]] + p + [p[-1]]
    for i in range(1, len(P) - 2):
        a, b, c, d = map(np.array, P[i - 1:i + 3])
        for t in np.linspace(0, 1, 9): out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out
def word(w, W, H, soft, jit, lean, x0=0.06, x1=.94, y0=.24, y1=.76):
    """Strokes of a word in pixels, as a hand would write it."""
    adv = [(.55 if c in 'Ι' else .6 if c == ' ' else 1.0) for c in w]; T = sum(adv); u = (x1 - x0) * W / T; out = []; x = x0 * W
    for c, a in zip(w, adv):
        dy, sc = R.uniform(-jit, jit) * H, 1 + R.uniform(-jit, jit) * 1.5
        for st in G[c]:
            q = [(x + (px * .78 + .08 + R.uniform(-.03, .03)) * u * (1 if a == 1 else .8) + (1 - py) * lean * (y1 - y0) * H, y0 * H + dy + py * (y1 - y0) * H * sc + R.uniform(-.012, .012) * H) for px, py in st]
            out.append(curve(q, soft))
        x += a * u
    return out
def brush(size, lines, width, press=.0):
    m = Image.new('L', size, 0); d = ImageDraw.Draw(m)
    for l in lines:
        n = len(l)
        for i in range(n - 1):
            (ax, ay), (bx, by) = l[i], l[i + 1]; k = max(1, int(math.hypot(bx - ax, by - ay) / 2))
            for j in range(k + 1):
                t = j / k; x, y = ax + (bx - ax) * t, ay + (by - ay) * t; w = width * (1 - press * abs(((i + t) / max(n - 1, 1)) - .4)) / 2
                d.ellipse((x - w, y - w, x + w, y + w), fill=255)
    return m
def stamp(m, colour, alpha=1.):
    im = Image.new('RGBA', m.size, tuple(colour) + (0,)); im.putalpha(m.point(lambda v: int(v * alpha))); return im
def spray(w, cell, colour, soft=True, width=13, lean=.18, extra=None, span=2):
    z = 2; W, H = 256 * span * z, 256 * z; x, y = cell
    L = word(w, W, H, soft, .05, lean)
    if extra == 'line': L.append(curve([(W * .1, H * .87), (W * .45, H * .84), (W * .93, H * .88)], True))
    if extra == 'crown': L.append([(W * .43, H * .17), (W * .41, H * .03), (W * .46, H * .1), (W * .5, H * .01), (W * .54, H * .1), (W * .59, H * .03), (W * .57, H * .17)])
    if extra == 'arrow': L.append(curve([(W * .08, H * .86), (W * .5, H * .92), (W * .94, H * .82)], True)); L.append([(W * .88, H * .74), (W * .95, H * .82), (W * .89, H * .92)])
    m = brush((W, H), L, width * z, .35)
    d = ImageDraw.Draw(m) # runs of paint
    for l in L:
        if R.random() < .3 and l:
            px, py = l[R.randrange(len(l))]; n = R.uniform(.06, .22) * H; d.line((px, py, px, py + n), fill=235, width=int(2.2 * z)); d.ellipse((px - 3 * z, py + n - 4 * z, px + 3 * z, py + n + 3 * z), fill=235)
    halo = m.filter(ImageFilter.GaussianBlur(7 * z)).point(lambda v: int(v * .30)); m = ImageChops.lighter(m.filter(ImageFilter.GaussianBlur(1.1 * z)), halo)
    n = np.asarray(m).astype(np.float32) * (.86 + .14 * rs.rand(H, W)); m = Image.fromarray(n.clip(0, 255).astype(np.uint8))
    S.alpha_composite(stamp(m, colour, .93).resize((256 * span, 256), Image.LANCZOS), (x * 256, y * 256))
def bubble(w, cell, fill, edge, span=2):
    z = 2; W, H = 256 * span * z, 256 * z; L = word(w, W, H, True, .06, .1, .12, .88, .3, .72); lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    big = brush((W, H), L, 58 * z); lay.alpha_composite(stamp(big.filter(ImageFilter.GaussianBlur(z)), edge))
    mid = brush((W, H), L, 44 * z); g = np.zeros((H, W, 4), np.uint8); t = np.linspace(0, 1, H)[:, None]
    for c in range(3): g[..., c] = (fill[0][c] * (1 - t) + fill[1][c] * t)
    g[..., 3] = np.asarray(mid.filter(ImageFilter.GaussianBlur(z))); lay.alpha_composite(Image.fromarray(g, 'RGBA'))
    lay.alpha_composite(stamp(brush((W, H), L, 5 * z).filter(ImageFilter.GaussianBlur(z)), edge, .85))
    off = [[(px - 13 * z, py - 12 * z) for px, py in l] for l in L]; hi = ImageChops.multiply(brush((W, H), off, 5 * z), mid); lay.alpha_composite(stamp(hi, (255, 255, 255), .65))
    S.alpha_composite(lay.resize((256 * span, 256), Image.LANCZOS), (cell[0] * 256, cell[1] * 256))
K, B_, RED, SIL, GRN, WH, VIO = (18, 18, 20), (24, 50, 128), (168, 26, 30), (176, 182, 188), (28, 96, 62), (236, 236, 232), (86, 44, 120)
spray('ΝΥΧΤΑ', (0, 0), K, extra='line'); spray('ΖΟΚ', (2, 0), B_, width=17, extra='crown'); spray('ΤΑΞΙ', (4, 0), RED, width=15); spray('ΦΩΣ', (6, 0), K, width=16, extra='arrow')
spray('Σ ΑΓΑΠΩ', (0, 1), RED, width=11); spray('ΚΕΡΑ', (2, 1), SIL, width=18, extra='line'); spray('ΕΞΑΡΧΕΙΑ', (4, 1), K, width=11, lean=.1); spray('ΟΝΕΙΡΑ', (6, 1), VIO, width=13, extra='line')
bubble('ΑΘΗ', (0, 2), ((250, 214, 70), (232, 120, 40)), (20, 20, 26)); bubble('ΖΟΕ', (2, 2), ((188, 194, 202), (120, 128, 140)), (24, 30, 66)); bubble('ΤΑΚ', (4, 2), ((120, 206, 232), (44, 110, 190)), (18, 18, 40)); bubble('ΡΟΗ', (6, 2), ((246, 150, 180), (198, 50, 104)), (34, 12, 34))
spray('ΠΑΜΕ', (0, 3), WH, width=14, extra='arrow'); spray('ΣΤΑΧΤΗ', (2, 3), K, width=10, soft=False); spray('ΜΠΛΕ ΦΩΣ', (4, 3), B_, width=10); spray('ΩΧ', (6, 3), GRN, width=20, extra='crown')
# ---------------------------------------------------------------- posters
F = lambda s, b=True: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial' + (' Bold' if b else '') + '.ttf', s)
def poster(w, h, bg, ink, title, lines, art):
    z = 2; im = Image.new('RGB', (w * z, h * z), bg); d = ImageDraw.Draw(im); W, H = w * z, h * z
    if art == 0: [d.ellipse((W * .5 - r, H * .42 - r, W * .5 + r, H * .42 + r), outline=ink, width=7) for r in range(12, int(W * .4), 26)]
    if art == 1: [d.rectangle((W * (.1 + .16 * i), H * (.3 + .3 * R.random()), W * (.2 + .16 * i), H * .68), fill=ink) for i in range(5)]
    if art == 2: d.polygon([(W * .1, H * .68), (W * .5, H * .24), (W * .9, H * .68)], fill=ink); d.ellipse((W * .62, H * .22, W * .82, H * .22 + W * .2), fill=(228, 180, 60))
    if art == 3: d.rectangle((W * .1, H * .24, W * .9, H * .66), fill=tuple(int(c * .55) for c in bg)); d.ellipse((W * .32, H * .28, W * .68, H * .28 + W * .36), fill=ink)
    y = H * .05
    for t in title:
        s = 80
        while F(s).getsize(t)[0] > W * .9: s -= 2
        d.text(((W - F(s).getsize(t)[0]) / 2, y), t, font=F(s), fill=ink); y += s * 1.05
    y = H * .72
    for t in lines: s = 24; d.text((W * .08, y), t, font=F(s, False), fill=ink); y += s * 1.25
    a = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32)
    n = np.asarray(Image.fromarray((rs.rand(h // 12 + 2, w // 12 + 2) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255
    a = a * (.8 + .28 * n)[..., None] * .92 + 14 # creased and sun-bleached
    e = np.asarray(Image.fromarray((rs.rand(h // 6 + 2, w // 6 + 2) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255
    yy, xx = np.mgrid[0:h, 0:w]; edge = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)); tear = np.where(edge < 5 * e ** 3, 0, 255)
    corner = R.choice([(0, 0), (w, 0), (w, h), (0, h)]); far = np.hypot(xx - corner[0], yy - corner[1]) + 40 * e
    if R.random() < .6: tear = np.where(far < R.uniform(40, 95), 0, tear)
    return Image.fromarray(np.dstack([a.clip(0, 255), tear]).astype(np.uint8), 'RGBA')
SETS = [((232, 226, 208), (30, 30, 34), ['ΣΥΝΑΥΛΙΑ'], ['Παρασκευή 9 το βράδυ', 'είσοδος ελεύθερη'], 0), ((206, 52, 44), (244, 238, 224), ['ΘΕΑΤΡΟ', 'ΣΤΟ ΔΡΟΜΟ'], ['κάθε Σάββατο'], 2), ((242, 200, 60), (24, 24, 30), ['ΠΑΖΑΡΙ', 'ΒΙΒΛΙΟΥ'], ['από 2 ευρώ'], 1),
        ((44, 78, 120), (236, 234, 224), ['ΓΙΟΡΤΗ', 'ΓΕΙΤΟΝΙΑΣ'], ['φαγητό, μουσική, χορός'], 3), ((236, 236, 236), (20, 20, 22), ['ΜΑΘΗΜΑΤΑ', 'ΛΑΟΥΤΟΥ'], ['για αρχάριους'], 0), ((58, 112, 84), (240, 232, 206), ['ΟΧΙ ΑΛΛΟ', 'ΤΣΙΜΕΝΤΟ'], ['πάρκο εδώ και τώρα'], 2),
        ((28, 28, 32), (240, 84, 60), ['ΝΥΧΤΕΣ', 'ΡΕΜΠΕΤΙΚΟΥ'], ['Τρίτη και Πέμπτη'], 3), ((240, 222, 214), (150, 30, 60), ['ΧΑΘΗΚΕ', 'ΓΑΤΑ'], ['γκρι, απαντά στο Μίτσος'], 3)]
for i in range(16):
    cell = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
    if i < 8: p = poster(168, 238, *SETS[i]); cell.alpha_composite(p.rotate(R.uniform(-2, 2), Image.BICUBIC, expand=True).crop((0, 0, 176, 246)), (40, 5))
    elif i < 12: # the same sheet pasted in a row
        for k in range(2): p = poster(120, 168, *SETS[(i * 3 + 1) % 8]); cell.alpha_composite(p, (4 + k * 126, 40 + R.randrange(-6, 6)))
    else: # layers torn away down to scraps
        for k in range(9):
            p = poster(112, 156, *SETS[R.randrange(8)]); w, h = R.randrange(40, 100), R.randrange(40, 130); q = p.crop((0, 0, w, h)).rotate(R.uniform(-5, 5), Image.BICUBIC, expand=True); cell.alpha_composite(q, (R.randrange(0, 150), R.randrange(0, 256 - q.height)))
    S.alpha_composite(cell, ((i % 8) * 256, (4 + i // 8) * 256))
# ---------------------------------------------------------------- on the ground
def noise(w, h, s, wrap=False):
    out = np.zeros((h, w), np.float32); k = 1.; t = 0
    for q in range(5):
        a = rs.rand(max(2, h // s), max(2, w // s)).astype(np.float32); a = np.pad(a, 2, 'wrap'); im = Image.fromarray((a * 255).astype(np.uint8)).resize((int(a.shape[1] * w / (a.shape[1] - 4)), int(a.shape[0] * h / (a.shape[0] - 4))), Image.BICUBIC)
        b = np.asarray(im).astype(np.float32) / 255; oy, ox = (b.shape[0] - h) // 2, (b.shape[1] - w) // 2; out += b[oy:oy + h, ox:ox + w] * k; t += k; k *= .55; s = max(2, s // 2)
    return out / t
yy, xx = np.mgrid[0:256, 0:256]; r = np.hypot(xx - 128, yy - 128) / 128
def put(rgb, a, x, y): S.alpha_composite(Image.fromarray(np.dstack([np.broadcast_to(np.array(rgb, np.float32), a.shape + (3,)), a * 255]).clip(0, 255).astype(np.uint8), 'RGBA'), (x * 256, y * 256))
for i in range(2): n = noise(256, 256, 60); put((12, 12, 14), np.clip((1.02 - r - (n - .5) * 1.5) * 1.7, 0, .72) * np.clip((1 - r) * 5, 0, 1), i, 6) # oil
def leafcut(name, grid):
    d = f'{RAW}/{name}/'; c = Image.open(glob.glob(d + '*_Color.jpg')[0]).convert('RGB'); a = Image.open(glob.glob(d + '*_Opacity.jpg')[0]).convert('L'); W, H = c.size; o = []
    for i in range(grid[0] * grid[1]):
        x, y = i % grid[0], i // grid[0]; bx = (x * W // grid[0], y * H // grid[1], (x + 1) * W // grid[0], (y + 1) * H // grid[1]); al = a.crop(bx).point(lambda v: 255 if v > 120 else 0); im = c.crop(bx).convert('RGBA'); im.putalpha(al); o.append(im.crop(al.getbbox()))
    return o
DRY, GREEN = leafcut('LeafSet030', (4, 4)), leafcut('LeafSet022', (3, 2))
for i, (cnt, mixg) in enumerate(((26, .35), (44, .25), (70, .3))):
    cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    for k in range(cnt):
        q = R.choice(GREEN if R.random() < mixg else DRY); L = R.uniform(26, 44); im = q.resize((max(3, int(q.width * L / max(q.size))), max(3, int(q.height * L / max(q.size)))), Image.LANCZOS).rotate(R.uniform(0, 360), Image.BICUBIC, expand=True)
        b = R.uniform(.45, .95); im = Image.fromarray((np.asarray(im) * np.array([b, b * .92, b * .8, 1])).astype(np.uint8), 'RGBA'); a, d = R.uniform(0, 6.28), abs(R.gauss(0, .3)) * 512; x, y = int(256 + math.cos(a) * d - 20), int(256 + math.sin(a) * d - 20)
        if 0 <= x < 460 and 0 <= y < 460:
            sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.putalpha(im.split()[3].point(lambda v: v // 2)); cell.alpha_composite(sh, (x + 2, y + 3)); cell.alpha_composite(im, (x, y))
    S.alpha_composite(cell.resize((256, 256), Image.LANCZOS), ((2 + i) * 256, 6 * 256))
cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); d = ImageDraw.Draw(cell) # butts, tickets, bottle tops
for k in range(46):
    x, y, t = R.uniform(40, 470), R.uniform(40, 470), R.uniform(0, 6.28); q = R.random()
    if q < .6: c, s = math.cos(t) * 11, math.sin(t) * 11; d.line((x, y, x + c, y + s), fill=(226, 220, 206, 255), width=5); d.line((x + c * .7, y + s * .7, x + c, y + s), fill=(176, 118, 62, 255), width=5)
    elif q < .85: w, h = R.uniform(10, 26), R.uniform(8, 18); c, s = math.cos(t), math.sin(t); d.polygon([(x + a * c - b * s, y + a * s + b * c) for a, b in ((-w, -h), (w, -h), (w, h), (-w * .8, h))], fill=R.choice([(214, 210, 198, 255), (196, 60, 50, 255), (60, 96, 150, 255), (230, 226, 214, 255)]))
    else: d.ellipse((x - 6, y - 6, x + 6, y + 6), fill=(190, 160, 60, 255))
S.alpha_composite(cell.resize((256, 256), Image.LANCZOS), (5 * 256, 6 * 256))
n = noise(256, 256, 70); put((26, 25, 24), np.clip((.95 - r - (n - .5) * 1.8) * 2.2, 0, .42) * np.clip((1 - r) * 5, 0, 1), 6, 6) # something spilt
n = noise(256, 256, 40); sq = np.maximum(abs(xx - 128), abs(yy - 128)) / 112 + (n - .5) * .16; put((30, 30, 31), np.clip((1 - sq) * 22, 0, .85), 7, 6) # a filled hole
# ---------------------------------------------------------------- running down and along walls
for i, c in enumerate(((104, 58, 26), (30, 27, 24), (62, 56, 46), (34, 38, 30))):
    n = noise(256, 256, 90); col = noise(256, 4, 14)[:1]; v = np.clip(1 - yy / 256., 0, 1); m = np.clip((col - .42) * 4, 0, 1) * np.clip(1.25 * v - (1 - col) * .9 + (n - .5) * .3, 0, 1); put(c, m * .75 * np.clip(yy / 10., 0, 1) * np.clip(np.minimum(xx, 255 - xx) / 26., 0, 1), i, 7)
X = np.arange(512); Y = np.arange(256)[:, None]
n = noise(512, 256, 60); m = np.clip((1 - Y / 256. * 1.12) ** 1.7 * (.45 + 1.1 * n), 0, 1) # dirt: thick at the foot, gone at the far side; repeats along
S.alpha_composite(Image.fromarray(np.dstack([np.full((256, 512), 34), np.full((256, 512), 30), np.full((256, 512), 25), m * 185]).astype(np.uint8), 'RGBA'), (4 * 256, 7 * 256))
n2 = noise(512, 256, 20); g = np.clip((1 - Y / 256. * 1.05) ** 1.3 * (.2 + 1.5 * n2), 0, 1); base = np.dstack([58 + 60 * n2, 50 + 50 * n2, 38 + 34 * n2, g * 215]); gut = Image.fromarray(base.astype(np.uint8), 'RGBA')
for k in range(80):
    q = R.choice(DRY + GREEN[:2]); L = R.uniform(12, 24); im = q.resize((max(3, int(q.width * L / max(q.size))), max(3, int(q.height * L / max(q.size)))), Image.LANCZOS).rotate(R.uniform(0, 360), Image.BICUBIC, expand=True); b = R.uniform(.4, .85); im = Image.fromarray((np.asarray(im) * np.array([b, b * .9, b * .78, 1])).astype(np.uint8), 'RGBA')
    gut.alpha_composite(im, (R.randrange(0, 512 - im.width), min(256 - im.height, int(abs(R.gauss(0, .28)) * 256))))
S.alpha_composite(gut, (6 * 256, 7 * 256))
# colour runs on under the edges
a = np.asarray(S).copy().astype(np.float32); w = (a[..., 3] > 30).astype(np.float32); f = a[..., :3] * w[..., None]
for s in (2, 6, 16):
    B = lambda v: np.asarray(Image.fromarray(v.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32)
    ww = B(w * 255) / 255; ff = np.stack([B(f[..., c] * w) for c in range(3)], -1) / np.maximum(ww, .02)[..., None]; m = (w < .5) & (ww > .03); f[m] = ff[m]; w[m] = 1
a[..., :3] = f; im = Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'); p = OUT + '/decals.png'; im.save(p)
subprocess.run(['avifenc', '-y', '444', '-q', '58', '--qalpha', '70', '-s', '5', p, p[:-3] + 'avif'], check=True, stdout=subprocess.DEVNULL); os.remove(p); print(os.path.getsize(p[:-3] + 'avif'))
bg = Image.new('RGBA', S.size, (168, 162, 150, 255)); bg.alpha_composite(im); bg.convert('RGB').resize((1400, 1400), Image.LANCZOS).save(PREV, quality=88)
