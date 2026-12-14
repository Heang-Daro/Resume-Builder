import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../../resume/dist');
const OUT_DIR = path.resolve(__dirname, '../assets/thumbnails');

const TEMPLATE_IDS = [
  'classic',
  'minimal',
  'coffee',
  'headerBanner',
  'premiumGrey',
  'premiumTeal',
  'wedding',
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.mjs': 'application/javascript; charset=utf-8',
};

const startStaticServer = () =>
  new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });

const run = async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const { server, port } = await startStaticServer();
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();
    page.on('pageerror', (err) => console.error('PAGE ERROR:', err.message));
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });

    for (const id of TEMPLATE_IDS) {
      const url = `http://127.0.0.1:${port}/bot-render?template=${encodeURIComponent(id)}`;
      await page.goto(url, { waitUntil: 'networkidle0', timeout: 25_000 });
      await page.waitForSelector('[data-bot-render-ready="true"]', { timeout: 10_000 });
      await page.evaluate(() => document.fonts?.ready);
      const outPath = path.join(OUT_DIR, `${id}.png`);
      await page.screenshot({
        path: outPath,
        clip: { x: 0, y: 0, width: 794, height: 1123 },
      });
      console.log(`Captured ${id}.png`);
    }
  } finally {
    await browser.close();
    server.close();
  }
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
