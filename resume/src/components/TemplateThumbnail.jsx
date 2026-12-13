import React from 'react';

// Renders a compact, readable thumbnail that visually represents a resume
// template using skeleton blocks instead of mounting the full component.
// Designed to fit inside a 150x210 card and preserve A4 aspect ratio.
const TemplateThumbnail = ({ template, customization = {} }) => {
  const CARD_W = 150;
  const CARD_H = 210;

  // Use 85% of card height for the preview area (keeps margin)
  const previewH = Math.round(CARD_H * 0.85); // ~178
  const a4Ratio = 794 / 1123; // width/height
  const previewW = Math.round(previewH * a4Ratio); // maintain A4 aspect

  const id = (template?.id || template?.name || '').toLowerCase();

  // default accents and layout
  let accent = customization.accentColor || '#9333ea';
  let bg = '#ffffff';
  let headerRatio = 0.14; // portion of previewH
  let sidebarRatio = 0.26; // portion of previewW
  let showSidebar = true;
  let headerRounded = false;

  // tweak per-template to visually differentiate templates
  if (id.includes('minimal')) {
    headerRatio = 0.10;
    sidebarRatio = 0.18;
    showSidebar = false;
    accent = customization.accentColor || '#2563eb';
  } else if (id.includes('coffee')) {
    accent = customization.accentColor || '#8b5e3c';
    headerRatio = 0.12;
    sidebarRatio = 0.22;
    headerRounded = true;
  } else if (id.includes('prim') || id.includes('prem') || id.includes('premuin')) {
    // premium variants
    accent = customization.accentColor || '#0ea5a2';
    headerRatio = 0.13;
    sidebarRatio = 0.28;
    headerRounded = false;
  } else if (id.includes('head') || id.includes('header')) {
    // header banner template: large full-width header and small sidebar
    accent = customization.accentColor || '#9333ea';
    headerRatio = 0.18;
    sidebarRatio = 0.20;
    headerRounded = true;
  }

  // Layout measurements inside the preview viewport
  const headerH = Math.round(previewH * headerRatio);
  const sidebarW = Math.round(previewW * sidebarRatio);
  const contentW = previewW - (showSidebar ? sidebarW : 0) - 12; // gap

  const nameBarW = Math.round(contentW * 0.6);

  const headerBg = id.includes('minimal') ? 'rgba(37,99,235,0.85)' : accent;

  return (
    <div
      role="img"
      aria-label={`${template?.name || 'Template'} thumbnail`}
      className="flex items-center justify-center"
      style={{ width: CARD_W, height: CARD_H }}
    >
      <div
        style={{
          width: previewW,
          height: previewH,
          borderRadius: 8,
          overflow: 'hidden',
          boxShadow: '0 6px 18px rgba(15,23,42,0.06)',
          background: bg,
        }}
      >
        {/* Header */}
        <div
          style={{
            height: headerH,
            background: headerBg,
            display: 'flex',
            alignItems: 'center',
            padding: 6,
            borderTopLeftRadius: headerRounded ? 8 : 0,
            borderTopRightRadius: headerRounded ? 8 : 0,
          }}
        >
          <div style={{ width: headerH - 8, height: headerH - 8, borderRadius: (headerH - 8) / 2, background: '#fff', marginRight: 8 }} />
          <div style={{ height: headerH - 14, width: nameBarW, borderRadius: 4, background: 'rgba(255,255,255,0.9)' }} />
        </div>

        {/* Body */}
        <div style={{ display: 'flex', gap: 8, padding: 8 }}>
          {/* Sidebar (optional) */}
          {showSidebar && (
            <div style={{ width: sidebarW, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ width: '100%', height: 10, borderRadius: 4, background: '#f3f4f6' }} />
              <div style={{ width: '70%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
              <div style={{ width: '100%', height: 8, borderRadius: 4, background: '#f3f4f6', marginTop: 4 }} />
              <div style={{ width: '90%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />

              {/* Skill bars */}
              <div style={{ marginTop: 6 }}>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <div style={{ width: 12, height: 6, borderRadius: 3, background: '#f3f4f6' }} />
                    <div style={{ flex: 1, height: 6, borderRadius: 6, background: 'linear-gradient(90deg, ' + accent + ' 60%, #f3f4f6 60%)' }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Content area */}
          <div style={{ width: contentW, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ width: '100%', height: 10, borderRadius: 4, background: '#eef2ff' }} />
            <div style={{ width: '85%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
            <div style={{ width: '100%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
            <div style={{ width: '100%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />

            <div style={{ width: '100%', height: 1, background: '#edf2f7', marginTop: 6 }} />

            {/* Two-column block */}
            <div style={{ display: 'flex', gap: 6 }}>
              <div style={{ width: '60%', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ width: '100%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
                <div style={{ width: '90%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
                <div style={{ width: '80%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
              </div>
              <div style={{ width: '40%', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ width: '100%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
                <div style={{ width: '100%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
              </div>
            </div>

            <div style={{ width: '60%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
            <div style={{ width: '90%', height: 8, borderRadius: 4, background: '#f3f4f6' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(TemplateThumbnail);
