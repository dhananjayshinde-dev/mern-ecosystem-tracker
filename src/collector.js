import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  DATA_DIR,
  TRACKED_PACKAGES,
  fetchJsonWithRetry,
  getIstDateInfo,
  readJsonSafe,
  writeJsonPretty
} from './utils.js';

const MAX_HISTORY_DAYS = 30;

function getPastUtcDateStr(daysAgo) {
  return new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
}

async function fetchPackageMetrics(pkgName, previousPkg, previousHistoryPkg, warnings) {
  const downloadsUrl = `https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(pkgName)}`;
  const registryUrl = `https://registry.npmjs.org/${encodeURIComponent(pkgName)}/latest`;

  let weeklyDownloads = previousPkg?.weeklyDownloads ?? 0;
  let periodStart = previousPkg?.periodStart ?? null;
  let periodEnd = previousPkg?.periodEnd ?? null;
  let version = previousPkg?.version ?? 'unknown';
  let stale = false;

  const [downloadsResult, registryResult] = await Promise.allSettled([
    fetchJsonWithRetry(downloadsUrl, { headers: { 'User-Agent': 'mern-ecosystem-tracker' } }),
    fetchJsonWithRetry(registryUrl, { headers: { 'User-Agent': 'mern-ecosystem-tracker' } })
  ]);

  if (downloadsResult.status === 'fulfilled' && Number.isFinite(downloadsResult.value?.downloads)) {
    weeklyDownloads = downloadsResult.value.downloads;
    periodStart = downloadsResult.value.start ?? periodStart;
    periodEnd = downloadsResult.value.end ?? periodEnd;
  } else {
    stale = true;
    const reason = downloadsResult.status === 'rejected'
      ? downloadsResult.reason?.message
      : 'Invalid downloads payload';
    warnings.push(`npm downloads fallback for ${pkgName}: ${reason}`);
  }

  if (registryResult.status === 'fulfilled' && registryResult.value?.version) {
    version = registryResult.value.version;
  } else {
    stale = true;
    const reason = registryResult.status === 'rejected'
      ? registryResult.reason?.message
      : 'Missing version in registry payload';
    warnings.push(`npm version fallback for ${pkgName}: ${reason}`);
  }

  const prevDownloads = previousHistoryPkg?.weeklyDownloads ?? previousPkg?.weeklyDownloads ?? null;
  let deltaDownloads = null;
  let deltaPercent = null;

  if (Number.isFinite(prevDownloads) && prevDownloads > 0 && Number.isFinite(weeklyDownloads)) {
    deltaDownloads = weeklyDownloads - prevDownloads;
    deltaPercent = Number(((deltaDownloads / prevDownloads) * 100).toFixed(2));
  }

  return {
    name: pkgName,
    version,
    weeklyDownloads,
    periodStart,
    periodEnd,
    deltaDownloads,
    deltaPercent,
    stale
  };
}

async function fetchTrendingRepos(previousRepos, warnings) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'mern-ecosystem-tracker'
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const windows = [14, 30];

  for (const days of windows) {
    const since = getPastUtcDateStr(days);
    const query = `language:JavaScript language:TypeScript created:>${since}`;
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=5`;

    try {
      const data = await fetchJsonWithRetry(url, { headers });
      const items = Array.isArray(data?.items) ? data.items : [];

      if (items.length >= 5 || days === windows[windows.length - 1]) {
        if (items.length > 0) {
          return items.slice(0, 5).map((repo) => ({
            fullName: repo.full_name,
            url: repo.html_url,
            description: (repo.description || 'No description provided.').trim(),
            language: repo.language || 'JavaScript/TypeScript',
            stars: repo.stargazers_count ?? 0,
            forks: repo.forks_count ?? 0,
            createdAt: repo.created_at
          }));
        }
      }
    } catch (error) {
      warnings.push(`GitHub search (${days}d window) failed: ${error.message}`);
    }
  }

  warnings.push('Using cached trendingRepos fallback from previous snapshot.');
  return Array.isArray(previousRepos) ? previousRepos : [];
}

export async function collect() {
  const ist = getIstDateInfo();
  const latestPath = path.join(DATA_DIR, 'latest.json');
  const historyPath = path.join(DATA_DIR, 'history.json');
  const dailyPath = path.join(DATA_DIR, ist.year, ist.month, `${ist.day}.json`);

  const previousLatest = await readJsonSafe(latestPath, null);
  const rawHistory = await readJsonSafe(historyPath, { entries: [] });
  const existingEntries = Array.isArray(rawHistory)
    ? rawHistory
    : Array.isArray(rawHistory?.entries)
      ? rawHistory.entries
      : [];

  // Compare day-over-day against the latest entry strictly before today's IST date
  const priorEntry = [...existingEntries]
    .filter((entry) => entry?.date && entry.date < ist.dateStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .at(-1);

  const warnings = [];

  const [packageResults, trendingRepos] = await Promise.all([
    Promise.all(
      TRACKED_PACKAGES.map(async (pkg) => {
        const metrics = await fetchPackageMetrics(
          pkg.name,
          previousLatest?.packages?.[pkg.name],
          priorEntry?.packages?.[pkg.name],
          warnings
        );
        return [pkg.name, metrics];
      })
    ),
    fetchTrendingRepos(previousLatest?.trendingRepos, warnings)
  ]);

  const packages = Object.fromEntries(packageResults);

  const snapshot = {
    date: ist.dateStr,
    syncedAtIst: ist.readableIst,
    syncedAtShortIst: ist.shortIst,
    syncedAtUtc: ist.isoUtc,
    packages,
    trendingRepos,
    meta: {
      packageCount: Object.keys(packages).length,
      repoCount: trendingRepos.length,
      warnings
    }
  };

  // Update rolling 30-day history (idempotent upsert for today's date)
  const historySummary = {
    date: ist.dateStr,
    syncedAtIst: ist.readableIst,
    packages: Object.fromEntries(
      TRACKED_PACKAGES.map((pkg) => [
        pkg.name,
        {
          version: packages[pkg.name].version,
          weeklyDownloads: packages[pkg.name].weeklyDownloads
        }
      ])
    )
  };

  const mergedMap = new Map();
  for (const entry of existingEntries) {
    if (entry?.date) {
      mergedMap.set(entry.date, entry);
    }
  }
  mergedMap.set(ist.dateStr, historySummary);

  const rollingEntries = [...mergedMap.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_HISTORY_DAYS);

  const historyDoc = {
    updatedAtIst: ist.readableIst,
    windowDays: MAX_HISTORY_DAYS,
    entries: rollingEntries
  };

  await Promise.all([
    writeJsonPretty(dailyPath, snapshot),
    writeJsonPretty(latestPath, snapshot),
    writeJsonPretty(historyPath, historyDoc)
  ]);

  console.log(`[collector] Saved snapshot for ${ist.dateStr} (${ist.readableIst})`);
  console.log(`[collector] Packages: ${Object.keys(packages).length}, Repos: ${trendingRepos.length}, History days: ${rollingEntries.length}`);
  if (warnings.length > 0) {
    console.warn('[collector] Warnings:', warnings.join(' | '));
  }

  return snapshot;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  collect().catch((error) => {
    console.error('[collector] Unexpected fatal error:', error);
    process.exitCode = 1;
  });
}
