"""Page fall. pose(f): see fall_flat.py. Where the weight comes from:
the pole hangs at its balance point, then slams; the page hangs one breath (its root lets go first, its far edge stays up on its own
air and bends back); the middle belly comes down before the edge; the edge whips flat and hits; the belly's last air runs out towards
the hinge as one low wave; the ground gives once and comes back slowly."""
from math import sin, pi, exp, radians
N, OPEN, SHUT = 8, 13.0, -7.4
clamp = lambda x: min(max(x, 0.0), 1.0)
def pole(f):
    if f < 6: x = f/6; return 90*(.10*x + .90*x**3.6)
    t = f - 6; return 90 - 2.6*abs(sin(pi*min(t/1.8, 1)))*(t < 1.8)
def edge(sheet):
    y = 2.0; a = 0.0
    for d in sheet: a += d; y += 1.75*sin(radians(a))
    return y
def root_for(up, y):
    """the hinge angle that puts the free edge at height y, whatever the bend"""
    lo, hi = -40.0, 30.0
    for _ in range(40): mid = (lo + hi)/2; lo, hi = (mid, hi) if edge([mid] + up) < y else (lo, mid)
    return (lo + hi)/2
Y0, Y1 = edge([OPEN] + [0]*7), edge([SHUT] + [0]*7)
def pose(f):
    x = clamp((f - 6)/8)                                    # the fall
    g = .06*x + .94*x**2.3                                  # a breath, then faster all the way in: it never slows before it lands
    lag = 23*sin(pi*x**.85)**1.3 if 0 < x < 1 else 0        # air under it: the belly drops first, the far half trails and bends up
    up = [lag*w for w in (.03, .08, .14, .19, .21, .20, .15)]
    s = [root_for(up, Y0 + (Y1 - Y0)*g)] + up
    if f >= 14:                                             # the edge is down; what air is left runs back to the hinge as one bulge
        t = f - 14; a = 2.9*exp(-1.05*t)*clamp(t/.5)*clamp((4 - t)/1.2); c = 6.2 - 1.45*t
        bulge = [a*exp(-((i - c)/1.05)**2) for i in range(N + 1)]
        d = [bulge[i + 1] - bulge[i] for i in range(N)]; s = [(SHUT if i == 0 else 0) + (d[i] - (d[i - 1] if i else 0)) for i in range(N)]
    t = f - 14; ground = -.13*exp(-1.1*t)*(1 - exp(-9*t))*clamp((4 - t)/.8) if t > 0 else 0.0
    slam = f - 6; ground += -.03*exp(-2*slam)*(1 - exp(-9*slam)) if 0 < slam < 8 else 0.0
    return {'sheet': s, 'pole': pole(f), 'ground': ground}
