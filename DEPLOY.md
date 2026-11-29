# Deploy to Hostinger VPS (KVM 2)

## 1. VPS & domain
1. Buy Hostinger **VPS KVM 2**, OS template: **Ubuntu 24.04 with Docker**.
2. In your domain DNS add two **A records** pointing to the VPS IP:
   - `yourdomain.com` → VPS_IP
   - `api.yourdomain.com` → VPS_IP

## 2. Firewall (SSH into VPS as root)
```
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw enable
```

## 3. Get the code
```
git clone <your-repo-url> /opt/app && cd /opt/app
cp .env.production.example .env.production
nano .env.production      # set domains + strong secrets
```
Generate a JWT secret: `openssl rand -hex 48`

## 4. Start
```
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
docker compose -f docker-compose.prod.yml logs -f backend
```
Migrations run automatically on backend start. HTTPS certificates are issued automatically by Caddy (DNS must already point to the VPS).

Visit `https://yourdomain.com`.

## 5. Update later
```
git pull
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

## 6. Backup (daily cron)
```
crontab -e
0 3 * * * docker compose -f /opt/app/docker-compose.prod.yml exec -T postgres pg_dump -U gameuser gaming_platform | gzip > /root/backup-$(date +\%F).sql.gz
```
Also download backups off the server occasionally.

## 7. Mobile apps
Set the API URL in `agency-mobile` and `user-mobile` to `https://api.yourdomain.com`, then rebuild the APKs.

## Notes
- Postgres/Adminer are NOT exposed in production. For DB access use: `docker compose -f docker-compose.prod.yml exec postgres psql -U gameuser gaming_platform`.
- Backend CORS currently allows all origins (`app.enableCors()` in `backend/src/main.ts`). Consider restricting to your domain.
- Never commit `.env.production`.
