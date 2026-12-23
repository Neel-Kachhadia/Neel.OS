---
name: ship-check
description: The checks before every git push, preview link, "done", or report to Neel on this repo. Use it before committing visual or code work, when choosing which tests to run, when reading a test or CI result, when quoting a size or frame rate, and when writing the final message of a round.
---

# Ship check

CLAUDE.md (Commands, Budget, Frame rates, Visible windows) wins; this is the order to do it in and the traps already met.

## 1. Before the commit
- `git status` and `git diff --stat`: nothing unexpected, no raw art (`art/*/raw/` is ignored), no recordings, no keys, no private paths, no email or home folder. The repo is public.
- `npx tsc --noEmit`, then `npm run build` (it also checks every quoted figure against its README line).
- Commit message: plain sentence of what changed for the visitor. **No AI co-author or "generated with" lines.** Small commits at each meaningful step. Docs only: end with `[skip ci]`.
- Never force-push, merge or delete a branch without Neel's word.

## 2. Tests
1. Commit and push first; CI runs everything. **While PROGRESS.md says CI is paused**, end every commit with `[skip ci]` and say "CI not run" in the report.
2. Locally only the specs that changed, `--workers=1`, against the production build: `npm run build`, `npx next start -p 3100`, then `npx playwright test tests/<spec> --workers=1`. If memory is short, skip local runs and watch CI.
3. Rebuilding while the server runs serves a mix of old and new files: stop your own server, build, start.
4. **Read the whole summary: passed, failed, skipped, flaky.** On 22 December "75/75 passed" was reported when 5 had failed, because only the last lines were read. Use `--reporter=line` to a file and search it for `failed`.
5. CI: `gh run watch <id>`, then every shard. One red shard is red. Known and paused: motion "a wheel tick glides" (390).
6. Never raise a limit or skip a test to get green without saying so in the report.
Film work touches: film.spec, rupee.spec, second.spec, budget.spec, rate.spec, seo.spec.

## 3. Sizes (measure, gzip or bytes on the wire)
| What | Limit |
|---|---|
| Film start (everything needed for its first picture) | 60 KB JS gzip |
| First picture, mid phone, 4G (9 Mbit, 60 ms, CPU ÷ 4) | about 1 s |
| First load `/` for a returning visitor, and case links | 190 KB gzip (`tests/budget.spec.ts`) |
| JS per visit | 340 KB gzip |
| Still visit | 2 MB |
| Film pictures | no cap; always report wide and phone totals |

## 4. Frame rates
- Real GPU **without a window**: Playwright headless Chromium with `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`. Check that the WebGL renderer name says NVIDIA; "SwiftShader" means the number is worthless.
- Report median, 95th percentile and worst frame per level (Full motion, Calmer), and say what screen rate it ran at. Headless runs at 60: it can show that 60 holds, not that 144 does.
- Frame time spent on our own work (`performance.now()` around a frame plus `gl.finish()`) shows the headroom.

## 5. Windows
Nothing visible on Desktop 1, ever: no `headless: false`, `--headed`, `--ui`, `show-report`, `bringToFront`, `start <file>`. Recordings: headless, stepping the film's own clock frame by frame, joined with ffmpeg. `scripts/browser.mjs` is still untried: don't rely on it until Neel has watched its first run. Kill only processes you started.

## 6. The report to Neel
Lead with what was done, then what is needed from Neel. Simple English, short.
- The preview link, and that Vercel previews need a sign-in.
- CI by shard with the run number. Failures named, with cause or "cause not known".
- Numbers only from this round's measurements, each with where it was measured. Otherwise "not checked".
- Jury scores as they are, including those under 8, with the reason.
- What was changed on my own, and every small side effect.
- Every new line of copy is [DRAFT] and listed in COPY_REVIEW.md.
- Update PROGRESS.md in the same push.

## Lessons (add the exact value each time)
- Vercel builds every pushed branch; the link for a commit is in `gh api repos/{owner}/{repo}/commits/<sha>/status`.
- 23 Dec 2026, first picture: time the pixels (CDP screencast; dark ground *and* a bright point), not the page's own message, and stop the recording before counting its frames. Causes found on a phone slowed 4 times: five files asked for one after another (now one, `rupee-start.js`, started by the page's first lines); `innerWidth` / `getBoundingClientRect` in the player forced the whole page's layout, 0.67 s; revealing the site in the same frame as the first picture (now two frames later). 2.3 to 3.2 s became 1.3 to 2.8 s, and 0.7 s without the slowing.
- 23 Dec 2026: servers do not compress `.bin`. Gzip inside the file and open it with DecompressionStream, or 4.4 MB goes over the wire in place of 1.8.
- Handing all shaders to the driver at once (KHR_parallel_shader_compile) moved the start of the film from 5.9 s to 3.7 s on the RTX 4060 laptop. Time the start on a CPU slowed 4 times: whatever builds geometry in plain lists is the next cost.
