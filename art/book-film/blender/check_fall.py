"""The contract every page fall must keep, whoever made it. python check_fall.py <fall.py>"""
import importlib.util, math, sys
s = importlib.util.spec_from_file_location('m', sys.argv[1]); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
def shape(f):
    """(y, z) of the nine bone joints, hinge first"""
    p = m.pose(f); y, z, a, out = 2.0, 8.0, 0.0, [(2.0, 8.0)]
    for d in p['sheet']: a += d; y += 1.75*math.sin(math.radians(a)); z -= 1.75*math.cos(math.radians(a)); out.append((y + p.get('ground', 0), z))
    return out
bad, N = [], 18*4
def need(ok, what): bad.append(what) if not ok else None
P = [m.pose(k/4) for k in range(N + 1)]; S = [shape(k/4) for k in range(N + 1)]; edge = [s[-1][0] for s in S]
need(all(len(p['sheet']) == 8 for p in P), '8 sheet angles'); need(abs(P[0]['pole']) < .01, 'the pole stands at 0'); need(all(abs(p['pole'] - 90) < 4 for p in P[24:]), 'the pole is down from frame 6 (a small bounce of up to 4 degrees is allowed)')
need(all(e >= edge[0] - .02 for e in edge[:25]), 'the page does not fall before frame 6: free edge no lower than at the start'); need(abs(sum(P[0]['sheet']) - 13) < .01 and abs(P[0]['sheet'][0] - 13) < .01, 'starts straight at 13 degrees')
hit = next((k/4 for k, e in enumerate(edge) if e < .32), None); need(hit is not None and 13 <= hit <= 14.25, f'the free edge lands at frame 14 (was {hit})')
need(all(y > .03 for s in S for y, _ in s), 'never through the floor'); need(abs(edge[-1] - .197) < .05, f'ends shut, free edge at .197 (was {edge[-1]:.3f})')
need(max(abs(a - b) for a, b in zip(P[-1]['sheet'], P[-2]['sheet'])) < .12, 'still at frame 18'); need(max(abs(p.get('ground', 0)) for p in P) <= .14, 'ground moves .14 at most'); need(max(abs(d) for p in P for d in p['sheet'][1:]) <= 16, 'no bone bends more than 16 degrees')
print('free edge, by frame:', ' '.join(f'{f}:{edge[f*4]:.2f}' for f in range(19))); print('OK' if not bad else 'BROKEN: ' + '; '.join(bad)); sys.exit(bool(bad))
