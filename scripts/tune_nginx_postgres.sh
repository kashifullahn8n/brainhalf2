#!/bin/bash
# =============================================================
# Nginx + PostgreSQL Performance Tuning for t3.medium (4GB RAM)
#
# Run on EC2:
#   sudo bash scripts/tune_nginx_postgres.sh
# =============================================================
set -euo pipefail

echo "╔══════════════════════════════════════════════════╗"
echo "║  Nginx + PostgreSQL Tuning for t3.medium         ║"
echo "╚══════════════════════════════════════════════════╝"

# ═══════════════════════════════════════════════════════
# PHASE 1: Nginx Global Tuning
# ═══════════════════════════════════════════════════════
echo ""
echo "━━━ Phase 1: Nginx Global Config ━━━"

NGINX_CONF="/etc/nginx/nginx.conf"

if [ ! -f "$NGINX_CONF" ]; then
    echo "⚠ Nginx config not found at $NGINX_CONF"
else
    # Backup original
    sudo cp "$NGINX_CONF" "${NGINX_CONF}.backup.$(date +%Y%m%d)"

    cat << 'NGINXEOF' | sudo tee "$NGINX_CONF"
# Nginx — Optimized for t3.medium (2 vCPU, 4GB RAM)
user www-data;

# auto = match vCPUs (2 for t3.medium)
worker_processes auto;

# File descriptor limit per worker
worker_rlimit_nofile 4096;

pid /run/nginx.pid;
include /etc/nginx/modules-enabled/*.conf;

events {
    # Max simultaneous connections per worker
    # 2 workers × 1024 = 2048 max concurrent connections
    worker_connections 1024;

    # Accept multiple connections at once (reduces context switching)
    multi_accept on;

    # epoll is most efficient on Linux
    use epoll;
}

http {
    # ─── Basic Settings ───────────────────────────────
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    types_hash_max_size 2048;
    server_tokens off;

    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # ─── Logging (reduce I/O) ─────────────────────────
    access_log /var/log/nginx/access.log combined buffer=16k flush=5s;
    error_log /var/log/nginx/error.log warn;

    # ─── Connection Reuse ─────────────────────────────
    keepalive_timeout 30s;
    keepalive_requests 100;

    # ─── Rate Limiting (anti-abuse) ───────────────────
    # 10 requests/sec per IP for API, burst of 20
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

    # ─── File Upload Limits ───────────────────────────
    client_max_body_size 100M;
    client_body_buffer_size 256k;

    # ─── Proxy Cache (optional) ───────────────────────
    # proxy_cache_path /tmp/nginx_cache levels=1:2 keys_zone=api_cache:10m max_size=100m inactive=10m;

    # ─── SSL Session Cache ────────────────────────────
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # ─── Include Site Configs ─────────────────────────
    include /etc/nginx/conf.d/*.conf;
    include /etc/nginx/sites-enabled/*;
}
NGINXEOF

    echo "✓ Nginx global config written"
fi

# Copy optimized site config
echo ""
echo "━━━ Phase 1b: Site Config ━━━"
if [ -f /home/ubuntu/brainhalf/nginx_brainhalf.conf ]; then
    sudo cp /home/ubuntu/brainhalf/nginx_brainhalf.conf /etc/nginx/sites-available/brainhalf
    sudo ln -sf /etc/nginx/sites-available/brainhalf /etc/nginx/sites-enabled/brainhalf
    sudo rm -f /etc/nginx/sites-enabled/default 2>/dev/null || true
    echo "✓ Site config installed"
fi

# Test and reload
sudo nginx -t && sudo systemctl reload nginx
echo "✓ Nginx reloaded successfully"

# ═══════════════════════════════════════════════════════
# PHASE 2: PostgreSQL Tuning
# ═══════════════════════════════════════════════════════
echo ""
echo "━━━ Phase 2: PostgreSQL Tuning ━━━"

# Find PostgreSQL config
PG_CONF=$(find /etc/postgresql -name "postgresql.conf" 2>/dev/null | head -1)
if [ -z "$PG_CONF" ]; then
    echo "⚠ PostgreSQL config not found — skipping"
else
    echo "Found config at: $PG_CONF"
    sudo cp "$PG_CONF" "${PG_CONF}.backup.$(date +%Y%m%d)"

    # ─── Memory Budget for PostgreSQL ───────────────────
    # Total RAM: 4GB
    # Available for Postgres: ~768MB (after Gunicorn, Redis, OS)
    #
    # shared_buffers:    256MB (25% of PG budget — cached table data)
    # effective_cache:   512MB (OS page cache PG can rely on)
    # work_mem:           8MB  (per-query sort/hash memory)
    # maintenance_work:  64MB  (VACUUM, CREATE INDEX)

    cat << 'PGEOF' | sudo tee -a "$PG_CONF"

# ─── Brainhalf Performance Tuning (t3.medium, 4GB RAM) ───
# Applied: $(date)

# Memory
shared_buffers = 256MB
effective_cache_size = 512MB
work_mem = 8MB
maintenance_work_mem = 64MB

# Connections (keep low — each uses ~5-10MB)
max_connections = 30

# WAL / Write Performance
wal_buffers = 16MB
checkpoint_completion_target = 0.9
max_wal_size = 256MB
min_wal_size = 64MB

# Query Planner
random_page_cost = 1.1
effective_io_concurrency = 200
default_statistics_target = 100

# Logging (catch slow queries)
log_min_duration_statement = 1000
log_checkpoints = on
log_connections = off
log_disconnections = off
log_lock_waits = on

# Autovacuum (prevent table bloat)
autovacuum_max_workers = 2
autovacuum_naptime = 60
autovacuum_vacuum_threshold = 50
autovacuum_analyze_threshold = 50
PGEOF

    echo "✓ PostgreSQL tuning applied"

    # Restart PostgreSQL to apply shared_buffers change
    sudo systemctl restart postgresql
    echo "✓ PostgreSQL restarted"
fi

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║  ✓ Nginx + PostgreSQL Tuning Complete            ║"
echo "║                                                  ║"
echo "║  Nginx:                                          ║"
echo "║    • 2 workers × 1024 connections (2048 max)     ║"
echo "║    • Keepalive: 30s, upstream pool: 4 conns      ║"
echo "║    • Gzip: level 4, response buffering on        ║"
echo "║    • Rate limit: 10 req/sec per IP               ║"
echo "║                                                  ║"
echo "║  PostgreSQL:                                     ║"
echo "║    • shared_buffers: 256MB                       ║"
echo "║    • effective_cache: 512MB                      ║"
echo "║    • work_mem: 8MB per query                     ║"
echo "║    • max_connections: 30                          ║"
echo "║    • Slow query log: > 1000ms                    ║"
echo "╚══════════════════════════════════════════════════╝"
