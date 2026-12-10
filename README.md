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

## Deploy on Suga (with PostgreSQL, no volume needed)
1. Push this folder to GitHub. In Suga create a project from the repo (it runs `npm start`).
2. Canvas -> **+ Add** -> **PostgreSQL**. Note its service name and its `POSTGRES_PASSWORD` variable.
3. On the website service add env vars: `DATABASE_URL` = `postgresql://postgres:PASSWORD@SERVICE-NAME:5432/postgres`, `ADMIN_USER`, `ADMIN_PASSWORD` (sensitive), `SESSION_SECRET` (sensitive), `SITE_URL`.
4. Click **Deploy**. Open the public URL; admin is at `/admin-dashboard`.
When `DATABASE_URL` is set, all content AND uploaded images are stored in PostgreSQL. Without it the site uses local files (`data` folder) — ideal for your own PC.
Use **Backup / Restore** in the admin sidebar regularly (backup = text content; images stay in the database).

## Certificates
Admin -> **Certificates** -> Add: student name, course, dates. An ID like KYX-2026-AB12CD is generated automatically. Use **Certificate** to open the printable certificate (Print / Save as PDF) with a QR code; scanning it opens `/verify/ID`, which shows the verified details. Untick **Valid** to revoke. Set signatory name + signature image in **Site Settings**. Set `SITE_URL` to your final domain before printing certificates, so the QR codes keep working.
