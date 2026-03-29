#!/bin/bash
# =============================================================
# Swap File Setup for t3.medium (4GB RAM)
# Creates a 2GB swap file on the EBS root volume
# =============================================================
set -euo pipefail

SWAP_SIZE="2G"
SWAP_FILE="/swapfile"

echo ">>> [1/5] Checking existing swap..."
if swapon --show | grep -q "$SWAP_FILE"; then
    echo "✓ Swap already active at $SWAP_FILE"
    swapon --show
    exit 0
fi

echo ">>> [2/5] Creating ${SWAP_SIZE} swap file..."
sudo fallocate -l "$SWAP_SIZE" "$SWAP_FILE"

echo ">>> [3/5] Setting permissions and formatting..."
sudo chmod 600 "$SWAP_FILE"
sudo mkswap "$SWAP_FILE"

echo ">>> [4/5] Activating swap..."
sudo swapon "$SWAP_FILE"

echo ">>> [5/5] Making persistent across reboots..."
# Only add to fstab if not already there
if ! grep -q "$SWAP_FILE" /etc/fstab; then
    echo "$SWAP_FILE none swap sw 0 0" | sudo tee -a /etc/fstab
fi

# Tune swappiness: 10 = only use swap under real pressure (good for web servers)
sudo sysctl vm.swappiness=10
echo "vm.swappiness=10" | sudo tee -a /etc/sysctl.conf

# Tune vfs_cache_pressure: favor keeping inode/dentry caches longer
sudo sysctl vm.vfs_cache_pressure=50
echo "vm.vfs_cache_pressure=50" | sudo tee -a /etc/sysctl.conf

echo ""
echo "======================================================"
echo "✓ Swap Setup Complete"
echo "======================================================"
free -h
swapon --show
