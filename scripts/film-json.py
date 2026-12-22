"""Writes public/film/film.json, the opening film's pages (placeholder art and moves). To replace a panel's art: put the picture in
public/film and give its name as that layer's `src` here (or straight in film.json); a layer without `box` covers its panel's `size`
plus 8% all round. Words are Neel's to rewrite ([DRAFT], COPY_REVIEW.md). Run from the repo root: python scripts/film-json.py"""
import json
T = lambda x=0, y=0, s=1, r=0: f'translate({x}%,{y}%)' + (f' scale({s})' if s != 1 else '') + (f' rotate({r}deg)' if r else '')
def mv(ms, a, b, delay=0, ease=None, **k): return {'k': [{'transform': a}, {'transform': b}], 'ms': ms, 'delay': delay, **({'ease': ease} if ease else {}), **k}
def fade(ms, a, b, delay=0): return {'k': [{'opacity': a}, {'opacity': b}], 'ms': ms, 'delay': delay}
def L(src, moves=(), box=None, **k): return {'src': src + '.svg', **({'box': box} if box else {}), **({'moves': list(moves)} if moves else {}), **k}
def bob(ms, y, delay=0, steps=3): return {'k': [{'transform': 'none'}, {'transform': f'translateY({y}%)'}], 'ms': ms, 'delay': delay, 'ease': f'steps({steps})', 'loop': True, 'back': True, 'add': True}
OUT, SLAM = 'cubic-bezier(.2,.7,.2,1)', 'cubic-bezier(.6,0,.9,.3)'
W, F = [1440, 900], [.5, .5]
pages = []
# 1. the city at dusk, one street lit
pages.append({'ms': 2400, 'wait': ['hero'], 'alt': 'Bombay at dusk from the air: the curve of the bay strung with lamps, a Gothic clock tower, domes and tiled roofs, and one street lit from end to end, a red tram coming down it.',
  'panels': [{'at': [2.2, 3, 95.6, 87], 'cut': '.4% 1.2%, 99.2% 0, 100% 98.6%, 0 100%', 'size': W, 'focus': [.5, .5], 'ground': '#1F4B55',
    'phone': {'at': [3.5, 2, 93, 88.5], 'cut': '0 .6%, 100% 0, 99% 99.4%, 1% 100%', 'focus': [.41, .5]},
    'layers': [L('1-sky', [mv(9000, 'none', T(0, -.8, 1.02))]), L('1-city', [mv(9000, 'none', T(0, 0, 1.06), ease='linear')], origin='50% 28%'),
      L('1-crowd', [mv(9000, 'none', T(0, 0, 1.06)), bob(420, .22, steps=2)], origin='50% 28%'),
      L('1-tram', [{'k': [{'transform': T(-11.2, -106.4, .75)}, {'transform': T(-2, -22.5, .95)}, {'transform': T(7.7, 98.9, 1.23)}], 'ms': 6000, 'ease': 'linear'}], box=[717, 717, 120, 150]),
      L('1-near', [mv(9000, T(0, 5), T(0, 7, 1.17), ease=OUT)], origin='50% 28%')]}],
  'say': [{'text': 'In Bombay, every rupee leaves *a trail.*', 'at': [5, 74], 'w': '21ch', 'delay': 250, 'phone': {'at': [8, 71]}}]})
