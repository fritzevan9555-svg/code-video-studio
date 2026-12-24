"""Fern-style graphic shots: paper maps, evidence boards, title slams, dot maps.

Everything is drawn in code (cairo) from a JSON config, so text is always spelled
right and maps use real borders (Natural Earth). Each card renders to its own
1920x1080 MP4 at 24 fps, ready to cut in.

usage:  python cards.py cards.json out_dir [card_name ...]
needs:  pip install cairocffi pillow numpy   + ffmpeg on PATH
        a typewriter font installed (default "Courier 10 Pitch"; change FONT below)

All times in cards.json are seconds from the START OF THAT CARD (take them from
words.json: word_time - card_in_time). See examples/cards.example.json.

Card types
  route_map    paper map, red dashed route A -> B, tags pop on cue
  evidence     pinned photos + red string + typewriter evidence tag + green tape label
  title_board  three pinned photos, then a big title tag slams on
  dots_map     paper map, red dots pop in while a counter counts up, city tags on cue
  region_map   paper map, countries turn red on cue, country tags pop
"""
import cairocffi as cairo, json, math, random, subprocess, sys, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', 'assets')
W, H, FPS = 1920, 1080, 24
FONT = 'Courier 10 Pitch'           # any typewriter font: Courier Prime, Special Elite, Courier New
RED = (0.84, 0.16, 0.16)
LAND = (0.80, 0.80, 0.78)
SEA = (0.07, 0.07, 0.07)
PAPER = (0.91, 0.90, 0.86)
GREEN_TAPE = (0.66, 0.78, 0.55)

# ---------------- easing ----------------
def ease(t):
    t = max(0, min(1, t)); return 4*t*t*t if t < .5 else 1-(-2*t+2)**3/2
def eout(t):
    t = max(0, min(1, t)); return 1-(1-t)**3
def pop(t, d=.25):  # 0 -> 1 with a small overshoot
    if t <= 0: return 0
    if t >= d: return 1
    x = t/d; return 1 + 2.2*(x-1)**3 + 1.2*(x-1)**2

# ---------------- textures ----------------
def surf_from_image(path):
    im = Image.open(path).convert('RGBA'); r, g, b, a = im.split()
    data = bytearray(Image.merge('RGBA', (b, g, r, a)).tobytes())
    return cairo.ImageSurface.create_for_data(data, cairo.FORMAT_ARGB32, im.width, im.height)
TEX_PAPER = surf_from_image(os.path.join(ASSETS, 'textures', 'paper_hp_mult.png'))
BG = {k: surf_from_image(os.path.join(ASSETS, 'textures', f'bg_{k}.jpg')) for k in ('concrete', 'oldpaper6')}
CUR = {'bg': 'concrete', 'dur': 4.0}

def bg(ctx, t):
    """real concrete/old-paper texture that drifts ~30 px and grows 2.5% over the card, plus a soft vignette"""
    k = ease(t/CUR['dur']); z = 1.0+0.025*k
    ctx.save(); ctx.translate(-96-30*k, -54-12*k); ctx.scale(z, z)
    ctx.set_source_surface(BG[CUR['bg']], 0, 0); ctx.paint(); ctx.restore()
    g = cairo.RadialGradient(W/2, H/2, 300, W/2, H/2, 1200)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, .45); ctx.set_source(g); ctx.paint()

def cam(ctx, t, dur, z0=1.0, z1=1.06, dx=0, dy=0):
    k = ease(t/dur); z = z0+(z1-z0)*k
    ctx.translate(W/2+dx*k, H/2+dy*k); ctx.scale(z, z); ctx.translate(-W/2, -H/2)

# ---------------- maps ----------------
_GEO = None
def countries():
    global _GEO
    if _GEO is None: _GEO = json.load(open(os.path.join(ASSETS, 'data', 'countries_50m.geojson')))['features']
    return _GEO
def merc(lon, lat):
    lat = max(-85, min(85, lat)); return lon, math.degrees(math.log(math.tan(math.pi/4+math.radians(lat)/2)))
class Proj:
    def __init__(s, lon0, lon1, lat0, lat1, w, h):
        x0, y0 = merc(lon0, lat0); x1, y1 = merc(lon1, lat1)
        s.k = min(w/(x1-x0), h/(y1-y0)); s.cx, s.cy = (x0+x1)/2, (y0+y1)/2; s.w, s.h = w, h
    def __call__(s, lon, lat):
        x, y = merc(lon, lat); return s.w/2+(x-s.cx)*s.k, s.h/2-(y-s.cy)*s.k
