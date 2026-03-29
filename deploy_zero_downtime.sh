#!/bin/bash

# ==============================================================================
# Brain Half Zero-Downtime Production Deployment
# ==============================================================================

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}>>> Starting Zero-Downtime Deploy...${NC}"

# Variables
APP_DIR=$(pwd)
TEMP_DIR="$APP_DIR-new-deploy"
BACKEND_DIR="$APP_DIR/backend"

# 1. Prepare New Directory structure
echo -e "${YELLOW}1. Preparing temporary deployment structure for isolated frontend building...${NC}"
if [ -d "$TEMP_DIR" ]; then rm -rf "$TEMP_DIR"; fi

# We copy the entire directory EXCEPT the venv to save time
mkdir -p "$TEMP_DIR"
cp -r "$APP_DIR/." "$TEMP_DIR/"
rm -rf "$TEMP_DIR/backend/venv"

echo -e "${YELLOW}2. Pulling latest code into temporary directory...${NC}"
cd "$TEMP_DIR"
git pull origin main || {
    echo -e "${YELLOW}Warning: Pull failed. Assuming local code changes intend to be deployed.${NC}"
}

# 3. Build Frontend isolated
echo -e "${YELLOW}3. Building the React frontend (isolated so production traffic continues)...${NC}"
cd "$TEMP_DIR/frontend"
npm install --legacy-peer-deps || { echo -e "${RED}Error: npm install failed.${NC}"; exit 1; }
npm run build && node prerender.js || { echo -e "${RED}Error: npm build or prerender failed.${NC}"; exit 1; }

echo -e "${YELLOW}4. Moving new frontend build into production...${NC}"
# The magic of zero-downtime: 
# We only swap the frontend dist folder and pull the latest code in the actual prod dir
TIMESTAMP=$(date +%Y%m%d%H%M%S)

# Step A: Update the actual production directory frontend using the temporary build
cd "$APP_DIR"
git pull origin main || true # Pull the code naturally

# Replace frontend dist safely (Atomic Swap)
rm -rf "${APP_DIR}/frontend/dist_backup"
# Copy new build to a temporary name in the same directory for an atomic move
cp -r "${TEMP_DIR}/frontend/dist" "${APP_DIR}/frontend/dist_new"
# Move old dist to backup
mv "${APP_DIR}/frontend/dist" "${APP_DIR}/frontend/dist_backup"
# Instantly swap new dist into place (Atomic)
mv "${APP_DIR}/frontend/dist_new" "${APP_DIR}/frontend/dist"

# Cleanup Temp
rm -rf "$TEMP_DIR"

# 5. Update Backend Dependencies
echo -e "${YELLOW}5. Updating Backend API dependencies (Fast & Hot)...${NC}"
cd "$BACKEND_DIR"
source venv/bin/activate
pip install -r requirements.txt
deactivate

# 6. Reload Backend Service (Zero downtime worker restart)
echo -e "${YELLOW}6. Hot-reloading backend API...${NC}"
sudo systemctl reload brainhalf-backend

# 7. Reload Nginx (Zero downtime config reload)
echo -e "${YELLOW}7. Reloading Nginx...${NC}"
sudo nginx -t && sudo systemctl reload nginx

echo -e "${GREEN}====================================================${NC}"
echo -e "${GREEN}✓ Zero-Downtime Deployment complete!${NC}"
echo -e "Your previous frontend is backed up at: ${BLUE}${APP_DIR}/frontend/dist_backup${NC}"
echo -e "${GREEN}====================================================${NC}"
