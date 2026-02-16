# Deployment Guide — Agentic AI Learning Module

## Architecture Overview

```
┌──────────────────────┐       ┌─────────────────────────┐
│   GitLab Pages       │       │  Cloudflare Worker      │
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
Edit `api/proxy-worker.js` and add your GitLab Pages URL to `ALLOWED_ORIGINS`:
```js
const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "https://<your-username>.gitlab.io",   // ← add this
];
```
Then re-deploy: `wrangler deploy`

---

## Step 2: Push to GitLab

### 2a. Create a GitLab repo
- Go to https://gitlab.com/projects/new
- Create a new blank project called `agentic-ai-learning`
- Do NOT initialize with README

### 2b. Push your code
```bash
cd C:\Users\arind\projects\agentic-ai-learning

git init
git add .
git commit -m "Initial commit: Agentic AI Learning Module"
git remote add origin https://gitlab.com/<your-username>/agentic-ai-learning.git
git push -u origin main
```

---

## Step 3: Configure GitLab CI/CD Variables

1. Go to your GitLab repo → **Settings** → **CI/CD** → **Variables**
2. Add a variable:
   - **Key:** `VITE_API_URL`
   - **Value:** `https://agentic-ai-proxy.<your-subdomain>.workers.dev`
   - **Type:** Variable
   - **Protect variable:** unchecked
   - **Mask variable:** checked

---

## Step 4: Trigger Deployment

The pipeline runs automatically on push to `main`. To check:
1. Go to your GitLab repo → **Build** → **Pipelines**
2. Wait for the pipeline to pass (should take ~1 minute)
3. Go to **Deploy** → **Pages** to see your URL

Your site will be live at:
```
https://<your-username>.gitlab.io/agentic-ai-learning/
```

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

## Updating the GitLab Pages base path

If your repo name is different from `agentic-ai-learning`, update `vite.config.js`:
```js
base: "/your-repo-name/",
```

---

## Cost Summary

| Service           | Cost                        |
|-------------------|-----------------------------|
| GitLab Pages      | Free                        |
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

### "Page not found" on GitLab Pages
- Ensure `vite.config.js` `base` matches your repo name
- Check that the `pages` job ran successfully in CI/CD → Pipelines

### AI Tutor shows "Connection error"
- Verify VITE_API_URL is set in GitLab CI/CD Variables
- Check Cloudflare Worker logs: `cd api && wrangler tail`
- Ensure ALLOWED_ORIGINS includes your GitLab Pages domain

### Blank page on load
- Open browser DevTools → Console for errors
- Ensure the build completed successfully in the pipeline
