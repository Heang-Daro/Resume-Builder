import React, { useEffect, useMemo, useState } from 'react';
import { Check, Eye, FileText } from 'lucide-react';

const TEMPLATE_DETAILS = {
  charcoalCurve: { badge: 'New', meta: 'Charcoal curve' },
  classic: { badge: 'ATS-Friendly', meta: 'Classic layout' },
  coffee: { badge: 'Warm', meta: 'Editorial layout' },
  diagonalTeal: { badge: 'New', meta: 'Diagonal teal' },
  headerBanner: { badge: 'Modern', meta: 'Banner layout' },
  minimal: { badge: 'ATS-Friendly', meta: 'Minimal layout' },
  onyxTimeline: { badge: 'New', meta: 'Onyx timeline' },
  organicWave: { badge: 'New', meta: 'Organic wave' },
  premiumGrey: { badge: 'Pro', meta: 'Executive layout' },
  premiumTeal: { badge: 'Pro', meta: 'Modern layout' },
  ribbonSlate: { badge: 'New', meta: 'Ribbon slate' },
  slateHeader: { badge: 'New', meta: 'Slate header' },
  steelBlue: { badge: 'New', meta: 'Steel blue sidebar' },
  wedding: { badge: 'Creative', meta: 'Statement layout' },
};

