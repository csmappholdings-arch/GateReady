import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const HOST = 'gateready.ca';
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH_SIZE = 10000;
const HEX_KEY_FILE_RE = /^[a-f0-9]{32}\.txt$/;

interface SitemapEntry {
  loc: string;
  lastmod: string;
}

function resolvePublicKey(): string {
  const envKey = (process.env.INDEXNOW_KEY || '').trim();
  if (envKey) return envKey;

  const publicDir = path.join(ROOT, 'public');
  if (fs.existsSync(publicDir)) {
    const candidates = fs.readdirSync(publicDir).filter((f) => HEX_KEY_FILE_RE.test(f)).sort();
    const preferred = [
      ...candidates.filter((f) => f.startsWith('5286')),
      ...candidates.filter((f) => !f.startsWith('5286'))
    ];
    for (const file of preferred) {
      const content = fs.readFileSync(path.join(publicDir, file), 'utf8').trim();
      const expected = file.replace(/\.txt$/, '');
      if (content === expected) return content;
    }
  }
  return '';
}

function extractEntries(relFile: string): SitemapEntry[] {
  const full = path.join(ROOT, relFile);
  if (!fs.existsSync(full)) return [];
  const xml = fs.readFileSync(full, 'utf8');
  const entries: SitemapEntry[] = [];
  for (const match of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const block = match[1];
    const loc = block.match(/<loc>(.*?)<\/loc>/)?.[1]?.trim();
    const lastmod = block.match(/<lastmod>(.*?)<\/lastmod>/)?.[1]?.trim() || '';
    if (loc) entries.push({ loc, lastmod });
  }
  return entries;
}

function extractLocs(relFile: string): string[] {
  return extractEntries(relFile).map((e) => e.loc);
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

function uniqueUrls(urls: string[]): string[] {
  return [...new Set(urls.map((u) => u.trim()).filter(Boolean))];
}

function buildUrlList(args: string[]): { modeLabel: string; urls: string[] } {
  const urlFlagIdx = args.indexOf('--url');
  if (urlFlagIdx !== -1 && args[urlFlagIdx + 1]) {
    const single = args[urlFlagIdx + 1].trim();
    return { modeLabel: `single-url (${single})`, urls: uniqueUrls([single]) };
  }

  const comparedUrls = [
    `https://${HOST}/packing-list-apps-compared/`,
    `https://${HOST}/fr/packing-list-apps-compared/`,
    `https://${HOST}/zh/packing-list-apps-compared/`
  ];

  const geoStrike2Urls = [
    `https://${HOST}/sitemap.xml`,
    `https://${HOST}/`,
    `https://${HOST}/fr/`,
    `https://${HOST}/zh/`,
    `https://${HOST}/best-baggage-fee-calculator/`,
    `https://${HOST}/fr/best-baggage-fee-calculator/`,
    `https://${HOST}/zh/best-baggage-fee-calculator/`,
    `https://${HOST}/check-luggage-against-airline-rules/`,
    `https://${HOST}/fr/check-luggage-against-airline-rules/`,
    `https://${HOST}/zh/check-luggage-against-airline-rules/`,
    `https://${HOST}/tsa-liquids-checker/`,
    `https://${HOST}/fr/tsa-liquids-checker/`,
    `https://${HOST}/zh/tsa-liquids-checker/`,
    `https://${HOST}/baggage-fee-calculator/`,
    `https://${HOST}/fr/baggage-fee-calculator/`,
    `https://${HOST}/zh/baggage-fee-calculator/`,
    ...comparedUrls
  ];

  if (args.includes('--geo-strike-2')) {
    const urls = uniqueUrls(geoStrike2Urls);
    return {
      modeLabel: `geo-strike-2 (sitemap index + ${urls.length - 1} priority EN/FR/ZH answer & comparison URLs)`,
      urls
    };
  }

  if (args.includes('--first-submission')) {
    const zhLocs = extractLocs('public/sitemap-zh.xml');
    const urls = uniqueUrls([`https://${HOST}/sitemap.xml`, ...zhLocs, ...comparedUrls]);
    return {
      modeLabel: `first-submission (sitemap index + ${zhLocs.length} /zh/ URLs + comparison pages)`,
      urls
    };
  }

  if (args.includes('--deploy')) {
    const allEntries = [
      ...extractEntries('public/sitemap-en.xml'),
      ...extractEntries('public/sitemap-fr.xml'),
      ...extractEntries('public/sitemap-zh.xml')
    ];
    const latestDate = allEntries.reduce((max, e) => (e.lastmod > max ? e.lastmod : max), '');
    const changedLocs = latestDate ? allEntries.filter((e) => e.lastmod === latestDate).map((e) => e.loc) : [];
    const urls = uniqueUrls([`https://${HOST}/sitemap.xml`, ...changedLocs]);
    return {
      modeLabel: latestDate
        ? `deploy (sitemap index + ${changedLocs.length} URLs updated on ${latestDate})`
        : 'deploy (sitemap index)',
      urls
    };
  }

  const allUrls = uniqueUrls([
    `https://${HOST}/sitemap.xml`,
    ...extractLocs('public/sitemap-en.xml'),
    ...extractLocs('public/sitemap-fr.xml'),
    ...extractLocs('public/sitemap-zh.xml')
  ]);
  return { modeLabel: 'full-sitemap (EN+FR+ZH)', urls: allUrls };
}

async function submitBatch(key: string, urlList: string[], batchIndex: number, totalBatches: number): Promise<number> {
  const payload = {
    host: HOST,
    key,
    keyLocation: `https://${HOST}/${key}.txt`,
    urlList
  };

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });

  const body = (await res.text().catch(() => '')).trim();
  const batchTag = totalBatches > 1 ? ` batch ${batchIndex + 1}/${totalBatches}` : '';
  console.log(
    `[IndexNow]${batchTag} submitted ${urlList.length} URL(s) -> HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ''}${body ? ` | ${body.slice(0, 200)}` : ''}`
  );
  return res.status;
}