# 2. everyone at the board, and him
him = [mv(620, T(22, 10), 'none', 150, OUT), mv(800, 'none', T(3.2, .6), 850, 'cubic-bezier(.6,0,.2,1)', add=True)]
pages.append({'ms': 3050, 'wait': ['hero'], 'enter': 'turn', 'alt': 'A crowd in caps looks up at the chalked price board. A man in a hat stands at its edge; behind the board, his shadow falls on the wall.',
  'panels': [{'at': [2.2, 3, 60.5, 87], 'cut': '0 .8%, 100% 0, 91% 100%, .6% 99%', 'size': [1000, 900], 'focus': [.52, .5], 'phone': {'at': [3.5, 2, 93, 49], 'cut': '0 0, 100% .8%, 100% 90%, 0 100%', 'focus': [.6, .62]},
     'layers': [L('2-board', [mv(6000, 'none', T(0, 0, 1.03))]), L('2-marks', [mv(6000, 'none', T(0, 0, 1.03))]), L('2-far', [mv(6000, T(0, 1), T(-.6, 0, 1.03)), bob(700, .35)]), L('2-crowd', [mv(600, T(0, 14), 'none', 80, OUT), bob(900, .5, 300)]), L('2-him', him)]},
    {'at': [58.4, 3, 39.4, 87], 'cut': '14.4% 0, 100% .8%, 99% 100%, 0 99%', 'size': [620, 900], 'focus': [.5, .5], 'enter': {'from': 'translateX(112%) rotate(2deg)', 'delay': 850}, 'phone': {'at': [3.5, 47.6, 93, 42.6], 'cut': '0 11%, 100% 0, 99% 100%, .6% 98.6%', 'focus': [.5, .36]},
     'layers': [L('2-wall'), L('2-shadow', [mv(900, T(34, 12, 1.12), 'none', 1000, OUT), mv(2600, 'none', T(-2.4, 0), 1900, add=True)]), L('2-back', [mv(2400, T(-3, 0), 'none', 850, OUT)]),
       L('2-slip', [{'k': [{'transform': T(-30, -34, 1, 4), 'opacity': 1}, {'transform': T(-8, 10, 1, -3), 'offset': .3}, {'transform': T(60, 330, 1, 38), 'offset': .8, 'easing': 'cubic-bezier(.2,1.4,.4,1)'}, {'transform': T(72, 392, 1, 66)}], 'ms': 1100, 'delay': 1600, 'ease': 'cubic-bezier(.4,0,.8,.6)'}], box=[100, 286, 96, 122])]}],
  'say': [{'text': 'Everyone watched the board.', 'at': [4.6, 78], 'w': '15ch', 'delay': 250, 'phone': {'at': [6, 3.4]}}, {'text': 'He watched what happened *behind it.*', 'at': [66, 78], 'w': '19ch', 'delay': 1150, 'phone': {'at': [40, 79]}}]})
# 3. three things that were wrong
pages.append({'ms': 3200, 'wait': ['hero', 'artc'], 'enter': 'slam', 'alt': 'Three small panels: a clock long past its hour, a receipt stamped twice, a telegram with an empty reply box.',
  'panels': [{'at': [2.2, 3, 36, 87], 'cut': '.6% 0, 100% 1.4%, 88% 100%, 0 99%', 'size': [900, 900], 'focus': [.5, .5], 'enter': {'from': 'translateY(-115%) rotate(-5deg)'}, 'phone': {'at': [3.5, 2, 93, 29], 'cut': '0 0, 100% 1%, 100% 88%, 0 100%', 'focus': [.5, .47]},
     'layers': [L('3-clock', [mv(5000, 'none', T(0, 0, 1.05))]), L('3-hand', [{'k': [{'transform': 'rotate(0deg)'}, {'transform': 'rotate(96deg)'}], 'ms': 1200, 'delay': 250, 'ease': 'steps(16)'}, bob(500, 0)], box=[420, 200, 60, 290], origin='50% 79.3%')]},
    {'at': [35.4, 3, 62.4, 43], 'cut': '4.6% 1%, 100% 0, 99% 88%, 0 100%', 'size': [1200, 700], 'focus': [.5, .5], 'enter': {'from': 'translateX(110%) rotate(3deg)', 'delay': 600}, 'phone': {'at': [3.5, 29.2, 93, 31], 'cut': '0 11%, 100% 0, 99% 100%, 1% 90%', 'focus': [.5, .5]},
     'layers': [L('3-desk'), L('3-receipt', [mv(5000, 'none', T(0, -1.2, 1.03))]), L('3-paid', [{'k': [{'transform': 'scale(2.1) rotate(9deg)', 'opacity': 0}, {'opacity': 1, 'offset': .4}, {'transform': 'none', 'opacity': 1}], 'ms': 170, 'delay': 980, 'ease': SLAM}], box=[448, 413, 243, 161]), L('3-paid2', [{'k': [{'transform': 'scale(2.1) rotate(-9deg)', 'opacity': 0}, {'opacity': 1, 'offset': .4}, {'transform': 'none', 'opacity': 1}], 'ms': 170, 'delay': 1280, 'ease': SLAM}], box=[539, 390, 237, 137])]},
    {'at': [32.6, 43, 65.2, 47], 'cut': '3.4% 13%, 100% 0, 99.2% 100%, 0 98.6%', 'size': [1200, 700], 'focus': [.5, .5], 'enter': {'from': 'translateY(120%) rotate(-3deg)', 'delay': 1400}, 'phone': {'at': [3.5, 57.6, 93, 32.6], 'cut': '1% 0, 100% 9%, 100% 100%, 0 99%', 'focus': [.5, .5]},
     'layers': [L('3-table'), L('3-telegram', [mv(5000, 'none', T(0, 0, 1.04))])]}],
  'say': [{'text': 'A trade that came *late.*', 'at': [4, 80], 'w': '16ch', 'delay': 250, 'phone': {'at': [7, 24]}}, {'text': 'A payment made *twice.*', 'at': [82, 8], 'w': '12ch', 'delay': 950, 'phone': {'at': [7, 53.6]}}, {'text': 'A request that never *came back.*', 'at': [73, 80], 'w': '18ch', 'delay': 1700, 'phone': {'at': [7, 82.4]}}]})
