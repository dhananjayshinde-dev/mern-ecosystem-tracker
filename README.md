# 🚀 MERN Ecosystem & Dev Trends Tracker

A **100% free, zero-dependency, cloud-automated** analytics pipeline built with **Node.js (ESM)** and **GitHub Actions**. Every day at **10:00 AM IST**, it collects live npm download metrics for core MERN stack packages alongside trending JavaScript/TypeScript repositories on GitHub, renders a dark-mode SVG trend chart, and updates this dashboard automatically.

<!-- DASHBOARD-START -->
## 📊 Live MERN Ecosystem Dashboard

![MERN Ecosystem Trends](./assets/mern-trends.svg)

### 📦 Core MERN Stack Packages (Weekly npm Metrics)

| Package | Latest Version | Weekly Downloads | Day-over-Day Change | Status |
| :--- | :--- | :--- | :--- | :--- |
| [**React**](https://www.npmjs.com/package/react) (`react`) | `v19.3.1` | **297,588,376** (297.6M) | 📉 -0.44% (-1315184) | ✅ Live |
| [**Express**](https://www.npmjs.com/package/express) (`express`) | `v5.3.0` | **225,677,090** (225.7M) | 📉 -0.90% (-2048660) | ✅ Live |
| [**Mongoose**](https://www.npmjs.com/package/mongoose) (`mongoose`) | `v9.13.6` | **9,121,239** (9.1M) | 📉 -0.81% (-74539) | ✅ Live |
| [**MongoDB Driver**](https://www.npmjs.com/package/mongodb) (`mongodb`) | `v7.10.1` | **22,650,191** (22.7M) | 📉 -0.99% (-226104) | ✅ Live |
| [**Vite**](https://www.npmjs.com/package/vite) (`vite`) | `v8.4.4` | **322,261,077** (322.3M) | 📉 -0.30% (-972614) | ✅ Live |
| [**Next.js**](https://www.npmjs.com/package/next) (`next`) | `v16.5.3` | **95,722,617** (95.7M) | 📉 -0.93% (-898298) | ✅ Live |

### 🔥 Top 5 Trending JavaScript / TypeScript Repositories

| # | Repository | Language | Stars | Description |
| :---: | :--- | :--- | :---: | :--- |
| 1 | [**saadkamal/opensky**](https://github.com/saadkamal/opensky) | `JavaScript` | ⭐ 6,359 | The best open-source alternative to OpenAI Skydive for macOS, Windows and Linux. Control your des... |
| 2 | [**azakhary/humanoit**](https://github.com/azakhary/humanoit) | `JavaScript` | ⭐ 4,734 | Open-source 3D character editor for body and face sculpting, strand-based hair grooming, garment ... |
| 3 | [**Misakago/langcore-live2d-studio**](https://github.com/Misakago/langcore-live2d-studio) | `TypeScript` | ⭐ 3,738 | LangCore Live2D Studio · 语核酱公益站 · 开源 WebGL2 动画与本地面捕工作台 |
| 4 | [**future-agi/omega**](https://github.com/future-agi/omega) | `TypeScript` | ⭐ 2,369 | Next-generation open-source framework for long-running, self-improving autonomous AI agents and a... |
| 5 | [**SirilLM/siri-llm**](https://github.com/SirilLM/siri-llm) | `JavaScript` | ⭐ 2,328 | Siri 大模型：把 Siri 的通用问答和画图改成你自己的大模型 |

> **Last Synced (IST):** `20 Dec 2026, 03:46 pm IST` · **History Window:** `5/30` day(s) · **Raw Snapshot:** [`data/latest.json`](./data/latest.json)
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
