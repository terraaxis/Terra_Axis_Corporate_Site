# Terra Axis Group — Deployment Guide

## Environment Variables
Configure the variables listed in `.env.example` in your hosting platform before going live. Never commit `.env` or secret API keys.

- `EMAIL_PROVIDER`: `resend` (recommended) or `smtp`
- `RESEND_API_KEY`: API key from Resend
- `EMAIL_FROM`: Sender address on your verified corporate domain with SPF, DKIM and DMARC DNS records configured
- `ENQUIRY_RECIPIENT`: Internal destination mailbox (`victory@terraaaxisgroup.com` by default)
- `SITE_URL`: Canonical public HTTPS URL (used for `sitemap.xml`, `robots.txt` and Open Graph tags)
- `ALLOWED_ORIGINS`: Comma-separated allowed CORS origins

> **Email deliverability note:** For Resend, verify your corporate sending domain and add SPF, DKIM and DMARC DNS records. If you instead choose Gmail SMTP, an App Password is required; note Gmail daily sending limits and lower deliverability compared to a verified domain provider.

## 1. Google Cloud Run
```bash
gcloud run deploy terra-axis-web \
  --source . \
  --region me-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,EMAIL_PROVIDER=resend,ENQUIRY_RECIPIENT=victory@terraaaxisgroup.com
```
Set `RESEND_API_KEY`, `EMAIL_FROM` and `SITE_URL` as secrets/env vars in Cloud Run.

## 2. Docker on Linux VPS (e.g., Hostinger)
```bash
cp .env.example .env
# Edit .env with live production values
docker compose up --build -d
```
Use the included `nginx.conf` (or Caddy/Certbot) for HTTPS termination and domain forwarding.

## 3. Generic Node.js Hosting
```bash
npm install
npm run build
npm start
```
The Express server serves compiled static assets from `dist/`, injects route metadata into `index.html`, and handles `/api/*` endpoints on `PORT` (default `8080`).

> **Idempotency note:** Single-instance deployments use an in-memory TTL cache. Multi-instance deployments should swap this for a shared store such as Redis.
