#!/bin/bash
# Cleanup script for Brain Half unused files
echo "Deleting unused testing scripts..."
rm -f /home/kashifullah/brainhalf/test-browser.js
rm -f /home/kashifullah/brainhalf/test-www.js

echo "Deleting legacy deployment documentation..."
rm -f /home/kashifullah/brainhalf/DEPLOYMENT_FIX.md

echo "Deleting unused Vite SVG boilerplate..."
rm -f /home/kashifullah/brainhalf/frontend/public/vite.svg

echo "Done! Unnecessary files have been removed."
