# Deploy to Hostinger VPS (Zero-Source-Code Manual Flow)

This deployment ensures **NO source code (no TypeScript, no React, no .git repo, no mobile code)** is ever placed on the server.

---

## 1. Server Setup (Hostinger VPS)
SSH into VPS as root:
```bash
# Allow ports
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw allow 1001
ufw --force enable

# Create directory
mkdir -p /opt/app
cd /opt/app
```

Create `/opt/app/.env.production` (see `.env.production.example` for details).

---

## 2. Local Packaging (On your Mac)
Run the automated packaging script from project root:
```bash
./scripts/build-prod.sh
```
This builds Docker images targeting `linux/amd64`, disables sourcemaps, and outputs:
- `release/images.tar.gz`
- `release/docker-compose.prod.yml`
- `release/Caddyfile`

---

## 3. Upload to VPS
From your Mac terminal:
```bash
scp -r release/* root@YOUR_VPS_IP:/opt/app/
```

---

## 4. Run on VPS
SSH into VPS:
```bash
cd /opt/app

# Load images
docker load < images.tar.gz

# Delete archive to save disk space
rm images.tar.gz

# Start services
docker compose -f docker-compose.prod.yml --env-file .env.production up -d
```

Check logs:
```bash
docker compose -f docker-compose.prod.yml logs -f backend
```

---

## 5. Updates in the Future (1-Command Workflow)
Whenever you make changes to your local code, simply run:
```bash
./scripts/deploy.sh
```
This single command:
1. Re-compiles backend and frontend for `linux/amd64` (zero sourcemaps, stripped).
2. Packages the images into `images.tar.gz`.
3. Prompts for your VPS root password and uploads the bundle directly to `/opt/app/`.
4. Optionally reloads the server automatically, or you can run this command on your server console whenever you want:
   ```bash
   cd /opt/app && docker load < images.tar.gz && rm images.tar.gz && docker compose -f docker-compose.prod.yml --env-file .env.production up -d
   ```