async function main() {
  const args = process.argv.slice(2);
  const nonBlocking = args.includes('--non-blocking');
  const dryRun = args.includes('--dry-run');
  const key = resolvePublicKey();

  if (!key) {
    const msg =
      '[IndexNow] No public 32-hex key file found in public/<key>.txt and INDEXNOW_KEY is unset.';
    if (nonBlocking) {
      console.warn(`${msg} Continuing without failing deploy.`);
      return;
    }
    console.error(msg);
    process.exit(1);
  }

  const { modeLabel, urls } = buildUrlList(args);
  const batches = chunk(urls, BATCH_SIZE);

  console.log(`[IndexNow] Mode: ${modeLabel} | Total URLs: ${urls.length} | Batches: ${batches.length}`);
  console.log(`[IndexNow] Key location: https://${HOST}/${key}.txt`);

  if (dryRun) {
    console.log(`[IndexNow] Dry run complete (no network request sent). First 5 URLs:`, urls.slice(0, 5));
    return;
  }

  let anyFailure = false;
  for (let i = 0; i < batches.length; i++) {
    try {
      const status = await submitBatch(key, batches[i], i, batches.length);
      if (status !== 200 && status !== 202) {
        anyFailure = true;
      }
    } catch (err) {
      anyFailure = true;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[IndexNow] Batch ${i + 1}/${batches.length} request error: ${msg}`);
    }
  }

  if (anyFailure) {
    if (nonBlocking) {
      console.warn('[IndexNow] Completed with non-200/202 status (non-blocking deploy mode; continuing).');
      return;
    }
    process.exit(1);
  }

  console.log(`[IndexNow] Done: ${urls.length} URL(s) accepted.`);
}

main().catch((err) => {
  const nonBlocking = process.argv.slice(2).includes('--non-blocking');
  const msg = err instanceof Error ? err.message : String(err);
  if (nonBlocking) {
    console.warn(`[IndexNow] Unexpected error (non-blocking deploy mode; continuing): ${msg}`);
    return;
  }
  console.error('[IndexNow] Error:', msg);
  process.exit(1);
});
