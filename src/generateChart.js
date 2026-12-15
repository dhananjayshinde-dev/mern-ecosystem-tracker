import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  ASSETS_DIR,
  DATA_DIR,
  TRACKED_PACKAGES,
  escapeXml,
  formatCompactNumber,
  getIstDateInfo,
  readJsonSafe
} from './utils.js';

const WIDTH = 920;
const HEIGHT = 480;

function computeNiceAxis(minVal, maxVal, tickCount = 5) {
  let low = minVal;
  let high = maxVal;

  if (high - low < 4) {
    const mid = (low + high) / 2;
    low = mid - 2;
    high = mid + 2;
  }

  const padding = (high - low) * 0.12;
  low = Math.floor((low - padding) * 10) / 10;
  high = Math.ceil((high + padding) * 10) / 10;

  const rawStep = (high - low) / (tickCount - 1);
  const magnitude = 10 ** Math.floor(Math.log10(rawStep || 1));
  const residual = rawStep / magnitude;

  let niceStep;
  if (residual <= 1) niceStep = 1 * magnitude;
  else if (residual <= 2) niceStep = 2 * magnitude;
  else if (residual <= 5) niceStep = 5 * magnitude;
  else niceStep = 10 * magnitude;

  const axisMin = Math.floor(low / niceStep) * niceStep;
  const axisMax = Math.ceil(high / niceStep) * niceStep;

  const ticks = [];
  for (let v = axisMin; v <= axisMax + niceStep * 0.001; v += niceStep) {
    ticks.push(Number(v.toFixed(2)));
  }

  return { axisMin, axisMax, ticks };
}

