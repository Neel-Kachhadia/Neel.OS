"""The hard shot, 60 frames at 24 a second. Poses change on every second frame, on every frame in the swing. The camera moves smoothly."""
from kit import *; import hall as H
STOP = 28; GAP = .05  # the stamp stops this far above the page
top = H.BOOK.z + .012 + GAP + .285  # height of the grip when it has stopped
B = -.36, -.14, 0; F = .42, .13, 0
def k(f, hip, lean, bend, twist, head, grip, axis, face, roll=0, back=(0, 0, 0, 0), front=(0, 0, 0, 0), **x): return f, dict(hip=hip, lean=lean, bend=bend, twist=twist, roll=roll, head=head, grip=grip, axis=axis, face=face, feet=((B[0] + back[0], B[1], back[2], back[3]), (F[0] + front[0], F[1], front[2], front[3])), **x)
want = dict(look=(-.1, -.1), lid=.6, brow=(-.35, .15), corner=.7); strain = dict(look=(0, .1), lid=.25, brow=(-1, .2), open=.25, teeth=1, wide=1.15, corner=-.5); yell = dict(look=(0, -.3), lid=.55, brow=(-1, .5), open=.75, teeth=1, wide=1.1, corner=-.3); shock = dict(look=(.1, -.6), lid=1.25, brow=(.9, .8), open=.5, wide=.75, corner=-.3, pupil=.72); see = dict(look=(.2, -.7), lid=1.0, brow=(.8, .1), open=.12, wide=.8, corner=-.5, pupil=.85); up = dict(look=(.1, .75), lid=1.05, brow=(.7, .2), open=.1, wide=.8, corner=-.3, pupil=.85)
KEYS = [
 k(0, (.02, 0, .80), 2, 4, 30, (34, -6, 0), (.34, -.10, 1.10), (-.12, 0, 1), want),
 k(4, (.00, 0, .80), 0, 2, 28, (30, -2, 0), (.33, -.10, 1.12), (-.15, 0, 1), want),
 k(9, (-.06, 0, .60), 30, 34, 26, (34, -4, 4), (.34, -.12, .66), (-.75, -.1, .75), strain, elbow=(-.6, 0, -.3), shrug=.6),
 k(12, (-.07, 0, .59), 27, 32, 26, (34, 0, 5), (.33, -.12, .68), (-.75, -.1, .75), strain, elbow=(-.6, 0, -.3), shrug=.8),
 k(17, (-.02, 0, .74), -4, -4, 30, (34, 10, 0), (.40, -.08, 1.38), (.2, 0, 1), strain, elbow=(.3, 0, -1), shrug=.8),
 k(19, (-.05, 0, .775), -12, -12, 28, (30, 10, 0), (.30, -.06, 1.70), (.62, 0, .8), strain, elbow=(.8, 0, -.4), shrug=1, front=(0, 0, .03, -8)),
 k(21, (-.10, 0, .78), -20, -22, 26, (26, 8, 0), (-.03, -.03, 1.88), (.95, 0, -.25), strain, elbow=(1, 0, .4), shrug=1, front=(0, 0, .07, -18), tail=(-.03, 0, 0)),
 k(23, (-.11, 0, .78), -23, -24, 26, (24, 9, 0), (-.07, -.03, 1.86), (.93, 0, -.38), yell, elbow=(1, 0, .4), shrug=1, front=(0, 0, .08, -20), tail=(-.03, 0, 0)),
 k(25, (.06, 0, .74), 2, -10, 24, (30, -4, 0), (.42, -.02, 1.82), (.35, 0, .95), yell, elbow=(.8, 0, -.2), shrug=1, tail=(-.10, 0, .05)),
 k(27, (.16, 0, .66), 20, 8, 20, (32, -18, 0), (.94, -.01, 1.36), (-.34, 0, 1), yell, elbow=(.1, 0, -1), push=.6, back=(0, 0, .03, 32), tail=(-.18, 0, .12)),
 k(28, (.20, 0, .635), 22, 12, 18, (38, -20, 0), (1.02, 0, top), (0, 0, 1), {**yell, 'lid': .95, 'brow': (-.2, .6)}, elbow=(-.1, 0, -1), push=1, back=(.02, 0, .04, 38), tail=(-.2, 0, .16)),
 k(30, (.25, 0, .61), 27, 20, 18, (42, -24, 0), (1.02, 0, top), (0, 0, 1), {**shock, 'open': .6, 'brow': (.3, .8), 'wide': .9}, elbow=(-.4, 0, -1), push=1.2, shrug=1, back=(.03, 0, .05, 44), tail=(.10, 0, .04)),
 k(33, (.12, 0, .64), 2, -8, 26, (38, -16, -6), (1.02, 0, top), (.02, 0, 1), shock, elbow=(0, 0, -1), push=.9, shrug=.6, back=(0, 0, .02, 22), tail=(.13, 0, .02)),
 k(37, (.10, 0, .65), -2, -10, 28, (40, -20, -7), (1.02, 0, top), (0, 0, 1), shock, elbow=(0, 0, -1), push=.9, shrug=.5, back=(0, 0, .02, 18), tail=(-.03, 0, 0)),
 k(42, (.11, 0, .66), 5, 0, 28, (40, -27, -6), (1.02, 0, top), (0, 0, 1), see, elbow=(0, 0, -1), push=.6, shrug=.3, back=(0, 0, .02, 16)),
 k(46, (.10, 0, .67), 6, 4, 28, (40, -28, -5), (1.015, 0, top + .004), (0, 0, 1), see, elbow=(0, 0, -1), push=.5, shrug=.2, back=(0, 0, .02, 15)),
 k(53, (.03, 0, .72), 2, 4, 32, (34, 4, -3), (.62, -.05, 1.22), (-.12, 0, 1), {**see, 'look': (.1, .3)}, elbow=(-.2, 0, -1), back=(0, 0, .01, 6)),
 k(57, (.02, 0, .735), 0, 0, 34, (28, 24, -3), (.55, -.06, 1.18), (-.14, 0, 1), up, elbow=(-.2, 0, -1)),
 k(60, (.02, 0, .735), 0, 0, 34, (27, 27, -3), (.55, -.06, 1.18), (-.14, 0, 1), up, elbow=(-.2, 0, -1))]
