# ContentAI backend (Cloudflare Worker + D1)

Holds the AI API key, accounts, plan limits and history. The browser never sees the key.

## What you need (all free tiers, no card)
1. A Cloudflare account (workers.cloudflare.com).
2. An API key from an OpenAI-compatible AI provider with a free tier, for example Groq (console.groq.com). Check the provider's current free limits and model names before launch: they change often. Set the model in `wrangler.toml` (`AI_MODEL`).

## Deploy
1. Cloudflare dashboard -> Storage and Databases -> D1 -> Create database `contentai`. Copy its Database ID into `database_id` in `wrangler.toml`.
2. Workers and Pages -> Create -> Import a repository -> pick this repo. Root directory: `backend`. Deploy.
3. Worker -> Settings -> Variables and Secrets. Add two secrets: `AI_API_KEY` (your provider key) and `JWT_SECRET` (any random text, 40+ characters).
4. Open `https://YOUR-WORKER.workers.dev/api/health`. It must show db, secret and ai as true.
5. Put the Worker URL into `config.js` (`API`) in the frontend.

Tables are created automatically on the first request.

## Limits and safety
- Plan limits (monthly): free 20, pro 500, premium 3000. Edit `PLANS` in `src/worker.js`.
- `GLOBAL_DAILY_CAP` stops total daily generations before you exceed the free AI quota.
- Passwords: PBKDF2-SHA256. Sessions: signed tokens valid 30 days.
- Max 5 sign-ups per network per day.
- `ALLOWED_ORIGIN` lists the website addresses allowed to call the API (comma separated).

## Change a user's plan manually (until payments are connected)
In D1 -> Console: `UPDATE users SET plan='pro' WHERE email='user@example.com';`

## Payments
`/api/billing/checkout` and `/api/billing/portal` return 501. Connect a real payment provider with its own credentials and webhooks before charging anyone.
