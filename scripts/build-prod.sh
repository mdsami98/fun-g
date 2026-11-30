#!/usr/bin/env bash
set -e

# Move to project root
cd "$(dirname "$0")/.."
PROJECT_ROOT="$(pwd)"

echo "=========================================================="
echo " Building Production Docker Images (Zero-Source-Code)    "
echo " Platform: linux/amd64 (Hostinger VPS)                   "
echo "=========================================================="

# 1. Clean and recreate release directory
RELEASE_DIR="$PROJECT_ROOT/release"
rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR"

# 2. Build backend image (platform: linux/amd64)
echo ""
echo "--> [1/4] Building Backend Image (linux/amd64)..."
docker build \
  --platform linux/amd64 \
  -t aviator-backend:prod \
  -f "$PROJECT_ROOT/backend/Dockerfile" \
  "$PROJECT_ROOT/backend"

# 3. Build frontend image (platform: linux/amd64)
echo ""
echo "--> [2/4] Building Frontend Image (linux/amd64)..."
docker build \
  --platform linux/amd64 \
  -t aviator-frontend:prod \
  -f "$PROJECT_ROOT/frontend/Dockerfile.prod" \
  "$PROJECT_ROOT/frontend"

# 4. Save and compress Docker images
echo ""
echo "--> [3/4] Packaging images to $RELEASE_DIR/images.tar.gz..."
docker save aviator-backend:prod aviator-frontend:prod | gzip > "$RELEASE_DIR/images.tar.gz"

# 5. Copy deployment configuration files
echo ""
echo "--> [4/4] Copying deployment manifests..."
cp "$PROJECT_ROOT/docker-compose.prod.yml" "$RELEASE_DIR/"
cp "$PROJECT_ROOT/Caddyfile" "$RELEASE_DIR/"

echo ""
echo "=========================================================="
echo " BUILD SUCCESSFUL! Release bundle created in:            "
echo " $RELEASE_DIR"
echo "=========================================================="
echo ""
echo "Files ready to deploy:"
ls -lh "$RELEASE_DIR"
echo ""
echo "Next step: Run the following command from your Mac terminal:"
echo "----------------------------------------------------------"
echo "scp -r release/* root@YOUR_VPS_IP:/opt/app/"
echo "----------------------------------------------------------"
echo ""