def draw_map(ctx, P, ext, highlight=None):
    lon0, lon1, lat0, lat1 = ext
    ctx.set_source_rgb(*SEA); ctx.paint()
    for f in countries():
        name = f['properties'].get('ADMIN') or f['properties'].get('NAME')
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in polys:
            ring = poly[0]; lons = [p[0] for p in ring]; lats = [p[1] for p in ring]
            if max(lons) < lon0-20 or min(lons) > lon1+20 or max(lats) < lat0-20 or min(lats) > lat1+20: continue
            for r in poly:
                for i, (lo, la) in enumerate(r):
                    x, y = P(lo, la); (ctx.move_to if i == 0 else ctx.line_to)(x, y)
                ctx.close_path()
            hl = bool(highlight) and name in highlight
            ctx.set_source_rgb(*((0.78, 0.22, 0.20) if hl else LAND)); ctx.fill_preserve()
            ctx.set_source_rgb(*((0.55, 0.08, 0.08) if hl else (0.55, 0.55, 0.53))); ctx.set_line_width(2.2 if hl else 1.1); ctx.stroke()

# ---------------- paper pieces ----------------
def torn_path(ctx, w, h, seed, amp=7):
    rnd = random.Random(seed); pts = []
    for (ax, ay, bx, by) in [(0, 0, w, 0), (w, 0, w, h), (w, h, 0, h), (0, h, 0, 0)]:
        n = max(2, int(math.hypot(bx-ax, by-ay)/14))
        for i in range(n):
            t = i/n; jx, jy = (0, rnd.uniform(-amp, amp)) if ay == by else (rnd.uniform(-amp, amp), 0)
            pts.append((ax+(bx-ax)*t+jx, ay+(by-ay)*t+jy))
    ctx.move_to(*pts[0])
    for p in pts[1:]: ctx.line_to(*p)
    ctx.close_path()

def make_card(w, h, seed, inner=None, margin=26, torn=True):
    """paper card with drop shadow, optional inner drawing, real paper texture multiplied over everything"""
    pad = 40; rnd = random.Random(seed+1)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w+2*pad, h+2*pad); c = cairo.Context(s)
    c.save(); c.translate(pad+10, pad+14); torn_path(c, w, h, seed); c.set_source_rgba(0, 0, 0, .55); c.fill(); c.restore()
    c.save(); c.translate(pad, pad)
    if torn: torn_path(c, w, h, seed)
    else: c.rectangle(0, 0, w, h)
    c.clip(); c.set_source_rgb(*PAPER); c.paint()
    if inner:
        c.save(); c.translate(margin, margin); c.rectangle(0, 0, w-2*margin, h-2*margin); c.clip(); inner(c, w-2*margin, h-2*margin); c.restore()
    c.set_operator(cairo.OPERATOR_MULTIPLY)
    c.set_source_surface(TEX_PAPER, -rnd.uniform(0, max(1, TEX_PAPER.get_width()-w)), -rnd.uniform(0, max(1, TEX_PAPER.get_height()-h)))
    c.paint_with_alpha(0.9); c.restore()
    return s, pad

def tag(text, size=34, bgc=(0.96, 0.95, 0.92), fg=(0.08, 0.08, 0.08), padx=18, pady=10, seed=0):
    """small torn paper tag with typewriter caps; text may contain \\n"""
    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, 10, 10); t = cairo.Context(tmp)
    t.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); t.set_font_size(size)
    lines = text.split('\n'); tw = max(t.text_extents(l)[4] for l in lines); lh = size*1.15
    w, h = int(tw+2*padx), int(lh*len(lines)+2*pady)
    s, pad = make_card(w, h, seed, torn=True)
    c = cairo.Context(s); c.translate(pad, pad)
    c.set_source_rgb(*bgc); torn_path(c, w, h, seed, amp=2.5); c.fill_preserve()
    c.save(); c.clip(); c.set_operator(cairo.OPERATOR_MULTIPLY); r2 = random.Random(seed+5)
    c.set_source_surface(TEX_PAPER, -r2.uniform(0, 1000), -r2.uniform(0, 2000)); c.paint_with_alpha(0.9); c.restore()
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(size); c.set_source_rgb(*fg)
    for i, l in enumerate(lines):
        c.move_to(padx, pady+size*0.92+i*lh); c.show_text(l)
    return s, pad

