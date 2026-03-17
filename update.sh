#!/bin/bash

# ==============================================================================
# Brain Half Update Script
# ==============================================================================

# Color codes for better output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}>>> Starting update for Brain Half...${NC}"

# Check for run.sh
if [ ! -f "./run.sh" ]; then
    echo -e "${RED}❌ run.sh not found in the current directory!${NC}"
    exit 1
fi

# Make sure run.sh is executable
chmod +x ./run.sh

# Run the update
./run.sh --update

# Final success message if run.sh succeeded
if [ $? -eq 0 ]; then
    echo -e "${BLUE}>>> Running database migrations...${NC}"
    cd backend && source venv/bin/activate && python3 migrate_db.py && deactivate && cd ..
    echo -e "${GREEN}✓ Update and migration process finished successfully!${NC}"
else
    echo -e "${RED}❌ Update process encountered errors. Please check the logs above.${NC}"
fi