# 4. the lamp
pages.append({'ms': 2500, 'wait': ['hero', 'artc'], 'enter': 'ink', 'dark': True, 'alt': 'A dark record room. A hand lamp clicks on and its beam finds the late trade, the double payment and the lost request.',
  'panels': [{'at': [2.2, 3, 95.6, 87], 'cut': '0 0, 99.4% 1%, 100% 100%, .5% 98.8%', 'size': W, 'focus': [.5, .5], 'phone': {'at': [3.5, 2, 93, 88.5], 'cut': '.6% 0, 100% .5%, 99.4% 100%, 0 99.4%', 'focus': [.56, .5]},
     'layers': [L('4-dark'), L('4-lit', beam={'at': '56.4% 63.2%', 'cone': '56.4% 61.2%, 100% 14%, 130% -10%, 130% 128%, 100% 112%, 56.4% 65.2%', 'turn': [34, 30, -6, -44, -37], 'ms': 1500, 'delay': 450}),
       L('4-him', [mv(5000, T(-1.5, 0), T(.6, 0, 1.02), ease=OUT)])]}],
  'say': [{'text': 'Nobody asked why.', 'at': [5, 9], 'w': '18ch', 'delay': 100, 'phone': {'at': [8, 6]}}, {'text': '*So he did.*', 'at': [5, 19.5], 'delay': 950, 'phone': {'at': [8, 13.5]}}]})
P = pages[-1]['panels'][0]; P['phone'].update(size=[780, 1560], focus=[.5, .5], layers=[L('4-dark-p'), L('4-lit-p', beam={'at': '77.4% 62.4%', 'cone': '75% 62.4%, 2% -10%, 2% -40%, 150% -40%, 132% 10%, 79.8% 62%', 'turn': [62, 58, 20, -17, -10], 'ms': 1500, 'delay': 450}), L('4-him-p', [mv(5000, T(-2, 0), T(.6, 0, 1.02), ease=OUT)])])
# 5. the ledger: the hand writes the six; each is ticked when its room is really in
names = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin']; ROW, T0 = 270, 300
pen = [{'transform': 'translate(0%,0%)'}]
for i in range(6): pen += [{'transform': f'translate(0%,{i * 92 / 11:.2f}%)', 'offset': round((i * ROW + .1) / (6 * ROW), 4)}, {'transform': f'translate({[14, 32, 32, 34, 45, 29][i]}%,{i * 92 / 11 + .3:.2f}%)', 'offset': round((i * ROW + ROW * .8) / (6 * ROW), 4)}]
pen[1]['offset'] = .001; pen.append({'transform': f'translate(36%,{5 * 92 / 11 + 2.4:.2f}%)'})
book = [L('5-desk'), L('5-book')]
for i, n in enumerate(names):
    y = 239 + 92 * i
    book += [L(f'5-hide{i + 1}', [{'k': [{'transform': 'scaleX(1)'}, {'transform': 'scaleX(0)'}], 'ms': ROW * .8, 'delay': T0 + i * ROW, 'ease': 'linear'}], box=[236, y, 396, 88], origin='100% 50%'),
      L(f'5-src{i + 1}', box=[774, y, 416, 88], when=n, hide=True, after=T0 + i * ROW + 260), L(f'5-tick{i + 1}', box=[1220, y - 3, 90, 84], when=n, after=T0 + i * ROW + 340)]
