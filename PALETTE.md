# PALETTE

Warm painted world on top, cold forensic truth underneath. The switch between the two is the site's signature. All inks are flat; no glow, bloom or decorative gradient (painted skies blend by brushwork, not CSS gradients).

## Surface: "Bombay Technicolor"
| role | hex | use |
|---|---|---|
| celadon (ground) | `#C3D1BC` | page ground; banknote grey-green, reads "money", is not cream |
| paper celadon | `#D5DFCE` | cards, ledger pages, poster billing block |
| ledger ink | `#13231C` | text, outlines, night windows |
| oxblood | `#7B1F24` | wax seals, stamps, a falling stock, title extrusion |
| ticker green | `#175C39` | a rising stock, links on light ground |
| aged brass | `#A9853F` | exchange fixtures, coins, clock faces, lit windows; graphic or text on dark only |
| dusk teal | `#1F4B55` | cinema shadows, building shade, dark text panels |
| sky teal | `#3E7A80` | painted dusk sky, distance; graphic only |
| board rise | `#6FC58C` | lit "up" figures on the dark ticker board |
| nav rise | `#B0DFC0` | board rise lightened for the translucent navbar (case name, current page, hover) |
| board fall | `#E27A78` | lit "down" figures on the dark ticker board (ink ground only) |

## Underneath: "Forensic"
| role | hex | use |
|---|---|---|
| X-ray ground | `#0B1521` | reveal ground, blue-black |
| X-ray line | `#D6F1F4` | cutaways, underdrawings, reveal text |
| X-ray mid | `#7FB3C2` | secondary structure lines, captions |
| UV mark | `#C8EE3F` | hidden marks: the fault, the limit, the signature, the source line |

## Contrast (WCAG 2.x, computed with the sRGB formula)
Body text needs 4.5:1, large text (≥ 24 px, or ≥ 18.7 px bold) and UI marks 3:1.

| text on ground | ratio | allowed for |
|---|---:|---|
| ledger ink on celadon | 10.25 | body |
| ledger ink on paper | 11.89 | body |
| oxblood on celadon | 6.38 | body |
| oxblood on paper | 7.40 | body |
| ticker green on celadon | 5.01 | body, links |
| ticker green on paper | 5.82 | body, links |
| dusk teal on celadon | 6.00 | body |
| celadon on dusk teal | 6.00 | body |
| paper on dusk teal | 6.96 | body |
| celadon on oxblood | 6.38 | body (stamps, buttons) |
| celadon on ledger ink | 10.25 | body |
| aged brass on ledger ink | 4.76 | body |
| ledger ink on aged brass | 4.76 | body (brass plates) |
| board rise on ledger ink | 7.81 | body |
| board fall on ledger ink | 5.67 | body |
| board rise on dusk teal | 4.57 | body |
| nav rise on the navbar (74% ledger ink over white, worst case) | 4.69 | body |
| X-ray line on X-ray ground | 15.52 | body |
| UV mark on X-ray ground | 13.78 | body |
| X-ray mid on X-ray ground | 7.98 | body |
| UV mark on dusk teal | 7.18 | body |
| X-ray line on dusk teal | 8.08 | body |
| ledger ink on UV mark | 12.26 | body (UV labels) |

Fails, never used for text: aged brass on celadon 2.15, aged brass on dusk teal 2.78, sky teal on celadon 3.06, board fall on dusk teal 3.32, oxblood on X-ray ground 1.80.

Over painted scenes, text sits on a flat panel of one of the grounds above (or the scene is painted to that value in the calm zone), so these ratios hold wherever text appears.

Avoids: cream/beige grounds, terracotta/amber/vermilion on a light ground (oxblood is a deep red-brown at 6.4:1, used sparingly), saffron, sepia, glow, decorative gradients.
