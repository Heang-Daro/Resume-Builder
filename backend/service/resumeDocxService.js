import {
  AlignmentType,
  BorderStyle,
  Document,
  HeightRule,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import QRCode from 'qrcode';

const cleanText = (val) => String(val || '').trim();

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const TEMPLATE_STYLES = {
  steelBlue: { layout: 'sidebar-left', sidebarBg: '3D738E', bannerBg: '175873', accent: '175873', sidebarText: '111827', sidebarHeadingText: 'FFFFFF', bannerText: 'FFFFFF' },
  charcoalCurve: { layout: 'sidebar-left', sidebarBg: '4B4E4D', bannerBg: 'FFFFFF', accent: '4B4E4D', sidebarText: 'F3F4F6', sidebarHeadingText: 'FFFFFF', bannerText: '4B4E4D' },
  onyxTimeline: { layout: 'sidebar-left', sidebarBg: '2F2F2F', bannerBg: '3F3F46', accent: '2F2F2F', sidebarText: 'E5E7EB', sidebarHeadingText: 'FFFFFF', bannerText: 'FFFFFF' },
  ribbonSlate: { layout: 'sidebar-left', sidebarBg: 'E6E7E9', bannerBg: '4B4B4B', accent: '4B4B4B', sidebarText: '1F2937', sidebarHeadingText: '111827', bannerText: 'FFFFFF' },
  diagonalTeal: { layout: 'sidebar-left', sidebarBg: '214E57', bannerBg: '183C43', accent: '214E57', sidebarText: 'E5E7EB', sidebarHeadingText: 'D4A373', bannerText: 'FFFFFF' },
  slateHeader: { layout: 'sidebar-left', sidebarBg: '6B6B6B', bannerBg: '525252', accent: '6B6B6B', sidebarText: 'F3F4F6', sidebarHeadingText: 'FFFFFF', bannerText: 'FFFFFF' },
  organicWave: { layout: 'sidebar-left', sidebarBg: 'F5F3EF', bannerBg: '4A4A48', accent: '4A4A48', sidebarText: '1F2937', sidebarHeadingText: '111827', bannerText: 'FFFFFF' },
  coffee: { layout: 'sidebar-left', sidebarBg: '5C4033', bannerBg: '473026', accent: '5C4033', sidebarText: 'FDF8F3', sidebarHeadingText: 'FFFFFF', bannerText: 'FFFFFF' },
  premiumGrey: { layout: 'sidebar-left', sidebarBg: '2D3748', bannerBg: '1A202C', accent: '2D3748', sidebarText: 'E2E8F0', sidebarHeadingText: 'FFFFFF', bannerText: 'FFFFFF' },
  premiumTeal: { layout: 'sidebar-left', sidebarBg: '0F766E', bannerBg: '115E59', accent: '0F766E', sidebarText: 'F0FDFA', sidebarHeadingText: 'FFFFFF', bannerText: 'FFFFFF' },
  headerBanner: { layout: 'banner', sidebarBg: 'F8FAFC', bannerBg: '312E81', accent: '312E81', sidebarText: '1E293B', sidebarHeadingText: '312E81', bannerText: 'FFFFFF' },
  wedding: { layout: 'banner', sidebarBg: 'FFF1F2', bannerBg: '9F1239', accent: 'BE123C', sidebarText: '1F2937', sidebarHeadingText: '9F1239', bannerText: 'FFFFFF' },
  classic: { layout: 'banner', sidebarBg: 'F8FAFC', bannerBg: '1E3A5F', accent: '1E3A5F', sidebarText: '1E293B', sidebarHeadingText: '1E3A5F', bannerText: 'FFFFFF' },
  minimal: { layout: 'minimal', sidebarBg: 'FFFFFF', bannerBg: '111827', accent: '111827', sidebarText: '111827', sidebarHeadingText: '111827', bannerText: 'FFFFFF' },
};

const normalizePortfolioUrl = (raw) => {
  const trimmed = cleanText(raw);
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

const loadImageBuffer = async (src) => {
  const raw = cleanText(src);
  if (!raw) return null;
  if (raw.startsWith('data:image/')) {
    const commaIdx = raw.indexOf(',');
    if (commaIdx < 0) return null;
    const header = raw.slice(0, commaIdx).toLowerCase();
    const type = header.includes('png') ? 'png' : 'jpg';
    return { buffer: Buffer.from(raw.slice(commaIdx + 1), 'base64'), type };
  }
  if (/^https?:\/\//i.test(raw)) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const res = await fetch(raw, { signal: controller.signal });
      if (!res.ok) return null;
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      const type = ct.includes('png') ? 'png' : 'jpg';
      return { buffer: Buffer.from(await res.arrayBuffer()), type };
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }
  return null;
};

const makeSidebarBanner = (title, bgHex, textHex) =>
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 140, after: 80 },
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: bgHex },
    children: [
      new TextRun({
        text: `  ${title}  `,
        bold: true,
        size: 19,
        color: textHex,
      }),
    ],
  });

