#!/bin/bash

# ==============================================================================
# Brain Half Nginx Cache & Gzip Automator
# Run this script to instantly apply PageSpeed Lighthouse optimizations to your
# live server without requiring a full code redeploy!
# ==============================================================================

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

NGINX_CONF="/etc/nginx/sites-available/brainhalf"

echo -e "${BLUE}>>> Starting Nginx Performance Patch...${NC}"

# Check if Nginx config exists
if [ ! -f "$NGINX_CONF" ]; then
    echo -e "${RED}Error: Nginx configuration not found at $NGINX_CONF${NC}"
    echo "This script must be run on your production Ubuntu server."
    exit 1
fi

# Check if already patched to avoid duplicate blocks
if grep -q "gzip on;" "$NGINX_CONF"; then
    echo -e "${YELLOW}Notice: Gzip is already enabled in your Nginx config. Skipping Gzip patch.${NC}"
else
    echo -e "${YELLOW}1. Injecting Gzip compression settings...${NC}"
    # Inject gzip rules right below client_max_body_size 100M;
    sudo sed -i '/client_max_body_size 100M;/a \
\n    # Gzip Compression\n    gzip on;\n    gzip_vary on;\n    gzip_min_length 1024;\n    gzip_proxied expired no-cache no-store private auth;\n    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml application/javascript;\n    gzip_disable "MSIE [1-6]\\.";' "$NGINX_CONF"
fi

if grep -q "expires 1y;" "$NGINX_CONF"; then
    echo -e "${YELLOW}Notice: Static caching blocks are already in your Nginx config. Skipping cache patch.${NC}"
else
    echo -e "${YELLOW}2. Injecting Static Asset Caching (Cache-Control: 1 Year)...${NC}"
    # Inject caching regex block right below index index.html index.htm;
    sudo sed -i '/index index.html index.htm;/a \
\n    # Cache static assets for 1 year\n    location ~* \\.(?:ico|css|js|gif|jpe?g|png|woff2?|eot|ttf|svg)$ {\n        expires 1y;\n        access_log off;\n        add_header Cache-Control "public, max-age=31536000, immutable";\n        try_files $uri =404;\n    }' "$NGINX_CONF"
fi

echo -e "${YELLOW}3. Validating Nginx configuration syntax...${NC}"
if sudo nginx -t; then
    echo -e "${YELLOW}4. Hot-Reloading Nginx with zero downtime...${NC}"
    sudo systemctl reload nginx
    echo -e "${GREEN}====================================================${NC}"
    echo -e "${GREEN}✓ Performance patch applied successfully!${NC}"
    echo -e "Your React app is now served with Gzip compression and long-term caching."
    echo -e "Wait 1 minute, clear your browser cache, and re-run PageSpeed Insights!"
    echo -e "${GREEN}====================================================${NC}"
else
    echo -e "${RED}Error: Nginx configuration failed syntax test. Configuration was not reloaded.${NC}"
    echo -e "Please recover your config by checking /etc/nginx/sites-available/brainhalf"
    exit 1
fi
