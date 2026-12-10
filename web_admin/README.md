# CloudNet web admin

React + Vite admin panel for the website. It needs `../web_backend` running.

```bash
npm install
npm run dev        # http://localhost:5174
```

Sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `web_backend/.env`, then change the password under **My profile**.

Pages: Dashboard, Leads, Viewings, Follow-ups, Notifications, Visitors, SEO, AEO, GEO, Company, Staff, AI Assistant, My profile.

For production set `VITE_API_URL` (see `.env.example`), run `npm run build` and upload `dist/`.