FAST = {17: 1.0, 19: .7, 23: 2.0, 25: 1.25, 27: 1.0}  # speeds up into the stop, never eases into it
WIND = [(0, (0, 0, 0)), (17, (0, 0, 0)), (22, (.1, 0, .1)), (25, (.7, 0, .1)), (27, (1.0, 0, 0)), (28, (.9, 0, .1)), (30, (-.9, 0, .1)), (33, (-.5, 0, .5)), (37, (.35, 0, .1)), (42, (0, 0, 0)), (60, (0, 0, 0))]
def mixv(a, b, t):
    if isinstance(a, dict): return {q: mixv(a.get(q, b[q]), b.get(q, a.get(q)), t) if q in b else a[q] for q in {**b, **a}}
    if hasattr(a, '__len__'): return tuple(mixv(x, y, t) for x, y in zip(a, b))
    return a + (b - a) * t
def held(f): return f if 16 <= f <= 33 else f // 2 * 2
def pose(f):
    f = held(f); D = dict(tail=(0, 0, 0), elbow=(-.2, 0, -1), push=0, shrug=0); i = max(j for j, q in enumerate(KEYS) if q[0] <= f); i = min(i, len(KEYS) - 2); a, b = KEYS[i], KEYS[i + 1]; t = (f - a[0]) / (b[0] - a[0]); t = t ** FAST[a[0]] if a[0] in FAST else t * t * (3 - 2 * t); fa, fb = {**__import__('clerk').FACE, **a[1]['face']}, {**__import__('clerk').FACE, **b[1]['face']}; A, Bb = {**D, **a[1], 'face': fa}, {**D, **b[1], 'face': fb}; p = mixv(A, Bb, t); p['face']['teeth'] = (fa if t < .5 else fb)['teeth']
    j = max(q for q, w in enumerate(WIND) if w[0] <= f); j = min(j, len(WIND) - 2); p['face']['wind'] = mixv(WIND[j][1], WIND[j + 1][1], (f - WIND[j][0]) / (WIND[j + 1][0] - WIND[j][0])); return p
