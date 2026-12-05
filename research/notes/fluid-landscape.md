# Fluid / paint / ink landscape (2023–2026)

Researched 2026-11-04 with web search and fetch only, no browser. Award data comes from the Awwwards `/sites/` pages as fetched. Codrops (tympanus.net) blocks fetching with a 403, so every Codrops entry is from a search excerpt and is marked **[excerpt]**. Many Awwwards "Elements" pages only give tags. Where I name a technique that the source does not state, it is marked **(inferred)**.

## The sites and demos

| # | Name / URL | Award (Awwwards) | Effect | Technique | Meaning or decoration | Usability notes |
|---|---|---|---|---|---|---|
| 1 | **Pavel Dobryakov, WebGL-Fluid-Simulation**: github.com/PavelDoGreat/WebGL-Fluid-Simulation (demo paveldogreat.github.io/WebGL-Fluid-Simulation). Its ancestor is haxiomic's **GPU Fluid Experiments**, which Awwwards lists as an inspiration element. | None. Open source, MIT, about 16.8k stars and 1.9k forks. | Full-screen coloured dye smoke that you drag around with the cursor or a finger. | Navier–Stokes stable fluids following GPU Gems ch. 38: ping-pong FBO advection, curl and vorticity confinement, Jacobi pressure solve. It also has bloom and sunrays passes **(from the source code; the README only cites GPU Gems)**. | Decoration. It is a toy. | Says it "works even on mobile". Runs the simulation grid at low resolution and the dye at higher resolution. Everyone copies it: 21st.dev "Splash Cursor", the `@ar-dacity/ardacity-splash-cursor` npm package, the Framer "Liquid Fluid" and "Fluid Motion Cursor" components. |
| 2 | **Unseen Studio** (unseen.co), plus their **Casa di Solare** intro (casadisolare.com) | SOTD 6 Feb 2023, **SOTM Feb 2023** | A planar reflection whose mapping is warped by a mouse-driven fluid. Casa di Solare uses a scroll-driven "liquid simulation" in its 3D intro. | "Basic fluid simulation" that offsets the reflection UVs. Three.js, troika-three-text. | Decoration and atmosphere. | Lighting baked into textures, KTX2 textures, DRACO meshes. The write-up says nothing about mobile or a11y. |
| 3 | **Slosh Seltzer** (sloshseltzer.com) by Active Theory | SOTD 5 Jun 2024, 7.69. Dev 7.45 (**Accessibility 6.80**, Animations 8.60) | A maximalist drinks brand. The Awwwards element "Mouse Fluid" is a cursor-driven fluid across the landing page and carousel. | Mouse fluid **(inferred: dye-advection stable fluids)**. | Thematic: it is a liquid product. Not data. | Ships a separate mobile layout. Its a11y sub-score is among the lowest in this set. |
| 4 | **David Whyte Experience** by Immersive Garden | SOTD 31 Dec 2024, 7.63. Dev 7.29 (**Accessibility 6.80**, Animations 8.00) | Hand-painted watercolours (by Matthew Phinn) on paper sheets in a 3D scene. The cursor makes watercolour bleed, and a "water droplet" reveal uncovers each painting. A long press shows video of the real place. | **One fluid simulation per sheet of paper**, packed into a simulation atlas. The stencil buffer limits work to visible regions. The reveal blends several layers of pre-baked noise. | The closest to meaningful: the paint matches the poet's subject. It still encodes no data. | Perf work is documented: atlas, stencil, baked noise. A11y and mobile are not mentioned. |
| 5 | **14islands V4** (14islands.com) | SOTD 31 Dec 2023, 7.26. Dev 7.74 (**Accessibility 7.80**) | A watercolour footer: the cursor spreads colour as it moves. | Mouse watercolour **(inferred: dye advection with a paper or edge-darkening shader)**. | Decoration. | Kept to the footer, so it never sits under body copy. This is the highest a11y sub-score in the set. |
| 6 | **Oaksun Studio**, "Text Fluid Simulation" element (oaksun.studio) | Element only | Mouse fluid that disturbs display type. | Fluid sim distorting text **(inferred)**. Built with GSAP and Astro. | Decoration. | Text is distorted while you read it. That is the main legibility risk of this pattern. |
| 7 | **Cynx Portfolio 2026** by Tim Koree (cynx.io) | HM 23 May 2026 | A liquid cursor over a WebGL gallery. | WebGL/GLSL "liquid" cursor. | Decoration. | Typical of the 2026 developer-portfolio pattern. |
| 8 | **The Renaissance Edition** (Shopify Editions Winter '26), shopify.com/editions/winter2026 | SOTD 9 Feb 2026, 7.92. Dev 8.05 (Animations 9.40, Accessibility 7.00) | Presents 150+ product updates through "generative paintings". | WebGL generative painting. **The technique is not described anywhere I could reach.** | Mostly framing. Paint is the theme, but no update's data drives its painting. | Highest-scoring painterly entry found. Accessibility 7.00. |
| 9 | **Monet 100** by übernatural (100yearsmonet.com) | Nominee 30 Oct 2026, voting still open | "Walk on water through his paintings" into the Water Lilies room. | Three.js scene with water and painting **(details unverified)**. | Thematic and cultural. | Immersive 3D, so it is heavy. |
| 10 | **Codrops: droplet-like metaballs** by Yuki Kojima, 9 Jun 2025 **[excerpt]** | Tutorial | Sticky droplets that stretch elastically along the mouse trail. | **SDF raymarched metaballs** (smooth-min union) with surface noise, using spheres placed along the trail. | Decoration. | Raymarching runs per pixel at full screen, which is expensive on phones. Codrops also ran "Metaballs Carousel" (Feb 2024) and "2D Metaballs with WebGL2" (2021). |
| 11 | **Codrops: reaction-diffusion compute shader in WebGPU** by Robert Leitl, 1 May 2024 **[excerpt]** | Tutorial | Organic Gray-Scott-style patterns growing on screen. | Reaction-diffusion as a WebGPU compute shader, with storage textures replacing FBO ping-pong and a tiled pixel cache. | Decoration. | The simulation runs at **about 1/4 canvas resolution** for speed. Needs WebGPU. |
| 12 | **Codrops: WebGPU fluid simulations** by matsuoka-601, 26 Feb 2025 **[excerpt]** (WaterBall, WebGPU-Ocean) | Tutorial | 3D particle water you can slosh around. | **MLS-MPM** compared with SPH. 100k particles in real time on an integrated GPU. | Demo. | Needs WebGPU. |
| 13 | **Codrops: dual-scene fluid X-ray reveal** by Cullen Webber, 23 Mar 2026 **[excerpt]** | Tutorial | The cursor "wipes" a solid scene away to show a Fresnel-glow skeleton underneath. | Canvas mouse trail feeding a **ping-pong fluid** grayscale mask. TSL on WebGPU, with a WebGL fallback branch. | Decoration. | Fallback branch for browsers without WebGPU. |
| 14 | **Codrops: infinite liquid glass grid** (Three.js + WebGPU + TSL), 8 Sep 2026 **[excerpt]** | Tutorial | A grid of "Liquid Glass" cards with refraction and rainbow edge fringes. | Refraction faked in the material on flat subdivided planes. **Dispersion comes from a separate IOR per colour channel.** | Decoration. Follows Apple's 2025 Liquid Glass. | Refraction lowers contrast for whatever sits behind the glass. |

Other things seen while searching, not counted above. Awwwards elements: "Fluid Reveal Shader" (Loud Mob Media), "Logo Liquid Glow" (The Variable), "Liquid effect" and fluid scroll transition (Victor Sin 2026), fluid scroll button (Colours of Istria), "Liquid gradient footer" (amaterasu.ai). Libraries: Paper Shaders (`@paper-design/shaders`) ships **Liquid Metal, Metaballs, Mesh Gradient** as drop-in React components. React Bits Pro ships "Shader Reveal", an interactive liquid image reveal with viscosity props. Framer ships "Fluid Mask". Fluid effects are now a free install.

## 1. What is now common

- **A dye-fluid trail following the cursor, as a hero or background.** Pavel's simulation and its clones (21st.dev Splash Cursor, Framer Liquid Fluid and Fluid Motion Cursor), Slosh Seltzer, Unseen Studio, Cynx 2026. This is the default "fluid site". You can install it from a component store in about a minute.
- **A fluid mask reveal between two images or scenes.** Codrops X-ray reveal (2026), React Bits Pro Shader Reveal, the Awwwards "Fluid Reveal Shader" element, Framer Fluid Mask, and David Whyte's droplet reveal.
- **Watercolour bleed under the cursor.** 14islands footer, David Whyte Experience.
- **Gooey metaball cursors and blobs.** Codrops droplet metaballs (2025), Codrops Metaballs Carousel (2024), the Paper Shaders Metaballs component.
- **Liquid glass, liquid chrome and refraction blobs** (strong since Apple's Liquid Glass in 2025). Codrops liquid glass grid (2026), archisvaze/liquid-glass, Paper Shaders Liquid Metal, The Variable's liquid logo glow.
- **Liquid warping of display type or project images on hover or scroll.** Oaksun text fluid, Victor Sin 2026 fluid scroll transition, Colours of Istria fluid button.
- **Slow mesh or liquid gradient backgrounds.** Paper Shaders Mesh Gradient, the amaterasu.ai liquid gradient footer.

Across all of these, the fluid is driven by **pointer, scroll or time, and nothing else.**

## 2. Open space (nothing found doing this)

- **Fluid as a faithful data encoding.** None of the 14 feeds real numbers into the simulation. Even The Renaissance Edition, which shows 150 product updates as paintings, does not map data to paint behaviour (as far as anything I could reach describes it). There is prior art outside award sites, in wind maps such as hint.fm and earth.nullschool, so the idea that flow can carry data is credible. It is just absent from portfolios and heroes.
- **Paint that dries and accumulates over a visit.** Every simulation here dissipates. Dye fades through a dissipation constant, and reveals play once. No site turns the visit into a growing, persistent painting that stays baked into a layer, keeps memory across sections, and shows a wet-to-matte change.
- **Paint that physically routes around text.** Text is either an overlay that paint passes under, which hurts contrast, or a victim that gets distorted, which hurts legibility (Oaksun). Nobody uses glyph SDFs as **solid boundary conditions**, so that paint flows around words and text stays crisp. That design also fixes contrast.
- **Honest captions on what drives the motion.** No site labels its motion, for example "this viscosity = p99 latency 42 ms". Award sites present motion as mood, never as a claim you could check.
- **Material sheen on 2D paint.** Gloss and fresnel rim show up on 3D chrome and glass. A wet 2D paint surface that loses its gloss as it dries was not seen.
- **A reduced-motion mode with meaning.** Where sites provide one, the fallback is a static image. A dried, finished painting of the same data would be the static version and would still carry the information.

## 3. Risks others ran into, and how they handled them

- **Accessibility scores.** The fluid-heavy SOTDs sit at the bottom of Awwwards Dev accessibility sub-scores: Slosh Seltzer 6.80 and David Whyte 6.80. 14islands, which keeps the fluid in the footer, scored 7.80. Shopify Renaissance scored 7.00. This is a correlation from juries, not an audit, but the pattern is consistent: containing the effect away from body text scores better.
- **Text contrast.** No source addresses text contrast over a moving fluid. The working fixes are to keep the effect out of reading areas (14islands puts it in the footer, Pavel's demo has no text) or to keep text in DOM over a calm region. The WCAG criteria involved are 1.4.3 for text and 1.4.11 for non-text contrast. Text-as-obstacle would satisfy them by construction.
- **Motion and vestibular issues.** WCAG 2.3.3 (animation from interactions) and 2.2.2 (pause, stop, hide for looping motion) both apply. An always-running simulation needs a pause control as well as `prefers-reduced-motion`. Good practice from the cursor-effects library and a Framer WebGL component: check the media query at start, **listen for changes mid-session**, show a static fallback, and **stop the render loop when the pointer is idle or the tab is hidden**.
- **Performance.**
  - Run the simulation below screen resolution: Pavel's grid, Leitl's 1/4-resolution textures.
  - Do work only where it is visible: David Whyte's simulation atlas and stencil buffer.
  - Bake what you can: David Whyte's noise, Unseen's lighting, KTX2 and DRACO assets.
  - Keep a WebGL fallback for WebGPU demos: Webber.
  - Raymarched metaballs cost the most per pixel on phones. A 2D field is cheaper.
- **Touch.** Cursor-driven effects lose their trigger on phones. Pavel handles touch splats. Slosh ships a separate mobile layout. Effects that only react to hover simply go blank on a phone.

**What this means for us:** the engine (metaball field, gloss, rim) is no longer new as a rendering technique. Several things are uncommon in this space: what drives the paint (benchmarks), what persists (drying layer), how it treats text (as an obstacle), and what it admits (captions). Together they are the differentiation. Lead with them, and treat the rendering as craft.

## Sources

- https://github.com/PavelDoGreat/WebGL-Fluid-Simulation
- https://star-history.com/paveldogreat/webgl-fluid-simulation
- https://www.awwwards.com/inspiration/gpu-fluid-experiments
- https://haxiomic.github.io/GPU-Fluid-Experiments/html5/
- https://www.awwwards.com/unseen-studio-by-unseen-studio-wins-sotm-february-2023.html
- https://www.awwwards.com/inspiration/intro-scroll-webgl-scene-casa-di-solare
- https://www.awwwards.com/sites/slosh-seltzer
- https://www.awwwards.com/inspiration/mouse-fluid-slosh-seltzer
- https://www.awwwards.com/sites/david-whyte-experience
- https://awwwards.com/case-study-david-whyte-experience-by-immersive-garden.html
- https://www.awwwards.com/sites/14islands-v4
- https://www.awwwards.com/inspiration/watercolor-interaction-14islands-v4
- https://www.awwwards.com/inspiration/text-fluid-simulation-oaksun-studio
- https://www.awwwards.com/sites/cynx-portfolio-2026
- https://www.awwwards.com/inspiration/cursor-interaction-cynx-portfolio-2026
- https://www.awwwards.com/sites/the-renaissance-edition
- https://www.awwwards.com/sites/monet-100
- https://www.awwwards.com/inspiration/mobile-layout-victor-sin-2026
- https://www.awwwards.com/inspiration/logo-liquid-glow-effect-the-variable-1
- https://www.awwwards.com/inspiration/search?text=fluid
- https://www.awwwards.com/inspiration/search?text=paint
- https://www.awwwards.com/inspiration/search?text=liquid
- https://tympanus.net/codrops/2025/06/09/how-to-create-interactive-droplet-like-metaballs-with-three-js-and-glsl/ [excerpt]
- https://tympanus.net/codrops/2024/05/01/reaction-diffusion-compute-shader-in-webgpu/ [excerpt]
- https://tympanus.net/codrops/2025/02/26/webgpu-fluid-simulations-high-performance-real-time-rendering/ [excerpt]
- https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/ [excerpt]
- https://www.abduzeedo.com/how-build-threejs-fluid-reveal-effect-webgpu
- https://tympanus.net/codrops/2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/ [excerpt]
- https://github.com/paper-design/shaders
- https://21st.dev/@deleted_reactbits/components/splash-cursor
- https://pro.reactbits.dev/docs/components/shader-reveal
- https://www.framer.com/community/marketplace/components/liquidfluid/
- https://www.framer.com/community/marketplace/components/fluid-motion-cursor/
- https://www.framer.com/community/marketplace/components/fluid-mask/
- https://deepwiki.com/tholman/cursor-effects/3.2-accessibility-considerations
- https://www.framer.com/marketplace/components/fluidiimage/
