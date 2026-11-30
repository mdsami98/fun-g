#!/usr/bin/env bash
set -e

# Move to project root
cd "$(dirname "$0")/.."
PROJECT_ROOT="$(pwd)"

SERVER_IP="${1:-187.127.186.78}"
SERVER_USER="root"
SERVER_DIR="/opt/app"

echo "=========================================================="
echo " Starting Zero-Source-Code Deployment                    "
echo " Target VPS: $SERVER_USER@$SERVER_IP:$SERVER_DIR         "
echo "=========================================================="

# 1. Clean release directory
RELEASE_DIR="$PROJECT_ROOT/release"
rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR"

# 2. Build Backend Docker Image (platform: linux/amd64)
echo ""
echo "--> [1/4] Compiling Backend for linux/amd64 (No sourcemaps)..."
docker build \
  --platform linux/amd64 \
  -t aviator-backend:prod \
  -f "$PROJECT_ROOT/backend/Dockerfile" \
  "$PROJECT_ROOT/backend"

# 3. Build Frontend Docker Image (platform: linux/amd64)
echo ""
echo "--> [2/4] Compiling Frontend for linux/amd64..."
docker build \
  --platform linux/amd64 \
  -t aviator-frontend:prod \
  -f "$PROJECT_ROOT/frontend/Dockerfile.prod" \
  "$PROJECT_ROOT/frontend"

# 4. Save and compress Docker images
echo ""
echo "--> [3/4] Exporting images to $RELEASE_DIR/images.tar.gz..."
docker save aviator-backend:prod aviator-frontend:prod | gzip > "$RELEASE_DIR/images.tar.gz"

# 5. Copy manifest files
cp "$PROJECT_ROOT/docker-compose.prod.yml" "$RELEASE_DIR/"
cp "$PROJECT_ROOT/Caddyfile" "$RELEASE_DIR/"

# 6. Upload bundle to server via SCP
echo ""
echo "--> [4/4] Uploading build bundle to $SERVER_IP (Enter server password when prompted)..."
scp -r "$RELEASE_DIR/images.tar.gz" "$RELEASE_DIR/docker-compose.prod.yml" "$RELEASE_DIR/Caddyfile" "$SERVER_USER@$SERVER_IP:$SERVER_DIR/"

echo ""
echo "=========================================================="
echo " UPLOAD COMPLETE! Zero source code placed on server.     "
echo "=========================================================="
echo ""
echo "Now you have two options to restart the server:"
echo ""
echo "OPTION A (From your server web console):"
echo "Run this command on your server:"
echo "----------------------------------------------------------"
echo "cd /opt/app && docker load < images.tar.gz && rm images.tar.gz && docker compose -f docker-compose.prod.yml --env-file .env.production up -d"
echo "----------------------------------------------------------"
echo ""

read -p "Would you like this script to execute the restart on the server for you now? (y/N): " choice
case "$choice" in
  y|Y )
    echo ""
    echo "--> Restarting services on server (Enter password if prompted)..."
    ssh "$SERVER_USER@$SERVER_IP" "cd $SERVER_DIR && docker load < images.tar.gz && rm images.tar.gz && docker compose -f docker-compose.prod.yml --env-file .env.production up -d"
    echo ""
    echo "Deployment & Restart successfully finished!"
    ;;
  * )
    echo "Skipped remote restart. You can restart manually from your server console anytime!"
    ;;
esac

echo ""
echo "Done!"