const makeMainHeading = (title, accentHex) =>
  new Paragraph({
    spacing: { before: 160, after: 70 },
    border: {
      bottom: {
        color: accentHex,
        space: 3,
        style: BorderStyle.SINGLE,
        size: 8,
      },
    },
    children: [
      new TextRun({
        text: title,
        bold: true,
        size: 22,
        color: accentHex,
      }),
    ],
  });

const makeBullet = (text, colorHex = '374151', size = 18) =>
  new Paragraph({
    spacing: { after: 35 },
    indent: { left: 220, hanging: 140 },
    children: [
      new TextRun({ text: '•  ', bold: true, size, color: colorHex }),
      new TextRun({
        text: cleanText(text).replace(/^[•\-*]\s*/, ''),
        size,
        color: colorHex,
      }),
    ],
  });

/**
 * Generates an editable Word (.docx) CV that mirrors the chosen template's
 * 2-column layout, theme colors, portrait photo, and Portfolio QR code.
 */
export const generateResumeDocxBuffer = async (draft = {}, template = {}) => {
  const tplId = template?.id || 'classic';
  const style = TEMPLATE_STYLES[tplId] || TEMPLATE_STYLES.classic;

  const p = draft?.profileInfo || {};
  const c = draft?.contactInfor || {};
  const work = (Array.isArray(draft?.workExsperiences) ? draft.workExsperiences : []).filter(
    (w) => cleanText(w?.role) || cleanText(w?.company) || cleanText(w?.description),
  );
  const edu = (Array.isArray(draft?.education) ? draft.education : []).filter(
    (e) => cleanText(e?.school) || cleanText(e?.degree) || cleanText(e?.description || e?.desctiption) || cleanText(e?.startDate),
  );
  const skills = (Array.isArray(draft?.skills) ? draft.skills : []).filter((s) => cleanText(s?.name));
  const projects = (Array.isArray(draft?.projects) ? draft.projects : []).filter((proj) => cleanText(proj?.title));
  const certs = (Array.isArray(draft?.certifications) ? draft.certifications : []).filter(
    (cert) => cleanText(cert?.title) || cleanText(cert?.issuer) || cleanText(cert?.year),
  );
  const languages = (Array.isArray(draft?.languages) ? draft.languages : []).filter((l) => cleanText(l?.name));
  const interests = (Array.isArray(draft?.interests) ? draft.interests : []).filter(cleanText);

  const [photoImg, qrBuffer] = await Promise.all([
    loadImageBuffer(p.profilePreviewUrl),
    (async () => {
      const validUrl = normalizePortfolioUrl(c.portfolio);
      if (!validUrl) return null;
      try {
        return await QRCode.toBuffer(validUrl, { type: 'png', width: 160, margin: 1 });
      } catch {
        return null;
      }
    })(),
  ]);

  const contactEntries = [
    ['Phone', c.phone],
    ['Email', c.email],
    ['Address', c.location],
    ['Portfolio', c.portfolio],
    ['GitHub', c.github],
    ['LinkedIn', c.linkedin],
    ['Website', c.website],
  ].filter(([, val]) => cleanText(val));

  // Build Sidebar Content (for 2-column templates)
  const sidebarChildren = [];
  if (photoImg) {
    sidebarChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [
          new ImageRun({
            data: photoImg.buffer,
            type: photoImg.type,
            transformation: { width: 108, height: 108 },
          }),
        ],
      }),
    );
  }

  if (contactEntries.length) {
    sidebarChildren.push(makeSidebarBanner('Contact Information', style.bannerBg, style.bannerText));
    for (const [label, val] of contactEntries) {
      sidebarChildren.push(
        new Paragraph({
          spacing: { after: 55 },
          children: [
            new TextRun({ text: `${label}: `, bold: true, size: 17, color: style.sidebarText }),
            new TextRun({ text: cleanText(val), italics: true, size: 17, color: style.sidebarText }),
          ],
        }),
      );
    }
  }

  if (cleanText(p.summary)) {
    sidebarChildren.push(makeSidebarBanner('About me', style.bannerBg, style.bannerText));
    sidebarChildren.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: cleanText(p.summary), size: 17, color: style.sidebarText })],
      }),
    );
  }

  if (skills.length) {
    sidebarChildren.push(makeSidebarBanner('Professional Skills', style.bannerBg, style.bannerText));
    for (const s of skills) {
      sidebarChildren.push(makeBullet(s.name, style.sidebarText, 17));
    }
  }

  if (interests.length) {
    sidebarChildren.push(makeSidebarBanner('Interests', style.bannerBg, style.bannerText));
    for (const item of interests) {
      sidebarChildren.push(makeBullet(item, style.sidebarText, 17));
    }
  }

  if (qrBuffer) {
    sidebarChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 140, after: 40 },
        children: [
          new ImageRun({
            data: qrBuffer,
            type: 'png',
            transformation: { width: 72, height: 72 },
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: 'SCAN PORTFOLIO',
            bold: true,
            size: 14,
            color: style.sidebarText,
          }),
        ],
      }),
    );
  }

  // Build Main Content
  const mainChildren = [];

  if (style.layout === 'sidebar-left') {
    mainChildren.push(
      new Paragraph({
        spacing: { after: 30 },
        children: [
          new TextRun({
            text: cleanText(p.fullName || draft?.fullName || 'Your Name').toUpperCase(),
            bold: true,
            size: 34,
            color: '111827',
          }),
        ],
      }),
    );
    if (cleanText(p.designation)) {
      mainChildren.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: cleanText(p.designation).toUpperCase(),
              bold: true,
              size: 18,
              color: style.accent,
            }),
          ],
        }),
      );
    }
  }

  if (style.layout !== 'sidebar-left' && cleanText(p.summary)) {
    mainChildren.push(makeMainHeading('Profile / Summary', style.accent));
    mainChildren.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: cleanText(p.summary), size: 18, color: '374151' })],
      }),
    );
  }

  if (work.length) {
    mainChildren.push(makeMainHeading('Experience', style.accent));
    for (const item of work) {
      const dates = [item.startDate, item.endDate].filter(Boolean).join(' – ');
      mainChildren.push(
        new Paragraph({
          spacing: { before: 60, after: 30 },
          children: [
            new TextRun({
              text: `${cleanText(item.role || 'Role')}${item.company ? ` — ${cleanText(item.company)}` : ''}`,
              bold: true,
              size: 19,
              color: '111827',
            }),
            ...(dates
              ? [new TextRun({ text: `   (${dates})`, italics: true, size: 17, color: '6B7280' })]
              : []),
          ],
        }),
      );
      if (cleanText(item.description)) {
        const lines = cleanText(item.description)
          .split(/\r?\n/)
          .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
          .filter(Boolean);
        for (const line of lines) {
          mainChildren.push(makeBullet(line, '374151', 18));
        }
      }
    }
  }

  if (edu.length) {
    mainChildren.push(makeMainHeading('Education', style.accent));
    for (const item of edu) {
      const dates = [item.startDate, item.endDate].filter(Boolean).join('-');
      const title = [item.degree, item.school, item.description || item.desctiption]
        .map(cleanText)
        .filter(Boolean)
        .join(' — ');
      if (title || dates) {
        mainChildren.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              ...(dates ? [new TextRun({ text: `${dates}: `, bold: true, size: 18, color: '111827' })] : []),
              new TextRun({ text: title, size: 18, color: '374151' }),
            ],
          }),
        );
      }
    }
  }

  if (languages.length) {
    mainChildren.push(makeMainHeading('Languages', style.accent));
    const langRows = languages
      .filter((lang) => cleanText(lang.name))
      .map((lang) => {
        const pct = Math.max(20, Math.min(100, Number(lang.progress) || 80));
        const starsCount = Math.max(1, Math.min(5, Math.round(pct / 20)));
        const starsText = '★'.repeat(starsCount) + '☆'.repeat(5 - starsCount);
        return new TableRow({
          children: [
            new TableCell({
              width: { size: 65, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [
                new Paragraph({
                  spacing: { after: 35 },
                  children: [
                    new TextRun({ text: '•  ', bold: true, size: 18, color: '111827' }),
                    new TextRun({ text: cleanText(lang.name), bold: true, size: 18, color: '111827' }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 35, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { after: 35 },
                  children: [new TextRun({ text: starsText, size: 20, color: style.accent })],
                }),
              ],
            }),
          ],
        });
      });
    if (langRows.length) {
      mainChildren.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: NO_BORDERS, rows: langRows }));
    }
  }

  if (projects.length) {
    mainChildren.push(makeMainHeading('Projects', style.accent));
    for (const proj of projects) {
      mainChildren.push(
        new Paragraph({
          spacing: { before: 60, after: 25 },
          children: [new TextRun({ text: cleanText(proj.title), bold: true, size: 19, color: '111827' })],
        }),
      );
      if (cleanText(proj.description)) {
        mainChildren.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [new TextRun({ text: cleanText(proj.description), size: 18, color: '374151' })],
          }),
        );
      }
    }
  }

  if (certs.length) {
    mainChildren.push(makeMainHeading('Certifications', style.accent));
    for (const cert of certs) {
      const label = [cert.title, cert.issuer, cert.year].map(cleanText).filter(Boolean).join(' — ');
      if (label) mainChildren.push(makeBullet(label, '374151', 18));
    }
  }

  if (style.layout !== 'sidebar-left' && skills.length) {
    mainChildren.push(makeMainHeading('Skills', style.accent));
    for (const s of skills) {
      mainChildren.push(makeBullet(s.name, '374151', 18));
    }
  }

  let docChildren = [];

  if (style.layout === 'sidebar-left') {
    docChildren = [
      new Table({
        width: { size: 11906, type: WidthType.DXA },
        columnWidths: [4286, 7620],
        layout: TableLayoutType.FIXED,
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            height: { value: 16838, rule: HeightRule.ATLEAST },
            children: [
              new TableCell({
                width: { size: 4286, type: WidthType.DXA },
                shading: { type: ShadingType.CLEAR, color: 'auto', fill: style.sidebarBg },
                margins: { top: 320, bottom: 320, left: 260, right: 240 },
                borders: NO_BORDERS,
                children: sidebarChildren.length ? sidebarChildren : [new Paragraph('')],
              }),
              new TableCell({
                width: { size: 7620, type: WidthType.DXA },
                shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'FFFFFF' },
                margins: { top: 320, bottom: 320, left: 320, right: 280 },
                borders: NO_BORDERS,
                children: mainChildren.length ? mainChildren : [new Paragraph('')],
              }),
            ],
          }),
        ],
      }),
    ];
  } else {
    // Top Banner + Body for banner/minimal templates
    const bannerHeader = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { type: ShadingType.CLEAR, color: 'auto', fill: style.layout === 'minimal' ? 'FFFFFF' : style.bannerBg },
              margins: { top: 220, bottom: 220, left: 260, right: 260 },
              borders: NO_BORDERS,
              children: [
                ...(photoImg
                  ? [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 80 },
                        children: [
                          new ImageRun({
                            data: photoImg.buffer,
                            type: photoImg.type,
                            transformation: { width: 84, height: 84 },
                          }),
                        ],
                      }),
                    ]
                  : []),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: cleanText(p.fullName || draft?.fullName || 'Your Name').toUpperCase(),
                      bold: true,
                      size: 34,
                      color: style.layout === 'minimal' ? '111827' : 'FFFFFF',
                    }),
                  ],
                }),
                ...(cleanText(p.designation)
                  ? [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({
                            text: cleanText(p.designation),
                            size: 20,
                            color: style.layout === 'minimal' ? '4B5563' : 'E5E7EB',
                          }),
                        ],
                      }),
                    ]
                  : []),
                ...(contactEntries.length
                  ? [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 60 },
                        children: [
                          new TextRun({
                            text: contactEntries.map(([, v]) => cleanText(v)).join('  |  '),
                            size: 16,
                            color: style.layout === 'minimal' ? '4B5563' : 'E5E7EB',
                          }),
                        ],
                      }),
                    ]
                  : []),
              ],
            }),
          ],
        }),
      ],
    });
    docChildren = [bannerHeader, ...mainChildren];
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 18, color: '1F2937' },
          paragraph: { spacing: { line: 240, after: 40 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: style.layout === 'sidebar-left'
              ? { top: 0, right: 0, bottom: 0, left: 0 }
              : { top: 480, right: 560, bottom: 480, left: 560 },
          },
        },
        children: docChildren,
      },
    ],
  });

  return Packer.toBuffer(doc);
};
