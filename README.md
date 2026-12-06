# The Dalal Street Ledger

Neel Kachhadia's portfolio, staged as a 1950s–60s Bombay detective film painted like a hand-painted cinema poster. Each project is a case on Dalal Street: the painted scene is the surface, and a forensic lamp (cursor, tap or keyboard focus) reveals the real mechanism underneath. Every figure on the site links to the README line it comes from.

## Run it

Requires Node 22+.

```sh
npm ci
npm run dev        # http://localhost:3000
npm run build      # runs the source check first; fails on any quote mismatch
npm test           # Playwright (desktop 1440 and mobile 390)
npx playwright install chromium   # once, before the first test run
```

Built with Next.js, React and OGL. Fonts: Rozha One and Mukta (SIL OFL).
