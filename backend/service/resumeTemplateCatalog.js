import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const THUMBNAIL_DIR = path.resolve(__dirname, '../assets/thumbnails');

/**
 * Catalog of Resume templates matching `resume/src/components/templates/*`.
 * - 3 FREE templates: classic, minimal, coffee
 * - 4 PREMIUM templates: headerBanner, premiumGrey, premiumTeal, wedding
 */
export const RESUME_TEMPLATE_CATALOG = [
  {
    id: 'classic',
    name: 'Classic Professional',
    tier: 'FREE',
    layout: 'top-bar',
    primaryHex: '#1E3A5F',
    accentHex: '#3B82F6',
    bgHex: '#FFFFFF',
    description: 'Clean navy header with structured experience & education sections.',
  },
  {
    id: 'minimal',
    name: 'Minimal Clean',
    tier: 'FREE',
    layout: 'minimal',
    primaryHex: '#111827',
    accentHex: '#6B7280',
    bgHex: '#FFFFFF',
    description: 'Crisp typography-first monochrome layout for any industry.',
  },
  {
    id: 'coffee',
    name: 'Coffee Warm',
    tier: 'FREE',
    layout: 'sidebar-left',
    primaryHex: '#5C4033',
    accentHex: '#C68B59',
    bgHex: '#FDF8F3',
    description: 'Warm espresso sidebar with balanced two-column readability.',
  },
  {
    id: 'charcoalCurve',
    name: 'Charcoal Curve',
    tier: 'FREE',
    layout: 'sidebar-left',
    primaryHex: '#4B4E4D',
    accentHex: '#FFFFFF',
    bgHex: '#FFFFFF',
    description: 'Matte charcoal sidebar & header with a curved white experience card.',
  },
  {
    id: 'steelBlue',
    name: 'Steel Blue',
    tier: 'FREE',
    layout: 'sidebar-left',
    primaryHex: '#3D738E',
    accentHex: '#175873',
    bgHex: '#FFFFFF',
    description: 'Steel-blue sidebar with circular photo, skill bars, and star language ratings.',
  },
  {
    id: 'onyxTimeline',
    name: 'Onyx Timeline',
    tier: 'FREE',
    layout: 'sidebar-left',
    primaryHex: '#2F2F2F',
    accentHex: '#1F2937',
    bgHex: '#FFFFFF',
    description: 'Dark onyx sidebar with overlapping portrait and vertical timeline.',
  },
  {
    id: 'ribbonSlate',
    name: 'Ribbon Slate',
    tier: 'FREE',
    layout: 'sidebar-left',
    primaryHex: '#4B4B4B',
    accentHex: '#E6E7E9',
    bgHex: '#FFFFFF',
    description: 'Light grey sidebar with folded ribbon banners and 2-column experience.',
  },
  {
    id: 'diagonalTeal',
    name: 'Diagonal Teal',
    tier: 'FREE',
    layout: 'sidebar-left',
    primaryHex: '#214E57',
    accentHex: '#D4A373',
    bgHex: '#FFFFFF',
    description: 'Deep teal sidebar with diagonal portrait crop and timeline.',
  },
  {
    id: 'slateHeader',
    name: 'Slate Header',
    tier: 'FREE',
    layout: 'sidebar-left',
    primaryHex: '#6B6B6B',
    accentHex: '#E8E6E1',
    bgHex: '#FFFFFF',
    description: 'Warm grey top header band with overlapping dark-grey sidebar.',
  },
  {
    id: 'organicWave',
    name: 'Organic Wave',
    tier: 'FREE',
    layout: 'sidebar-left',
    primaryHex: '#4A4A48',
    accentHex: '#B5ABA0',
    bgHex: '#FFFFFF',
    description: 'Soft taupe corner waves with pill-shaped sidebar headings.',
  },
  {
    id: 'headerBanner',
    name: 'Executive Header Banner',
    tier: 'PREMIUM',
    layout: 'banner',
    primaryHex: '#312E81',
    accentHex: '#6366F1',
    bgHex: '#FFFFFF',
    description: 'Bold full-width indigo banner for senior & leadership roles.',
  },
  {
    id: 'premiumGrey',
    name: 'Premium Grey & Gold',
    tier: 'PREMIUM',
    layout: 'sidebar-left',
    primaryHex: '#27272A',
    accentHex: '#D97706',
    bgHex: '#FAFAFA',
    description: 'Executive charcoal sidebar accented with warm amber gold.',
  },
  {
    id: 'premiumTeal',
    name: 'Premium Teal Modern',
    tier: 'PREMIUM',
    layout: 'sidebar-left',
    primaryHex: '#0F766E',
    accentHex: '#14B8A6',
    bgHex: '#FFFFFF',
    description: 'Modern teal accent column with visual skill bars.',
  },
  {
    id: 'wedding',
    name: 'Creative Elegance',
    tier: 'PREMIUM',
    layout: 'banner',
    primaryHex: '#881337',
    accentHex: '#E11D48',
    bgHex: '#FFF9FA',
    description: 'Stylish rose-accented editorial layout for creative portfolios.',
  },
];

