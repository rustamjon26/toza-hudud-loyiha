#!/usr/bin/env bash
set -euo pipefail

cd /var/www/ekonazorat

echo "==> git pull"
git pull

echo "==> npm ci"
npm ci

echo "==> prisma migrate deploy"
npx prisma migrate deploy

echo "==> prisma generate"
npx prisma generate

echo "==> build"
npm run build

echo "==> pm2 restart"
pm2 restart ekonazorat

echo "==> done"
pm2 status ekonazorat