def photo_card(path, w, seed, border=18):
    im = Image.open(path).convert('RGB'); h = int(w*im.height/im.width)
    im = im.resize((w, h)).convert('RGBA'); r, g, b, a = im.split()
    ph = cairo.ImageSurface.create_for_data(bytearray(Image.merge('RGBA', (b, g, r, a)).tobytes()), cairo.FORMAT_ARGB32, w, h)
    def inner(c, iw, ih): c.set_source_surface(ph, 0, 0); c.paint()
    return make_card(w+2*border, h+2*border, seed, inner=inner, margin=border, torn=False)

def place(ctx, piece, x, y, scale=1.0, rot=0.0, alpha=1.0, anchor=(0.5, 0.5)):
    if scale <= 0.001 or alpha <= 0: return
    surf, pad = piece; w, h = surf.get_width()-2*pad, surf.get_height()-2*pad
    ctx.save(); ctx.translate(x, y); ctx.rotate(math.radians(rot)); ctx.scale(scale, scale)
    ctx.translate(-w*anchor[0]-pad, -h*anchor[1]-pad); ctx.set_source_surface(surf, 0, 0); ctx.paint_with_alpha(alpha); ctx.restore()
def size_of(piece): s, p = piece; return s.get_width()-2*p, s.get_height()-2*p

def string(ctx, x0, y0, x1, y1, t=1.0, sag=40, dash=None, width=2.4):
    ctx.save(); ctx.set_source_rgb(*RED); ctx.set_line_width(width)
    if dash: ctx.set_dash(dash)
    mx, my = (x0+x1)/2, (y0+y1)/2+sag; n = 50; m = int(n*max(0, min(1, t)))
    for i in range(m+1):
        u = i/n; x = (1-u)**2*x0+2*(1-u)*u*mx+u*u*x1; y = (1-u)**2*y0+2*(1-u)*u*my+u*u*y1
        (ctx.move_to if i == 0 else ctx.line_to)(x, y)
    if m > 0: ctx.stroke()
    ctx.restore()
def pin(ctx, x, y):
    ctx.set_source_rgba(0, 0, 0, .5); ctx.arc(x+3, y+4, 9, 0, 6.3); ctx.fill()
    ctx.set_source_rgb(0.75, 0.12, 0.12); ctx.arc(x, y, 9, 0, 6.3); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, .5); ctx.arc(x-3, y-3, 3, 0, 6.3); ctx.fill()
def marker(ctx, x, y, ring_t=1.0):
    ctx.set_source_rgb(*RED); ctx.arc(x, y, 7, 0, 6.3); ctx.fill()
    ctx.set_line_width(2.8); ctx.arc(x, y, 20+14*(1-eout(ring_t)), 0, 6.3); ctx.stroke()

# ---------------- writer ----------------
def render(path, dur, frame_fn):
    n = int(round(dur*FPS))
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', path], stdin=subprocess.PIPE)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    for i in range(n):
        c = cairo.Context(s); frame_fn(c, i/FPS); s.flush(); p.stdin.write(bytes(s.get_data()))
    p.stdin.close(); p.wait(); print(os.path.basename(path), n, 'frames')

def map_card(cfg, cw, ch, highlight=None, seed=1):
    ext = cfg['extent']; P = Proj(ext[0], ext[1], ext[2], ext[3], cw-52, ch-52)
    card = make_card(cw, ch, seed, inner=lambda c, w, h: draw_map(c, P, ext, highlight))
    ox, oy = (W-cw)/2+26, (H-ch)/2+26
    return card, P, ox, oy

