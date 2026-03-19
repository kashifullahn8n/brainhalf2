#!/bin/bash

# ==============================================================================
# Brain Half Staging Deployment Script
# This creates a separate isolated environment for testing before production
# ==============================================================================

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}>>> Starting Staging Environment Setup...${NC}"

# Variables
USER_HOME=$(eval echo ~$SUDO_USER)
if [ -z "$USER_HOME" ]; then
    USER_HOME=$(eval echo ~$USER)
fi

REPO_URL="https://github.com/kashifullah2/brainhalf.git"
PROD_DIR="$USER_HOME/testing/brainhalf"
STAGING_DIR="$USER_HOME/BrainHalf-Staging"
BACKEND_PORT=8001
SERVICE_NAME="brainhalf-staging"

# 1. Create/Update Staging Directory
echo -e "${YELLOW}1. Setting up Staging Directory...${NC}"
if [ ! -d "$STAGING_DIR" ]; then
    echo "Cloning latest code to $STAGING_DIR..."
    git clone "$REPO_URL" "$STAGING_DIR"
else
    echo "Staging directory exists. Pulling latest code..."
    cd "$STAGING_DIR"
    git pull
fi

# 2. Copy .env from Production
echo -e "${YELLOW}2. Copying environment variables from production...${NC}"
if [ -f "$PROD_DIR/backend/.env" ]; then
    cp "$PROD_DIR/backend/.env" "$STAGING_DIR/backend/.env"
else
    echo "Warning: Production .env not found. Ensure $STAGING_DIR/backend/.env is created."
fi

# 3. Setup Staging Backend
echo -e "${YELLOW}3. Setting up Staging Backend (Port $BACKEND_PORT)...${NC}"
cd "$STAGING_DIR/backend"
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install -r requirements.txt
pip install gunicorn uvicorn

WORKERS=$(( $(nproc) * 2 + 1 ))
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"

cat << EOF | sudo tee $SERVICE_FILE > /dev/null
[Unit]
Description=Brain Half Staging Backend
After=network.target postgresql.service pgbouncer.service

[Service]
Type=simple
User=${SUDO_USER:-$USER}
WorkingDirectory=$STAGING_DIR/backend
Environment="PATH=$STAGING_DIR/backend/venv/bin:/usr/local/bin:/usr/bin:/bin"
ExecStart=$STAGING_DIR/backend/venv/bin/gunicorn main:app \\
    --workers $WORKERS \\
    --worker-class uvicorn.workers.UvicornWorker \\
    --bind 127.0.0.1:$BACKEND_PORT \\
    --max-requests 100 \\
    --timeout 120 \\
    --access-logfile -
ExecReload=/bin/kill -s HUP \$MAINPID
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable ${SERVICE_NAME}
sudo systemctl restart ${SERVICE_NAME}
deactivate

# 4. Build Staging Frontend
echo -e "${YELLOW}4. Building Staging Frontend...${NC}"
cd "$STAGING_DIR/frontend"
npm install
export VITE_API_URL="/"
npm run build

# 5. Setup Staging Nginx
echo -e "${YELLOW}5. Configuring Nginx on Port 8080...${NC}"
NGINX_CONF="/etc/nginx/sites-available/${SERVICE_NAME}"

cat << EOF | sudo tee $NGINX_CONF > /dev/null
server {
    listen 8080;
    server_name _;

    client_max_body_size 100M;
    root $STAGING_DIR/frontend/dist;
    index index.html;

    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private auth;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml application/javascript;
    gzip_disable "MSIE [1-6]\.";

    # Cache static assets for 1 year
    location ~* \.(?:ico|css|js|gif|jpe?g|png|woff2?|eot|ttf|svg)$ {
        expires 1y;
        access_log off;
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files \$uri =404;
    }

    location / {
        try_files \$uri \$uri/ /index.html;
    }

    location ~ ^/(api/)?(chat|upload|ocr|extract|improve|signup|token|users|cv|download|contact|refine|redact|reset-password|forgot-password|convert-to-pdf)(/|$) {
        proxy_pass http://127.0.0.1:$BACKEND_PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        client_max_body_size 100M;
        proxy_read_timeout 300;
    }
    
    location /redact {
        proxy_pass http://127.0.0.1:$BACKEND_PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        client_max_body_size 50M;
    }
}
EOF

if [ ! -L /etc/nginx/sites-enabled/${SERVICE_NAME} ]; then
    sudo ln -s $NGINX_CONF /etc/nginx/sites-enabled/
fi

sudo nginx -t && sudo systemctl reload nginx

# 6. Permissions
sudo chown -R ${SUDO_USER:-$USER}:www-data $STAGING_DIR/frontend/dist

SERVER_IP=$(hostname -I | awk '{print $1}')
echo -e "${GREEN}====================================================${NC}"
echo -e "${GREEN}✓ Staging deployment complete!${NC}"
echo -e "You can test your new changes at: ${BLUE}http://$SERVER_IP:8080${NC}"
echo -e "Note: Ensure port 8080 is open in your AWS Security Group."
echo -e "${GREEN}====================================================${NC}"
