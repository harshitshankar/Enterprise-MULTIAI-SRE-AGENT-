# 🤖 Enterprise AI SRE Copilot

A production-style demo of an AI-powered Site Reliability Engineering (SRE) incident investigation system. This application simulates an enterprise-grade incident response workflow using a LangGraph-style agent pipeline.

![Dashboard](https://via.placeholder.com/800x400?text=Dashboard+Screenshot)

---

## 🎯 What It Does

When a production incident occurs, users can describe the problem (e.g., `"Orders API is returning 500 errors"`), and the system automatically:

1. **Planner Agent** — Creates an investigation plan
2. **Log Analysis Agent** — Analyzes service logs
3. **Metrics Agent** — Checks resource metrics
4. **KEDB/RAG Agent** — Searches the known error database
5. **Diagnosis Agent** — Determines the most likely root cause
6. **Human Approval** — Asks a human to approve remediation
7. **Report Generator Agent** — Produces a final incident report

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                        │
├─────────────────────────────────────────────────────────────┤
│  Dashboard │ Logs │ Metrics │ Investigation │ Report        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Agent Pipeline (Simulated)                 │
├─────────────────────────────────────────────────────────────┤
│  Planner → Logs → Metrics → KEDB/RAG → Diagnosis → Report   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Data Layer (Simulated)                  │
├─────────────────────────────────────────────────────────────┤
│     Logs (Splunk)  │  Metrics (Grafana)  │  KEDB (ChromaDB) │
└─────────────────────────────────────────────────────────────┘
```

**Tech Stack:**
- **Frontend:** React 19 + TypeScript + Tailwind CSS 4 + Vite
- **Simulated Backend:** FastAPI pattern (not implemented in this frontend demo)
- **Simulated Agents:** LangGraph + Google Gemini pattern
- **Simulated RAG:** ChromaDB pattern

---

## 🚀 Running Locally

### Step 1: Install Node.js

You need **Node.js 18 or higher**. It includes `npm`.

**Windows:**
```bash
# Download from https://nodejs.org/ (LTS version)
# OR use winget:
winget install OpenJS.NodeJS.LTS
```

**macOS:**
```bash
# Using Homebrew:
brew install node
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Verify:**
```bash
node --version   # Should show v18.x.x or higher
npm --version    # Should show 9.x.x or higher
```

### Step 2: Open the Project Folder

Open your terminal/command prompt and navigate to the project folder:

```bash
cd enterprise-ai-sre-copilot
```

### Step 3: Install Dependencies

This command downloads all the libraries the app needs:

```bash
npm install
```

### Step 4: Start the Development Server

```bash
npm run dev
```

You will see output like:
```
  VITE v7.x.x  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.100:5173/
```

### Step 5: Open in Browser

Go to **http://localhost:5173** in your browser.

🎉 **Done! The app is running locally.**

### What Each Command Does

| Command | What it does |
|---------|-------------|
| `npm install` | Downloads all required packages into `node_modules` |
| `npm run dev` | Starts a local development server with hot reload |
| `npm run build` | Creates an optimized production version in `dist/` |
| `npm run preview` | Serves the built production version locally |

---

## 📦 Building for Production

To create a version you can deploy to the cloud:

```bash
npm run build
```

This creates a `dist/` folder containing a single `index.html` file with all JavaScript and CSS inlined.

---

## ☁️ Deploying to Cloud

### Option 1: Vercel (Easiest)

**Step 1:** Install Vercel CLI:
```bash
npm install -g vercel
```

**Step 2:** Deploy:
```bash
vercel --prod
```

**Step 3:** Get your URL:
```
https://your-project-name.vercel.app
```

Vercel auto-detects Vite settings.

---

### Option 2: Netlify (Drag & Drop)

**Step 1:** Build the project:
```bash
npm run build
```

**Step 2:** Go to [app.netlify.com](https://app.netlify.com) and log in.

**Step 3:** Drag the `dist` folder into the deploy area.

**Step 4:** Get your URL:
```
https://random-name.netlify.app
```

---

### Option 3: GitHub Pages (Free)

**Step 1:** Install `gh-pages`:
```bash
npm install -D gh-pages
```

**Step 2:** Add this line to `vite.config.ts`:
```typescript
export default defineConfig({
  base: '/your-repo-name/',
  plugins: [react()],
})
```

**Step 3:** Add deploy script to `package.json`:
```json
"scripts": {
  "deploy": "npm run build && gh-pages -d dist"
}
```

**Step 4:** Deploy:
```bash
npm run deploy
```

**Step 5:** Enable GitHub Pages:
1. Go to your repository on GitHub
2. Settings → Pages
3. Source: "Deploy from a branch"
4. Branch: `gh-pages` / `root`

Access at:
```
https://username.github.io/your-repo-name/
```

---

### Option 4: AWS S3 + CloudFront

**Step 1:** Build the project:
```bash
npm run build
```

**Step 2:** Create an S3 bucket and enable static website hosting.

**Step 3:** Upload the `dist` folder:
```bash
aws s3 sync dist/ s3://your-bucket-name --delete
```

**Step 4:** Set the bucket policy to allow public read access.

**Step 5:** Access via the S3 static website URL, or add a CloudFront distribution for HTTPS.

---

### Option 5: Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (choose dist as public directory)
firebase init hosting

# Build and deploy
npm run build
firebase deploy
```

Access at:
```
https://your-project.web.app
```

---

### Option 6: Render (Free Tier)

**Step 1:** Push your code to GitHub.

**Step 2:** Go to [render.com](https://render.com) and sign up.

**Step 3:** Click **"New +"** → **"Static Site"**.

**Step 4:** Connect your GitHub repository.

**Step 5:** Configure:
- **Name:** `enterprise-ai-sre-copilot`
- **Build Command:** `npm run build`
- **Publish Directory:** `dist`

**Step 6:** Click **"Create Static Site"**.

Render will build and deploy automatically. Your site will be live at:
```
https://enterprise-ai-sre-copilot.onrender.com
```

Every time you push to GitHub, Render will redeploy automatically.

---

### Option 7: Railway

**Step 1:** Push your code to GitHub.

**Step 2:** Go to [railway.app](https://railway.app) and sign up.

**Step 3:** Click **"New Project"** → **"Deploy from GitHub repo"**.

**Step 4:** Select your repository.

**Step 5:** Railway auto-detects Node.js. Add these settings:
- **Build Command:** `npm run build`
- **Start Command:** `npx serve -s dist`

**Step 6:** Deploy. Railway gives you a URL.

---

### Option 8: DigitalOcean App Platform

**Step 1:** Push your code to GitHub.

**Step 2:** Go to [cloud.digitalocean.com/apps](https://cloud.digitalocean.com/apps).

**Step 3:** Click **"Create App"** → **"GitHub"**.

**Step 4:** Select your repository and branch.

**Step 5:** Configure:
- **Type:** Static Site
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

**Step 6:** Deploy. DigitalOcean gives you a URL.

---

### Option 9: Docker (Self-Hosted)

Create a file named `Dockerfile`:
```dockerfile
# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Serve stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run:
```bash
docker build -t sre-copilot .
docker run -p 8080:80 sre-copilot
```

Access at:
```
http://localhost:8080
```

---

## 🎮 How to Use the Demo

1. **Dashboard** — See overall system health and recent alerts.
2. **Logs** — Explore service logs with search and filters.
3. **Metrics** — View CPU, memory, error rate, and latency per service.
4. **Investigation** — Start the AI workflow:
   - Type: `Orders API is returning 500 errors`
   - Click **Investigate**
   - Watch each agent run
   - Click **Approve Remediation** when asked
5. **Incident Report** — View the final generated report.

---

## 📁 Project Structure

```
enterprise-ai-sre-copilot/
├── src/
│   ├── agents/
│   │   └── workflowEngine.ts      # Simulates LangGraph agent pipeline
│   ├── components/
│   │   ├── MarkdownRenderer.tsx   # Renders markdown output from agents
│   │   └── MiniChart.tsx          # Draws small SVG charts
│   ├── data/
│   │   ├── alerts.ts              # Alert configuration
│   │   ├── logs.ts                # Fake log entries
│   │   ├── metrics.ts             # Fake metrics data
│   │   └── kedb.ts                # Known Error Database entries
│   ├── tabs/
│   │   ├── DashboardTab.tsx       # Dashboard page
│   │   ├── LogsTab.tsx            # Logs explorer page
│   │   ├── MetricsTab.tsx         # Metrics page
│   │   ├── InvestigationTab.tsx   # AI workflow page
│   │   └── ReportTab.tsx          # Incident report page
│   ├── types.ts                   # TypeScript type definitions
│   ├── App.tsx                    # Main app layout and navigation
│   ├── main.tsx                   # React entry point
│   ├── index.css                  # Global styles and Tailwind config
│   └── utils/
│       └── cn.ts                  # Helper for combining CSS classes
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

---

## 🔌 Replacing Fake Data with Real Systems

This demo uses fake data so the architecture can later be connected to real tools:

| Demo Component | Production Replacement |
|----------------|----------------------|
| `data/logs.ts` | Splunk API / ELK / CloudWatch Logs |
| `data/metrics.ts` | Prometheus / Grafana / Datadog API |
| `data/kedb.ts` | ChromaDB + sentence-transformers |
| `data/alerts.ts` | PagerDuty / Opsgenie / Alertmanager API |
| `agents/workflowEngine.ts` | LangGraph + LangChain + Google Gemini API |
| `App.tsx` (static data) | FastAPI backend with real endpoints |

---

## 🛠️ Troubleshooting

### "npm command not found"
Install Node.js from [nodejs.org](https://nodejs.org/).

### Port already in use
```bash
npx kill-port 5173
# OR
npm run dev -- --port 3000
```

### "Module not found" errors
```bash
rm -rf node_modules package-lock.json
npm install
```

### Build fails
```bash
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

---

## 🔔 How to Update the "Active Incident" Badge

The "Active Incident" badge in the header is controlled by `src/data/alerts.ts`:

```typescript
export const activeIncident = true;   // Shows "P1 Active" red badge
export const activeIncident = false;  // Shows "All Clear" green badge
```

## 📝 How to Update Alerts on the Dashboard

Edit `src/data/alerts.ts`:

```typescript
export const recentAlerts = [
  {
    time: '14:02:15',
    message: 'payment-svc: Customer error rate exceeds 12.4% threshold',
    severity: 'high' as Severity,
  },
  // Add your own alerts here
];
```

Valid severity values: `critical`, `high`, `medium`, `low`, `info`.

## 📝 How to Update Logs, Metrics, and KEDB Data

| Data Type | File to Edit | How to Update |
|-----------|-------------|---------------|
| Logs | `src/data/logs.ts` | Add/remove objects in `sampleLogs` array |
| Metrics | `src/data/metrics.ts` | Edit `serviceMetrics` array or time-series data |
| KEDB | `src/data/kedb.ts` | Add/remove objects in `kedbEntries` array |
| Alerts | `src/data/alerts.ts` | Edit `recentAlerts` or `activeIncident` |

After editing any data file, the browser will auto-reload if `npm run dev` is running.

---

## 📝 License

MIT License — free for personal and commercial use.

---

**Built for SRE teams learning AI-powered incident response.**
