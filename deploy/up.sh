#!/bin/bash
# Puts this checkout online. The droplet runs it for every new commit (`follow`, in deploy/first-boot.sh).
# How it went: http://<address>/ until the game has port 80, and always `journalctl -u follow`.
set -euo pipefail
cd "$(dirname "$0")/.."
SRV=${SRV:-/srv}
say() { echo "$*"; echo "$(date -u +%H:%M:%S) $*" >> "$SRV/hello/index.html"; }
trap 'say "failed at line $LINENO"' ERR

# Written once. The keys for the conversations and ADMIN_PASSWORD are added by hand: see .env.example
if [ ! -f "$SRV/env" ]; then
  (umask 077; printf 'SITE_URL=https://new.tarifas.cab\nDB_PASSWORD=%s\nSESSION_SECRET=%s\n' "$(openssl rand -hex 24)" "$(openssl rand -hex 32)" > "$SRV/env")
fi
# The game moves from new. to www. by itself, with the first commit after www. points to this machine
WWW=$(getent ahostsv4 www.tarifas.cab | awk 'NR == 1 { print $1 }' || true)
if grep -qx 'SITE_URL=https://new.tarifas.cab' "$SRV/env" && [ -n "$WWW" ] && [[ " $(hostname -I) " == *" $WWW "* ]]; then
  sed -i 's#^SITE_URL=.*#SITE_URL=https://www.tarifas.cab#' "$SRV/env"
  say "the address is www.tarifas.cab now"
fi
SITE_URL=$(sed -n 's/^SITE_URL=//p' "$SRV/env")
WEB=$(git rev-parse --short=7 HEAD)
CITY=$(git ls-tree -r HEAD server lib db/schema.ts package-lock.json deploy/Dockerfile \
  src/files.js src/game/{clock,errands,flow,nav,tram,wire}.js tools/geo.mjs public/map/{graph,places,stops}.json | sha1sum | cut -c1-12)
SITE_HOST=${SITE_URL#https://}
[ "$SITE_HOST" = www.tarifas.cab ] && SITE_HOST=http://new.tarifas.cab # caddy/Caddyfile has www by name. The other one is out of use: no certificate for it
export WEB CITY SITE_HOST

say "building $WEB"
docker build -q -f deploy/Dockerfile --build-arg SITE_URL="$SITE_URL" --build-arg BUILD_SHA="$WEB" -t "tarifas:$WEB" .
# Payments: with a new key, or a new address, Stripe is told where to send word of them, and gives us the secret for it. If that fails the game goes online without.
STRIPE=$(sed -n 's/^STRIPE_SECRET_KEY=//p' "$SRV/env")
MADE=$(printf '%s %s' "$STRIPE" "$SITE_URL" | sha256sum | cut -c1-16)
if [ -n "$STRIPE" ] && [ "$MADE" != "$(cat "$SRV/stripe" 2> /dev/null)" ]; then
  if HOOK=$(docker run --rm --env-file "$SRV/env" "tarifas:$WEB" node tools/stripe.mjs | grep -m1 "^whsec_"); then
    sed -i -e '/^STRIPE_WEBHOOK_SECRET=/d' -e '$a\' "$SRV/env" # and a last line that ends
    printf 'STRIPE_WEBHOOK_SECRET=%s\n' "$HOOK" >> "$SRV/env"
    echo "$MADE" > "$SRV/stripe"
    say "payments are on"
  else say "payments are off: Stripe did not accept the key"; fi
fi
docker image inspect "tarifas-city:$CITY" > /dev/null 2>&1 || docker tag "tarifas:$WEB" "tarifas-city:$CITY"
say "starting $WEB, city $CITY"
systemctl disable --now hello 2> /dev/null || true # it has port 80
docker compose --env-file "$SRV/env" -f deploy/compose.yaml up -d --wait --wait-timeout 180 --remove-orphans
docker compose --env-file "$SRV/env" -f deploy/compose.yaml exec -T caddy caddy reload --config /etc/caddy/Caddyfile
docker image prune -af --filter until=24h > /dev/null
docker builder prune -af --filter until=24h > /dev/null
say "online: $WEB"
