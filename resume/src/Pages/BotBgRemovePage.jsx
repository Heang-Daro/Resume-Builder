import { useEffect, useState } from 'react';
import { removeBackground } from '@imgly/background-removal';

const MAX_DIM = 768;

const resizeDataUrl = (dataUrl, maxDim) =>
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
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Resize failed'))),
        'image/png',
      );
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

export default function BotBgRemovePage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    window.__removeBg = async (inputDataUrl) => {
      const resizedBlob = await resizeDataUrl(inputDataUrl, MAX_DIM);
      const outBlob = await removeBackground(resizedBlob, { model: 'isnet_quint8' });
      return blobToDataUrl(outBlob);
    };
    setReady(true);
    return () => {
      delete window.__removeBg;
    };
  }, []);

  return <div data-bg-remove-ready={ready ? 'true' : 'false'}>{ready ? 'ready' : 'loading'}</div>;
}
