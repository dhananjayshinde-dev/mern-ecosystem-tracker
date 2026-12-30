# 🚀 MERN Ecosystem & Dev Trends Tracker

A **100% free, zero-dependency, cloud-automated** analytics pipeline built with **Node.js (ESM)** and **GitHub Actions**. Every day at **10:00 AM IST**, it collects live npm download metrics for core MERN stack packages alongside trending JavaScript/TypeScript repositories on GitHub, renders a dark-mode SVG trend chart, and updates this dashboard automatically.

<!-- DASHBOARD-START -->
## 📊 Live MERN Ecosystem Dashboard

![MERN Ecosystem Trends](./assets/mern-trends.svg)

### 📦 Core MERN Stack Packages (Weekly npm Metrics)

| Package | Latest Version | Weekly Downloads | Day-over-Day Change | Status |
| :--- | :--- | :--- | :--- | :--- |
| [**React**](https://www.npmjs.com/package/react) (`react`) | `v19.3.1` | **287,227,787** (287.2M) | 📉 -2.65% (-7818204) | ✅ Live |
| [**Express**](https://www.npmjs.com/package/express) (`express`) | `v5.3.0` | **199,202,172** (199.2M) | 📉 -3.42% (-7057611) | ✅ Live |
| [**Mongoose**](https://www.npmjs.com/package/mongoose) (`mongoose`) | `v9.14.1` | **7,798,631** (7.8M) | 📉 -3.63% (-293761) | ✅ Live |
| [**MongoDB Driver**](https://www.npmjs.com/package/mongodb) (`mongodb`) | `v8.0.0` | **19,654,579** (19.7M) | 📉 -3.38% (-687795) | ✅ Live |
| [**Vite**](https://www.npmjs.com/package/vite) (`vite`) | `v8.4.6` | **306,856,725** (306.9M) | 📉 -2.75% (-8679982) | ✅ Live |
| [**Next.js**](https://www.npmjs.com/package/next) (`next`) | `v16.5.3` | **95,426,274** (95.4M) | 📉 -3.04% (-2987792) | ✅ Live |

### 🔥 Top 5 Trending JavaScript / TypeScript Repositories

| # | Repository | Language | Stars | Description |
| :---: | :--- | :--- | :---: | :--- |
| 1 | [**context-dot-dev/blood-browser**](https://github.com/context-dot-dev/blood-browser) | `JavaScript` | ⭐ 5,216 | A headless browser written from scratch in Blood: HTML, Markdown, screenshots, Playwright, Puppet... |
| 2 | [**LiteLoaderCC/LiteloaderCC**](https://github.com/LiteLoaderCC/LiteloaderCC) | `JavaScript` | ⭐ 3,260 | 轻量简洁的Claude Code桌面端插件框架，内置反检测插件。Fuck Claude! (╬▔皿▔)╯ |
| 3 | [**andrew-babo/gflow4ai**](https://github.com/andrew-babo/gflow4ai) | `TypeScript` | ⭐ 2,130 | GFlow for AI Agents — a free, open-source Windows studio that lets Claude, ChatGPT, Cursor or any... |
| 4 | [**canaone-ca/canada-one**](https://github.com/canaone-ca/canada-one) | `JavaScript` | ⭐ 1,955 | Explore nine mini apps for life in Canada, with English and Russian guides to transit, weather an... |
| 5 | [**Sudhendra/pretrain-index**](https://github.com/Sudhendra/pretrain-index) | `TypeScript` | ⭐ 1,840 | Markdown-first pre-training knowledge base & lite-graph: 354 specs, 1,450 edges, 24 frontier lab ... |

> **Last Synced (IST):** `30 Dec 2026, 05:33 pm IST` · **History Window:** `15/30` day(s) · **Raw Snapshot:** [`data/latest.json`](./data/latest.json)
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
