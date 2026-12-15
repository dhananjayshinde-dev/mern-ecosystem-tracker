import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '..');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const ASSETS_DIR = path.join(ROOT_DIR, 'assets');

export const TRACKED_PACKAGES = [
  { name: 'react', label: 'React', color: '#61dafb' },
  { name: 'express', label: 'Express', color: '#f7df1e' },
  { name: 'mongoose', label: 'Mongoose', color: '#ff5a5f' },
  { name: 'mongodb', label: 'MongoDB Driver', color: '#10b981' },
  { name: 'vite', label: 'Vite', color: '#a855f7' },
  { name: 'next', label: 'Next.js', color: '#38bdf8' }
];

/**
 * Returns date and formatted timestamp strings in IST (Asia/Kolkata).
 */
export function getIstDateInfo(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const year = map.year;
  const month = map.month;
  const day = map.day;
  const hour = map.hour === '24' ? '00' : map.hour;
  const minute = map.minute;
  const dateStr = `${year}-${month}-${day}`;

  const readableDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);

  return {
    year,
    month,
    day,
    dateStr,
    isoUtc: date.toISOString(),
    shortIst: `${dateStr} ${hour}:${minute} IST`,
    readableIst: `${readableDate} IST`
  };
}

/**
 * Fetch JSON with timeout and exponential backoff retries.
 */
export async function fetchJsonWithRetry(
  url,
  options = {},
  { retries = 3, baseDelayMs = 800, timeoutMs = 15000 } = {}
) {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(timer);

      if (response.ok) {
        return await response.json();
      }

      const retryable = response.status === 429 || response.status >= 500;
      const bodyText = await response.text().catch(() => '');
      const err = new Error(`HTTP ${response.status} from ${url}: ${bodyText.slice(0, 200)}`);

      if (!retryable || attempt === retries) {
        throw err;
      }

      lastError = err;
      const retryAfterSec = Number(response.headers.get('retry-after'));
      const delayMs = Number.isFinite(retryAfterSec) && retryAfterSec > 0
        ? Math.min(retryAfterSec * 1000, 10000)
        : baseDelayMs * 2 ** attempt;

      await new Promise((resolve) => setTimeout(resolve, delayMs));
    } catch (error) {
      clearTimeout(timer);
      lastError = error;

      if (attempt === retries) {
        break;
      }

      const delayMs = baseDelayMs * 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}

export async function readJsonSafe(filePath, fallback = null) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function writeJsonPretty(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export function formatCompactNumber(value) {
  if (!Number.isFinite(value)) return 'N/A';
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
}

export function formatInteger(value) {
  if (!Number.isFinite(value)) return 'N/A';
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function sanitizeMarkdownCell(str) {
  return String(str ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}
