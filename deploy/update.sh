#!/bin/bash
# After uploading new code to the project folder:  bash deploy/update.sh
set -e; APP=/opt/kynovex; rsync -a --exclude node_modules --exclude data --exclude .env ./ $APP/; cd $APP && npm install --omit=dev && systemctl restart kynovex && echo updated
