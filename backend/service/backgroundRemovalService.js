import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_INDEX = path.resolve(__dirname, '../public/index.html');
const REMOVE_BG_ENDPOINT = 'https://api.remove.bg/v1.0/removebg';

const isLocalAiBgRemovalEnabled = () =>
  process.env.ENABLE_LOCAL_BG_REMOVAL === 'true' && fs.existsSync(PUBLIC_INDEX);

export const isBackgroundRemovalConfigured = () =>
  Boolean(process.env.REMOVE_BG_API_KEY?.trim()) || fs.existsSync(PUBLIC_INDEX);

const removeViaRemoveBgApi = async (imageUrl, apiKey) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const form = new FormData();
    form.append('image_url', imageUrl);
    form.append('size', 'auto');
    form.append('format', 'png');

    const response = await fetch(REMOVE_BG_ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'X-Api-Key': apiKey },
      body: form,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`[RemoveBG] API failed (${response.status}): ${errText.slice(0, 200)}`);
      return null;
    }

    const arrayBuf = await response.arrayBuffer();
    return `data:image/png;base64,${Buffer.from(arrayBuf).toString('base64')}`;
  } catch (err) {
    console.warn('[RemoveBG] Request error:', err.message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
};

const fetchImageAsDataUrl = async (imageUrl) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(imageUrl, { signal: controller.signal });
    if (!res.ok) return null;
    const contentType = (res.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${contentType};base64,${buf.toString('base64')}`;
  } finally {
    clearTimeout(timeout);
  }
};

const removeViaLocalPuppeteer = async (imageUrl, mode = 'studio') => {
  if (!fs.existsSync(PUBLIC_INDEX)) {
    return null;
  }

  const inputDataUrl = await fetchImageAsDataUrl(imageUrl);
  if (!inputDataUrl) {
    return null;
  }

  const port = Number(process.env.PORT) || 4000;
  const targetUrl = `http://127.0.0.1:${port}/bot-bg-remove`;
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--no-zygote',
      '--renderer-process-limit=1',
    ],
  });

  try {
    const page = await browser.newPage();
    await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 25_000 });
    await page.waitForSelector('[data-bg-remove-ready="true"]', { timeout: 10_000 });
    const outDataUrl = await page.evaluate(
      (dataUrl, bgMode) => window.__removeBg(dataUrl, bgMode),
      inputDataUrl,
      mode,
    );
    return typeof outDataUrl === 'string' && outDataUrl.startsWith('data:image/') ? outDataUrl : null;
  } catch (err) {
    console.warn(`[RemoveBG] Local Puppeteer (${mode}) background removal failed:`, err.message);
    return null;
  } finally {
    await browser.close();
  }
};

/**
 * Strips the background from a portrait photo URL and returns a PNG data URL.
 * Priority:
 * 1. remove.bg API if `REMOVE_BG_API_KEY` is configured
 * 2. Local AI WASM (`mode='ai'`) if `ENABLE_LOCAL_BG_REMOVAL=true`
 * 3. Lightweight Smart Studio Cutout (`mode='studio'`) — safe for 512MB Render
 */
export const removeImageBackgroundFromUrl = async (imageUrl) => {
  if (!imageUrl) {
    return null;
  }

  const apiKey = process.env.REMOVE_BG_API_KEY?.trim();
  if (apiKey) {
    const apiResult = await removeViaRemoveBgApi(imageUrl, apiKey);
    if (apiResult) {
      return apiResult;
    }
  }

  const mode = isLocalAiBgRemovalEnabled() ? 'ai' : 'studio';
  return removeViaLocalPuppeteer(imageUrl, mode);
};
