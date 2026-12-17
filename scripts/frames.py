#!/usr/bin/env python3
"""
Cut the film into the frame sets the page scrubs through.

    python3 scripts/frames.py film.mp4 OUT_DIR [--last N] [--gen src/lib/frames.gen.ts]
    python3 scripts/frames.py film.mp4 OUT_DIR --turn-only   # frames kept, turn measured again

Source: one continuous 4K shot (Seedance 2.5, 24 fps): the ring levitating
over the table and turning on a vertical axis. Only frames 0..LAST go on the
page: later in the shot the band settles onto the table.

The shot is not steady. The ring sinks and shrinks a little (top of the ruby
about 9 % of the frame height lower, the ring about 10 % smaller by frame 76),
and the gap above the table closes. So, per frame:
  1. measure the ring: top of the ruby, bottom of the band, centre, gap to
     the reflection, width (for the turn angle);
  2. fit smooth curves through the measurements;
  3. move the reflection down so the gap stays what it is on frame 0 (the
     table and the red glow stay put, only the gold reflection moves);
  4. crop and scale so the ring keeps the size and place it has on frame 0.
     The crop never enlarges beyond MAX_ZOOM, so a 2560 px frame is still made
     of native 4K pixels.

Writes
  OUT_DIR/d/cNNN.webp   landscape 1920×1080
  OUT_DIR/x/cNNN.webp   landscape 2560×1440
  OUT_DIR/m/cNNN.webp   portrait 864×1872 (9:19.5) for phones, centred on the ring
  GEN_TS                frame count, where the ring sits, and the turn per frame,
                        measured as visible change between the finished frames
WebP qualities were picked on 100 % crops of the pavé and the ruby's edges.
"""
import argparse
import json
import subprocess
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

# set: (width, height, WebP quality)
QUALITY = {'d': (1920, 1080, 82), 'x': (2560, 1440, 80), 'm': (864, 1872, 74)}
# 3840 / 2560: past this a 2560 px frame would need more pixels than the 4K source has.
MAX_ZOOM = 1.5
# Seen edge-on, the shank is about this wide relative to the ring (for the turn angle).
SHANK = 0.12


def probe(path):
    out = subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height',
        '-of', 'csv=p=0', str(path)]).decode().strip().split(',')
    return int(out[0]), int(out[1])


def decode(path, last):
    w, h = probe(path)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', str(path), '-frames:v', str(last + 1),
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    size = w * h * 3
    n = 0
    while True:
        buf = p.stdout.read(size)
        if len(buf) < size:
            break
        yield n, w, h, buf
        n += 1
    p.wait()


def as_array(w, h, buf):
    return np.frombuffer(buf, np.uint8).reshape(h, w, 3)


# ---------------------------------------------------------------- measuring

def gold_mask(a, vmin):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    v = a.max(-1)
    return (v > vmin) & (g > r * 0.42) & (g > b * 1.15) & (r >= g * 0.95)


