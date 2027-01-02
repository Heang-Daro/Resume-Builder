import React, { useMemo } from 'react';
import QRCode from 'qrcode';

const normalizePortfolioUrl = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed || /\s/.test(trimmed)) return '';
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname || !parsed.hostname.includes('.')) return '';
    return parsed.toString();
  } catch {
    return '';
  }
};

/**
 * Renders a crisp, synchronous SVG QR code for a Portfolio URL so it scans
 * reliably in both live browser previews and Puppeteer A4 PDF exports.
 */
const PortfolioQrCode = ({ url, size = 64, label = 'Scan Portfolio', darkBg = false }) => {
  const normalizedUrl = useMemo(() => normalizePortfolioUrl(url), [url]);

  const qrSvgData = useMemo(() => {
    if (!normalizedUrl) return null;
    try {
      const qr = QRCode.create(normalizedUrl, { errorCorrectionLevel: 'M' });
      const count = qr.modules.size;
      const cells = [];
      for (let r = 0; r < count; r += 1) {
        for (let c = 0; c < count; c += 1) {
          if (qr.modules.get(r, c)) {
            cells.push(`M${c},${r}h1v1h-1z`);
          }
        }
      }
      return { count, path: cells.join('') };
    } catch {
      return null;
    }
  }, [normalizedUrl]);

  if (!qrSvgData) return null;

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <div
        className="bg-white p-1.5 rounded-md shadow-xs border border-gray-200"
        style={{ width: size + 12, height: size + 12 }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${qrSvgData.count} ${qrSvgData.count}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={`QR code for ${normalizedUrl}`}
        >
          <rect width={qrSvgData.count} height={qrSvgData.count} fill="#ffffff" />
          <path d={qrSvgData.path} fill="#111827" />
        </svg>
      </div>
      {label && (
        <span
          className={`text-[9.5px] font-semibold tracking-wide uppercase ${
            darkBg ? 'text-gray-200' : 'text-gray-600'
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
};

export default PortfolioQrCode;