# ================= card types =================
def route_map(cfg, dur):
    cw, ch = 1500, 820
    card, P, ox, oy = map_card(cfg, cw, ch, seed=cfg.get('seed', 8))
    A, B = cfg['from'], cfg['to']
    ta, tb = tag(A['label'], 34, seed=11), tag(B['label'], 34, seed=12)
    corner = tag(cfg['corner']['label'], 30, seed=13) if cfg.get('corner') else None
    ax, ay = P(A['lon'], A['lat']); bx, by = P(B['lon'], B['lat']); ax += ox; ay += oy; bx += ox; by += oy
    draw_t = cfg.get('draw_seconds', 1.4)
    def f(ctx, t):
        bg(ctx, t); ctx.save(); cam(ctx, t, dur, 1.0, 1.07, -60, -20)
        place(ctx, card, W/2, H/2)
        k = eout((t-A.get('at', 0)-0.25)/draw_t)
        mx, my = (ax+bx)/2+40, (ay+by)/2-120
        ctx.save(); ctx.set_source_rgb(*RED); ctx.set_line_width(3.2); ctx.set_dash([14, 9]); n = 50; m = int(n*k)
        for j in range(m+1):
            u = j/n; x = (1-u)**2*ax+2*(1-u)*u*mx+u*u*bx; y = (1-u)**2*ay+2*(1-u)*u*my+u*u*by
            (ctx.move_to if j == 0 else ctx.line_to)(x, y)
        if m > 0: ctx.stroke()
        ctx.restore()
        marker(ctx, ax, ay, (t-A.get('at', 0))/.3)
        if k >= 1: marker(ctx, bx, by, (t-B['at'])/.3)
        place(ctx, ta, ax+40, ay+38, pop(t-A.get('at', 0)), -3, anchor=(0, 0))
        place(ctx, tb, bx-30, by-40, pop(t-B['at']), 2.5, anchor=(1, 1))
        if corner: place(ctx, corner, ox+30, oy+ch-110, pop(t-cfg['corner'].get('at', 0)), -1.5, anchor=(0, 0))
        ctx.restore()
    return f

def evidence(cfg, dur):
    main = photo_card(cfg['photo'], 760, 12); side = photo_card(cfg['side_photo'], 440, 13)
    ev = tag(cfg['tag']['text'], 30, seed=121)
    gl = tag(cfg['label']['text'], 28, bgc=GREEN_TAPE, seed=122) if cfg.get('label') else None
    mw, mh = size_of(main); sw, sh = size_of(side)
    PX, PY, DX, DY = 1110, 540, 560, 400
    pa, pb = (DX, DY-sh/2+14), (PX, PY-mh/2+14)
    def f(ctx, t):
        bg(ctx, t); ctx.save(); cam(ctx, t, dur, 1.0, 1.06, -20, 0)
        place(ctx, side, DX, DY, 1, -6); place(ctx, main, PX, PY, 1, 2.5)
        string(ctx, *pa, *pb, eout((t-0.3)/0.9), 70); pin(ctx, *pa); pin(ctx, *pb)
        place(ctx, ev, PX+40, PY+mh/2+10, pop(t-cfg['tag'].get('at', 0.7)), -2.5, anchor=(0, 0))
        if gl: place(ctx, gl, DX-200, DY+sh/2+30, pop(t-cfg['label'].get('at', 0.4)), 3, anchor=(0, 0))
        ctx.restore()
    return f

def title_board(cfg, dur):
    ph = [photo_card(p, 430, 131+i) for i, p in enumerate(cfg['photos'][:3])]
    big = tag(cfg['title'], 78, seed=134, padx=34, pady=22)
    spots = [(420, 360, -4), (1500, 340, 3.5), (960, 770, -1.5)]
    pins = [(x, y-size_of(p)[1]/2+12) for (x, y, _), p in zip(spots, ph)]
    at = cfg.get('at', 0.6)
    def f(ctx, t):
        bg(ctx, t); ctx.save(); cam(ctx, t, dur, 1.0, 1.06, 0, -10)
        for (x, y, r), p in zip(spots, ph): place(ctx, p, x, y, 1, r)
        for i in range(len(pins)): string(ctx, *pins[i], *pins[(i+1) % len(pins)], 1, 50)
        for p in pins: pin(ctx, *p)
        k = t-at
        if k > 0:
            sc = 1+1.4*(1-eout(k/0.18)) if k < 0.18 else 1+0.04*math.exp(-(k-0.18)*9)*math.cos((k-.18)*40)
            place(ctx, big, W/2, H/2-40, sc, -3, alpha=min(1, k/0.06))
        ctx.restore()
        k2 = t-at-0.18
        if 0 < k2 < 0.12: ctx.set_source_rgba(1, 1, 1, 0.18*(1-k2/0.12)); ctx.paint()
    return f

