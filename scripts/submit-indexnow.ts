import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function extractLocs(relFile: string): string[] {
  const xml = fs.readFileSync(path.join(ROOT, relFile), 'utf8');
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
}

async function main() {
  const key = (process.env.INDEXNOW_KEY || '').trim();
  const host = 'gateready.ca';

  if (!key) {
    console.error('Missing INDEXNOW_KEY environment variable.');
    console.error('1. Generate an IndexNow hex key and host https://gateready.ca/<INDEXNOW_KEY>.txt');
    console.error('2. Run: INDEXNOW_KEY=your_key npx tsx scripts/submit-indexnow.ts');
    process.exit(1);
  }

  const urls = [...extractLocs('public/sitemap-en.xml'), ...extractLocs('public/sitemap-fr.xml')];
  const payload = {
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList: urls
  };

  console.log(`Submitting ${urls.length} canonical EN+FR URLs to IndexNow...`);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`IndexNow submission failed (${res.status}): ${body}`);
    process.exit(1);
  }

  console.log(`IndexNow accepted ${urls.length} URLs (HTTP ${res.status}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
