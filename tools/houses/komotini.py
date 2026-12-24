# The houses of a town that OpenStreetMap hardly has any of: Overture Maps adds the outlines that Microsoft found on aerial pictures (ODbL as well).
# Run after `npm run fetch`:  python3 tools/houses/komotini.py komotini   (needs: pip install pyarrow shapely)
# Writes data/<city>/tile_9_0.json, in the form of the other tiles, so tools/build-map.mjs reads it with them:
#   houses   what OpenStreetMap lacks, cut back where the outline runs into a street
#   fields   landuse=farmland wherever nobody has built, or the open country around the town would be paved
import json, math, re, subprocess, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RELEASE = '2026-12-16.0' # the newest one: https://docs.overturemaps.org/release/latest
HOST = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
C = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{ CITIES }} from './tools/cities.mjs'; console.log(JSON.stringify(CITIES['{sys.argv[1]}']))"]))
B, RAW, FIRST = C['box'], Path(C['raw']), 9_000_000_000 # ids that OpenStreetMap does not use for ways


def get(url, span=None):
    for k in range(5):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={'Range': 'bytes=%d-%d' % span} if span else {}), timeout=60).read()
        except OSError as e:
            error = e
    raise error


class Remote:
    """A file on the server, of which only the parts that are asked for are fetched."""
    closed, mode = False, 'rb'
    def __init__(s, url, size): s.url, s.size, s.at = url, size, 0
    def readable(s): return True
    def writable(s): return False
    def seekable(s): return True
    def tell(s): return s.at
    def close(s): s.closed = True
    def flush(s): pass
    def seek(s, to, how=0): s.at = to + (0, s.at, s.size)[how]; return s.at
    def read(s, n=-1):
        n = s.size - s.at if n is None or n < 0 else min(n, s.size - s.at)
        if n <= 0: return b''
        s.at += n
        return get(s.url, (s.at - n, s.at - 1))


def outlines():
    import pyarrow.parquet as pq
    from shapely import wkb
    files, more = [], ''
    while more is not None:
        page = get(f'{HOST}?list-type=2&prefix=release/{RELEASE}/theme=buildings/type=building/{more}').decode()
        files += re.findall(r'<Key>([^<]+\.parquet)</Key>.*?<Size>(\d+)</Size>', page)
        token = re.search(r'<NextContinuationToken>([^<]+)', page)
        more = '&continuation-token=' + urllib.parse.quote(token[1], safe='') if token else None
    def look(file):
        P, found = pq.ParquetFile(Remote(HOST + urllib.parse.quote(file[0]), int(file[1]))), []
        md = P.metadata
        col = {md.schema.column(i).path: i for i in range(md.num_columns)}
        for g in range(md.num_row_groups):
            low, high = (lambda k: md.row_group(g).column(col['bbox.' + k]).statistics.min), (lambda k: md.row_group(g).column(col['bbox.' + k]).statistics.max)
            if low('xmin') > B['e'] or high('xmax') < B['w'] or low('ymin') > B['n'] or high('ymax') < B['s']: continue
            for r in P.read_row_group(g, columns=['geometry', 'bbox', 'sources']).to_pylist():
                b = r['bbox']
                if b['xmin'] < B['w'] or b['xmax'] > B['e'] or b['ymin'] < B['s'] or b['ymax'] > B['n'] or r['sources'][0]['dataset'] == 'OpenStreetMap': continue
                q = wkb.loads(r['geometry'])
                found += list(q.geoms) if q.geom_type == 'MultiPolygon' else [q]
        return found
    with ThreadPoolExecutor(24) as pool:
        return [q for found in pool.map(look, files) for q in found]


from shapely import STRtree
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union

a = math.radians(C['lat'])
MX, MZ = 111412.84 * math.cos(a) - 93.5 * math.cos(3 * a), 111132.92 - 559.82 * math.cos(2 * a) + 1.175 * math.cos(4 * a)
plan = lambda lon, lat: ((lon - C['lon']) * MX, (lat - C['lat']) * MZ)
ring = lambda e: [plan(p['lon'], p['lat']) for p in e['geometry']]
ways = [e for f in RAW.glob('tile_[0-8]_?.json') for e in json.loads(f.read_text())['elements'] if e['type'] == 'way' and len(e.get('geometry') or []) > 1]

# half of the street, with a narrow pavement where there is one
WIDE = {'motorway': 7, 'trunk': 6.5, 'primary': 5.6, 'secondary': 5, 'tertiary': 4.6, 'unclassified': 3.7, 'residential': 3.7, 'living_street': 2.8, 'service': 2.2, 'pedestrian': 2, 'footway': 1.2}
streets = [LineString(ring(e)).buffer(WIDE[k], cap_style='flat') for e in ways if (k := (e['tags'].get('highway') or '').removesuffix('_link')) in WIDE]
known = [Polygon(ring(e)).buffer(0) for e in ways if e['tags'].get('building') and len(e['geometry']) > 3]
on, by = STRtree(streets), STRtree(known)
houses, gone = [], 0
for q in outlines():
    q = Polygon([plan(*p) for p in q.exterior.coords]).buffer(0)
    if sum(q.intersection(known[i]).area for i in by.query(q)) > 0.2 * q.area: continue
    whole, q = q.area, q.difference(unary_union([streets[i] for i in on.query(q)] + [known[i].buffer(0.05) for i in by.query(q)]))
    parts = [p.buffer(-0.6, join_style='mitre').buffer(0.6, join_style='mitre') for p in getattr(q, 'geoms', [q])]
    parts = [p for part in parts for p in getattr(part, 'geoms', [part]) if p.area > 16 and p.area > 0.12 * whole]
    gone += not parts
    houses += [Polygon(p.simplify(0.35).exterior) for p in parts]

# open country: what is left when every gap of less than 64 m between houses is taken for yards and lots
x0, z0, size = C['x0'], C['z0'], 250
town = unary_union([h.buffer(32, quad_segs=2) for h in houses + known]).buffer(-22, quad_segs=2)
free = STRtree(cut := [p for p in getattr(town, 'geoms', [town])])
fields = []
def whole(p):
    """Pieces without holes in them."""
    if p.area < 500: return
    if not p.interiors: return fields.append(p.simplify(0.8))
    x, _ = p.interiors[0].centroid.coords[0]
    l, b, r, t = p.bounds
    for half in (box(l, b, x, t), box(x, b, r, t)):
        for q in getattr(g := p.intersection(half), 'geoms', [g]):
            if q.geom_type == 'Polygon': whole(q)
for i in range(C['ncx']):
    for j in range(C['ncz']):
        q = box(x0 + i * size, -(z0 + (j + 1) * size), x0 + (i + 1) * size, -(z0 + j * size))
        q = q.difference(unary_union([cut[k] for k in free.query(q)]))
        for p in getattr(q, 'geoms', [q]):
            if p.geom_type == 'Polygon': whole(p)

way = lambda n, p, tags: {'type': 'way', 'id': FIRST + n, 'tags': tags, 'geometry': [{'lat': round(C['lat'] + y / MZ, 7), 'lon': round(C['lon'] + x / MX, 7)} for x, y in p.exterior.coords]}
out = [way(n, p, {'building': 'yes'}) for n, p in enumerate(houses)] + [way(100_000 + n, p, {'landuse': 'farmland'}) for n, p in enumerate(fields)]
(RAW / 'tile_9_0.json').write_text(json.dumps({'elements': out}))
print(f'{len(houses)} houses ({gone} stood in the street), {len(known)} were known; {len(fields)} pieces of field')
