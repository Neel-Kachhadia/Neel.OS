# What the site stores and sends (audit, 2026-12-14)

Checked in the code (app, components, lib, next.config.ts; no middleware, no vercel.json) and on production (https://neelkachhadia.vercel.app: a full scroll through all rooms in a fresh browser).

| What | Where | Purpose | Necessary? |
|---|---|---|---|
| Cookies | none set by the site or by Vercel on production (no `Set-Cookie` header; the browser held 0 cookies after the visit) | — | — |
| `localStorage["dsf-tier"]` | lib/tier.ts | Remembers the effects tier only when the visitor picks one in the Effects menu | Yes: a setting the visitor asked for; never read by anyone else |
| `sessionStorage["dsf.visit"]` | lib/visit.ts | Which cases this tab visited, for the end poster drawn in the browser; gone when the tab closes; never sent | Yes: the poster the visitor asked for |
| `sessionStorage["dsf.name"]` | lib/visit.ts | The name the visitor types on the poster, this tab only; never sent | Yes, same |
| Analytics | none (no Vercel Analytics or Speed Insights, no third-party tag) | — | — |
| Third-party requests | none: production loaded 94 requests, all from the site's own domain (fonts are self-hosted) | — | — |
| Outbound links | GitHub, LinkedIn, YouTube: plain links, nothing loads from them until clicked | — | — |
| Vercel | static hosting and its standard server logs (Vercel's own, not readable by the site); on preview deployments only, Vercel may show its toolbar to signed-in team members | — | — |
| The first-visit loader | stores nothing: it reads the browser's own timing of the page to tell a cached visit | — | — |

Result: nothing tracks visitors and no cookie is used, so no consent banner is needed.
