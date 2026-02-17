# Deployment Guide — Agentic AI Learning Module

## Architecture Overview

```
┌──────────────────────┐       ┌─────────────────────────┐
│   GitHub Pages       │       │  Cloudflare Worker      │
│   (Static Frontend)  │──────▶│  (API Proxy)            │
│                      │       │                         │
│   React + Vite       │       │  /api/chat ──▶ Anthropic│
│   Voice, Quiz, etc.  │       │  (keeps API key secret) │
└──────────────────────┘       └─────────────────────────┘
     Your Browser                    Serverless
```

---

## Step 1: Deploy the API Proxy (Cloudflare Worker)

The AI Tutor chatbot needs a proxy to call the Anthropic API securely.

> **Skip this step** if you don't need the AI Tutor chatbot — everything else works without it.

### 1a. Create a Cloudflare account
- Go to https://dash.cloudflare.com/sign-up (free)

### 1b. Install Wrangler CLI
```bash
npm install -g wrangler
wrangler login
```

### 1c. Deploy the Worker
```bash
cd api/
wrangler secret put ANTHROPIC_API_KEY
# (paste your Anthropic API key when prompted)

wrangler deploy
```

### 1d. Note your Worker URL
After deploy, you'll see something like:
```
https://agentic-ai-proxy.<your-subdomain>.workers.dev
```
Save this — you'll need it in Step 3.

### 1e. Update CORS origins
Edit `api/proxy-worker.js` and add your GitHub Pages URL to `ALLOWED_ORIGINS`:
```js
const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "https://<your-username>.github.io",   // ← add this
];
```
Then re-deploy: `cd api && wrangler deploy`

---

## Step 2: Push to GitHub

### 2a. Create a GitHub repo
- Go to https://github.com/new
- Repository name: `agentic-ai-learning`
- Visibility: **Public** (GitHub Pages is free for public repos)
- ❌ Do NOT initialize with README, .gitignore, or license

### 2b. Push your code
```bash
cd C:\Users\arind\projects\agentic-ai-learning

git init
git add .
git commit -m "Initial commit: Agentic AI Learning Module"
git remote add origin https://github.com/<your-username>/agentic-ai-learning.git
git branch -M main
git push -u origin main
```

### 2c. Enable GitHub Pages
1. Go to your repo on GitHub → **Settings** → **Pages**
2. Under **Source**, select **GitHub Actions**
3. That's it — the workflow is already in `.github/workflows/deploy.yml`

---

## Step 3: Configure the API URL Variable

> **Skip this step** if you skipped Step 1 (no AI Tutor).

1. Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions**
2. Click the **Variables** tab (not Secrets)
3. Click **New repository variable**:
   - **Name:** `VITE_API_URL`
   - **Value:** `https://agentic-ai-proxy.<your-subdomain>.workers.dev`
4. Click **Add variable**

---

## Step 4: Verify Deployment

1. Go to your GitHub repo → **Actions** tab
2. You should see a workflow run triggered by your push — wait for it to pass (~1 min)
3. Once complete, your site is live at:

```
https://<your-username>.github.io/agentic-ai-learning/
```

If you set the `VITE_API_URL` variable after the first push, click **Actions** → **Deploy to GitHub Pages** → **Run workflow** to trigger a rebuild.

---

## Local Development

```bash
# Install dependencies
npm install

# Start dev server (with hot reload)
npm run dev

# The app opens at http://localhost:5173
```

**Note:** The AI Tutor chatbot won't work locally unless you either:
- Run the Cloudflare Worker locally: `cd api && wrangler dev`
- Or set `VITE_API_URL` in a `.env` file pointing to your deployed Worker

---

## Updating the GitHub Pages base path

If your repo name is different from `agentic-ai-learning`, update `vite.config.js`:
```js
base: "/your-repo-name/",
```

---

## Cost Summary

| Service           | Cost                        |
|-------------------|-----------------------------|
| GitHub Pages      | Free (public repos)         |
| Cloudflare Worker | Free (100,000 requests/day) |
| Anthropic API     | ~$0.003 per AI Tutor chat   |
| **Total hosting** | **$0/month**                |

---

## What if I don't want the AI Tutor feature?

Everything works without it! The AI Tutor (chatbot on each topic card) is the
only feature that needs the API proxy. Voice narration, quizzes, bookmarks,
the connection map, and the decision wizard all work purely in the browser.

If you skip the Cloudflare Worker setup, the tutor will simply show a
"Connection error" message when used. Everything else is fully functional.

---

## Troubleshooting

### "404 Page not found" on GitHub Pages
- Ensure `vite.config.js` `base` matches your repo name exactly
- Ensure GitHub Pages source is set to **GitHub Actions** (not "Deploy from a branch")
- Check that the workflow passed in the **Actions** tab

### AI Tutor shows "Connection error"
- Verify `VITE_API_URL` is set in Settings → Secrets and variables → Actions → Variables
- Re-run the workflow after adding the variable (Actions → Run workflow)
- Check Cloudflare Worker logs: `cd api && wrangler tail`
- Ensure ALLOWED_ORIGINS includes your GitHub Pages domain

### Blank page on load
- Open browser DevTools → Console for errors
- Ensure the build completed successfully in the Actions tab