def dots_map(cfg, dur):
    cw, ch = 1640, 900
    card, P, ox, oy = map_card(cfg, cw, ch, seed=cfg.get('seed', 14))
    rnd = random.Random(cfg.get('seed', 7)); pts = []
    for lon, lat, n in cfg['hubs']:
        for _ in range(int(n)): pts.append((lon+rnd.gauss(0, 1.6), lat+rnd.gauss(0, 1.1)))
    rnd.shuffle(pts)
    c0, c1, total = cfg['count_from'], cfg['count_to'], cfg['count']
    times = sorted(rnd.uniform(c0, c1) for _ in pts)
    ctags = {c['label']: tag(c['label'], 32, seed=len(c['label'])*7) for c in cfg.get('cities', [])}
    lab = cfg.get('count_label', 'COUNT'); plus = cfg.get('plus', True)
    def f(ctx, t):
        bg(ctx, t); ctx.save(); cam(ctx, t, dur, 1.0, 1.05, 30, 10)
        place(ctx, card, W/2, H/2); shown = 0
        for (lo, la), tt in zip(pts, times):
            if t < tt: break
            shown += 1; x, y = P(lo, la); k = t-tt; r = 5.5 if k > .2 else 5.5+10*(1-k/.2)
            ctx.set_source_rgba(*RED, 0.9); ctx.arc(x+ox, y+oy, r, 0, 6.3); ctx.fill()
        for c in cfg.get('cities', []):
            k = t-c['at']
            if k <= 0: continue
            x, y = P(c['lon'], c['lat']); x += ox; y += oy
            ctx.set_source_rgb(*RED); ctx.set_line_width(3); ctx.arc(x, y, 18+14*(1-eout(k/.3)), 0, 6.3); ctx.stroke()
            off = c.get('offset', [-30, -30]); anc = c.get('anchor', [1, 1])
            place(ctx, ctags[c['label']], x+off[0], y+off[1], pop(k), -2, anchor=tuple(anc))
        val = round(total*shown/max(1, len(pts)))
        txt = f"{lab}: {val}" + ('+' if plus and val >= total else '')
        place(ctx, tag(txt, 36, seed=141), ox+28, oy+ch-130, pop(t-c0+0.1), -1.5, anchor=(0, 0))
        ctx.restore()
    return f

def region_map(cfg, dur):
    cw, ch = 1500, 840
    plain, P, ox, oy = map_card(cfg, cw, ch, seed=cfg.get('seed', 18))
    lit, _, _, _ = map_card(cfg, cw, ch, highlight=set(cfg['highlight']), seed=cfg.get('seed', 18))
    labels = [(tag(l['text'], 32, seed=181+i), l) for i, l in enumerate(cfg.get('labels', []))]
    corner = tag(cfg['corner']['label'], 30, seed=189) if cfg.get('corner') else None
    def f(ctx, t):
        bg(ctx, t); ctx.save(); cam(ctx, t, dur, 1.0, 1.07, -40, -20)
        place(ctx, plain, W/2, H/2)
        k = eout((t-cfg['highlight_at'])/0.5)
        if k > 0: place(ctx, lit, W/2, H/2, alpha=k)
        for piece, l in labels:
            x, y = P(l['lon'], l['lat']); right = l.get('side', 'right') == 'right'
            place(ctx, piece, ox+x+(60 if right else -40), oy+y+(-20 if right else 50), pop(t-l['at']), -2 if right else 2,
                  anchor=(0, 0.5) if right else (1, 0))
        if corner: place(ctx, corner, ox+30, oy+ch-110, pop(t-cfg['corner'].get('at', 0.2)), -1.5, anchor=(0, 0))
        ctx.restore()
    return f

TYPES = dict(route_map=route_map, evidence=evidence, title_board=title_board, dots_map=dots_map, region_map=region_map)

if __name__ == '__main__':
    cfg_path, out_dir = sys.argv[1], sys.argv[2]; only = set(sys.argv[3:])
    base = os.path.dirname(os.path.abspath(cfg_path)); os.makedirs(out_dir, exist_ok=True)
    for card in json.load(open(cfg_path))['cards']:
        if only and card['name'] not in only: continue
        for k in ('photo', 'side_photo'):
            if k in card: card[k] = os.path.join(base, card[k])
        if 'photos' in card: card['photos'] = [os.path.join(base, p) for p in card['photos']]
        CUR['dur'] = card['duration']; CUR['bg'] = card.get('background', 'concrete')
        render(os.path.join(out_dir, card['name']+'.mp4'), card['duration'], TYPES[card['type']](card, card['duration']))