def extras(f, T, m, C):
    g = held(f); d = g - STOP; H.rain(g, m, C); near = __import__('clerk').M['wrist_near']; hit = near[1].lerp(near[0], .18) + V((0, -.012, .045))
    H.book([max(0, min(1, (d - i * .8) / 3)) * math.exp(-max(0, d - 4 - i) / (6 + i * 2)) * (1 + .15 * math.sin(d * .9 + i)) if d >= 0 else 0 for i in range(4)], m, C)
    pans = H.balance(16 * math.exp(-d / 15) * math.sin(d * .55 + .5) if d >= 0 else -5, m, C); fluff('sample', [tuple(pans[0] + V((0, 0, .03))) + (.05, .05, .035), tuple(pans[1] + V((0, 0, .03))) + (.05, .05, .035)], m['cotton'], 900, .04, 9, .0009, .5, C)
    fallen = {24: 1.15, 25: .84, 26: .52, 27: .2}  # the drop from the leaking roof
    if g in fallen: z = fallen[g]; q = V((1.02 - .15, -.05, top - .02 + z)); limb('drop', [q + V((0, 0, .06)), q + V((0, 0, .02)), q, q - V((0, 0, .012))], [.003, .018, .030, .020], m['water'], 12, seg=16, coll=C)
    R = random.Random(8)
    if 0 <= d < 14:  # splash on his wrist: a crown, then beads
        for i in range(26):
            a = R.uniform(0, 6.283); sp = R.uniform(.5, 1.5); vz = R.uniform(.7, 1.9); t = d / 24 + .012; q = hit + V((math.cos(a) * sp * t, math.sin(a) * sp * t, vz * t - 4.9 * t * t)); r = (.0065 + .013 * R.random() ** 2) * (1 - d / 22)
            if q.z > .85: ball('bead', (r, r, r * (1.5 if d < 3 else 1.1)), m['water'], Matrix.Translation(q), 2, C)
        if d < 3:  # the crown of the splash, torn and uneven, open towards us
            for i in range(17):
                a = i / 17 * 6.283 + R.uniform(-.15, .15); k = R.uniform(.45, 1.35); r0, h = .026 + d * .022, (.045, .075, .05)[d] * k; o = 1.3 + .8 * k; tip = hit + V((math.cos(a) * r0 * o, math.sin(a) * r0 * o, h)); limb('crown', [hit + V((math.cos(a) * r0 * .5, math.sin(a) * r0 * .5, -.004)), hit + V((math.cos(a) * r0, math.sin(a) * r0, h * .45)), tip], [(.010, .003), (.0055, .003), .003], m['water'], 8, seg=8, coll=C); q = .004 + .005 * R.random(); ball('bead', q, m['water'], Matrix.Translation(tip), 2, C)
    if d >= 1:  # lint thrown out from under the stamp
        L = []
        for i in range(80): a = R.uniform(0, 6.283); sp = R.uniform(.25, 1.0); t = 1 - math.exp(-d / 7); L.append((1.02 + math.cos(a) * (.19 + sp * .55 * t), math.sin(a) * (.17 + sp * .5 * t), H.BOOK.z + .03 + R.random() * .42 * t - .0042 * d * R.random()) + (.002 + .005 * R.random(),) * 3)
        fluff('lint', L, m['cotton'], 16, .011, 2, .0007, .2, C)
    A = [(R.uniform(-2.5, 2.6), R.uniform(-1.6, 1.8), (R.uniform(.2, 2.6) - f * .0025 * R.random()), .002, .002, .002) for i in range(60)]; fluff('air', A, m['cotton'], 7, .012, 6, .0007, .2, C)
def camera(f, fmt):
    e = lambda x: x * x * (3 - 2 * x); d = f - STOP; q = e(min(1, max(0, (f - 14) / 14))) if f < STOP else 1  # one move: it goes down with the stamp and stops dead with it
    sh = math.exp(-d / 3.2) * math.sin(d * 2.3 + 1) if d >= 0 else 0; r = min(1, max(0, (d - 6) / 26)); r = e(r)
    if fmt == 'wide': loc = V((2.35, -2.25, 1.50)).lerp(V((1.86, -1.42, 1.02)), q) + V((-.10, .10, .02)) * r; to = V((.44, 0, 1.13)).lerp(V((.70, 0, 1.17)), q) + V((-.02, 0, .03)) * r; lens = 27
    else: loc = V((2.45, -2.55, 1.45)).lerp(V((1.95, -1.80, 1.0)), q) + V((-.08, .10, .02)) * r; to = V((.40, 0, 1.12)).lerp(V((.64, 0, 1.12)), q) + V((-.02, 0, .03)) * r; lens = 32
    loc += V((.004, 0, .016)) * sh; to += V((0, 0, -.020)) * sh; foc = (V((.55, -.05, 1.2)) - loc).length; return loc, to, lens, 1.9 if fmt == 'wide' else 2.0, foc, .004 * sh
