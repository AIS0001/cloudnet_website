# Going live

| Part | Address | Hosting |
|---|---|---|
| API (`web_backend`) | https://adminapi.cloudnetsoftwares.com | 139.180.145.30, Debian + Apache |
| Admin panel (`web_admin`) | https://admin.cloudnetsoftwares.com | LiteSpeed hosting |
| Android app (`android_admin`) | talks to the API | installed on phones |

Do the API first: the panel and the app do nothing without it.

## 1. API, on 139.180.145.30

Run as root over SSH.

**Install Node.js 20 or newer** (skip if `node -v` already shows it):

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
```

**Upload** the `web_backend` folder to `/var/www/cloudnet-api`, without `node_modules` and without your local `.env`. Include `.env.production`. Then:

```bash
cd /var/www/cloudnet-api
mv .env.production .env
chown -R www-data:www-data . && chmod 600 .env
npm install --omit=dev
```

**Run it as a service** that restarts on its own:

```bash
cat > /etc/systemd/system/cloudnet-api.service <<'EOF'
[Unit]
Description=CloudNet web API
After=network.target

[Service]
WorkingDirectory=/var/www/cloudnet-api
ExecStart=/usr/bin/node src/server.js
Restart=always
User=www-data

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now cloudnet-api
journalctl -u cloudnet-api -n 20
```

The log should say `CloudNet web API on http://localhost:4100`. The first start creates the `web_` tables and the first administrator.

**Point Apache at it and add a valid HTTPS certificate:**

```bash
cat > /etc/apache2/sites-available/adminapi.conf <<'EOF'
<VirtualHost *:80>
    ServerName adminapi.cloudnetsoftwares.com
    ProxyPreserveHost On
    ProxyPass / http://127.0.0.1:4100/
    ProxyPassReverse / http://127.0.0.1:4100/
</VirtualHost>
EOF
a2enmod proxy proxy_http ssl headers
a2ensite adminapi
systemctl reload apache2
apt-get install -y certbot python3-certbot-apache
certbot --apache -d adminapi.cloudnetsoftwares.com
```

If an older site file already uses `adminapi.cloudnetsoftwares.com`, disable it with `a2dissite` so only this one answers.

**Check:** https://adminapi.cloudnetsoftwares.com/api/health shows `{"ok":true}` with no certificate warning.

## 2. Admin panel, on admin.cloudnetsoftwares.com

1. Upload **the contents of** `web_admin/dist` (including the hidden `.htaccess`) to that subdomain's document root.
2. In the hosting panel, remove the redirect that currently sends the domain to `/admin.cloudnetsoftwares.com`.
3. Open https://admin.cloudnetsoftwares.com and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the server's `.env`. Change the password under **My profile**.

To rebuild after a change: `npm run build` in `web_admin` (it reads `web_admin/.env.production`).

## 3. Android app

Install `android_admin/build/app/outputs/flutter-apk/app-release.apk` on the phone. It already points at the API and uses the same sign-in as the panel.

## 4. Public website (when you want leads, visitors and chat to flow in)

Add this line to the website's `.env.production`, rebuild and upload the website:

```
VITE_WEB_API_URL=https://adminapi.cloudnetsoftwares.com
```
