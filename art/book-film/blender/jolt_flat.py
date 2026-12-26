"""A stand-in cover jolt. pose(f), f = film frame 0..8: 5 bone angles in degrees, spine to free edge, each relative to the one before."""
def pose(f): a = min(max((f - 3) / 2, 0), 1); return [18*a, 0, 0, 0, 0]
