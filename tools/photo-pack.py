"""Packs CC0 photo materials (Poly Haven, ambientCG) into the game's layers: colour, and normal xy + roughness; heights three to a file."""
import sys, os, glob, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
RAW, OUT = sys.argv[1], sys.argv[2]
N = 1024
os.makedirs(OUT, exist_ok=True)
def img(p, mode='RGB'):
    im = Image.open(p)
    if im.mode.startswith('I'): im = Image.fromarray((np.asarray(im).astype(np.float32) / 256).clip(0, 255).astype(np.uint8))
    return np.asarray(im.convert(mode).resize((N, N), Image.LANCZOS)).astype(np.float32) / 255
def load(n):
    d = RAW + '/' + n
    if os.path.exists(d + '/diff.jpg'):
        arm = img(d + '/arm.jpg')
        return img(d + '/diff.jpg'), img(d + '/nor_gl.jpg'), arm[..., 1], arm[..., 0], img(d + '/disp.jpg', 'L')
    f = lambda k: next(iter(glob.glob(f'{d}/*_{k}.jpg')), None)
    ao = f('AmbientOcclusion')
    return img(f('Color')), img(f('NormalGL')), img(f('Roughness'), 'L'), img(ao, 'L') if ao else np.ones((N, N), np.float32), img(f('Displacement'), 'L')
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055)
fy, fx = np.meshgrid(np.fft.fftfreq(N), np.fft.fftfreq(N), indexing='ij')
def blur(a, s): return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * s) ** 2 * (fx ** 2 + fy ** 2))))
# name, how much of the slow brightness to take out, mean linear colour (None keeps the photo's own), saturation, contrast, normal strength
GROUND = [
    ('asphalt', 'Asphalt031', .9, (.142, .138, .131), .0, 1.15, 1.0),
    ('walk', 'concrete_pavement_02', .35, (.30, .285, .258), .55, 1.1, 1.0),
    ('ped', 'granite_tile_04', .5, (.33, .305, .265), .8, 1.0, 1.0),
    ('grass', 'leafy_grass', .6, (.115, .125, .048), 1.05, 1.1, 1.2),
    ('forest', 'forest_ground_04', .6, (.17, .135, .085), .9, 1.1, 1.2),
    None, None,
    ('rock', 'marble_cliff_01', .4, (.42, .37, .30), .7, 1.0, 1.3),
    ('plain', 'concrete_floor_02', .7, (.25, .235, .205), .7, .8, .8),
    ('kerb', 'Granite002A', .8, (.40, .39, .365), .8, .55, .5),
    ('asphalt_cracked', 'asphalt_02', .6, (.128, .124, .117), .2, 1.05, 1.0),
    ('asphalt_worn', 'Asphalt022', .55, (.150, .146, .138), .2, 1.5, 1.2),
]
HALF = (.5, .5, .5)
WALL = [
    ('roughcast', 'beige_wall_002', .9, HALF, .3, 1.35, 1.4),
    ('stucco', 'white_stucco', .9, HALF, .2, 1.2, 1.3),
    ('plaster_cracked', 'PaintedPlaster017', .6, HALF, .3, 1.35, 1.0),
    ('plaster_mottled', 'Plaster001', .3, HALF, .6, 1.6, 1.0),
    ('weathered', 'concrete_wall_003', .25, (.46, .43, .38), .62, .9, 1.0),
    ('ruined', 'damaged_plaster', .3, (.42, .375, .33), .85, 1.0, 1.0),
    ('concrete', 'concrete_wall_008', .7, HALF, .4, 1.3, 1.1),
    ('marble_slabs', 'marble_01', .3, (.50, .455, .385), .75, 1.0, .8),
    ('marble', 'Marble012', .4, (.56, .55, .53), .35, .75, .5),
    ('travertine', 'Travertine003', .3, (.36, .29, .215), .9, 1.0, .6),
    ('granite', 'Granite002A', .8, (.30, .29, .275), .7, .8, .4),
    ('shutter', 'painted_metal_shutter', .4, HALF, .4, 1.2, 1.2),
    ('wood', 'wood_cabinet_worn_long', .3, (.20, .115, .058), .75, .9, 1.0),
    ('tiles', 'clay_roof_tiles_02', .3, (.36, .165, .085), .82, .9, 1.2),
    ('roof', 'concrete_floor_worn_001', .5, HALF, .3, 1.3, 1.0),
]
def save(a, path, q):
    p = path + '.png'
    Image.fromarray((a.clip(0, 1) * 255 + .5).astype(np.uint8)).save(p)
    subprocess.run(['avifenc', '-y', '444', '-q', str(q), '-s', '6', '-j', '2', p, path + '.avif'], check=True, stdout=subprocess.DEVNULL)
    os.remove(p)
def one(job):
    kind, spec = job
    name, src, flat, mean, sat, con, bump = spec
    c, n, r, ao, h = load(src)
    c = lin(c)
    lum = c @ np.array([.2126, .7152, .0722], np.float32)
    slow = blur(lum, N / 9)
    c = c / (slow[..., None] ** flat)
    lum = c @ np.array([.2126, .7152, .0722], np.float32)
    c = lum[..., None] + (c - lum[..., None]) * sat
    m = c.mean((0, 1))
    c = np.maximum(c / m, 1e-4) ** con
    c = c / c.mean((0, 1)) * np.array(mean, np.float32) * (.55 + .45 * ao / max(ao.mean(), .01))[..., None].clip(0, 1.1)
    xy = (n[..., :2] * 2 - 1) * bump
    xy -= xy.mean((0, 1))
    h = h - blur(h, N / 6); h = (h / (h.std() * 5 + 1e-5) + .5).clip(0, 1)
    flip = lambda a: a[::-1]
    y = -xy[..., 1] if kind == 'g' else xy[..., 1]
    mat = np.stack([xy[..., 0] * .5 + .5, y * .5 + .5, r], -1)
    save(flip(srgb(c)), f'{OUT}/{kind}_{name}', 58)
    save(flip(mat), f'{OUT}/{kind}_{name}_m', 62)
    print(name, 'rough', round(float(r.mean()), 2), 'max', round(float(np.percentile(c, 99.5)), 2), flush=True)
    return flip(h)
for kind, L in (('g', GROUND), ('w', WALL)):
    with ThreadPoolExecutor(5) as ex: hs = list(ex.map(lambda s: one((kind, s)) if s else np.full((N, N), .5, np.float32), L))
    for i in range(0, len(hs), 3):
        t = hs[i:i + 3]
        while len(t) < 3: t.append(t[-1])
        save(np.stack(t, -1), f'{OUT}/{kind}_h{i // 3}', 45)
