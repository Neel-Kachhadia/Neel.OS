# Illustration brief: "The Dalal Street Ledger"

**Client:** Neel Kachhadia, Mumbai (portfolio website) · **Contact:** [EMAIL] · **Budget / timeline:** [TO AGREE] (quote for one painting per scene, as below)

## The idea
My portfolio is set in Bombay's financial district, Dalal Street and the Fort, in the late 1950s and 1960s. It is painted like the hand-painted Bombay cinema posters of that era, and has the mood of the city's detective films of the time. Each of my software projects is a "case", told as a playful whodunit. The victims are requests and rupees: no violence, weapons, blood or bodies.

Every scene has two layers: **the painted surface**, and **the truth underneath**, which visitors uncover with a "forensic lamp" (the cursor). Each object reveals itself through a technique that suits it: buildings as X-ray cutaways, banknotes as if under a UV lamp (a forensic device: notes of the period had no UV features, and we never claim they did), machines as their inner mechanism, a poster as its underdrawing. The website code animates your paintings: parallax, moving light, smoke, the ticker, the lamp reveal and the transitions.

There are code-drawn placeholders for two scenes (attached: `intro-*.jpg`, `artc-surface-*.jpg`, `artc-*.jpg`, `artc-wipe-1440.jpg`). They show the composition, palette and how the reveal works. Their painting is the part you would replace: they are flat, brush-textured geometry with no real draughtsmanship, faces, figures or atmosphere.

## The eight scenes
Each is one continuous scroll section. The calm zone (the left 35% on desktop, the top or bottom third on phone) holds text; keep it quiet, with low detail and a flat value.

| # | Scene | Surface (painted) | Reveal (underneath) | Separate layers needed |
|---|---|---|---|---|
| 1 | **Intro poster**, "NEEL KACHHADIA in THE DALAL STREET LEDGER" | Dalal Street at dusk, low angle: an Art Deco exchange tower with a clock, colonial arcades, a tram, a crowd going home, pigeons. A portrait of Neel in poster style (from reference photos he supplies). Title lettering is set in code, so leave space for it, but propose hand-lettering if you letter. | X-ray underdrawing of the whole poster: construction lines and the "real story" sketched underneath. The clock's gear train. | sky, clouds, far city, tower, flanking buildings, street, tram, crowd (3 depth bands), portrait, clock, lamps · points: ticker face, clock centre |
| 2 | **ARTC**, "Who held up request #4,812?" | A telegraph exchange on a busy street by day, seen close enough that the three counters (A1, A2, A3) under striped awnings read at a glance: A1 empty, a queue at A2. Neighbouring buildings either side; telegraph wires come up the street from a pole and into the building. | X-ray cutaway of the same building, keeping its cornices, windows and sign: wires into a routing desk, glass pneumatic tubes down to the three counters, clerks at their desks, the A2 clerk buried under a pile of slips, and a copy slip rushing down the tube to A3. The pile and the copy slip are the stars. | sky, street and neighbours, facade, each counter, awnings, queue figures, pole and wires · points: wire paths, A1–A3 sills, the A2 pile, tube paths, label spots |
| 3 | **InferScale**, "The case of the late first word" | The teleprinter room of an evening paper: one large teleprinter printing four lines of copy at once, a copy desk with a two-row rack (CHAT above, BATCH below) under a copy chute, a "held over" basket, an edition board with a clock and the day's front page; a sub-editor, a reporter reading a strip, a copy boy. | One print head on one carriage serving all four lines (one GPU), gears; the rack with a weighing scale beside it; the clock's movement; the front page left blank for a hand-lettered README line. Attachment points: chute path, two rack rows, four paper paths (roll, lip, floor), carriage rail, basket, scale, tag spots for throughput, first word, turned away, front page. | room, teleprinter, copy desk + rack, basket, edition board, figures |
| 4 | **FleetRight**, "How many rooms is just enough?" | A hotel/warehouse block at night whose floors light up as they fill; scaffolding where new floors open. | Architectural section showing occupancy per floor. | building, each floor (8–10 separate), scaffolding, sign |
| 5 | **KavachPay**, "The overspending agent" | A bank vault and teller hall. A suave agent tries to draw more than allowed and the vault door holds. A signed receipt. | Banknote and receipt as if under a UV lamp: the mandate, the limit and the signature appear in fluorescent marks. Vault door mechanism. | hall, vault door, door mechanism, banknote, receipt, agent figure |
| 6 | **BharatTerminal**, "The vanishing data" | The exchange's big ticker board over the trading floor, with brokers and chalk boys. | The back office behind the board: order flow, and the blank gap where data went missing (left empty, not guessed). | board frame, board tiles (code fills the figures), floor, crowd, back office · points: tile grid corners |
| 7 | **NeuroFin**, "Follow the money" | A merchant's shop: ledger, cash register, rupee notes and coins sorted into three tins (savings, spending, goals). | The ledger's X-ray: pencil sums under the ink. Register mechanism. | counter, ledger (open), register, three tins, notes/coins (sprites), merchant |
| 8 | **Case closed** | End credits over Marine Drive or a cinema facade at night, a projector beam. | Underdrawing of the credits card. | facade, beam, sky; plus a **blank poster template** (frame, ornament, star area) that code fills to make each visitor's personal poster |

## Two-layer requirements
- Surface and reveal are painted on the **same canvas size and registration**, pixel-aligned: a wall in the cutaway sits exactly behind the wall on the facade.
- Every revealable object comes with a **mask**: a clean, hard-edged silhouette (alpha PNG, or vector SVG). Reveals snap to these silhouettes.
- The reveal layer is crisp, flat linework and fills in the forensic palette (below). No glow, bloom or blur. It can be drawn digitally even if the surface is painted traditionally.
- Anything the reveal shows as text or numbers stays **blank or schematic**. Real figures and labels are set in code from Neel's project data.

