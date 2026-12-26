# XAPIC Deployment Guide — Render (Backend) + Vercel (Frontend)

This repository is structured so you can deploy the **Backend API on Render** and the **Frontend Storefront on Vercel** cleanly from the same GitHub repository (or by uploading the `backend/` folder separately).

---

## Project Structure

- **Frontend (Vercel)** — Repository root (`index.html`, `src/`, `public/`, `vite.config.ts`, `vercel.json`)
- **Backend (Render)** — Standalone `/backend/` directory (`backend/index.ts`, `backend/package.json`, `backend/auth.ts`, `backend/db.ts`, `backend/models.ts`, `render.yaml`)

---

## Step 1: Deploy Backend on Render

1. Push this repository to GitHub.
2. Go to [Render Dashboard](https://dashboard.render.com) → **New +** → **Web Service** → select your GitHub repo.
3. Configure these settings (or click **New + → Blueprint** to auto-read `render.yaml`):
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add **Environment Variables** in Render:
   - `MONGODB_URI` — Your MongoDB Atlas connection string
   - `FRONTEND_URL` — Your Vercel URL once deployed (e.g. `https://xapic.vercel.app`)
   - `ADMIN_PASSWORD` — Strong password for the `admin` Operations Hub login
   - `SESSION_SECRET` — Random 32+ character string for signing admin/user session tokens
   - *(Optional)* `CORS_ORIGINS` — Comma-separated extra domains (e.g. custom domain `https://www.xapic.in`)
5. Deploy and copy your live Render backend URL (for example: `https://xapic-backend.onrender.com`).
6. Verify it is live by visiting `https://xapic-backend.onrender.com/api/health`.

---

## Step 2: Deploy Frontend on Vercel

1. Go to [Vercel Dashboard](https://vercel.com/new) → import the same GitHub repo.
2. Configure these settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `./` (leave as root)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variable** in Vercel:
   - `VITE_API_URL` = `https://xapic-backend.onrender.com` *(your Render URL, no trailing slash)*
4. Click **Deploy**.
5. Copy your live Vercel URL (for example: `https://xapic.vercel.app`), go back to **Render → Environment**, set `FRONTEND_URL` to that exact Vercel URL, and save to redeploy CORS settings.

---

## Notes

- **First-Time Admin Login:** If `ADMIN_PASSWORD` is set in Render, sign in with username `admin` and that password. If not set yet, open the Admin login dialog to set your initial admin password once.
- **Standalone Backend Repo (Optional):** You can also copy just the `/backend` folder into its own separate GitHub repository — it has its own `package.json`, `tsconfig.json`, `.env.example`, and zero imports outside `/backend`.