export const getTemplatesByTier = (tier) =>
  RESUME_TEMPLATE_CATALOG.filter((tpl) => tpl.tier === tier);

export const findTemplateById = (id) =>
  RESUME_TEMPLATE_CATALOG.find((tpl) => tpl.id.toLowerCase() === String(id || '').trim().toLowerCase()) || null;

// --- Pure-Node PNG Thumbnail Generator (no native canvas/sharp dependency) ---

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
};

const pngChunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
};

const hexToRgb = (hex) => {
  const clean = hex.replace('#', '');
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
};

export const getTemplateThumbnailBuffer = (template) => {
  if (template?.id) {
    const filePath = path.join(THUMBNAIL_DIR, `${template.id}.png`);
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath);
    }
  }
  return renderTemplateThumbnailPng(template);
};

/**
 * Generates a crisp 280x396 PNG preview card representing the template's layout and colors.
 */
export const renderTemplateThumbnailPng = (template) => {
  const width = 280;
  const height = 396;
  const [bgR, bgG, bgB] = hexToRgb(template.bgHex);
  const [priR, priG, priB] = hexToRgb(template.primaryHex);
  const [accR, accG, accB] = hexToRgb(template.accentHex);

  const stride = width * 3 + 1;
  const raw = Buffer.alloc(stride * height);

  const setPixel = (x, y, r, g, b) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const offset = y * stride + 1 + x * 3;
    raw[offset] = r;
    raw[offset + 1] = g;
    raw[offset + 2] = b;
  };

  const fillRect = (x0, y0, w, h, r, g, b) => {
    for (let y = y0; y < y0 + h; y += 1) {
      for (let x = x0; x < x0 + w; x += 1) {
        setPixel(x, y, r, g, b);
      }
    }
  };

  // Page background + subtle border
  fillRect(0, 0, width, height, bgR, bgG, bgB);
  fillRect(0, 0, width, 2, 226, 232, 240);
  fillRect(0, height - 2, width, 2, 226, 232, 240);
  fillRect(0, 0, 2, height, 226, 232, 240);
  fillRect(width - 2, 0, 2, height, 226, 232, 240);

  if (template.layout === 'sidebar-left') {
    fillRect(0, 0, 90, height, priR, priG, priB);
    // Avatar circle placeholder (square rounded look)
    fillRect(22, 24, 46, 46, accR, accG, accB);
    // Sidebar skeleton lines
    fillRect(16, 90, 58, 8, 255, 255, 255);
    fillRect(16, 108, 46, 5, 226, 232, 240);
    fillRect(16, 120, 52, 5, 226, 232, 240);
    fillRect(16, 148, 56, 7, accR, accG, accB);
    fillRect(16, 164, 58, 5, 226, 232, 240);
    fillRect(16, 176, 44, 5, 226, 232, 240);
    fillRect(16, 188, 50, 5, 226, 232, 240);
    // Main column
    fillRect(108, 28, 130, 14, priR, priG, priB);
    fillRect(108, 48, 90, 7, accR, accG, accB);
    fillRect(108, 74, 150, 2, accR, accG, accB);
    for (let block = 0; block < 3; block += 1) {
      const by = 92 + block * 88;
      fillRect(108, by, 72, 8, priR, priG, priB);
      fillRect(108, by + 16, 152, 5, 148, 163, 184);
      fillRect(108, by + 28, 140, 5, 148, 163, 184);
      fillRect(108, by + 40, 126, 5, 148, 163, 184);
      fillRect(108, by + 52, 146, 5, 148, 163, 184);
    }
  } else if (template.layout === 'banner' || template.layout === 'top-bar') {
    const bannerH = template.layout === 'banner' ? 84 : 64;
    fillRect(0, 0, width, bannerH, priR, priG, priB);
    fillRect(22, 18, 140, 14, 255, 255, 255);
    fillRect(22, 38, 100, 7, accR, accG, accB);
    if (template.layout === 'banner') {
      fillRect(22, 54, 170, 5, 226, 232, 240);
    }
    for (let block = 0; block < 3; block += 1) {
      const by = bannerH + 24 + block * 90;
      fillRect(22, by, 84, 8, priR, priG, priB);
      fillRect(22, by + 13, 236, 2, accR, accG, accB);
      fillRect(22, by + 22, 228, 5, 148, 163, 184);
      fillRect(22, by + 34, 210, 5, 148, 163, 184);
      fillRect(22, by + 46, 220, 5, 148, 163, 184);
      fillRect(22, by + 58, 180, 5, 148, 163, 184);
    }
  } else {
    // Minimal
    fillRect(24, 26, 150, 14, priR, priG, priB);
    fillRect(24, 46, 110, 6, accR, accG, accB);
    fillRect(24, 62, 232, 2, priR, priG, priB);
    for (let block = 0; block < 3; block += 1) {
      const by = 82 + block * 94;
      fillRect(24, by, 76, 8, priR, priG, priB);
      fillRect(24, by + 16, 230, 5, 148, 163, 184);
      fillRect(24, by + 28, 216, 5, 148, 163, 184);
      fillRect(24, by + 40, 224, 5, 148, 163, 184);
      fillRect(24, by + 52, 190, 5, 148, 163, 184);
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
};