## Layers for animation
- Separate layers for anything that moves or sits at a different depth (listed per scene above). Paint each layer **complete behind its overlaps** (extend the painting about 10% under whatever covers it), so parallax never shows holes.
- Light: also supply a **light-pass layer** per scene (lit windows, lamp pools and sun patches on their own layer), so code can bring light up and down.
- Atmosphere (smoke, steam, dust and the occasional monsoon rain) is done in code. Don't paint it in.

## Sizes and formats (agreed: one painting per scene, cropped for desktop and phone)
- One master per scene: **5760 × 4320 px** (4:3).
- **Desktop view:** a 16:10 crop (5760 × 3600), normally the full width with the top or bottom trimmed. Text sits over its left 35%, so keep that part calm.
- **Phone view:** the **subject safe zone**: the right 65% of the width and the central 80% of the height, shown as a band with the scene title above and text below. Every story object must sit inside it. The sky above and the ground below must extend cleanly, because both show on phones.
- **Two pieces get their own composition:**
  - **Scene 1 (intro poster):** a landscape street hoarding on desktop (5760 × 3600) and a portrait one-sheet on phone (1560 × 3376). The title, the portrait and the tower sit differently in each, so a crop of one breaks the other.
  - **Scene 8's personal poster template:** portrait on every device, and also the share image (1600 × 2400).
- All other scenes, including scene 8's end-credits background, are one painting each.
- Mark the desktop crop and the phone safe zone on a guide layer in each PSD. Code does the cropping.

### Delivery
- A layered **PSD** per scene: surface and reveal as top-level groups, one layer per object named as in the table.
- Every layer also exported as a **16-bit sRGB PNG** with alpha, at full master size, so all files of a scene line up pixel for pixel.
- One mask per revealable object: white on transparent, hard edge.
- Traditional media: scan at 600 dpi or more, colour-matched to the palette under D50 light.
- Folder per scene, which the site reads as-is:
  ```
  02-artc/
    surface/<layer>.png   back to front, e.g. sky.png, street.png, facade.png, figures.png
    reveal/<layer>.png    the same objects in the forensic palette
    light.png             light pass (lit windows, lamp pools, sun patches)
    masks/<object>.png    e.g. exchange.png
    guides.png            desktop crop, phone safe zone, and small dots where code attaches things (see below)
  ```
- **Attachment points** on the guide layer, as small labelled dots: places where code draws moving or changing things over the painting (telegram slips on the wires, the slip pile at A2, the tube paths, ticker faces, clock hands). The scene table lists them. Paint those spots blank or neutral.

## Style references (MOODBOARD.md, research/moodboard/)
Take technique and mood, not content: the painted titles and modelled faces of 01–04 (warm lit side, green-ochre shadows, no black), the Deco pier rhythm of 06, the dark-to-lit framing of 07, the hard key light of 08, the infrared underdrawing of 10, the UV inversion of 11, the airbrushed cutaway of 12, and the line-density engraving of 13–14. Painters of the period to study: Diwakar Karkare, S. M. Pandit and D. R. Bhosle.

## Palette
Surface, "Bombay Technicolor": celadon ground `#C3D1BC`, paper celadon `#D5DFCE`, ledger ink `#13231C`, oxblood `#7B1F24`, ticker green `#175C39`, aged brass `#A9853F`, dusk teal `#1F4B55`, sky teal `#3E7A80`. Mix freely between these. Keep big masses within them.
Reveal, "Forensic": X-ray blue-black `#0B1521`, X-ray cyan-white `#D6F1F4`, X-ray mid `#7FB3C2`, UV yellow-green `#C8EE3F`, used flat.
Full values and contrast: PALETTE.md. Text sits on flat calm zones, so keep those areas within about ±5% of one ground value.

## Please avoid
Corkboards with red string, magnifying glasses, fingerprints, chalk outlines, "CLASSIFIED"/"TOP SECRET" stamps, typewriter type · sepia washes, film grain, scratches, burnt or torn paper, vignettes · constant night rain, venetian-blind shadows · generic mandalas, marigold borders, elephants, saffron-everything, "exotic" ornament · falling cash, dollar signs, trading screens · weapons, violence, blood, bodies · glossy or plastic rendering, marble and gold luxury, white or indigo palettes · **no AI-generated imagery at any stage**, including sketches, textures and references (the one exception, Neel's rule of 2026-12-19: people illustrations may be made with AI tools, art-directed by Neel; see CLAUDE.md). The retro feel should come from composition, painted light, lettering and colour.

## Rights
Original work. A licence (or assignment) covering worldwide web use on the portfolio and its share images, social previews and press about it, with credit to you on the site. Neel may crop, layer, animate and recolour within the palette.

## Deliverables checklist
- [ ] Rough thumbnails of all 8 scenes, desktop and phone (for approval before painting)
- [ ] Scene 1 painted first as the style test; approval before the rest
- [ ] Per scene: surface layers, reveal layers, light-pass layer, object masks
- [ ] Masters: one 5760 × 4320 per scene; scene 1 as 5760 × 3600 (desktop) and 1560 × 3376 (phone); the 1600 × 2400 poster template
- [ ] Guide layer per scene: desktop crop, phone safe zone, attachment points
- [ ] Layered PSD with names from the table, plus PNG exports, 16-bit sRGB
- [ ] Blank personal-poster template (scene 8)
- [ ] Neel's portrait for scene 1, from reference photos he supplies
- [ ] Written confirmation: original work, no AI tools used, licence as above
