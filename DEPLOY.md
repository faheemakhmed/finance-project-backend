# Finance Dashboard API - Deployment Guide

## Quick Deploy to Render (Free Tier)

### Prerequisites

- GitHub account with this repo pushed

### Step 1: Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up with GitHub

### Step 2: Create Web Service

1. Dashboard → New → Web Service
2. Connect your GitHub repo
3. Configure:
   - **Name**: `finance-dashboard-api`
   - **Branch**: `main` (or your default branch)
   - **Build Command**: `npm install && npx prisma generate && npm run build`
   - **Start Command**: `npm run start`
   - **Instance Type**: Free

### Step 3: Environment Variables

Add these in Render dashboard:

| Variable         | Value                                       |
| ---------------- | ------------------------------------------- |
| `DATABASE_URL`   | `file:./dev.db`                             |
| `JWT_SECRET`     | Generate a strong random string (64+ chars) |
| `JWT_EXPIRES_IN` | `24h`                                       |
| `PORT`           | `10000`                                     |
| `NODE_ENV`       | `production`                                |

### Step 4: Deploy

Click "Create Web Service" and wait for build to complete.

---

## Test Credentials (Pre-seeded)

| Role    | Email               | Password   |
| ------- | ------------------- | ---------- |
| ADMIN   | admin@example.com   | admin123   |
| ANALYST | analyst@example.com | analyst123 |
| VIEWER  | viewer@example.com  | viewer123  |

---

## API Endpoints

### Base URL

```
https://your-app-name.onrender.com
```

### Health Check

```bash
curl https://your-app.onrender.com/health
```

### Login (Get Token)

```bash
curl -X POST https://your-app.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### Interactive API Docs

Visit: `https://your-app.onrender.com/api-docs`

---

## Quick Test Commands

```bash
# 1. Login
TOKEN=$(curl -s -X POST https://your-app.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}' | jq -r '.data.token')

# 2. Get Dashboard
curl https://your-app.onrender.com/api/dashboard \
  -H "Authorization: Bearer $TOKEN"

# 3. Get Records
curl https://your-app.onrender.com/api/records \
  -H "Authorization: Bearer $TOKEN"
```

---

## Troubleshooting

### Build Fails

- Ensure `npm run build` works locally first
- Check that `package.json` has all dependencies

### Database Error

- Ensure `DATABASE_URL` is set to `file:./dev.db` (SQLite)
- On first deploy, Prisma will create the database file

### 502 Bad Gateway

- Check logs in Render dashboard
- Ensure PORT is set to `10000` (Render's default port)

### Cold Start

- Render free tier spins down after 15 min of inactivity
- First request after idle may take 30-60 seconds
- Subsequent requests are fast
