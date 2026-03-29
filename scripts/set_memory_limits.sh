#!/bin/bash
# =============================================================
# Memory Limits for Application Stack on t3.medium (4GB RAM)
#
# Budget:
#   OS + kernel:     ~400MB
#   Gunicorn:        ~1.5GB (3 workers × 512MB max)
#   Nginx:           ~100MB
#   Redis:            256MB
#   Spare / Swap:    ~1.7GB buffer
# =============================================================
set -euo pipefail

echo ">>> [1/4] Setting Gunicorn worker memory limits..."

# Create/update Gunicorn systemd override with memory limits
GUNICORN_OVERRIDE="/etc/systemd/system/gunicorn.service.d"
sudo mkdir -p "$GUNICORN_OVERRIDE"

cat << 'EOF' | sudo tee "$GUNICORN_OVERRIDE/memory-limits.conf"
[Service]
# Hard memory limit per Gunicorn master + all workers
MemoryMax=1600M
# Soft limit — logging starts when exceeded
MemoryHigh=1200M
# Auto-restart if OOM-killed
Restart=on-failure
RestartSec=5
EOF

echo ">>> [2/4] Configuring Gunicorn for memory-efficient workers..."

# Update gunicorn config with strict worker limits
GUNICORN_CONF="/home/ubuntu/brainhalf/gunicorn.conf.py"
if [ -f "$GUNICORN_CONF" ]; then
    echo "Updating existing gunicorn.conf.py..."
else
    echo "Creating gunicorn.conf.py..."
fi

cat << 'PYEOF' | sudo tee "$GUNICORN_CONF"
# Gunicorn Configuration — Memory-Optimized for t3.medium
import multiprocessing

# Workers: 2 is optimal for 2 vCPUs (t3.medium)
# More workers = more memory. Keep it tight.
workers = 2
worker_class = "uvicorn.workers.UvicornWorker"
bind = "0.0.0.0:8000"

# Memory Guard: restart workers after N requests to prevent leaks
max_requests = 1000
max_requests_jitter = 100

# Timeout: kill workers stuck on heavy AI/PDF tasks
timeout = 120
graceful_timeout = 30

# Preload app for shared memory (saves ~50MB per worker)
preload_app = True

# Limit request sizes (prevent memory bombs)
limit_request_line = 8190
limit_request_fields = 100
limit_request_field_size = 8190

# Logging
accesslog = "/var/log/gunicorn/access.log"
errorlog = "/var/log/gunicorn/error.log"
loglevel = "warning"
PYEOF

echo ">>> [3/4] Setting Redis memory limit..."

# Cap Redis at 256MB with LRU eviction
if [ -f /etc/redis/redis.conf ]; then
    sudo sed -i 's/^# maxmemory .*/maxmemory 256mb/' /etc/redis/redis.conf
    sudo sed -i 's/^maxmemory .*/maxmemory 256mb/' /etc/redis/redis.conf
    # Add if not present
    grep -q "^maxmemory " /etc/redis/redis.conf || echo "maxmemory 256mb" | sudo tee -a /etc/redis/redis.conf
    grep -q "^maxmemory-policy " /etc/redis/redis.conf || echo "maxmemory-policy allkeys-lru" | sudo tee -a /etc/redis/redis.conf
    sudo systemctl restart redis-server 2>/dev/null || sudo systemctl restart redis 2>/dev/null || true
    echo "✓ Redis capped at 256MB with LRU eviction"
else
    echo "⚠ Redis config not found — skipping"
fi

echo ">>> [4/4] Reloading systemd and restarting services..."
sudo systemctl daemon-reload

# Only restart gunicorn if it exists as a service
if systemctl is-active --quiet gunicorn 2>/dev/null; then
    sudo systemctl restart gunicorn
    echo "✓ Gunicorn restarted with memory limits"
else
    echo "⚠ Gunicorn service not found — apply limits manually"
fi

echo ""
echo "======================================================"
echo "✓ Memory Limits Applied"
echo ""
echo "  Gunicorn: 2 workers, max 1.6GB total, auto-recycle after 1000 req"
echo "  Redis:    256MB max, LRU eviction"
echo "  Nginx:    Managed by default (low memory)"
echo "======================================================"
