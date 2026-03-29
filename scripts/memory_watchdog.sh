#!/bin/bash
# =============================================================
# Memory Watchdog — Automated Cache Clearing & Zombie Reaping
#
# Run via cron every 5 minutes:
#   */5 * * * * /home/ubuntu/brainhalf/scripts/memory_watchdog.sh >> /var/log/memory_watchdog.log 2>&1
# =============================================================

LOG_PREFIX="[$(date '+%Y-%m-%d %H:%M:%S')]"
MEMORY_THRESHOLD=85   # Percent — trigger cleanup above this
SWAP_THRESHOLD=50     # Percent — trigger aggressive cleanup
GUNICORN_WORKER_MAX_MB=512  # Kill individual workers exceeding this

# ─── 1. Check Memory Pressure ───────────────────────────────
MEM_USED_PCT=$(free | awk '/Mem:/ {printf("%d", $3/$2 * 100)}')
SWAP_USED_PCT=$(free | awk '/Swap:/ {if($2>0) printf("%d", $3/$2 * 100); else print 0}')

echo "$LOG_PREFIX Memory: ${MEM_USED_PCT}% | Swap: ${SWAP_USED_PCT}%"

# ─── 2. Kill Zombie Processes ───────────────────────────────
ZOMBIES=$(ps aux | awk '$8 ~ /Z/ {print $2}')
if [ -n "$ZOMBIES" ]; then
    echo "$LOG_PREFIX Killing $(echo "$ZOMBIES" | wc -w) zombie processes"
    echo "$ZOMBIES" | xargs -r sudo kill -9 2>/dev/null || true
fi

# ─── 3. Kill Bloated Gunicorn Workers ───────────────────────
# Find individual gunicorn workers using more than the threshold
ps aux | grep '[g]unicorn.*worker' | while read -r line; do
    PID=$(echo "$line" | awk '{print $2}')
    RSS_KB=$(echo "$line" | awk '{print $6}')
    RSS_MB=$((RSS_KB / 1024))
    if [ "$RSS_MB" -gt "$GUNICORN_WORKER_MAX_MB" ]; then
        echo "$LOG_PREFIX Killing bloated gunicorn worker PID=$PID (${RSS_MB}MB > ${GUNICORN_WORKER_MAX_MB}MB limit)"
        sudo kill -TERM "$PID" 2>/dev/null || true
        # Gunicorn master will auto-spawn a fresh worker
    fi
done

# ─── 4. Clear Caches if Memory is High ──────────────────────
if [ "$MEM_USED_PCT" -gt "$MEMORY_THRESHOLD" ]; then
    echo "$LOG_PREFIX ⚠ Memory at ${MEM_USED_PCT}% — clearing caches"

    # Clear Linux page cache, dentries, inodes
    sync
    echo 3 | sudo tee /proc/sys/vm/drop_caches > /dev/null

    # Clear systemd journal logs older than 2 days
    sudo journalctl --vacuum-time=2d --quiet 2>/dev/null || true

    # Clear old temporary files
    sudo find /tmp -type f -atime +1 -delete 2>/dev/null || true

    # Clear Python __pycache__
    find /home/ubuntu/brainhalf/backend -name "__pycache__" -type d -exec rm -rf {} + 2>/dev/null || true

    echo "$LOG_PREFIX ✓ Cache cleared. New memory: $(free | awk '/Mem:/ {printf("%d", $3/$2 * 100)}')%"
fi

# ─── 5. Aggressive Cleanup if Swap is Saturated ─────────────
if [ "$SWAP_USED_PCT" -gt "$SWAP_THRESHOLD" ]; then
    echo "$LOG_PREFIX 🔴 Swap at ${SWAP_USED_PCT}% — aggressive cleanup"

    # Gracefully reload Gunicorn to reclaim all worker memory
    GUNICORN_PID=$(pgrep -f 'gunicorn.*master' | head -1)
    if [ -n "$GUNICORN_PID" ]; then
        echo "$LOG_PREFIX Graceful Gunicorn reload (HUP) to reclaim memory"
        sudo kill -HUP "$GUNICORN_PID" 2>/dev/null || true
    fi

    # Clear swap (requires enough free RAM to absorb)
    FREE_RAM_MB=$(free -m | awk '/Mem:/ {print $7}')
    SWAP_USED_MB=$(free -m | awk '/Swap:/ {print $3}')
    if [ "$FREE_RAM_MB" -gt "$SWAP_USED_MB" ]; then
        echo "$LOG_PREFIX Clearing swap (${SWAP_USED_MB}MB) — enough free RAM (${FREE_RAM_MB}MB)"
        sudo swapoff -a && sudo swapon -a
    fi
fi

# ─── 6. Log final state ─────────────────────────────────────
echo "$LOG_PREFIX Final: Memory $(free | awk '/Mem:/ {printf("%d", $3/$2 * 100)}')% | Swap $(free | awk '/Swap:/ {if($2>0) printf("%d", $3/$2 * 100); else print 0}')%"