const escapeSvgValue = (value) => String(value).replace(/["'<>]/g, '');

// Keep the gallery self-contained until a template supplies a saved thumbnail
// image. The SVG is still rendered by an <img>, so the same lazy-load,
// loading-state, and error-state behavior applies to future image assets.
const createThumbnailSource = (template, accentColor) => {
  const config = template?.config || {};
  const id = template?.id || '';
  if (id === 'charcoalCurve') {
    const charcoal = escapeSvgValue(accentColor || config.colors?.primary || '#4B4E4D');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" role="img" aria-label="${escapeSvgValue(template?.name || 'Charcoal Curve')} template preview">
      <rect width="600" height="800" fill="${charcoal}"/>
      <rect x="180" y="42" width="240" height="24" rx="8" fill="#ffffff" opacity=".95"/>
      <rect x="226" y="80" width="148" height="12" rx="6" fill="#e5e7eb" opacity=".82"/>
      <rect x="44" y="136" width="132" height="150" rx="14" fill="#e5e7eb" stroke="#ffffff" stroke-width="4"/>
      <rect x="34" y="308" width="152" height="22" rx="4" fill="#ffffff"/>
      <rect x="36" y="346" width="144" height="9" rx="4.5" fill="#e5e7eb" opacity=".8"/>
      <rect x="36" y="366" width="128" height="9" rx="4.5" fill="#e5e7eb" opacity=".8"/>
      <rect x="34" y="410" width="152" height="22" rx="4" fill="#ffffff"/>
      <rect x="36" y="448" width="130" height="9" rx="4.5" fill="#e5e7eb" opacity=".8"/>
      <rect x="36" y="468" width="116" height="9" rx="4.5" fill="#e5e7eb" opacity=".8"/>
      <rect x="34" y="512" width="152" height="22" rx="4" fill="#ffffff"/>
      <rect x="36" y="550" width="136" height="9" rx="4.5" fill="#e5e7eb" opacity=".8"/>
      <path d="M 244 136 H 584 V 784 H 208 V 172 A 36 36 0 0 1 244 136 Z" fill="#ffffff"/>
      <rect x="242" y="176" width="160" height="16" rx="6" fill="${charcoal}" opacity=".9"/>
      <rect x="242" y="204" width="308" height="2" fill="${charcoal}" opacity=".6"/>
      <rect x="242" y="228" width="290" height="11" rx="5.5" fill="#cbd5e1"/>
      <rect x="242" y="252" width="260" height="10" rx="5" fill="#e2e8f0"/>
      <rect x="242" y="276" width="276" height="10" rx="5" fill="#e2e8f0"/>
      <rect x="242" y="328" width="140" height="16" rx="6" fill="${charcoal}" opacity=".9"/>
      <rect x="242" y="356" width="308" height="2" fill="${charcoal}" opacity=".6"/>
      <rect x="242" y="380" width="295" height="11" rx="5.5" fill="#cbd5e1"/>
      <rect x="242" y="404" width="250" height="10" rx="5" fill="#e2e8f0"/>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  if (id === 'steelBlue') {
    const banner = escapeSvgValue(accentColor || config.colors?.primary || '#175873');
    const sidebar = '#3D738E';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" role="img" aria-label="${escapeSvgValue(template?.name || 'Steel Blue')} template preview">
      <rect width="600" height="800" fill="#ffffff"/>
      <rect width="228" height="800" fill="${sidebar}"/>
      <circle cx="114" cy="108" r="58" fill="#e2e8f0" stroke="${banner}" stroke-width="5"/>
      <rect x="24" y="196" width="180" height="24" fill="${banner}"/>
      <rect x="30" y="242" width="150" height="10" rx="5" fill="#1e293b" opacity=".75"/>
      <rect x="30" y="268" width="136" height="10" rx="5" fill="#1e293b" opacity=".75"/>
      <rect x="30" y="294" width="162" height="10" rx="5" fill="#1e293b" opacity=".75"/>
      <rect x="24" y="346" width="180" height="24" fill="${banner}"/>
      <rect x="30" y="390" width="166" height="9" rx="4.5" fill="#1e293b" opacity=".7"/>
      <rect x="30" y="410" width="150" height="9" rx="4.5" fill="#1e293b" opacity=".7"/>
      <rect x="24" y="468" width="180" height="24" fill="${banner}"/>
      <rect x="30" y="512" width="130" height="9" rx="4.5" fill="#1e293b" opacity=".7"/>
      <rect x="30" y="532" width="144" height="9" rx="4.5" fill="#1e293b" opacity=".7"/>
      <rect x="262" y="54" width="190" height="24" rx="6" fill="#0f172a"/>
      <rect x="262" y="122" width="130" height="14" rx="6" fill="${banner}"/>
      <rect x="262" y="146" width="302" height="2" fill="${banner}"/>
      <rect x="262" y="168" width="280" height="10" rx="5" fill="#cbd5e1"/>
      <rect x="262" y="216" width="140" height="14" rx="6" fill="${banner}"/>
      <rect x="262" y="240" width="302" height="2" fill="${banner}"/>
      <rect x="262" y="262" width="290" height="10" rx="5" fill="#cbd5e1"/>
      <rect x="262" y="286" width="250" height="10" rx="5" fill="#e2e8f0"/>
      <rect x="262" y="336" width="120" height="14" rx="6" fill="${banner}"/>
      <rect x="262" y="360" width="302" height="2" fill="${banner}"/>
      <rect x="262" y="384" width="140" height="10" rx="5" fill="#cbd5e1"/>
      <rect x="424" y="386" width="130" height="6" rx="3" fill="${banner}"/>
      <rect x="262" y="410" width="120" height="10" rx="5" fill="#cbd5e1"/>
      <rect x="424" y="412" width="100" height="6" rx="3" fill="${banner}"/>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  const accent = escapeSvgValue(accentColor || config.colors?.primary || '#7c3aed');
  const background = escapeSvgValue(config.background?.color || '#f8fafc');
  const hasSidebar = !['minimal', 'headerBanner', 'wedding'].includes(id);
  const headerHeight = id === 'headerBanner' ? 184 : id === 'minimal' ? 82 : 118;
  const sidebar = hasSidebar
    ? '<rect x="52" y="170" width="126" height="548" rx="8" fill="#f1f5f9"/><rect x="72" y="212" width="84" height="12" rx="6" fill="#cbd5e1"/><rect x="72" y="250" width="64" height="10" rx="5" fill="#cbd5e1"/><rect x="72" y="320" width="82" height="10" rx="5" fill="#cbd5e1"/><rect x="72" y="350" width="70" height="10" rx="5" fill="#cbd5e1"/>'
    : '';
  const contentX = hasSidebar ? 208 : 54;
  const contentWidth = hasSidebar ? 340 : 492;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" role="img" aria-label="${escapeSvgValue(template?.name || 'Resume')} template preview">
    <rect width="600" height="800" fill="${background}"/>
    <rect width="600" height="${headerHeight}" fill="${accent}"/>
    <circle cx="88" cy="${Math.round(headerHeight / 2)}" r="31" fill="#ffffff" opacity=".92"/>
    <rect x="140" y="${Math.max(34, Math.round(headerHeight / 2) - 24)}" width="230" height="20" rx="10" fill="#ffffff" opacity=".94"/>
    <rect x="140" y="${Math.max(68, Math.round(headerHeight / 2) + 12)}" width="148" height="11" rx="5.5" fill="#ffffff" opacity=".72"/>
    ${sidebar}
    <rect x="${contentX}" y="${headerHeight + 46}" width="${Math.round(contentWidth * 0.43)}" height="15" rx="7.5" fill="${accent}" opacity=".88"/>
    <rect x="${contentX}" y="${headerHeight + 80}" width="${contentWidth}" height="10" rx="5" fill="#cbd5e1"/>
    <rect x="${contentX}" y="${headerHeight + 105}" width="${Math.round(contentWidth * 0.86)}" height="10" rx="5" fill="#e2e8f0"/>
    <rect x="${contentX}" y="${headerHeight + 158}" width="${Math.round(contentWidth * 0.36)}" height="14" rx="7" fill="${accent}" opacity=".88"/>
    <rect x="${contentX}" y="${headerHeight + 193}" width="${contentWidth}" height="10" rx="5" fill="#cbd5e1"/>
    <rect x="${contentX}" y="${headerHeight + 218}" width="${Math.round(contentWidth * 0.9)}" height="10" rx="5" fill="#e2e8f0"/>
    <rect x="${contentX}" y="${headerHeight + 243}" width="${Math.round(contentWidth * 0.76)}" height="10" rx="5" fill="#e2e8f0"/>
    <rect x="${contentX}" y="${headerHeight + 296}" width="${Math.round(contentWidth * 0.4)}" height="14" rx="7" fill="${accent}" opacity=".88"/>
    <rect x="${contentX}" y="${headerHeight + 331}" width="${contentWidth}" height="10" rx="5" fill="#cbd5e1"/>
    <rect x="${contentX}" y="${headerHeight + 356}" width="${Math.round(contentWidth * 0.84)}" height="10" rx="5" fill="#e2e8f0"/>
    <rect x="${contentX}" y="${headerHeight + 381}" width="${Math.round(contentWidth * 0.7)}" height="10" rx="5" fill="#e2e8f0"/>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const ResumeThumbnailCard = React.memo(function ResumeThumbnailCard({
  template,
  isActive,
  onSelect,
  onPreview,
  customization = {},
}) {
  const { id, name } = template;
  const detail = TEMPLATE_DETAILS[id] || { badge: 'Modern', meta: 'Customizable' };
  const accentColor = customization.accentColor || template.config?.colors?.primary || '#7c3aed';
  const thumbnailSource = useMemo(
    () => template.thumbnail || template.thumbnailUrl || createThumbnailSource(template, accentColor),
    [template, accentColor],
  );
  const [imageState, setImageState] = useState('loading');

  useEffect(() => {
    setImageState(thumbnailSource ? 'loading' : 'error');
  }, [thumbnailSource]);

  const selectTemplate = () => onSelect?.(id);
  const previewTemplate = () => {
    if (onPreview) {
      onPreview(id, template);
      return;
    }

    selectTemplate();
  };

  return (
    <article
      className={`group h-full overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
        isActive
          ? 'border-violet-400 shadow-lg ring-2 ring-violet-500/30'
          : 'border-slate-200 shadow-sm hover:border-slate-300'
      }`}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
        <button
          type="button"
          onClick={selectTemplate}
          aria-label={`Select ${name} resume template`}
          aria-pressed={isActive}
          className="absolute inset-0 z-[1] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500"
        >
          <span className="sr-only">Select {name}</span>
        </button>

        {imageState === 'loading' && (
          <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-slate-200">
            <div className="h-1/4 bg-slate-300/80" />
            <div className="space-y-4 p-6">
              <div className="h-3 w-3/5 rounded bg-slate-300" />
              <div className="h-2 w-full rounded bg-slate-300/80" />
              <div className="h-2 w-5/6 rounded bg-slate-300/80" />
              <div className="mt-8 h-2 w-full rounded bg-slate-300/80" />
              <div className="h-2 w-4/5 rounded bg-slate-300/80" />
            </div>
          </div>
        )}

        {imageState !== 'error' ? (
          <img
            src={thumbnailSource}
            alt={`${name} resume template preview`}
            loading="lazy"
            decoding="async"
            onLoad={() => setImageState('loaded')}
            onError={() => setImageState('error')}
            className={`h-full w-full object-cover object-top transition duration-500 group-hover:scale-105 ${
              imageState === 'loaded' ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div
            role="img"
            aria-label={`${name} template preview is unavailable`}
            className="flex h-full flex-col items-center justify-center gap-3 bg-linear-to-br from-slate-100 to-slate-200 px-6 text-center text-slate-500"
          >
            <FileText aria-hidden="true" size={30} strokeWidth={1.5} />
            <div>
              <p className="text-sm font-semibold text-slate-700">Preview unavailable</p>
              <p className="mt-1 text-xs">You can still use this template.</p>
            </div>
          </div>
        )}

        <span className="absolute left-3 top-3 z-10 rounded-full border border-white/30 bg-slate-950/55 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm">
          {detail.badge}
        </span>

        {isActive && (
          <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-violet-700 shadow-sm">
            <Check aria-hidden="true" size={13} strokeWidth={2.5} />
            Selected
          </span>
        )}

        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-slate-900/40 p-4 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 max-md:pointer-events-auto max-md:opacity-100 md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100">
          <div className="flex w-full max-w-[15rem] flex-col gap-2.5">
            <button
              type="button"
              onClick={previewTemplate}
              aria-label={`Live preview ${name} template`}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-lg transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              <Eye aria-hidden="true" size={16} />
              Live Preview
            </button>
            <button
              type="button"
              onClick={selectTemplate}
              aria-label={`Use ${name} template`}
              className="inline-flex min-h-10 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              style={{ backgroundColor: accentColor }}
            >
              Use Template
            </button>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-3.5">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-slate-900" title={name}>
            {name}
          </h3>
          <div className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
            <span className="truncate">{detail.meta}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{template.config?.font?.family || 'Custom'}</span>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
          A4
        </span>
      </div>
    </article>
  );
});

export default ResumeThumbnailCard;
