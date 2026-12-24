# Outlines of houses inside a box, from Overture Maps: those of OpenStreetMap, and what Microsoft found on aerial pictures (ODbL). Needs pyarrow.
#   python3 -I tools/houses/overture.py data/chalcis/houses.ndjson 38.42 23.555 38.492 23.645      south, west, north, east; then tools/houses/chalcis.mjs
import io, json, sys, struct, urllib.request, re, time
from concurrent.futures import ThreadPoolExecutor
import pyarrow.parquet as pq
OUT, S, W, N, E = sys.argv[1], *map(float, sys.argv[2:6])
B = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
REL = 'release/2026-12-16.0/theme=buildings/type=building/'
def get(u, a=None, b=None):
    for k in range(5):
        try:
            r = urllib.request.Request(u, headers={'Range': f'bytes={a}-{b}'} if a is not None else {})
            return urllib.request.urlopen(r, timeout=60).read()
        except Exception as e:
            if k == 4: raise
            time.sleep(1 + k)
class F(io.RawIOBase):
    def __init__(s, u, n): s.u, s.n, s.p, s.c = u, n, 0, []
    def readable(s): return True
    def seekable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o if w == 0 else s.p + o if w == 1 else s.n + o; return s.p
    def read(s, k=-1):
        if k < 0: k = s.n - s.p
        if k == 0: return b''
        for a, d in s.c:
            if a <= s.p and s.p + k <= a + len(d): r = d[s.p - a:s.p - a + k]; s.p += k; return r
        lo = s.p if k > 65536 or s.p + 65536 <= s.n else max(0, s.n - 65536 * 4)
        hi = max(s.p + k, min(s.n, lo + 65536 * 4)); d = get(s.u, lo, hi - 1); s.c.append((lo, d)); s.c = s.c[-8:]
        r = d[s.p - lo:s.p - lo + k]; s.p += k; return r
keys, tok = [], ''
while True:
    x = get(B + '?list-type=2&prefix=' + REL + tok).decode()
    keys += [(k, int(n)) for k, n in re.findall(r'<Key>(.*?)</Key>.*?<Size>(\d+)</Size>', x)]
    m = re.search(r'<NextContinuationToken>(.*?)<', x)
    if not m: break
    tok = '&continuation-token=' + urllib.request.quote(m[1], safe='')
print(len(keys), 'files', flush=True)
def look(kn):
    k, n = kn; f = F(B + k, n); p = pq.ParquetFile(f); out = []
    ix = {p.metadata.schema.column(i).path: i for i in range(p.metadata.num_columns)}
    for g in range(p.metadata.num_row_groups):
        R = p.metadata.row_group(g); st = lambda c: R.column(ix['bbox.' + c]).statistics
        if st('xmin').min <= E and st('xmax').max >= W and st('ymin').min <= N and st('ymax').max >= S: out.append(g)
    return (k, n, out)
hits = []
with ThreadPoolExecutor(24) as ex:
    for r in ex.map(look, keys):
        if r[2]: hits.append(r)
print([(h[0][-60:], len(h[2])) for h in hits], flush=True)
def wkb(b):
    e = '<' if b[0] else '>'; t = struct.unpack_from(e + 'I', b, 1)[0]; o = 5
    def poly(o):
        n = struct.unpack_from(e + 'I', b, o)[0]; o += 4; rs = []
        for _ in range(n):
            m = struct.unpack_from(e + 'I', b, o)[0]; o += 4; v = struct.unpack_from(e + 'd' * 2 * m, b, o); o += 16 * m; rs.append([[round(v[i], 7), round(v[i + 1], 7)] for i in range(0, 2 * m, 2)])
        return rs, o
    if t == 3: return [poly(o)[0]]
    if t == 6:
        n = struct.unpack_from(e + 'I', b, o)[0]; o += 4; out = []
        for _ in range(n): r, o = poly(o + 5); out.append(r)
        return out
    return []
def rows(h):
    k, n, gs = h; p = pq.ParquetFile(F(B + k, n)); out = []; have = set(p.schema_arrow.names)
    cols = [c for c in ['id', 'bbox', 'geometry', 'sources', 'height', 'num_floors', 'subtype', 'class'] if c in have]
    def one(g):
        q = pq.ParquetFile(F(B + k, n)); o = []
        for r in q.read_row_group(g, columns=cols).to_pylist():
            b = r['bbox']
            if b['xmax'] < W or b['xmin'] > E or b['ymax'] < S or b['ymin'] > N: continue
            s = (r['sources'] or [{}])[0]
            o.append({'id': r['id'], 'from': s.get('dataset'), 'rec': s.get('record_id'), 'height': r.get('height'), 'floors': r.get('num_floors'), 'class': r.get('class'), 'polys': wkb(r['geometry'])})
        return o
    with ThreadPoolExecutor(6) as ex:
        for o in ex.map(one, gs): out += o
    return out
n = {}
with open(OUT, 'w') as f:
    for h in hits:
        for r in rows(h): f.write(json.dumps(r) + '\n'); n[r['from']] = n.get(r['from'], 0) + 1
print(n)
