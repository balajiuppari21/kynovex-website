# Kynovex Technologies — Node.js website + Admin portal
Pure HTML / CSS / JavaScript on Node.js (Express). No Docker, no database server: content is stored in `data/db.json`, uploaded images in `data/uploads`.

## Run on your computer (Windows/Mac/Linux)
1. Install Node.js LTS from nodejs.org
2. In this folder: `copy .env.example .env` (Windows) or `cp .env.example .env`, then edit `.env` (set ADMIN_PASSWORD!)
3. `npm install` then `npm start`
4. Website: http://localhost:3000 — Admin: http://localhost:3000/admin-dashboard

## Admin portal — manage everything without touching code
Homepage hero & sections · About (mission, vision, values, timeline, gallery, team) · Services · Courses & curriculum · Internships · Projects · Blog · **Contact details (add / edit / remove email, phones, address, hours, social links)** · Site settings (footer, WhatsApp button, map) · Legal pages · Visitor messages.
Each item: publish/unpublish, reorder (↑ ↓), edit, delete, upload images. Changes are live instantly.
Lists: one item per line. "Title | Text" lines make cards/modules.

## Deploy on an Ubuntu server (no Docker)
1. Point your domain's A record (and www) to the server IP.
2. Upload this folder to the server, `cp .env.example .env`, edit it (strong ADMIN_PASSWORD, SESSION_SECRET, SITE_URL).
3. `sudo bash deploy/setup.sh yourdomain.com you@email.com` — installs Node + Nginx, starts the site as a service, free HTTPS.
Update later: upload files, `sudo bash deploy/update.sh`. Logs: `journalctl -u kynovex -f`.
**Back up** `/opt/kynovex/data` (database + uploads) regularly.
Hosts like Render/Railway work too, but need a persistent disk mounted and `DATA_DIR` pointed at it (otherwise content is lost on redeploy).

## Deploy on Suga (persistent volume)
1. Push this folder to a GitHub repo (`.env`, `data`, `node_modules` are git-ignored).
2. Suga dashboard → New project → pick the repo (install the Suga GitHub App if asked). Suga detects Node and runs `npm start`.
3. Add a **Volume** to the canvas, drop it on the app container, set the mount path to `/data`. Keep **1 replica**.
4. Add env vars on the app container: `DATA_DIR=/data`, `ADMIN_USER`, `ADMIN_PASSWORD` (sensitive), `SESSION_SECRET` (sensitive), `SITE_URL`. Make sure the container port matches `PORT` (default 3000).
5. Click **Apply**. Open the public URL; admin is at `/admin-dashboard`. Attach your own domain from the dashboard.
Use **Backup / Restore** in the admin sidebar regularly (content is saved to a file; uploaded images live on the volume).
