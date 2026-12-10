# CloudNet web backend

Node.js (Express) + MySQL API for the website admin panel (`../web_admin`) and the public website.
It creates and uses only tables that start with `web_`. The older `../backend` (staff field app) is separate and unchanged.

## Run

```bash
npm install
cp .env.example .env      # then fill it in
npm start                 # creates the tables and the first admin, listens on :4100
```

Required in `.env`: `DB_*`, `JWT_SECRET`, and `ADMIN_EMAIL` + `ADMIN_PASSWORD` (used once, to create the first admin).
On `localhost` the database is created automatically; on a server create it first.

AI features (website chat, "Write with AI", visitor insight) need `ANTHROPIC_API_KEY`. Without it everything else works.
Requests use Anthropic's server-side fallback, so a refused request may be answered by a fallback model.

## Folders

| Folder | Contents |
|---|---|
| `src/routes` | URL → controller, one file per admin page |
| `src/controllers` | Reads the request, sends the response |
| `src/services` | Business rules and database queries |
| `src/middleware` | Sign-in check, rate limits, errors |
| `src/data/products.js` | Product list. Add new products here and keep paths in step with the website |
| `migrate.js` | Creates tables. Add later schema changes to `ALTERS` |

## API

All under `/api`. Everything except `/auth/login` and `/public/*` needs `Authorization: Bearer <token>`.

| Path | Who |
|---|---|
| `/auth/login`, `/auth/me`, `/auth/profile`, `/auth/password` | everyone |
| `/dashboard`, `/leads`, `/followups`, `/viewings`, `/notifications` | all staff (staff see only their own leads) |
| `/visitors`, `/seo`, `/aeo`, `/geo`, `/company`, `/users`, `/ai` | admin and manager |
| `/public/site`, `/public/track`, `/public/lead`, `/public/chat/*` | the website, no sign-in |
| `/robots.txt`, `/llms.txt` (not under `/api`) | search engines and AI assistants |

## Limits

Counted per IP address and adjustable in `.env`.

| What | Default |
|---|---|
| Wrong sign-ins | 5 per IP and 10 per account, per 15 minutes |
| New website chats | 3 per IP per day |
| Chat messages | 6 per minute and 30 per day per IP, 20 per chat |
| AI chat replies, whole website | 300 per day |

Counters are kept in memory and reset when the server restarts.

## Going live

1. Run this API on your server behind HTTPS, e.g. `https://adminapi.cloudnetsoftwares.com` (with pm2 or a service).
2. In `.env` set `CORS_ORIGIN` to the website and admin addresses, and `ADMIN_URL` to the admin address.
3. Build the admin panel: in `web_admin`, set `VITE_API_URL=https://adminapi.cloudnetsoftwares.com`, run `npm run build`, upload `dist/`.
4. Build the website with `VITE_WEB_API_URL=https://adminapi.cloudnetsoftwares.com` in `.env.production`, run `npm run build`, upload `dist/`.
5. So the GEO settings take effect, make the website's `/llms.txt` and `/robots.txt` come from this API.
   Apache (`.htaccess`, needs `mod_proxy`), placed above the single-page-app rule, and delete the static `robots.txt`:
   ```apache
   RewriteRule ^(llms|robots)\.txt$ https://adminapi.cloudnetsoftwares.com/$1.txt [P,L]
   ```

SEO changes are applied in the visitor's browser, so Google (which runs JavaScript) sees them; link previews on
Facebook or LINE, and some AI crawlers, only read the tags built into `index.html`.
