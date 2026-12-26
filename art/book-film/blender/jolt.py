"""The knock. pose(f) gives five relative angles in degrees, spine to edge, at film frames 0..8."""

def ease(f, a, b):
    t = min(max((f - a) / (b - a), 0), 1)
    return t*t*(3 - 2*t)

def angle(f, s):
    # The knock reaches the edge late. Its momentum carries it past the hinge.
    peak, high = 4.6 + .4*s, 18.7 + 1.6*s
    if f < 3: return -.3 * ease(f, 1.75, 3)
    if f < peak: return -.3 + (high + .3) * ease(f, 3 + .24*s, peak)
    if f < 6.5: return high + (17.65 - high) * ease(f, peak, 6.5)
    return 17.65 + .35 * ease(f, 6.5, 7.75)  # two identical keys at rest

def pose(f):
    # Most of the curvature is near the binding. The rig adds the turns down the chain.
    a = [angle(f, s) for s in (0, .4, .7, .9, 1)]
    return [a[0]] + [y - x for x, y in zip(a, a[1:])]
