# Puts clean wall where a tree stands in the photograph of a wall. All pictures here are straightened walls (lehed.straight).
import numpy as np, cv2

K = 6.0  # points to the metre while looking for the place to copy from


def small(q, k, interp=cv2.INTER_AREA):
    h, w = q.shape[:2]
    return cv2.resize(q, (max(1, round(w * K / k)), max(1, round(h * K / k))), interpolation=interp)


class Wall:
    """im: picture (float32 0..255), bad: True where a tree hides the wall, own: True where the wall is; k points a metre; z: height of the top"""

    def __init__(self, im, bad, own, k, z):
        self.im = im.astype(np.float32); self.bad = bad; self.own = own; self.k = k; self.z = z
        self.good = own & ~bad

    def at(self, k):
        """the same wall at another scale"""
        if abs(k - self.k) < 1e-6: return self.im, self.good
        h, w = self.good.shape; s = (max(1, round(w * k / self.k)), max(1, round(h * k / self.k)))
        f = cv2.INTER_AREA if k < self.k else cv2.INTER_CUBIC
        return np.clip(cv2.resize(self.im, s, interpolation=f), 0, 255), cv2.resize(self.good.astype(np.uint8), s, interpolation=cv2.INTER_NEAREST) > 0


def corr(a, b):
    return cv2.matchTemplate(a, b, cv2.TM_CCORR)


def find(T, box, sources):
    """The best place to copy the hidden part of box (x0,y0,x1,y1 in points of T at scale K) from: over all sources, all shifts along the wall
    and small ones up and down. Returns (cost, source, dx, dy, flip)."""
    tim, tgood, tbad = T; x0, y0, x1, y1 = box
    pad = int(1.3 * K); H, W = tgood.shape
    a0, b0, a1, b1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)
    t = tim[b0:b1, a0:a1]; g = tgood[b0:b1, a0:a1].astype(np.float32); need = np.zeros_like(g)
    need[y0 - b0:y1 - b0, x0 - a0:x1 - a0] = tbad[y0:y1, x0:x1]
    n = need.sum(); best = None
    if n < 1: return None
    weight = g.sum()
    for s, (sim, sgood, dz, light) in enumerate(sources):
        for flip in (0, 1):
            q = sim[:, ::-1] if flip else sim; m = (sgood[:, ::-1] if flip else sgood).astype(np.float32)
            lift = int(.45 * K)
            # the window of the target, laid on the source at the same height above the sea, give or take a hand
            top = b0 + dz - lift; h, w = g.shape
            up = max(0, -top); down = max(0, top + h + 2 * lift - q.shape[0]); side = w
            q2 = cv2.copyMakeBorder(q, up, down, side, side, cv2.BORDER_CONSTANT); m2 = cv2.copyMakeBorder(m, up, down, side, side, cv2.BORDER_CONSTANT)
            o = max(0, top); q2 = q2[o if top > 0 else 0:][:h + 2 * lift]; m2 = m2[o if top > 0 else 0:][:h + 2 * lift]
            if q2.shape[0] < h or m2.max() == 0: continue
            q2 = np.ascontiguousarray(q2, np.float32); m2 = np.ascontiguousarray(m2, np.float32)
            have = corr(m2, need) / n
            if have.max() < .97: continue
            # difference where both are clean
            both = corr(m2, g); d = np.zeros_like(both)
            for c in range(3):
                S = q2[:, :, c] * m2; G = t[:, :, c] * g
                d += corr(S * q2[:, :, c], g) - 2 * corr(S, G) + corr(m2, G * t[:, :, c])
            d = np.sqrt(np.maximum(d, 0) / np.maximum(both, 1) / 3)
            # little to compare with says little; a mirrored picture or another wall only when it is clearly better
            d += 14 * (1 - np.minimum(1, both / max(weight, 1))) + (8 if flip else 0) + light
            if weight < 8: d[:] = 20 + light + (8 if flip else 0)
            d[have < .97] = 1e9
            d += np.abs(np.arange(d.shape[0]) - lift)[:, None] * 1.2
            j = np.unravel_index(d.argmin(), d.shape); v = d[j]
            if v < 1e8 and (best is None or v < best[0]):
                sy = j[0] + (o if top > 0 else 0) - up; sx = j[1] - side
                best = (float(v), s, sx - a0, sy - b0, flip)
    return best


