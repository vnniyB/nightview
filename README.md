# Nightview

Nightview turns a Nightscout site into readable trend graphs: time in ranges, an ambulatory glucose profile (AGP), a weekday × hour heatmap, low and long-high episodes, daily carbs and bolus, day-by-day graphs, and a plain-language "What stands out" summary.

Part of **ezebetes**. Planned home: `nightview.ezebetes.com`.

## How it works

- Static single page (`public/index.html`), no build step.
- Opens on **generated demo data**. "Connect Nightscout" fetches the last 90 days straight from the user's Nightscout API v1 (`/api/v1/entries/sgv.json`, `/api/v1/treatments.json`) **from the browser**.
- Auth: a Nightscout access token (`?token=`, readable role recommended) or the API secret (sent as SHA-1 in the `api-secret` header). Credentials live only in the tab's memory.
- No server-side storage, no analytics, no cookies. `Referrer-Policy: no-referrer` so the user's Nightscout address isn't leaked to font hosts.

## Known gaps

- CORS on real Nightscout sites is untested. If some sites block it, add a stateless pass-through Worker route.
- Basal insulin is not included (temp basals need the profile to reconstruct).
- Not a medical device.

## Deploy (Cloudflare Workers, static assets)

Git-integrated Worker: Cloudflare dashboard → Workers & Pages → Create → Import a repository → `nightview`, production branch `main`. No build command; `wrangler.jsonc` points assets at `./public`. Then add the custom domain `nightview.ezebetes.com` once the `ezebetes.com` zone is active.

Local preview: `npx wrangler dev` or open `public/index.html` directly.

## Privacy rule for contributors

Never commit real Nightscout data, URLs or tokens. Demo data is generated in code.
