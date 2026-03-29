#!/bin/bash
# =============================================================
# Master EC2 Optimization Script
# Run this once after SSH is accessible:
#   scp -i brainhalf.pem -r scripts/ ubuntu@<EC2_IP>:/home/ubuntu/brainhalf/scripts/
#   ssh -i brainhalf.pem ubuntu@<EC2_IP> "cd /home/ubuntu/brainhalf && bash scripts/deploy_optimizations.sh"
# =============================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "╔══════════════════════════════════════════════════╗"
echo "║  EC2 t3.medium Optimization Suite                ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# 1. Setup Swap
echo "━━━ Phase 1: Swap File ━━━"
bash "$SCRIPT_DIR/setup_swap.sh"
echo ""

# 2. Set Memory Limits
echo "━━━ Phase 2: Memory Limits ━━━"
bash "$SCRIPT_DIR/set_memory_limits.sh"
echo ""

# 3. Install Memory Watchdog Cron
echo "━━━ Phase 3: Memory Watchdog Cron ━━━"
chmod +x "$SCRIPT_DIR/memory_watchdog.sh"

# Create log directory
sudo mkdir -p /var/log
sudo touch /var/log/memory_watchdog.log
sudo chown ubuntu:ubuntu /var/log/memory_watchdog.log

# Install cron job (every 5 minutes)
CRON_LINE="*/5 * * * * $SCRIPT_DIR/memory_watchdog.sh >> /var/log/memory_watchdog.log 2>&1"
(crontab -l 2>/dev/null | grep -v "memory_watchdog" ; echo "$CRON_LINE") | crontab -
echo "✓ Watchdog cron installed (every 5 min)"
echo ""

# 4. Logrotate for watchdog log
cat << 'EOF' | sudo tee /etc/logrotate.d/memory_watchdog
/var/log/memory_watchdog.log {
    daily
    rotate 7
    compress
    missingok
    notifempty
}
EOF
echo "✓ Logrotate configured (7 days retention)"

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║  ✓ All Optimizations Applied                     ║"
echo "║                                                  ║"
echo "║  • 2GB Swap active (swappiness=10)               ║"
echo "║  • Gunicorn: 2 workers, 1.6GB cap, auto-recycle  ║"
echo "║  • Redis: 256MB cap, LRU eviction                ║"
echo "║  • Watchdog: every 5m, kills zombies + bloat      ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""
free -h