function renderEmptySvg(istInfo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="MERN Ecosystem Trends">
  <rect width="${WIDTH}" height="${HEIGHT}" rx="12" fill="#0d1117" stroke="#30363d" stroke-width="1"/>
  <text x="40" y="56" fill="#f0f6fc" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="22" font-weight="700">MERN Ecosystem Weekly npm Downloads</text>
  <text x="40" y="84" fill="#8b949e" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="14">No history data available yet. Run collector.js to populate data/history.json.</text>
  <text x="40" y="${HEIGHT - 24}" fill="#8b949e" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="12">Last Updated (IST): ${escapeXml(istInfo.readableIst)}</text>
</svg>
`;
}

function renderDayOneBarSvg(entry, updatedAtIst) {
  const rows = TRACKED_PACKAGES.map((pkg) => {
    const metrics = entry.packages?.[pkg.name] ?? { weeklyDownloads: 0, version: 'N/A' };
    return {
      ...pkg,
      weeklyDownloads: metrics.weeklyDownloads ?? 0,
      version: metrics.version ?? 'N/A'
    };
  }).sort((a, b) => b.weeklyDownloads - a.weeklyDownloads);

  const maxDownloads = Math.max(...rows.map((r) => r.weeklyDownloads), 1_000_000);
  const { axisMax, ticks } = computeNiceAxis(0, maxDownloads / 1_000_000, 5);
  const scaleMax = axisMax * 1_000_000;

  const plotLeft = 195;
  const plotRight = WIDTH - 110;
  const plotWidth = plotRight - plotLeft;
  const plotTop = 108;
  const plotBottom = HEIGHT - 84;
  const rowHeight = (plotBottom - plotTop) / rows.length;

  const gridLines = ticks
    .filter((t) => t >= 0)
    .map((tickM) => {
      const x = plotLeft + ((tickM * 1_000_000) / scaleMax) * plotWidth;
      return `
    <line x1="${x.toFixed(1)}" y1="${plotTop}" x2="${x.toFixed(1)}" y2="${plotBottom}" stroke="#21262d" stroke-width="1" stroke-dasharray="4 4"/>
    <text x="${x.toFixed(1)}" y="${plotBottom + 20}" text-anchor="middle" fill="#8b949e" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11">${tickM}M</text>`;
    })
    .join('');

  const bars = rows
    .map((row, idx) => {
      const centerY = plotTop + rowHeight * idx + rowHeight / 2;
      const barH = 22;
      const barY = centerY - barH / 2;
      const ratio = Math.min(1, Math.max(0, row.weeklyDownloads / scaleMax));
      const barW = Math.max(8, ratio * plotWidth);
      const endX = plotLeft + barW;

      return `
    <text x="${plotLeft - 14}" y="${(centerY - 2).toFixed(1)}" text-anchor="end" fill="#e6edf3" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="13" font-weight="600">${escapeXml(row.label)}</text>
    <text x="${plotLeft - 14}" y="${(centerY + 13).toFixed(1)}" text-anchor="end" fill="#8b949e" font-family="Consolas, Monaco, monospace" font-size="11">${escapeXml(row.name)} v${escapeXml(row.version)}</text>
    <rect x="${plotLeft}" y="${barY.toFixed(1)}" width="${plotWidth}" height="${barH}" rx="6" fill="#21262d"/>
    <rect x="${plotLeft}" y="${barY.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH}" rx="6" fill="${row.color}" fill-opacity="0.88"/>
    <circle cx="${endX.toFixed(1)}" cy="${centerY.toFixed(1)}" r="5" fill="${row.color}" stroke="#0d1117" stroke-width="2"/>
    <text x="${plotRight + 14}" y="${(centerY + 4).toFixed(1)}" text-anchor="start" fill="#f0f6fc" font-family="Consolas, Monaco, monospace" font-size="12" font-weight="600">${escapeXml(formatCompactNumber(row.weeklyDownloads))}/wk</text>`;
    })
    .join('');

  const legendItems = rows
    .map((row, idx) => {
      const x = 40 + idx * 142;
      return `
    <circle cx="${x + 5}" cy="${HEIGHT - 46}" r="4.5" fill="${row.color}"/>
    <text x="${x + 15}" y="${HEIGHT - 42}" fill="#c9d1d9" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11.5">${escapeXml(row.name)}</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="MERN Ecosystem Weekly npm Downloads">
  <defs>
    <linearGradient id="headerAccent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#61dafb"/>
      <stop offset="50%" stop-color="#10b981"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" rx="12" fill="#0d1117" stroke="#30363d" stroke-width="1"/>
  <rect x="0" y="0" width="${WIDTH}" height="4" rx="2" fill="url(#headerAccent)"/>
  <rect x="24" y="92" width="${WIDTH - 48}" height="${plotBottom - 78}" rx="10" fill="#161b22" stroke="#21262d" stroke-width="1"/>

  <text x="36" y="42" fill="#f0f6fc" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="21" font-weight="700">MERN Ecosystem Weekly npm Downloads</text>
  <text x="36" y="65" fill="#8b949e" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="13">Day 1 Baseline (${escapeXml(entry.date)}) · Multi-line trend view unlocks automatically after Day 2</text>

  <rect x="${WIDTH - 196}" y="26" width="160" height="26" rx="13" fill="#1f6feb" fill-opacity="0.16" stroke="#388bfd" stroke-opacity="0.45"/>
  <text x="${WIDTH - 116}" y="43" text-anchor="middle" fill="#58a6ff" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11.5" font-weight="600">DAY 1 SNAPSHOT</text>

  ${gridLines}
  <line x1="${plotLeft}" y1="${plotTop}" x2="${plotLeft}" y2="${plotBottom}" stroke="#30363d" stroke-width="1.2"/>
  ${bars}

  ${legendItems}

  <text x="36" y="${HEIGHT - 16}" fill="#8b949e" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11.5">Last Updated (IST): ${escapeXml(updatedAtIst)}</text>
  <text x="${WIDTH - 36}" y="${HEIGHT - 16}" text-anchor="end" fill="#6e7681" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11.5">Source: npm Registry &amp; Downloads API</text>
</svg>
`;
}

function renderMultiDayLineSvg(entries, updatedAtIst) {
  const plotLeft = 68;
  const plotRight = WIDTH - 236;
  const plotWidth = plotRight - plotLeft;
  const plotTop = 104;
  const plotBottom = HEIGHT - 76;
  const plotHeight = plotBottom - plotTop;

  const seriesList = TRACKED_PACKAGES.map((pkg) => {
    const rawValues = entries.map((e) => e.packages?.[pkg.name]?.weeklyDownloads ?? null);
    const baseline = rawValues.find((v) => Number.isFinite(v) && v > 0) ?? 1;

    const points = entries.map((entry, idx) => {
      const raw = entry.packages?.[pkg.name]?.weeklyDownloads;
      const valid = Number.isFinite(raw) && raw > 0;
      const indexVal = valid ? (raw / baseline) * 100 : 100;
      return {
        idx,
        date: entry.date,
        raw: valid ? raw : 0,
        indexVal
      };
    });

    const latest = points[points.length - 1];
    const pctFromStart = latest ? latest.indexVal - 100 : 0;

    return {
      ...pkg,
      points,
      latestRaw: latest?.raw ?? 0,
      pctFromStart
    };
  });

  const allIndexValues = seriesList.flatMap((s) => s.points.map((p) => p.indexVal));
  const minIdx = Math.min(...allIndexValues, 100);
  const maxIdx = Math.max(...allIndexValues, 100);
  const { axisMin, axisMax, ticks } = computeNiceAxis(minIdx, maxIdx, 5);
  const span = axisMax - axisMin || 1;

  const yFor = (val) => plotBottom - ((val - axisMin) / span) * plotHeight;
  const xFor = (idx) => {
    if (entries.length <= 1) return plotLeft + plotWidth / 2;
    return plotLeft + (idx / (entries.length - 1)) * plotWidth;
  };

  const yGrid = ticks
    .map((tick) => {
      const y = yFor(tick);
      const isBaseline = Math.abs(tick - 100) < 0.001;
      return `
    <line x1="${plotLeft}" y1="${y.toFixed(1)}" x2="${plotRight}" y2="${y.toFixed(1)}" stroke="${isBaseline ? '#484f58' : '#21262d'}" stroke-width="${isBaseline ? '1.2' : '1'}" stroke-dasharray="${isBaseline ? '6 4' : '3 3'}"/>
    <text x="${plotLeft - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#8b949e" font-family="Consolas, Monaco, monospace" font-size="11">${tick.toFixed(tick % 1 === 0 ? 0 : 1)}</text>`;
    })
    .join('');

  // Select up to 6 evenly spaced X-axis labels
  const labelIndices = new Set([0, entries.length - 1]);
  const maxLabels = Math.min(6, entries.length);
  for (let i = 1; i < maxLabels - 1; i++) {
    labelIndices.add(Math.round((i * (entries.length - 1)) / (maxLabels - 1)));
  }

  const xTicks = [...labelIndices]
    .sort((a, b) => a - b)
    .map((idx) => {
      const x = xFor(idx);
      const label = entries[idx].date.slice(5); // MM-DD
      return `
    <line x1="${x.toFixed(1)}" y1="${plotTop}" x2="${x.toFixed(1)}" y2="${plotBottom}" stroke="#21262d" stroke-width="1"/>
    <text x="${x.toFixed(1)}" y="${plotBottom + 20}" text-anchor="middle" fill="#8b949e" font-family="Consolas, Monaco, monospace" font-size="11">${escapeXml(label)}</text>`;
    })
    .join('');

  const linesAndDots = seriesList
    .map((series) => {
      const pathD = series.points
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(p.idx).toFixed(1)} ${yFor(p.indexVal).toFixed(1)}`)
        .join(' ');

      const dots = series.points
        .map((p, i) => {
          const isLast = i === series.points.length - 1;
          const r = isLast ? 4.5 : entries.length <= 14 ? 2.8 : 2;
          return `<circle cx="${xFor(p.idx).toFixed(1)}" cy="${yFor(p.indexVal).toFixed(1)}" r="${r}" fill="${series.color}" stroke="#0d1117" stroke-width="${isLast ? '1.5' : '0.8'}"/>`;
        })
        .join('');

      return `
    <path d="${pathD}" fill="none" stroke="${series.color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    ${dots}`;
    })
    .join('');

  const legendPanelX = plotRight + 20;
  const legendItems = [...seriesList]
    .sort((a, b) => b.latestRaw - a.latestRaw)
    .map((series, idx) => {
      const rowY = plotTop + 26 + idx * 46;
      const sign = series.pctFromStart > 0 ? '+' : '';
      const pctColor = series.pctFromStart > 0.01 ? '#3fb950' : series.pctFromStart < -0.01 ? '#f85149' : '#8b949e';

      return `
    <rect x="${legendPanelX}" y="${rowY - 14}" width="192" height="38" rx="6" fill="#0d1117" stroke="#21262d" stroke-width="1"/>
    <circle cx="${legendPanelX + 14}" cy="${rowY + 5}" r="5" fill="${series.color}"/>
    <text x="${legendPanelX + 26}" y="${rowY + 2}" fill="#e6edf3" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="12.5" font-weight="600">${escapeXml(series.label)}</text>
    <text x="${legendPanelX + 26}" y="${rowY + 17}" fill="#8b949e" font-family="Consolas, Monaco, monospace" font-size="10.5">${escapeXml(formatCompactNumber(series.latestRaw))}/wk</text>
    <text x="${legendPanelX + 182}" y="${rowY + 9}" text-anchor="end" fill="${pctColor}" font-family="Consolas, Monaco, monospace" font-size="11.5" font-weight="600">${sign}${series.pctFromStart.toFixed(1)}%</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="MERN Ecosystem 30-Day Download Trends">
  <defs>
    <linearGradient id="headerAccent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#61dafb"/>
      <stop offset="50%" stop-color="#10b981"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" rx="12" fill="#0d1117" stroke="#30363d" stroke-width="1"/>
  <rect x="0" y="0" width="${WIDTH}" height="4" rx="2" fill="url(#headerAccent)"/>
  <rect x="24" y="88" width="${plotRight - 10}" height="${plotBottom - 68}" rx="10" fill="#161b22" stroke="#21262d" stroke-width="1"/>
  <rect x="${legendPanelX - 8}" y="88" width="208" height="${plotBottom - 68}" rx="10" fill="#161b22" stroke="#21262d" stroke-width="1"/>

  <text x="36" y="42" fill="#f0f6fc" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="21" font-weight="700">MERN Ecosystem Rolling Download Trends</text>
  <text x="36" y="65" fill="#8b949e" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="13">Normalized weekly downloads index (Day 1 = 100) · ${entries.length}-day window (${escapeXml(entries[0].date)} to ${escapeXml(entries[entries.length - 1].date)})</text>

  <rect x="${WIDTH - 208}" y="26" width="172" height="26" rx="13" fill="#238636" fill-opacity="0.18" stroke="#3fb950" stroke-opacity="0.45"/>
  <text x="${WIDTH - 122}" y="43" text-anchor="middle" fill="#3fb950" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11.5" font-weight="600">${entries.length} DAYS TRACKED</text>

  <text x="20" y="${(plotTop + plotBottom) / 2}" transform="rotate(-90 20 ${(plotTop + plotBottom) / 2})" text-anchor="middle" fill="#6e7681" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11">Trend Index (Day 1 = 100)</text>
  <text x="${legendPanelX}" y="108" fill="#8b949e" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11.5" font-weight="600">PACKAGES &amp; WINDOW DELTA</text>

  ${yGrid}
  ${xTicks}
  <line x1="${plotLeft}" y1="${plotTop}" x2="${plotLeft}" y2="${plotBottom}" stroke="#30363d" stroke-width="1.2"/>
  <line x1="${plotLeft}" y1="${plotBottom}" x2="${plotRight}" y2="${plotBottom}" stroke="#30363d" stroke-width="1.2"/>
  ${linesAndDots}
  ${legendItems}

  <text x="36" y="${HEIGHT - 16}" fill="#8b949e" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11.5">Last Updated (IST): ${escapeXml(updatedAtIst)}</text>
  <text x="${WIDTH - 36}" y="${HEIGHT - 16}" text-anchor="end" fill="#6e7681" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif" font-size="11.5">Source: npm Registry &amp; Downloads API</text>
</svg>
`;
}

export async function generateChart() {
  const ist = getIstDateInfo();
  const historyPath = path.join(DATA_DIR, 'history.json');
  const outputPath = path.join(ASSETS_DIR, 'mern-trends.svg');

  const rawHistory = await readJsonSafe(historyPath, { entries: [] });
  const entries = Array.isArray(rawHistory)
    ? rawHistory
    : Array.isArray(rawHistory?.entries)
      ? rawHistory.entries
      : [];

  const updatedAtIst = rawHistory?.updatedAtIst || ist.readableIst;

  let svg;
  if (entries.length === 0) {
    svg = renderEmptySvg(ist);
  } else if (entries.length < 2) {
    svg = renderDayOneBarSvg(entries[0], updatedAtIst);
  } else {
    svg = renderMultiDayLineSvg(entries, updatedAtIst);
  }

  await fs.mkdir(ASSETS_DIR, { recursive: true });
  await fs.writeFile(outputPath, svg, 'utf8');

  console.log(`[generateChart] Wrote ${outputPath} (${entries.length} day(s) of history)`);
  return outputPath;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  generateChart().catch((error) => {
    console.error('[generateChart] Failed to generate SVG:', error);
    process.exitCode = 1;
  });
}
