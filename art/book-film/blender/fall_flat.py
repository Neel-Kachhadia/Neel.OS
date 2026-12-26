"""A stand-in page fall with no weight at all, only the shape of the interface. pose(f), f = film frame 0..18 (fractions too):
sheet: 8 bone angles in degrees, each relative to the one before, + lifts the free end. pole: degrees, 90 = lying down. ground: y."""
OPEN, SHUT = 13.0, -7.4
def pose(f):
    a = min(max((f - 6) / 8, 0), 1); return {'sheet': [OPEN + (SHUT - OPEN)*a] + [0]*7, 'pole': 90*min(f/6, 1), 'ground': 0}
