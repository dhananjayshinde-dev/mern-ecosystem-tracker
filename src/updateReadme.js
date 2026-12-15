import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  DATA_DIR,
  ROOT_DIR,
  TRACKED_PACKAGES,
  formatCompactNumber,
  formatInteger,
  getIstDateInfo,
  readJsonSafe,
  sanitizeMarkdownCell
} from './utils.js';

const START_MARKER = '<!-- DASHBOARD-START -->';
const END_MARKER = '<!-- DASHBOARD-END -->';

function formatDelta(pkg) {
  if (!Number.isFinite(pkg?.deltaPercent) || !Number.isFinite(pkg?.deltaDownloads)) {
    return '— (Day 1 baseline)';
  }
  const arrow = pkg.deltaDownloads > 0 ? '📈' : pkg.deltaDownloads < 0 ? '📉' : '➖';
  const sign = pkg.deltaDownloads > 0 ? '+' : '';
  return `${arrow} ${sign}${pkg.deltaPercent.toFixed(2)}% (${sign}${formatCompactNumber(pkg.deltaDownloads)})`;
}

function buildDashboardMarkdown(latest, historyCount) {
  const ist = getIstDateInfo();
  const syncedAtIst = latest?.syncedAtIst || ist.readableIst;

  const packageRows = TRACKED_PACKAGES.map((meta) => {
    const pkg = latest?.packages?.[meta.name] ?? {};
    const version = pkg.version ? `\`v${pkg.version}\`` : '`N/A`';
    const downloads = Number.isFinite(pkg.weeklyDownloads)
      ? `**${formatInteger(pkg.weeklyDownloads)}** (${formatCompactNumber(pkg.weeklyDownloads)})`
      : 'N/A';
    const delta = formatDelta(pkg);
    const status = pkg.stale ? '⚠️ Cached' : '✅ Live';
    const npmLink = `https://www.npmjs.com/package/${meta.name}`;

    return `| [**${meta.label}**](${npmLink}) (\`${meta.name}\`) | ${version} | ${downloads} | ${delta} | ${status} |`;
  }).join('\n');

  const repos = Array.isArray(latest?.trendingRepos) ? latest.trendingRepos : [];
  const repoRows = repos.length > 0
    ? repos
      .map((repo, idx) => {
        const name = sanitizeMarkdownCell(repo.fullName);
        const url = repo.url || `https://github.com/${name}`;
        const lang = sanitizeMarkdownCell(repo.language || 'JS/TS');
        const stars = `⭐ ${formatInteger(repo.stars ?? 0)}`;
        const rawDesc = sanitizeMarkdownCell(repo.description || 'No description provided.');
        const desc = rawDesc.length > 100 ? `${rawDesc.slice(0, 97)}...` : rawDesc;

        return `| ${idx + 1} | [**${name}**](${url}) | \`${lang}\` | ${stars} | ${desc} |`;
      })
      .join('\n')
    : '| — | _No repository data available yet_ | — | — | — |';

  return `## 📊 Live MERN Ecosystem Dashboard

![MERN Ecosystem Trends](./assets/mern-trends.svg)

### 📦 Core MERN Stack Packages (Weekly npm Metrics)

| Package | Latest Version | Weekly Downloads | Day-over-Day Change | Status |
| :--- | :--- | :--- | :--- | :--- |
${packageRows}

### 🔥 Top 5 Trending JavaScript / TypeScript Repositories

| # | Repository | Language | Stars | Description |
| :---: | :--- | :--- | :---: | :--- |
${repoRows}

> **Last Synced (IST):** \`${syncedAtIst}\` · **History Window:** \`${historyCount}/30\` day(s) · **Raw Snapshot:** [\`data/latest.json\`](./data/latest.json)`;
}

export async function updateReadme() {
  const latestPath = path.join(DATA_DIR, 'latest.json');
  const historyPath = path.join(DATA_DIR, 'history.json');
  const readmePath = path.join(ROOT_DIR, 'README.md');

  const latest = await readJsonSafe(latestPath, null);
  if (!latest) {
    throw new Error('data/latest.json not found. Run src/collector.js first.');
  }

  const rawHistory = await readJsonSafe(historyPath, { entries: [] });
  const historyEntries = Array.isArray(rawHistory)
    ? rawHistory
    : Array.isArray(rawHistory?.entries)
      ? rawHistory.entries
      : [];

  let readmeContent;
  try {
    readmeContent = await fs.readFile(readmePath, 'utf8');
  } catch {
    readmeContent = `# MERN Ecosystem & Dev Trends Tracker\n\n${START_MARKER}\n${END_MARKER}\n`;
  }

  const dashboard = buildDashboardMarkdown(latest, historyEntries.length);
  const startIdx = readmeContent.indexOf(START_MARKER);
  const endIdx = readmeContent.indexOf(END_MARKER);

  let updatedContent;
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = readmeContent.slice(0, startIdx + START_MARKER.length);
    const after = readmeContent.slice(endIdx);
    updatedContent = `${before}\n${dashboard}\n${after}`;
  } else {
    updatedContent = `${readmeContent.trimEnd()}\n\n${START_MARKER}\n${dashboard}\n${END_MARKER}\n`;
  }

  await fs.writeFile(readmePath, updatedContent, 'utf8');
  console.log(`[updateReadme] Updated ${readmePath} (IST: ${latest.syncedAtIst})`);
  return readmePath;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  updateReadme().catch((error) => {
    console.error('[updateReadme] Failed to update README.md:', error);
    process.exitCode = 1;
  });
}
