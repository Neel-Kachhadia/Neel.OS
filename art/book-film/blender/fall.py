"""The page fall that is in the film, in 24 fps film frames (interface: fall_flat.py). Heights are measured from the hinge.
The edge hangs, then covers more ground every frame; the belly leads and the lip overtakes it at the end. The landing is tight:
the last bend runs out to the spine in RUN frames, the ground takes one deep blow."""
import math


RELEASE, HIT, RUN = 6.0, 14.0, 2.75
FALL = HIT - RELEASE
LENGTH, BONES = 14.0, 8
SHUT = LENGTH * math.sin(math.radians(-7.4))
TRAVEL = LENGTH * math.sin(math.radians(13.0)) - SHUT


def _strike(age, peak, decay):
    """One impulse, strongest at 'peak' frames, with a longer return to rest."""
    x = max(0.0, age / peak)
    return x * max(0.0, 1.0 + (1.0 - x) / decay) ** decay


def _height(s, t, after):
    # The line of contact sweeps from the lip (s=1) back to the spine.
    # Each strip brakes to rest over its remaining time, leaving a quadratic
    # arc. Match its incoming speed to 2 * bow / remaining at impact.
    remaining = RUN * (1.0 - s)
    speed = 2.0 * TRAVEL * s / FALL
    bow = speed * remaining / (2.0 + 4.0 * remaining / FALL)
    rest = SHUT * s
    if after >= 0.0:
        if after >= remaining:
            return rest
        return rest + bow * (1.0 - after / remaining) ** 2

    # The belly leads while the lip drags. As the gap narrows, air
    # supports the outer span and the lip overtakes it at full speed.
    sag = 0.30 * 4.0 * s * (1.0 - s) * (1.4 - 0.8 * s)
    return (rest + TRAVEL * s * (1.0 - t * t)
            - sag * (4.0 * t * (1.0 - t)) ** 2 + bow * t**4)


def pose(f):
    u = min(1.0, max(0.0, f / RELEASE))
    pole = 90.0 * u * u * (0.25 + 0.75 * u)
    pole -= 1.1 * _strike(f - RELEASE, 0.25, 3)

    t = max(0.0, (f - RELEASE) / FALL)
    after = f - HIT
    # The lip stays seated. The whole book takes the blow.
    ground = -0.13 * _strike(after, 0.5, 6)

    # Fixed length links, with each rotation relative to its parent.
    sheet = []
    height = angle = 0.0
    for i in range(1, BONES + 1):
        y = _height(i / BONES, t, after)
        pitch = math.degrees(math.asin((y - height) / (LENGTH / BONES)))
        sheet.append(pitch - angle)
        height, angle = y, pitch
    return {'sheet': sheet, 'pole': pole, 'ground': ground}
