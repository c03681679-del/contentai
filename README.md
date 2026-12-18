# ContentAI

AI content generator SaaS: 8 tools (writer, marketing, YouTube, Instagram/TikTok, product descriptions, hashtags, translator, rewriter), English / Russian / Uzbek UI, light and dark themes, accounts, history, plans.

## Status

- Stage 1 (done): frontend. Static site, no build step, no secrets in the browser.
- Stage 2 (next): backend on Cloudflare Workers + D1 (free tier). It holds the AI API key, accounts, usage limits and history.
- Payments: prepared, not active. Endpoints `/api/billing/checkout` and `/api/billing/portal` must return 501 until a real provider and credentials are configured.

Until `API` in `config.js` is set, generation is disabled and a banner says so. There are no fake results.

## Structure

    index.html   app shell
    app.js       router, views, API client
    i18n.js      English, Russian, Uzbek strings
    styles.css   design, themes
    config.js    API URL and plan display values
    privacy.html, terms.html, robots.txt, sitemap.xml

## Backend API the frontend expects

- POST /api/register, /api/login  {email, password}  -> {token}
- GET  /api/me  -> {email, plan, used, limit}
- POST /api/generate  {tool, input:{topic,type,tone,audience,olang}, ui}  -> {text, used, limit}
- GET  /api/history  -> {items:[{tool,input,output,created}]}
- POST /api/billing/checkout {plan}, /api/billing/portal  -> {url} or 501

Errors: 401 not logged in, 429 limit reached, 501 not configured. Body: {error}.

## Deploy the frontend (GitHub Pages)

Settings -> Pages -> Deploy from a branch -> main, / (root). The site opens at https://USERNAME.github.io/contentai/

## Notes

The privacy policy and terms are plain templates. Set a contact email and have them reviewed before launch. Plan prices in `config.js` are examples. The backend must enforce the real limits.