def measure(a, h_prev):
    """Top of the ruby, bottom of the band, the ruby's centre, the first row of
    the reflection and the ring's width at the middle of the loop, in pixels."""
    a = a.astype(np.float32) / 255
    H, W = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # The ruby is a deep, slightly blue red; the glow on the table is orange-red.
    red = (r > 0.2) & (g < r * 0.17) & (b >= g)
    red[:, : int(W * 0.25)] = False
    red[:, int(W * 0.8):] = False
    red = ndi.binary_opening(red, iterations=max(1, W // 900))
    lab, n = ndi.label(red)
    sizes = ndi.sum(red, lab, range(1, n + 1))
    objs = ndi.find_objects(lab)
    _, k = min((objs[k][0].start, k) for k in range(n) if sizes[k] > W * H * 0.0015)
    ys, xs = objs[k]
    top, rbot = ys.start, ys.stop - 1
    cx = (xs.start + xs.stop - 1) / 2
    rw = xs.stop - xs.start

    gold = gold_mask(a, 0.22)
    half = int(rw * 1.3)
    xa, xb = max(0, int(cx) - half), min(W, int(cx) + half)
    prof = ndi.uniform_filter1d(gold[:, xa:xb].sum(1).astype(float), max(1, H // 360))
    thr = max(1.5, prof[rbot:int(H * 0.95)].max() * 0.03)
    # Start well inside the loop: its thin sides in the middle rows are not the gap.
    y = int(top + 0.75 * (h_prev or 0.45 * H))
    while y < H - 1 and prof[y] > thr:
        y += 1
    bot = y - 1
    run = max(2, H // 160)  # the reflection is a solid run of rows, not a stray vein
    while y < H - run and not (prof[y:y + run] > thr).all():
        y += 1
    refl = y if y < H - run else None

    # Width across the middle of the loop, for the turn angle.
    hh = bot - top
    rows = gold[int(bot - 0.45 * hh):int(bot - 0.35 * hh), max(0, int(cx - 0.75 * hh)):int(cx + 0.75 * hh)]
    spans = [np.ptp(np.where(row)[0]) for row in rows if row.sum() > 4]
    width = float(np.median(spans)) if spans else float('nan')
    return dict(top=int(top), bot=int(bot), cx=float(cx), refl=refl,
                gap=(refl - bot) if refl is not None else None, width=width)


def fit(x, y, deg):
    """Polynomial through the measurements, with outliers dropped."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    keep = np.isfinite(y)
    for _ in range(3):
        c = np.polyfit(x[keep], y[keep], deg)
        res = y - np.polyval(c, x)
        sd = np.nanstd(res[keep]) + 1e-6
        keep = np.isfinite(y) & (np.abs(res) < 2.5 * sd)
    return np.polyval(c, x)


def plan(meas, W, H):
    """Per-frame crop window and reflection shift, from smoothed measurements."""
    k = np.arange(len(meas))
    top = fit(k, [m['top'] for m in meas], 3)
    bot = fit(k, [m['bot'] for m in meas], 3)
    cx = fit(k, [m['cx'] for m in meas], 2)
    gap = np.maximum(0, fit(k, [m['gap'] if m['gap'] is not None else np.nan for m in meas], 3))
    hgt = bot - top
    cy = (top + bot) / 2
    s = hgt[0] / hgt  # how much each frame must grow to match frame 0

    # Smallest base zoom that keeps every crop window inside the frame.
    for z0 in np.arange(1.0, MAX_ZOOM, 0.0025):
        z = z0 * s
        lo_y, hi_y = max(H - (H - cy) * z), min(cy * z)
        lo_x, hi_x = max(W - (W - cx) * z), min(cx * z)
        if lo_y <= hi_y and lo_x <= hi_x:
            px, py = (lo_x + hi_x) / 2, (lo_y + hi_y) / 2
            break
    else:
        raise SystemExit('no crop fits inside the frame')
    z0 *= 1.004
    zoom = z0 * s
    if zoom.max() > MAX_ZOOM:
        raise SystemExit(f'zoom {zoom.max():.3f} would enlarge the 2560 px set')

    # Turn angle from the width of the loop: w = D cos θ + SHANK·D sin θ.
    width = fit(k, [m['width'] for m in meas], 3) * s
    ratio = np.clip(width / width[0], 0, 1)
    th = np.linspace(0, np.pi / 2, 2000)
    curve = np.cos(th) + SHANK * np.sin(th)
    peak = int(np.argmax(curve))
    angle = np.degrees(np.interp(ratio, curve[peak:][::-1], th[peak:][::-1]))
    angle = np.maximum.accumulate(angle - angle[0])

    frames = []
    for i in range(len(meas)):
        frames.append(dict(
            x=float(cx[i] - px / zoom[i]), y=float(cy[i] - py / zoom[i]),
            w=float(W / zoom[i]), h=float(H / zoom[i]), zoom=float(zoom[i]),
            bot=float(bot[i]), cx=float(cx[i]), ring=float(hgt[i]), gap=float(gap[i]),
            shift=int(round(max(0.0, gap[0] / s[i] - gap[i]))), angle=float(angle[i])))
    # Ring size as a share of the frame height, for fitting it on narrow screens.
    ring = [float(hgt[0] * zoom[0] / H), float(width[0] * zoom[0] / H)]
    return dict(W=W, H=H, focal=[px / W, py / H], ring=ring, gap0=float(gap[0]), ring0=float(hgt[0]),
                frames=frames)


# ---------------------------------------------------------------- rendering

def lower_reflection(a, f):
    """Move the gold reflection (and the ruby's) down by f['shift'] px. The
    table under it, with its red glow, stays where it is."""
    dy = f['shift']
    if dy <= 0:
        return a
    h, g = f['ring'], f['gap']
    y_b = int(round(f['bot'])) + 2
    x_a, x_b = max(0, int(f['cx'] - 0.6 * h)), min(a.shape[1], int(f['cx'] + 0.6 * h))
    reg = a[y_b:, x_a:x_b].astype(np.float32)
    # The table: a grey opening wipes out the thin bright reflection and keeps
    # the dark surface and its broad glow. Done at quarter size, then blurred.
    q = 4
    op = ndi.grey_opening(reg[::q, ::q], size=(45, 45, 1))
    op = ndi.gaussian_filter(op, (8, 8, 0))
    table = np.repeat(np.repeat(op, q, 0), q, 1)[:reg.shape[0], :reg.shape[1]]
    table = np.minimum(table, reg)
    detail = reg - table
    r, g_ = reg[..., 0], reg[..., 1]
    yy = np.arange(reg.shape[0])[:, None]
    ruby_zone = yy > (g + 0.35 * h)  # the ruby's reflection, low down in the mirrored ring
    core = (detail.max(-1) > 14) & ((g_ > r * 0.40) | ruby_zone)
    core = ndi.binary_opening(core, iterations=2)
    lab, n = ndi.label(ndi.binary_dilation(core, iterations=20))
    sizes = ndi.sum(core, lab, range(1, n + 1))
    keep = np.isin(lab, 1 + np.where(sizes > 0.002 * h * h)[0])  # big blobs only: no stray veins
    matte = np.clip(ndi.gaussian_filter(keep.astype(np.float32), 16) * 1.6, 0, 1)
    # Fade the matte in below the band, so no hard top edge travels down with it.
    ramp = np.clip(yy / max(24.0, 0.8 * g), 0, 1)
    ramp = ramp * ramp * (3 - 2 * ramp)
    layer = detail * (matte * ramp)[..., None]
    moved = np.zeros_like(layer)
    moved[dy:] = layer[:-dy]
    out = a.copy()
    out[y_b:, x_a:x_b] = np.clip(reg - layer + moved, 0, 255).astype(np.uint8)
    return out


def render(job):
    out, n, w, h, buf, f, fx = job
    img = Image.fromarray(lower_reflection(as_array(w, h, buf), f))
    box = (f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])
    for s in ('d', 'x'):
        lw, lh, q = QUALITY[s]
        img.resize((lw, lh), Image.LANCZOS, box=box).save(out / s / f'c{n + 1:03d}.webp', 'WEBP', quality=q, method=6)
    # Portrait: the full height of the window, centred on the ring.
    mw, mh, mq = QUALITY['m']
    pw = f['h'] * mw / mh
    px = min(max(f['x'] + fx * f['w'] - pw / 2, f['x']), f['x'] + f['w'] - pw)
    img.resize((mw, mh), Image.LANCZOS, box=(px, f['y'], px + pw, f['y'] + f['h'])).save(
        out / 'm' / f'c{n + 1:03d}.webp', 'WEBP', quality=mq, method=6)
    return n


def visible_turn(d_dir, count, focal, ring):
    """How far the ring has turned at each frame, read off the frames themselves.

    The step between two frames is how much the ring's area changes, less the
    flicker that even a still ring shows (sparkle, grain); a frame that jumps
    (the film skips a beat now and then) counts as an ordinary step, so scroll
    turns the ring at an even, visible pace. Returns 0 → 1, strictly rising.
    """
    fx, fy = focal[0] * 1920, focal[1] * 1080
    hw, hh = ring[1] * 1080 * 0.65, ring[0] * 1080 * 0.65
    box = tuple(int(round(v)) for v in (fx - hw, fy - hh, fx + hw, fy + hh))
    prev, steps = None, []
    for n in range(1, count + 1):
        im = Image.open(d_dir / f'c{n:03d}.webp').convert('L').crop(box)
        im = im.resize((im.width // 2, im.height // 2)).filter(ImageFilter.GaussianBlur(1.5))
        a = np.asarray(im, dtype=np.float32)
        if prev is not None:
            steps.append(float(np.abs(a - prev).mean()))
        prev = a
    d = np.array(steps)
    floor = 0.9 * np.percentile(d, 5)
    med = np.array([np.median(np.delete(d[max(0, i - 3):i + 4], min(i, 3))) for i in range(len(d))])
    d = np.minimum(d, 1.3 * med) - floor
    d = np.maximum(d, 0.1 * np.median(d))
    c = np.concatenate([[0.0], np.cumsum(d)])
    return (c / c[-1]).tolist()


def write_gen(path, p, turn):
    fs = p['frames']
    path.write_text(
        '// Generated by scripts/frames.py. The frames are stabilised, so the ring\n'
        '// sits in the same place and at the same size in every one of them.\n'
        f'export const FRAME_COUNT = {len(fs)};\n'
        '/** Centre of the ring in the frame, 0–1. */\n'
        f'export const FOCAL: [number, number] = [{p["focal"][0]:.4f}, {p["focal"][1]:.4f}];\n'
        '/** Height and widest width of the ring, as shares of the frame height. */\n'
        f'export const RING: [number, number] = [{p["ring"][0]:.4f}, {p["ring"][1]:.4f}];\n'
        '/**\n'
        f' * How far the ring has turned at each frame, 0 → 1 (about {fs[-1]["angle"]:.0f}° in all),\n'
        ' * measured as visible change: the film starts slowly, so its first frames\n'
        ' * share a small part of the turn.\n'
        ' */\n'
        f'export const TURN = [{", ".join(f"{v:.4f}" for v in turn)}];\n')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('film', type=Path)
    ap.add_argument('out', type=Path)
    ap.add_argument('--last', type=int, default=76, help='last frame that goes on the page')
    ap.add_argument('--gen', type=Path, default=Path('src/lib/frames.gen.ts'))
    ap.add_argument('--report', type=Path, default=Path('scripts/frames-report.json'))
    ap.add_argument('--turn-only', action='store_true',
                    help='keep the frames, measure the turn again and rewrite --gen')
    args = ap.parse_args()

    if args.turn_only:
        p = json.loads(args.report.read_text())['plan']
    else:
        meas, h_prev = [], None
        for n, w, h, buf in decode(args.film, args.last):
            m = measure(as_array(w, h, buf), h_prev)
            h_prev = m['bot'] - m['top']
            meas.append(m)
            W, H = w, h
        p = plan(meas, W, H)
        args.report.write_text(json.dumps(dict(plan=p, measured=meas), indent=1))
    fs = p['frames']
    print(f"frames 0–{len(fs) - 1}: zoom {fs[0]['zoom']:.3f}–{max(f['zoom'] for f in fs):.3f}, "
          f"gap held at {p['gap0']:.0f} px ({p['gap0'] / p['ring0'] * 100:.1f} % of the ring), "
          f"turn {fs[-1]['angle']:.0f}°")

    if not args.turn_only:
        for s in QUALITY:
            (args.out / s).mkdir(parents=True, exist_ok=True)
        fx = p['focal'][0]
        with ProcessPoolExecutor(max_workers=4) as pool:
            pending = []
            for n, w, h, buf in decode(args.film, args.last):
                pending.append(pool.submit(render, (args.out, n, w, h, buf, fs[n], fx)))
                if len(pending) >= 8:  # a 4K frame is 25 MB raw
                    pending.pop(0).result()
            for q in pending:
                q.result()

    write_gen(args.gen, p, visible_turn(args.out / 'd', len(fs), p['focal'], p['ring']))
    print('done', len(fs))


if __name__ == '__main__':
    main()