book += [L('5-pen', [{'k': pen, 'ms': 6 * ROW, 'delay': T0}], box=[250, 140, 800, 1100])]
pages.append({'ms': 2500, 'wait': ['hero', 'artc'], 'enter': 'turn', 'alt': 'He writes the six cases into a red ledger, and each is ticked as it is ready.',
  'panels': [{'at': [2.2, 3, 95.6, 87], 'cut': '.5% 1%, 100% 0, 99.3% 100%, 0 99%', 'size': W, 'focus': [.5, .5], 'phone': {'at': [3.5, 2, 93, 88.5], 'cut': '0 .5%, 100% 0, 100% 99.4%, .6% 100%', 'focus': [.28, .5]}, 'layers': book}],
  'say': [{'text': 'Six cases. Every figure traced to *its source.*', 'at': [34.5, 3.6], 'w': '23ch', 'delay': 400, 'phone': {'at': [8, 3.2], 'w': '26ch'}}]})
P, bk = pages[-1]['panels'][0], [L('5-book-p')]; pp = [{'transform': 'translate(0%,0%)'}]
for i, n in enumerate(names):
    y = 408 + 160 * i; d = i * 160 / 16.5
    bk += [L(f'5-hide{i + 1}-p', [{'k': [{'transform': 'scaleX(1)'}, {'transform': 'scaleX(0)'}], 'ms': ROW * .8, 'delay': T0 + i * ROW, 'ease': 'linear'}], box=[140, y + 6, 476, 84], origin='100% 50%'),
      L(f'5-src{i + 1}-p', box=[140, y + 90, 476, 68], when=n, hide=True, after=T0 + i * ROW + 260), L(f'5-tick{i + 1}-p', box=[646, y + 22, 104, 110], when=n, after=T0 + i * ROW + 340)]
    pp += [{'transform': f'translate(0%,{d:.2f}%)', 'offset': round((i * ROW + 1) / (6 * ROW), 4)}, {'transform': f'translate({[13, 28, 28, 30, 39, 26][i]}%,{d + .3:.2f}%)', 'offset': round((i * ROW + ROW * .8) / (6 * ROW), 4)}]
pp.append({'transform': f'translate(17%,{5 * 160 / 16.5 + 7.6:.2f}%)'}); bk += [L('5-pen', [{'k': pp, 'ms': 6 * ROW, 'delay': T0}], box=[140, 238, 1200, 1650])]
P['phone'].update(size=[780, 1560], focus=[.5, .5], layers=bk)
# 6. out into the street: a window on the site itself
pages.append({'ms': 450, 'wait': ['hero', 'artc'], 'enter': 'cover', 'window': True, 'alt': 'He steps out into Dalal Street.',
  'panels': [{'at': [0, 0, 100, 100], 'cut': '0 0, 100% 0, 100% 100%, 0 100%', 'size': W, 'focus': [.5, .5], 'ground': 'none', 'phone': {'focus': [.52, .5]}, 'layers': [{**L('6-him', [mv(700, T(0, 16), T(0, 3), 0, OUT), bob(1300, .4, 900, 4)]), 'phone': {'moves': [mv(700, T(0, 34, .8), T(0, 22, .8), 0, OUT), bob(1300, .4, 900, 4)]}}]}]})
cover = {'size': W, 'src': ['cover.svg', 'cover-title.svg'], 'phone': {'size': [780, 1688], 'src': ['cover-p.svg', 'cover-title-p.svg']}}
json.dump({'cover': cover, 'pages': pages}, open('public/film/film.json', 'w', encoding='utf8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
import gzip; b = open('public/film/film.json', 'rb').read(); print(len(b), len(gzip.compress(b)))
