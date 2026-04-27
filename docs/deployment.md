# Deployment Guide

## Local

```bash
npm ci
npm start
```

Open `http://localhost:3000`.

## Docker

```bash
docker build -t ballotguide .
docker run --rm -p 3000:3000 --env-file .env ballotguide
```

## Production checklist

- Serve behind HTTPS.
- Set `NODE_ENV=production`.
- Set `ALLOWED_ORIGIN` to the production origin.
- Put secrets in the platform secret manager, not in source control.
- Restrict Google API keys.
- Add a reverse proxy with gzip or brotli compression.
- Configure monitoring for 4xx, 5xx, p95 latency, and upstream Google errors.
- Review PWA cache invalidation after research updates.
- Publish a privacy notice for analytics and optional address lookup.
