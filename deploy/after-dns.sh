#!/usr/bin/env bash
# For the day of the move. Waits until samarthgurudhara.org no longer points to WordPress's hosting, then lets Caddy ask for
# the real certificate (see main-tls.caddy). Run on the server as root before the DNS record is changed:
#   nohup ./after-dns.sh > after-dns.log 2>&1 &        gives up after 24 hours
set -euo pipefail
OLD=145.79.211.163
TLS=/etc/caddy/main-tls.caddy
for _ in $(seq 1 5760); do
  now=$(dig +short +time=3 +tries=1 A samarthgurudhara.org @dilbert.ns.cloudflare.com 2>/dev/null | grep -E '^[0-9.]+$' || true)
  if [ -n "$now" ] && ! grep -qxF "$OLD" <<<"$now"; then
    echo "$(date -u +%FT%TZ) samarthgurudhara.org now points to: $now"
    cp "$TLS" "$TLS.before-dns"
    sed -i '/^[[:space:]]*tls internal$/d' "$TLS"
    caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile || { cp "$TLS.before-dns" "$TLS"; exit 1; }
    systemctl reload caddy
    echo "$(date -u +%FT%TZ) reloaded"
    exit 0
  fi
  sleep 15
done
echo "No DNS change in 24 hours"; exit 1