def tone(im, good, k, among=(55, 90)):
    """typical colour of the plain wall: what is brightest and most common, windows left out"""
    p = im[good]
    if len(p) < 30: return None
    y = p @ [.21, .72, .07]; a, b = np.percentile(y, among); p = p[(y >= a) & (y <= b)]
    return np.median(p, 0)


def drawn(W, ink, seed, floors=None):
    """a plain wall with windows, for when too little of the house can be seen: a block of flats of panels from five storeys up, else a smooth wall"""
    k = W.k; h, w = W.good.shape; r = np.random.default_rng(seed); ink = np.asarray(ink, np.float32); y0 = float(ink @ np.float32([.21, .72, .07]))
    # the blue of a wall in the shade is not its colour, and black walls are only badly lit
    navy = ink[2] > ink[1] * 1.2
    if ink[2] > ink[0] and not navy: ink = ink + (y0 * np.float32([1.02, 1., .95]) - ink) * .6
    if y0 < 118 and not navy: ink = ink * ((118 + y0) / 2 / max(y0, 30)) if y0 > 30 else np.float32([96, 92, 86])
    y0 = float(ink @ np.float32([.21, .72, .07])); style = seed // 7 % 4; q = np.empty((h, w, 3), np.float32); q[:] = ink
    for z, a in ((int(2.2 * k), 3.), (max(3, int(.5 * k)), 2.2)): q += cv2.resize(r.normal(0, 1, (max(2, h // z + 1), max(2, w // z + 1))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)[..., None] * a
    q += cv2.GaussianBlur(r.normal(0, 1, (h, w)).astype(np.float32), (0, 0), .8)[..., None] * 3.
    H = h / k; L = w / k; n = max(1, int(round((H - .9) / 2.95))); fl = (H - .9) / n; foot = int(min(.8, H * .12) * k); q[max(0, h - foot):] *= .74; q[:max(1, int(.18 * k))] *= .8
    if L < 2.6 or H < 2.3: return q
    big = n >= 5; bays = max(1, int(round(L / (3.2 if big else 2.9)))); gap = L / bays; line = max(1, int(round(.05 * k)))
    if big:
        for f in range(n): y = int(h - (.8 + f * fl) * k); q[max(0, y - line):y + 1] *= .86
        for b in range(1, bays): x = int(b * gap * k); q[:max(0, h - foot), x:x + line] *= .9
    white = np.minimum(ink * .35 + 150 * min(1.15, y0 / 150 + .25), 232)
    if style == 2 and not big: white = ink * .55 + np.float32([20, 10, 0])
    sill = ink * .7; glass = np.array([58, 68, 78], np.float32) * float(np.clip(y0 / 150, .6, 1.1)); turn = seed % 3
    for f in range(n):
        for b in range(bays):
            pair = big and (b + turn) % 3 == 1; ww = min(gap * .62, 2.1 if pair else 1.45 if big else (1.2, 1.35, 1.1, 1.6)[style]); wh = min(1.45, fl * .5)
            x = (gap * (b + .5) - ww / 2) * k; y = h - (.8 + f * fl + .9 + wh) * k
            if y < .3 * k: continue
            a, c, d, e = [int(round(v)) for v in (x, y, x + ww * k, y + wh * k)]; e1 = max(1, int(round(.08 * k)))
            cv2.rectangle(q, (a - e1, c - e1), (d + e1, e + e1), white.tolist(), -1); t = glass * r.uniform(.8, 1.3); cv2.rectangle(q, (a, c), (d, e), t.tolist(), -1)
            if r.random() < .35: v = r.uniform(.25, .9); cv2.rectangle(q, (a, c), (d, c + int((e - c) * v)), (t * .45 + white * .4).tolist(), -1)
            for j in ((1, 2) if pair else (1,)): m = a + (d - a) * j // (3 if pair else 2); cv2.rectangle(q, (m - max(0, e1 // 2), c), (m + max(0, e1 // 2 - 1), e), white.tolist(), -1)
            if style == 1 or style == 3 and big: m = c + (e - c) * 3 // 10; cv2.rectangle(q, (a, m), (d, m + max(0, e1 // 2 - 1)), white.tolist(), -1)
            cv2.rectangle(q, (a - e1, e + e1), (d + e1, e + e1 + max(1, e1)), sill.tolist(), -1)
    return np.clip(cv2.GaussianBlur(q, (0, 0), max(.6, .045 * k)), 0, 255)


def rows(W, c):
    """the wall without windows: at every place the usual lighter colour of the wall seen round about, else c; a darker foot"""
    h, w = W.good.shape; k = W.k; z = max(1, int(k / 4)); S = (max(1, w // z), max(1, h // z)); sh = (S[1], S[0])
    y = W.im @ np.float32([.21, .72, .07]); g = W.good.astype(np.float32)
    f = lambda q: cv2.resize(q.astype(np.float32), S, interpolation=cv2.INTER_AREA).reshape(sh + q.shape[2:])
    sig = 1.3 * k / z; G = lambda q, t=1.: cv2.GaussianBlur(q, (0, 0), sig * t).reshape(q.shape)
    n = G(f(g)); m = G(f(y * g)) / np.maximum(n, 1e-4); m = cv2.resize(m, (w, h)); light = W.good & (y >= m - 3) & (y < m + 45) & (y > .62 * float(np.dot(c, [.21, .72, .07])))
    num = np.zeros(sh + (3,), np.float32); den = np.zeros(sh, np.float32); q = f(W.im * light[..., None]); l = f(light.astype(np.float32))
    for t, v in ((1, 1), (2.5, .05), (7, .003), (18, .0004)): num += v * G(q, t); den += v * G(l, t)
    den0 = 1e-6; q = (num + den0 * c) / (den + den0)[..., None]
    return cv2.resize(q, (w, h), interpolation=cv2.INTER_LINEAR).reshape(h, w, 3)


def grainy(q, k, seed):
    h, w = q.shape[:2]; r = np.random.default_rng(seed)
    n = cv2.resize(r.normal(0, 1, (max(2, h // 7), max(2, w // 7))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    return q + n[..., None] * 2.2 + cv2.GaussianBlur(r.normal(0, 1, (h, w)).astype(np.float32), (0, 0), .8)[..., None] * 3


def spread(diff, edge, sig):
    """differences along the seam carried smoothly inwards"""
    z = max(1, int(sig / 4)); h, w = edge.shape; s = (max(1, w // z), max(1, h // z)); e = cv2.resize(edge.astype(np.float32), s, interpolation=cv2.INTER_AREA); d = cv2.resize(diff * edge[..., None].astype(np.float32), s, interpolation=cv2.INTER_AREA).reshape(s[1], s[0], 3)
    num = np.zeros_like(d); den = np.zeros_like(e)
    for g, f in ((1.5, 1), (4, .1), (12, .01)):
        num += f * cv2.GaussianBlur(d, (0, 0), g).reshape(d.shape); den += f * cv2.GaussianBlur(e, (0, 0), g)
    return cv2.resize(num / np.maximum(den, 1e-6)[..., None], (w, h), interpolation=cv2.INTER_LINEAR).reshape(h, w, 3)


def alike(a, b):
    g = a / np.maximum(b, 1); return g.max() / g.min() < 1.22 and .62 < g.mean() < 1.6


def whole(W, others, own):
    """a wall that is nearly all hidden, copied from another wall of the house that is seen well"""
    k = W.k; H, L = W.good.shape[0] / k, W.good.shape[1] / k; best = None
    for o in others:
        h, w = o.good.shape[0] / o.k, o.good.shape[1] / o.k
        if H < 7 or o.good.sum() / max(1, o.own.sum()) < .9 or o.own.mean() < .93 or w < min(3.5, L * .8) or abs(o.z - W.z) > .8 or h < H * .8 or h > H * 1.35: continue
        z = tone(o.im, o.good, o.k)
        if z is None or (own is not None and not alike(own, z)): continue
        v = o.good.sum() / o.k ** 2
        if best is None or v > best[0]: best = (v, o)
    if best is None: return None
    o = best[1]; q, g = o.at(k); q = cv2.inpaint(np.clip(q, 0, 255).astype(np.uint8), (~g).astype(np.uint8), 3, cv2.INPAINT_TELEA).astype(np.float32); hh, ww = W.good.shape
    q = q[:hh]
    if q.shape[0] < hh: q = np.concatenate([q, np.repeat(q[-1:], hh - q.shape[0], 0)])
    if q.shape[1] < ww: q = np.concatenate([q if i % 2 == 0 else q[:, ::-1] for i in range(ww // q.shape[1] + 1)], 1)
    a = (q.shape[1] - ww) // 2 if o.good.shape[1] / o.k * k >= ww else 0; q = q[:, a:a + ww]
    if own is not None: c = tone(o.im, o.good, o.k); q = np.clip(q * np.clip(own / np.maximum(c, 1), .7, 1.4), 0, 255)
    return q


def mend(W, others, ink, seed):
    """W with its hidden parts filled: from itself, from `others` (walls of the same house), else drawn. Says how much came from where."""
    k = W.k; out = W.im.copy(); hid = W.bad & W.own; left = hid.copy(); total = max(1, left.sum()); took = dict(same=0, other=0, plain=0, drawn=0, whole=0)
    if not left.any() and not getattr(W, 'anew', False): return out, took
    share = total / max(1, W.own.sum()); own = tone(W.im, W.good, k) if W.good.sum() / k ** 2 > 2.5 else None; c = np.asarray(own if own is not None else ink, np.float32); area = W.own.sum() / k ** 2

    def anew():
        q = None; key = 'drawn'
        if q is None: d = tone(W.im, W.good, k, (30, 85)) if own is not None else None; q = drawn(W, c if d is None else d, seed); key = 'drawn'
        W.bad = W.own.copy(); return q, {**{a: 0 for a in took}, key: 1}
    if getattr(W, 'anew', False) or share > .72 or (share > .5 and own is None): return anew()
    tim, tgood = W.at(K); tbad = cv2.resize(hid.astype(np.uint8), tgood.shape[::-1], interpolation=cv2.INTER_NEAREST) > 0
    src = [(tim, tgood, 0, 0.)]; full = [None]
    for o in others:
        z = tone(o.im, o.good, o.k)
        if z is None or o.good.sum() / o.k ** 2 < 8 or abs(o.z - W.z) > 3 or not alike(c, z): continue
        gain = np.clip(c / np.maximum(z, 1), .6, 1.7); qi, qg = o.at(K)
        src.append((np.clip(qi * gain, 0, 255).astype(np.float32), qg, int(round((o.z - W.z) * K)), 9. if share < .35 else 6.)); full.append((o, gain))
    n, lab, st, _ = cv2.connectedComponentsWithStats(tbad.astype(np.uint8), connectivity=8); jobs = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a >= 2: jobs.append((x, y, x + w, y + h, lab == i))
    done = 0; cost = 0
    while jobs and done < 300:
        done += 1; x0, y0, x1, y1, m = jobs.pop(); mm = np.zeros_like(tbad); mm[y0:y1, x0:x1] = m[y0:y1, x0:x1]
        if not mm.any(): continue
        ys, xs = np.where(mm); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; w, h = x1 - x0, y1 - y0
        f = None if w > 6 * K else find((tim, tgood, mm), (x0, y0, x1, y1), src)
        if f is None or f[0] > 21:
            if w >= h * .7 and w > 2.6 * K: z = (x0 + x1) // 2; jobs += [(x0, y0, z, y1, m), (z, y0, x1, y1, m)]; continue
            if h > 2.6 * K: z = (y0 + y1) // 2; jobs += [(x0, y0, x1, z, m), (x0, z, x1, y1, m)]; continue
            if f is None or f[0] > (27 if f[1] == 0 else 24): cost += 40 * mm.sum(); continue
        v, s, dx, dy, flip = f; cost += v * mm.sum()
        z = k / K; o, gain = (W, np.ones(3)) if s == 0 else full[s]; q, g = o.at(k); q = q * gain
        if flip: q = q[:, ::-1]; g = g[:, ::-1]
        hh, ww = W.good.shape; pad = int(k); a0, a1, b0, b1 = max(0, int(x0 * z) - pad), min(ww, int(x1 * z) + pad), max(0, int(y0 * z) - pad), min(hh, int(y1 * z) + pad)
        M = np.float32([[1, 0, -dx * z - a0], [0, 1, -dy * z - b0]]); size = (a1 - a0, b1 - b0)
        piece = cv2.warpAffine(q.astype(np.float32), M, size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); ok = cv2.warpAffine(g.astype(np.uint8), M, size, flags=cv2.INTER_NEAREST) > 0
        want = cv2.resize(mm.astype(np.uint8), (ww, hh), interpolation=cv2.INTER_NEAREST)[b0:b1, a0:a1]
        want = (cv2.dilate(want, np.ones((3, 3), np.uint8), iterations=max(1, int(z))) > 0) & left[b0:b1, a0:a1] & ok
        if not want.any(): continue
        # a sign or a painted board is never copied beside itself
        vivid = lambda q: float((q.max(1) - q.min(1) > 105).mean()) if len(q) else 0.
        if vivid(piece[want]) > .06 + 1.5 * vivid(W.im[W.good]) or vivid(piece[want]) > .25: W.sign = True; continue
        T = out[b0:b1, a0:a1]; edge = (cv2.dilate(want.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=max(2, int(.6 * k))) > 0) & ~want & ~left[b0:b1, a0:a1] & W.own[b0:b1, a0:a1] & ok
        if edge.sum() > 20: B = lambda q: cv2.GaussianBlur(q, (0, 0), max(1, .25 * k)); df = B(T) - B(piece); gy = df.mean(2, keepdims=True); df = np.clip(gy, -24, 24) + np.clip(df - gy, -7, 7); piece = piece + np.clip(spread(df, edge, 1.2 * k), -22, 22)
        T[want] = np.clip(piece, 0, 255)[want]; left[b0:b1, a0:a1][want] = False; took['same' if s == 0 else 'other'] += int(want.sum())
    if getattr(W, 'sign', False) and share < .45: W.bad = np.zeros_like(W.bad); return W.im.copy(), {**{a: 0 for a in took}, 'kept': 1}
    mean = cost / max(1, tbad.sum()); rest = left.sum() / max(1, W.own.sum()); W.mean = mean; W.rest = rest / max(share, 1e-6)
    if share > .3 and (W.rest > (.25 if W.own.shape[1] / k < 25 else .45) or mean > 23) or share > .2 and W.rest > .5: return anew()
    # bare twigs, with the wall showing through them, are better than a poor patch
    if W.good.any():
        leaf = lambda m: float(np.mean((W.im[m][:, 0] + W.im[m][:, 1] - 2 * W.im[m][:, 2]) / (W.im[m].sum(1) + 30)))
        if not getattr(W, 'sure', False) and leaf(hid) - max(0, leaf(W.good)) < .085 and (rest / share > .3 or mean > (21 if share > .12 else 18)):
            W.bad = np.zeros_like(W.bad); return W.im.copy(), {**{a: 0 for a in took}, 'kept': 1}
    # slivers between the pieces take what is beside them
    r = max(1, int(.2 * k)); core = cv2.dilate(cv2.erode(left.astype(np.uint8), np.ones((2 * r + 1,) * 2, np.uint8)), np.ones((2 * r + 5,) * 2, np.uint8)) > 0; thin = left & ~core
    if thin.any():
        u = np.clip(out, 0, 255).astype(np.uint8); u[core & left] = np.clip(c, 0, 255); u = cv2.inpaint(u, cv2.dilate(thin.astype(np.uint8), np.ones((3, 3), np.uint8)) & W.own.astype(np.uint8), 3, cv2.INPAINT_TELEA); out[thin] = u[thin]; left &= ~thin
    if left.any():
        V = Wall(out, left, W.own, k, W.z); q = grainy(rows(V, c), k, seed); edge = (cv2.dilate(left.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=max(2, int(.35 * k))) > 0) & ~left & W.own
        d = out - q; flat = edge & (np.abs(d).max(2) < 26)
        if flat.sum() > 20: gy = d.mean(2, keepdims=True); q = q + np.clip(spread(np.clip(gy, -26, 26) + np.clip(d - gy, -6, 6), flat, 1.0 * k), -24, 24)
        out[left] = np.clip(q, 0, 255)[left]; took['plain'] = int(left.sum())
    return out, {a: round(b / total, 2) for a, b in took.items()}
