# TYPE

**Locked 2026-11-04: pairing A, Rozha One + Mukta.**

Rules: display type in the spirit of hand-painted Bombay poster lettering, with Latin and Devanagari (bilingual titles, as real posters had them), from an Indian foundry, and licensed for the web. Body type: clean and highly readable. All six faces below are SIL Open Font License 1.1, so web embedding, subsetting and self-hosting are allowed. None is on the banned list.

The painted-poster look comes from how the type is lettered, not from the font alone. Every display line is set with a hard offset extrusion in a second ink (oxblood, or ink on light), an ink outline, and a two-tone face split at 56% height. That is the sign-painter's highlight, done as a hard colour stop, not a soft gradient. Lines are cropped to the ink, so stacked lines sit tight.

| | Display (Latin + Devanagari) | Body | Character | Frames |
|---|---|---|---|---|
| **A (chosen)** | **Rozha One**, Indian Type Foundry (Ahmedabad) | **Mukta**, Ek Type (Mumbai) | High-contrast flat serif. Closest to the Jogan/C.I.D.-era painted titles (MOODBOARD 01, 03). Its Devanagari has real brush contrast. | `mockups/shots/step1/*-A-*.jpg` |
| B | **Anek Devanagari** at 75% width, weight 800, Ek Type (Mumbai) | **Anek Devanagari** at 100% width, weight 400 | Condensed block capitals like the Aanchal and Kala Bazar titles (04, 02). One variable superfamily (width 75–125, weight 100–800), so motion can animate width and weight. | `*-B-*.png` |
| C | **Khand** Bold, Indian Type Foundry | **Hind**, Indian Type Foundry | Narrow sans display, like a ticker board or a signboard. The most legible at small sizes, and the least "painted". | `*-C-*.png` |

**Why A:** it is the one that reads as lettered by hand at a glance, at both 1440 and 390, and Mukta stays open and calm at 14–18 px on celadon. **Its limit:** Rozha One has a single weight, so case titles can't animate weight. Pairing B's Anek could be added as a secondary condensed face for ticker and billing text if motion needs it (its Latin and Devanagari are already in the file).

**Production:** subset each face to Latin + Devanagari as used, convert to woff2, and self-host from `public/fonts/` with the OFL text included, at fixed paths shared by the film and /ledger (cached once, a year; a changed file needs a new name). Rozha is split by unicode-range: `rozha-latin.woff2` (9.6 KB) and `rozha-deva.woff2` (36.3 KB, loaded only where Devanagari is set); Mukta 400 and 600 are 23.1 and 23.7 KB.

**Painted-in lettering (not site type):** BharatTerminal's quote board is chalked in **Kalam** Bold (Indian Type Foundry, OFL), subset to the board's digits, capitals and signs (7 KB, `public/fonts/kalam-board.woff2`, licence beside it). Each character is set slightly off its line and rubbed with a grain (lib/chalk.ts); it is loaded only when the board is drawn live. It appears only inside the painting, never as interface text. NeuroFin's ledger is written in **Kalam** Bold (subset to printable ASCII and ₹, 12,872 B, `public/fonts/kalam-ledger.woff2`, loaded only near the room, lib/ledger.ts); every label that carries meaning is English (the kinds in the ledger, the tins SAVINGS / SPENDING / GOALS). **Indian scripts on signboards only, as a small second line:** the shop sign reads ACCOUNTS & ADVICE with હિસાબ પેઢી beneath, lettered into the painting with **Mukta Vaani** Bold (Ek Type, OFL) at export, so no Gujarati font is loaded by the site (on phones the nav covers the sign, which is left unlettered there). The intro's Devanagari subtitle and BharatTerminal's भाव / QUOTATIONS stay as they are.

Avoids: Georgia, Playfair, Fraunces, Inter, Geist, the banned mono faces, typewriter-font body text and italic accent words.
