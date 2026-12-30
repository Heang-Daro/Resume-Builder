import { useEffect, useState } from 'react';
import { removeBackground } from '@imgly/background-removal';

const MAX_AI_DIM = 768;
const MAX_STUDIO_DIM = 640;

const loadCanvasFromDataUrl = (dataUrl, maxDim) =>
  new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      resolve({ canvas, ctx, w, h });
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = dataUrl;
  });

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read blob'));
    reader.readAsDataURL(blob);
  });

const colorDist = (r1, g1, b1, r2, g2, b2) =>
  Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);

/**
 * Lightweight edge-seeded studio background cutout (uses ~0 extra RAM).
 * Removes uniform/solid studio backgrounds (blue, white, grey, etc.) while
 * preserving interior details via border-connected flood fill + soft feathering.
 */
const removeStudioBackground = async (inputDataUrl) => {
  const { canvas, ctx, w, h } = await loadCanvasFromDataUrl(inputDataUrl, MAX_STUDIO_DIM);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const sample = (x, y) => {
    const idx = (y * w + x) * 4;
    return [data[idx], data[idx + 1], data[idx + 2]];
  };

  const tl = sample(2, 2);
  const tr = sample(w - 3, 2);
  const tm = sample(Math.floor(w / 2), 2);

  // Require a reasonably uniform studio background at the top corners
  if (colorDist(...tl, ...tr) > 55) {
    return null;
  }

  const bgR = Math.round((tl[0] + tr[0] + tm[0]) / 3);
  const bgG = Math.round((tl[1] + tr[1] + tm[1]) / 3);
  const bgB = Math.round((tl[2] + tr[2] + tm[2]) / 3);

  const hardThresh = 42;
  const softThresh = 64;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const pos = y * w + x;
    if (visited[pos]) return;
    const idx = pos * 4;
    const dist = colorDist(data[idx], data[idx + 1], data[idx + 2], bgR, bgG, bgB);
    if (dist <= softThresh) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x += 1) {
    tryEnqueue(x, 0);
    tryEnqueue(x, h - 1);
  }
  for (let y = 0; y < h; y += 1) {
    tryEnqueue(0, y);
    tryEnqueue(w - 1, y);
  }

  let removedCount = 0;
  while (head < tail) {
    const pos = queue[head++];
    const x = pos % w;
    const y = (pos - x) / w;
    const idx = pos * 4;
    const dist = colorDist(data[idx], data[idx + 1], data[idx + 2], bgR, bgG, bgB);

    if (dist <= hardThresh) {
      data[idx + 3] = 0;
      removedCount += 1;
    } else {
      const alphaScale = (dist - hardThresh) / (softThresh - hardThresh);
      data[idx + 3] = Math.round(data[idx + 3] * Math.min(1, Math.max(0, alphaScale)));
      removedCount += 1;
    }

    if (dist <= hardThresh + 10) {
      tryEnqueue(x + 1, y);
      tryEnqueue(x - 1, y);
      tryEnqueue(x, y + 1);
      tryEnqueue(x, y - 1);
    }
  }

  // Only accept result if a meaningful background area was removed
  if (removedCount < w * h * 0.05) {
    return null;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

export default function BotBgRemovePage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    window.__removeBg = async (inputDataUrl, mode = 'studio') => {
      if (mode === 'ai') {
        const { canvas } = await loadCanvasFromDataUrl(inputDataUrl, MAX_AI_DIM);
        const blob = await new Promise((resolve, reject) =>
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Resize failed'))), 'image/png'),
        );
        const outBlob = await removeBackground(blob, { model: 'isnet_quint8' });
        return blobToDataUrl(outBlob);
      }
      return removeStudioBackground(inputDataUrl);
    };
    setReady(true);
    return () => {
      delete window.__removeBg;
    };
  }, []);

  return <div data-bg-remove-ready={ready ? 'true' : 'false'}>{ready ? 'ready' : 'loading'}</div>;
}
