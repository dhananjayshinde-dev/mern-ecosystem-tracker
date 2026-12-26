# 🚀 MERN Ecosystem & Dev Trends Tracker

A **100% free, zero-dependency, cloud-automated** analytics pipeline built with **Node.js (ESM)** and **GitHub Actions**. Every day at **10:00 AM IST**, it collects live npm download metrics for core MERN stack packages alongside trending JavaScript/TypeScript repositories on GitHub, renders a dark-mode SVG trend chart, and updates this dashboard automatically.

<!-- DASHBOARD-START -->
## 📊 Live MERN Ecosystem Dashboard

![MERN Ecosystem Trends](./assets/mern-trends.svg)

### 📦 Core MERN Stack Packages (Weekly npm Metrics)

| Package | Latest Version | Weekly Downloads | Day-over-Day Change | Status |
| :--- | :--- | :--- | :--- | :--- |
| [**React**](https://www.npmjs.com/package/react) (`react`) | `v19.3.1` | **287,473,146** (287.5M) | 📉 -2.90% (-8571060) | ✅ Live |
| [**Express**](https://www.npmjs.com/package/express) (`express`) | `v5.3.0` | **204,669,197** (204.7M) | 📉 -4.68% (-10040039) | ✅ Live |
| [**Mongoose**](https://www.npmjs.com/package/mongoose) (`mongoose`) | `v9.13.6` | **8,196,477** (8.2M) | 📉 -6.18% (-539790) | ✅ Live |
| [**MongoDB Driver**](https://www.npmjs.com/package/mongodb) (`mongodb`) | `v8.0.0` | **20,188,534** (20.2M) | 📉 -5.81% (-1246016) | ✅ Live |
| [**Vite**](https://www.npmjs.com/package/vite) (`vite`) | `v8.4.6` | **308,861,517** (308.9M) | 📉 -3.09% (-9843128) | ✅ Live |
| [**Next.js**](https://www.npmjs.com/package/next) (`next`) | `v16.5.3` | **95,409,330** (95.4M) | 📉 -2.24% (-2187499) | ✅ Live |

### 🔥 Top 5 Trending JavaScript / TypeScript Repositories

| # | Repository | Language | Stars | Description |
| :---: | :--- | :--- | :---: | :--- |
| 1 | [**saadkamal/opensky**](https://github.com/saadkamal/opensky) | `JavaScript` | ⭐ 8,649 | The best open-source alternative to OpenAI Skydive for macOS, Windows and Linux. Control your des... |
| 2 | [**azakhary/humanoit**](https://github.com/azakhary/humanoit) | `JavaScript` | ⭐ 7,924 | Open-source 3D character editor for body and face sculpting, strand-based hair grooming, garment ... |
| 3 | [**SirilLM/siri-llm**](https://github.com/SirilLM/siri-llm) | `JavaScript` | ⭐ 2,824 | Siri 大模型：把 Siri 的通用问答和画图改成你自己的大模型 |
| 4 | [**nexu-io/opentv**](https://github.com/nexu-io/opentv) | `TypeScript` | ⭐ 2,608 | 🎬 Open-source Higgsfield & LibTV alternative — 200+ viral short drama & motion comic templates w... |
| 5 | [**Sudhendra/pretrain-index**](https://github.com/Sudhendra/pretrain-index) | `TypeScript` | ⭐ 1,811 | Markdown-first pre-training knowledge base & lite-graph: 354 specs, 1,450 edges, 24 frontier lab ... |

> **Last Synced (IST):** `26 Dec 2026, 04:40 pm IST` · **History Window:** `11/30` day(s) · **Raw Snapshot:** [`data/latest.json`](./data/latest.json)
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
