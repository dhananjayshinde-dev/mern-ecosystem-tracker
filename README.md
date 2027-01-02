# 🚀 MERN Ecosystem & Dev Trends Tracker

A **100% free, zero-dependency, cloud-automated** analytics pipeline built with **Node.js (ESM)** and **GitHub Actions**. Every day at **10:00 AM IST**, it collects live npm download metrics for core MERN stack packages alongside trending JavaScript/TypeScript repositories on GitHub, renders a dark-mode SVG trend chart, and updates this dashboard automatically.

<!-- DASHBOARD-START -->
## 📊 Live MERN Ecosystem Dashboard

![MERN Ecosystem Trends](./assets/mern-trends.svg)

### 📦 Core MERN Stack Packages (Weekly npm Metrics)

| Package | Latest Version | Weekly Downloads | Day-over-Day Change | Status |
| :--- | :--- | :--- | :--- | :--- |
| [**React**](https://www.npmjs.com/package/react) (`react`) | `v19.3.1` | **273,764,084** (273.8M) | 📉 -0.52% (-1420537) | ✅ Live |
| [**Express**](https://www.npmjs.com/package/express) (`express`) | `v5.3.0` | **187,222,506** (187.2M) | 📉 -1.14% (-2154863) | ✅ Live |
| [**Mongoose**](https://www.npmjs.com/package/mongoose) (`mongoose`) | `v9.14.2` | **7,350,047** (7.4M) | 📉 -1.10% (-81920) | ✅ Live |
| [**MongoDB Driver**](https://www.npmjs.com/package/mongodb) (`mongodb`) | `v8.0.0` | **18,446,818** (18.4M) | 📉 -1.51% (-283155) | ✅ Live |
| [**Vite**](https://www.npmjs.com/package/vite) (`vite`) | `v8.4.6` | **291,693,616** (291.7M) | 📉 -0.50% (-1455982) | ✅ Live |
| [**Next.js**](https://www.npmjs.com/package/next) (`next`) | `v16.5.3` | **88,941,057** (88.9M) | 📉 -1.03% (-926392) | ✅ Live |

### 🔥 Top 5 Trending JavaScript / TypeScript Repositories

| # | Repository | Language | Stars | Description |
| :---: | :--- | :--- | :---: | :--- |
| 1 | [**context-dot-dev/blood-browser**](https://github.com/context-dot-dev/blood-browser) | `JavaScript` | ⭐ 6,522 | A headless browser written from scratch in Blood: HTML, Markdown, screenshots, Playwright, Puppet... |
| 2 | [**LiteLoaderCC/LiteloaderCC**](https://github.com/LiteLoaderCC/LiteloaderCC) | `JavaScript` | ⭐ 3,673 | 轻量简洁的Claude Code桌面端插件框架，内置反检测插件。Fuck Claude! (╬▔皿▔)╯ |
| 3 | [**colombo-77/Trapman**](https://github.com/colombo-77/Trapman) | `JavaScript` | ⭐ 2,893 | Endless honeypot maze for AI attack agents |
| 4 | [**andrew-babo/gflow4ai**](https://github.com/andrew-babo/gflow4ai) | `TypeScript` | ⭐ 2,183 | GFlow for AI Agents — a free, open-source Windows studio that lets Claude, ChatGPT, Cursor or any... |
| 5 | [**canaone-ca/canada-one**](https://github.com/canaone-ca/canada-one) | `JavaScript` | ⭐ 1,951 | Explore nine mini apps for life in Canada, with English and Russian guides to transit, weather an... |

> **Last Synced (IST):** `02 Jan 2027, 05:09 pm IST` · **History Window:** `18/30` day(s) · **Raw Snapshot:** [`data/latest.json`](./data/latest.json)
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
