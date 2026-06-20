# Production Deployment Guide: AI Resume Studio

This document maps out the enterprise deployment workflow for **AI Resume Studio**, ensuring maximum performance, cost efficiency, and high scalability.

---

## 1. Cloud Infrastructure Selection

The application is deployed across a fully modular, geographically replicated serverless infrastructure:

```
               [ User Traffic (Globally Dispersed) ]
                                |
                                v
                [ Vercel Edge CDN Router / DNS ]
                (SSL offloading, static site cache)
                                |
      +-------------------------+-------------------------+
      |                                                   |
      v                                                   v
[ Next.js Server App ]                         [ Supabase Analytics & DB ]
(Vercel Serverless / Cloud Run)                (Managed PostgreSQL Cluster)
- Port 3000 mapping                            - Persistent Write-Ahead Logs
- Next.js 15 optimization                      - Multi-region reading replicas
- Zero-downtime rolling builds                 - Storage Buckets (PFD, Avatars)
```

---

## 2. Server Deployment: Running on Cloud Run

For platforms like Google Cloud Run or Dockerized services, define a secure, multi-stage production build structure:

```dockerfile
# Dockerfile - Production Multi-Step Configuration
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./

FROM base AS dependencies
RUN npm ci

FROM dependencies AS builder
COPY . .
ENV NODE_ENV=production
RUN npm run build

FROM base AS runner
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
ENV PORT=3000
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 3. Environment Variables Configuration

Set these core configurations securely in your production dashboard secrets manager:

| Secret Key | Description | Scope / Access Level |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection pool string | Next.js Server Layer |
| `NEXT_PUBLIC_SUPABASE_URL` | Public API gateway for database clients | Client & Server Layer |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anonymous DB request security token | Client & Server Layer |
| `SUPABASE_SERVICE_ROLE_KEY` | Admin backend DB manager bypass token | Next.js API Routes Only |
| `GEMINI_API_KEY` | Google Gemini cognitive processing key | Next.js Server Layer |
| `STRIPE_SECRET_KEY` | Payment portal webhook validation client | Next.js API Webhooks |
| `NEXTAUTH_SECRET` | Authentication encryption seed indicator | Next.js Server Session |

---

## 4. Performance Optimization Checklist

*   **Static Assets Cache**: Ensure built portfolios employ aggressive Edge cache headers (`Cache-Control: public, max-age=31536000, immutable`).
*   **Database Pools**: Route Next.js API connectors through Supabase connection pool routers (`Pooler` ports) to avoid exhausting database connection limits during traffic spikes.
*   **Security Auditing**: Apply SSL requirements to force HTTPS universally. Set up tight CORS policy headers to deny third-party applications from scraping raw portfolio endpoints.
