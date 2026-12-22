# 🚀 MERN Ecosystem & Dev Trends Tracker

A **100% free, zero-dependency, cloud-automated** analytics pipeline built with **Node.js (ESM)** and **GitHub Actions**. Every day at **10:00 AM IST**, it collects live npm download metrics for core MERN stack packages alongside trending JavaScript/TypeScript repositories on GitHub, renders a dark-mode SVG trend chart, and updates this dashboard automatically.

<!-- DASHBOARD-START -->
## 📊 Live MERN Ecosystem Dashboard

![MERN Ecosystem Trends](./assets/mern-trends.svg)

### 📦 Core MERN Stack Packages (Weekly npm Metrics)

| Package | Latest Version | Weekly Downloads | Day-over-Day Change | Status |
| :--- | :--- | :--- | :--- | :--- |
| [**React**](https://www.npmjs.com/package/react) (`react`) | `v19.3.1` | **294,549,902** (294.5M) | 📉 -0.80% (-2377286) | ✅ Live |
| [**Express**](https://www.npmjs.com/package/express) (`express`) | `v5.3.0` | **222,194,317** (222.2M) | 📉 -1.24% (-2792380) | ✅ Live |
| [**Mongoose**](https://www.npmjs.com/package/mongoose) (`mongoose`) | `v9.13.6` | **9,020,128** (9.0M) | 📉 -0.95% (-86783) | ✅ Live |
| [**MongoDB Driver**](https://www.npmjs.com/package/mongodb) (`mongodb`) | `v8.0.0` | **22,246,185** (22.2M) | 📉 -1.41% (-317902) | ✅ Live |
| [**Vite**](https://www.npmjs.com/package/vite) (`vite`) | `v8.4.5` | **319,344,787** (319.3M) | 📉 -0.79% (-2529729) | ✅ Live |
| [**Next.js**](https://www.npmjs.com/package/next) (`next`) | `v16.5.3` | **95,189,795** (95.2M) | 📉 -0.56% (-533853) | ✅ Live |

### 🔥 Top 5 Trending JavaScript / TypeScript Repositories

| # | Repository | Language | Stars | Description |
| :---: | :--- | :--- | :---: | :--- |
| 1 | [**saadkamal/opensky**](https://github.com/saadkamal/opensky) | `JavaScript` | ⭐ 7,260 | The best open-source alternative to OpenAI Skydive for macOS, Windows and Linux. Control your des... |
| 2 | [**azakhary/humanoit**](https://github.com/azakhary/humanoit) | `JavaScript` | ⭐ 6,551 | Open-source 3D character editor for body and face sculpting, strand-based hair grooming, garment ... |
| 3 | [**Misakago/langcore-live2d-studio**](https://github.com/Misakago/langcore-live2d-studio) | `TypeScript` | ⭐ 3,875 | LangCore Live2D Studio · 语核酱公益站 · 开源 WebGL2 动画与本地面捕工作台 |
| 4 | [**future-agi/omega**](https://github.com/future-agi/omega) | `TypeScript` | ⭐ 2,715 | Next-generation open-source framework for long-running, self-improving autonomous AI agents and a... |
| 5 | [**SirilLM/siri-llm**](https://github.com/SirilLM/siri-llm) | `JavaScript` | ⭐ 2,578 | Siri 大模型：把 Siri 的通用问答和画图改成你自己的大模型 |

> **Last Synced (IST):** `22 Dec 2026, 05:23 pm IST` · **History Window:** `7/30` day(s) · **Raw Snapshot:** [`data/latest.json`](./data/latest.json)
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
