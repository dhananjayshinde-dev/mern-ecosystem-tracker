# 🚀 MERN Ecosystem & Dev Trends Tracker

A **100% free, zero-dependency, cloud-automated** analytics pipeline built with **Node.js (ESM)** and **GitHub Actions**. Every day at **10:00 AM IST**, it collects live npm download metrics for core MERN stack packages alongside trending JavaScript/TypeScript repositories on GitHub, renders a dark-mode SVG trend chart, and updates this dashboard automatically.

<!-- DASHBOARD-START -->
## 📊 Live MERN Ecosystem Dashboard

![MERN Ecosystem Trends](./assets/mern-trends.svg)

### 📦 Core MERN Stack Packages (Weekly npm Metrics)

| Package | Latest Version | Weekly Downloads | Day-over-Day Change | Status |
| :--- | :--- | :--- | :--- | :--- |
| [**React**](https://www.npmjs.com/package/react) (`react`) | `v19.3.1` | **275,184,621** (275.2M) | 📉 -1.62% (-4542501) | ✅ Live |
| [**Express**](https://www.npmjs.com/package/express) (`express`) | `v5.3.0` | **189,377,369** (189.4M) | 📉 -1.88% (-3636931) | ✅ Live |
| [**Mongoose**](https://www.npmjs.com/package/mongoose) (`mongoose`) | `v9.14.2` | **7,431,967** (7.4M) | 📉 -2.34% (-177771) | ✅ Live |
| [**MongoDB Driver**](https://www.npmjs.com/package/mongodb) (`mongodb`) | `v8.0.0` | **18,729,973** (18.7M) | 📉 -1.76% (-335611) | ✅ Live |
| [**Vite**](https://www.npmjs.com/package/vite) (`vite`) | `v8.4.6` | **293,149,598** (293.1M) | 📉 -1.85% (-5521481) | ✅ Live |
| [**Next.js**](https://www.npmjs.com/package/next) (`next`) | `v16.5.3` | **89,867,449** (89.9M) | 📉 -2.46% (-2269987) | ✅ Live |

### 🔥 Top 5 Trending JavaScript / TypeScript Repositories

| # | Repository | Language | Stars | Description |
| :---: | :--- | :--- | :---: | :--- |
| 1 | [**context-dot-dev/blood-browser**](https://github.com/context-dot-dev/blood-browser) | `JavaScript` | ⭐ 6,098 | A headless browser written from scratch in Blood: HTML, Markdown, screenshots, Playwright, Puppet... |
| 2 | [**LiteLoaderCC/LiteloaderCC**](https://github.com/LiteLoaderCC/LiteloaderCC) | `JavaScript` | ⭐ 3,603 | 轻量简洁的Claude Code桌面端插件框架，内置反检测插件。Fuck Claude! (╬▔皿▔)╯ |
| 3 | [**andrew-babo/gflow4ai**](https://github.com/andrew-babo/gflow4ai) | `TypeScript` | ⭐ 2,166 | GFlow for AI Agents — a free, open-source Windows studio that lets Claude, ChatGPT, Cursor or any... |
| 4 | [**canaone-ca/canada-one**](https://github.com/canaone-ca/canada-one) | `JavaScript` | ⭐ 1,954 | Explore nine mini apps for life in Canada, with English and Russian guides to transit, weather an... |
| 5 | [**Sudhendra/pretrain-index**](https://github.com/Sudhendra/pretrain-index) | `TypeScript` | ⭐ 1,844 | Markdown-first pre-training knowledge base & lite-graph: 354 specs, 1,450 edges, 24 frontier lab ... |

> **Last Synced (IST):** `01 Jan 2027, 06:30 pm IST` · **History Window:** `17/30` day(s) · **Raw Snapshot:** [`data/latest.json`](./data/latest.json)
<!-- DASHBOARD-END -->

---

## ⚙️ Architecture & Pipeline

1. **Data Collector (`src/collector.js`)**
   - Uses built-in Node.js `fetch` (zero `npm` dependencies, zero paid APIs).
   - Queries the public npm Registry & Downloads API for `react`, `express`, `mongoose`, `mongodb`, `vite`, and `next`.
   - Queries the GitHub Search API for the top 5 trending JavaScript/TypeScript repositories.
   - Implements exponential-backoff retries, request timeouts, and cached fallbacks so transient API hiccups never break the workflow.
   - Persists daily snapshots (`data/YYYY/MM/DD.json`), `data/latest.json`, and a rolling 30-day `data/history.json`.

2. **SVG Chart Generator (`src/generateChart.js`)**
   - Generates `assets/mern-trends.svg` using pure Node.js template strings (no headless browser or canvas binary).
   - Renders a Day 1 baseline bar chart when fewer than 2 days of history exist, then automatically upgrades to a multi-line normalized trend chart once 2+ days are recorded.

3. **Dashboard Updater (`src/updateReadme.js`)**
   - Updates the live section between `<!-- DASHBOARD-START -->` and `<!-- DASHBOARD-END -->` with the embedded SVG chart, package metrics table, trending repositories, and IST sync timestamp.

4. **Cloud Automation (`.github/workflows/daily-sync.yml`)**
   - Scheduled daily at `30 4 * * *` UTC (**10:00 AM IST**) and manually triggerable via `workflow_dispatch`.

## 🛠️ Local Usage

Requires **Node.js 20+**:

```bash
# Run full pipeline sequentially
npm run sync

# Or run individual stages
npm run collect
npm run chart
npm run readme
```
