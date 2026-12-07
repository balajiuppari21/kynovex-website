#!/bin/bash
# Ubuntu 22.04/24.04, run as root from the project folder:  bash deploy/setup.sh yourdomain.com you@email.com
set -e
DOMAIN=$1; EMAIL=$2; APP=/opt/kynovex
[ -n "$DOMAIN" ] && [ -n "$EMAIL" ] || { echo "Usage: bash deploy/setup.sh yourdomain.com you@email.com"; exit 1; }
[ -f .env ] || { echo "Create .env first: cp .env.example .env && nano .env"; exit 1; }
apt-get update && apt-get install -y nginx certbot python3-certbot-nginx curl rsync
command -v node >/dev/null || { curl -fsSL https://deb.nodesource.com/setup_20.x | bash -; apt-get install -y nodejs; }
mkdir -p $APP && rsync -a --exclude node_modules --exclude data ./ $APP/ && mkdir -p $APP/data && chown -R www-data:www-data $APP/data
cd $APP && npm install --omit=dev
cat > /etc/systemd/system/kynovex.service <<S
[Unit]
Description=Kynovex website
After=network.target
[Service]
User=www-data
WorkingDirectory=$APP
ExecStart=$(command -v node) server.js
Restart=always
Environment=NODE_ENV=production
[Install]
WantedBy=multi-user.target
S
cat > /etc/nginx/sites-available/kynovex <<S
server {
  listen 80; server_name $DOMAIN www.$DOMAIN; client_max_body_size 10m;
  location / { proxy_pass http://127.0.0.1:3000; proxy_set_header Host \$host; proxy_set_header X-Real-IP \$remote_addr; proxy_set_header X-Forwarded-Proto \$scheme; }
}
S
ln -sf /etc/nginx/sites-available/kynovex /etc/nginx/sites-enabled/kynovex; rm -f /etc/nginx/sites-enabled/default
systemctl daemon-reload; systemctl enable --now kynovex; systemctl restart kynovex; nginx -t && systemctl reload nginx
certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos -m $EMAIL --redirect || echo "HTTPS skipped: point DNS A records to this server, then run: certbot --nginx -d $DOMAIN -d www.$DOMAIN"
echo "Live: https://$DOMAIN   Admin: https://$DOMAIN/admin-dashboard"
