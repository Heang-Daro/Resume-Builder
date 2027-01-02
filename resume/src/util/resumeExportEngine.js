import { toPng } from 'html-to-image'
import jsPDF from 'jspdf'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  TableLayoutType,
  HeightRule,
  WidthType,
  ShadingType,
  ImageRun,
} from "docx";
import QRCode from "qrcode";
import { saveAs } from "file-saver";

const isEmpty = (val) => !val || (typeof val === "string" && val.trim() === "");

const A4_WIDTH_MM = 210
const A4_HEIGHT_MM = 297

// ─────────────────────────────
// 1. CAPTURE NODE
// ─────────────────────────────
export const captureResume = async (node) => {
    if (!node) throw new Error('Export node not found')

    if (node.offsetHeight === 0 || node.offsetWidth === 0) {
        throw new Error('Export node has zero size — content not rendered yet')
    }

    const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: '#ffffff',
        skipFonts: true,
    })

    return dataUrl
}

// ─────────────────────────────
// 2. PDF EXPORT (FIXED)
// ─────────────────────────────
export const exportResumePDF = async (node, filename = 'resume') => {
    const imgData = await captureResume(node)

    const pdf = new jsPDF({
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
    })

    const img = new Image()
    img.src = imgData

    await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = () => reject(new Error('Failed to load image'))
    })

    const imgWidthMM = A4_WIDTH_MM
    const imgHeightMM = (img.height * imgWidthMM) / img.width

    let heightLeft = imgHeightMM

    pdf.addImage(imgData, 'PNG', 0, 0, imgWidthMM, imgHeightMM)
    heightLeft -= A4_HEIGHT_MM

    while (heightLeft > 0) {
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, -(imgHeightMM - heightLeft), imgWidthMM, imgHeightMM)
        heightLeft -= A4_HEIGHT_MM
    }

    pdf.save(`${filename}.pdf`)
}

// ─────────────────────────────
// 3. PNG EXPORT
// ─────────────────────────────
export const exportResumePNG = async (node, filename = 'resume') => {
    const imgData = await captureResume(node)

    const a = document.createElement('a')
    a.href = imgData
    a.download = `${filename}.png`
    a.click()
}

// ─────────────────────────────
// 4. TEMPLATE-MATCHED DOCX EXPORT
// ─────────────────────────────
const DOCX_TEMPLATE_STYLES = {
  steelBlue: { layout: 'sidebar-left', sidebarBg: '3D738E', bannerBg: '175873', accent: '175873', sidebarText: '111827', bannerText: 'FFFFFF' },
  charcoalCurve: { layout: 'sidebar-left', sidebarBg: '4B4E4D', bannerBg: 'FFFFFF', accent: '4B4E4D', sidebarText: 'F3F4F6', bannerText: '4B4E4D' },
  onyxTimeline: { layout: 'sidebar-left', sidebarBg: '2F2F2F', bannerBg: '3F3F46', accent: '2F2F2F', sidebarText: 'E5E7EB', bannerText: 'FFFFFF' },
  ribbonSlate: { layout: 'sidebar-left', sidebarBg: 'E6E7E9', bannerBg: '4B4B4B', accent: '4B4B4B', sidebarText: '1F2937', bannerText: 'FFFFFF' },
  diagonalTeal: { layout: 'sidebar-left', sidebarBg: '214E57', bannerBg: '183C43', accent: '214E57', sidebarText: 'E5E7EB', bannerText: 'FFFFFF' },
  slateHeader: { layout: 'sidebar-left', sidebarBg: '6B6B6B', bannerBg: '525252', accent: '6B6B6B', sidebarText: 'F3F4F6', bannerText: 'FFFFFF' },
  organicWave: { layout: 'sidebar-left', sidebarBg: 'F5F3EF', bannerBg: '4A4A48', accent: '4A4A48', sidebarText: '1F2937', bannerText: 'FFFFFF' },
  coffee: { layout: 'sidebar-left', sidebarBg: '5C4033', bannerBg: '473026', accent: '5C4033', sidebarText: 'FDF8F3', bannerText: 'FFFFFF' },
  premiumGrey: { layout: 'sidebar-left', sidebarBg: '2D3748', bannerBg: '1A202C', accent: '2D3748', sidebarText: 'E2E8F0', bannerText: 'FFFFFF' },
  premiumTeal: { layout: 'sidebar-left', sidebarBg: '0F766E', bannerBg: '115E59', accent: '0F766E', sidebarText: 'F0FDFA', bannerText: 'FFFFFF' },
  headerBanner: { layout: 'banner', sidebarBg: 'F8FAFC', bannerBg: '312E81', accent: '312E81', sidebarText: '1E293B', bannerText: 'FFFFFF' },
  wedding: { layout: 'banner', sidebarBg: 'FFF1F2', bannerBg: '9F1239', accent: 'BE123C', sidebarText: '1F2937', bannerText: 'FFFFFF' },
  classic: { layout: 'banner', sidebarBg: 'F8FAFC', bannerBg: '1E3A5F', accent: '1E3A5F', sidebarText: '1E293B', bannerText: 'FFFFFF' },
  minimal: { layout: 'minimal', sidebarBg: 'FFFFFF', bannerBg: '111827', accent: '111827', sidebarText: '111827', bannerText: 'FFFFFF' },
};

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const dataUrlToUint8 = (dataUrl) => {
  const commaIdx = String(dataUrl || '').indexOf(',');
  if (commaIdx < 0) return null;
  const header = dataUrl.slice(0, commaIdx).toLowerCase();
  const type = header.includes('png') ? 'png' : 'jpg';
  const bin = atob(dataUrl.slice(commaIdx + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return { data: bytes, type };
};

const loadBrowserImageBytes = async (src, circularBorderHex = null) => {
  const raw = String(src || '').trim();
  if (!raw) return null;
  if (!circularBorderHex) {
    if (raw.startsWith('data:image/')) return dataUrlToUint8(raw);
    try {
      const res = await fetch(raw);
      if (!res.ok) return null;
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      return { data: new Uint8Array(await res.arrayBuffer()), type: ct.includes('png') ? 'png' : 'jpg' };
    } catch {
      return null;
    }
  }
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = raw;
    });
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const borderW = 8;
    const r = size / 2;
    ctx.beginPath();
    ctx.arc(r, r, r - borderW / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    const minSide = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
    const sx = ((img.naturalWidth || img.width) - minSide) / 2;
    const sy = ((img.naturalHeight || img.height) - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
    ctx.restore();
    ctx.lineWidth = borderW;
    ctx.strokeStyle = `#${circularBorderHex.replace('#', '')}`;
    ctx.beginPath();
    ctx.arc(r, r, r - borderW / 2, 0, Math.PI * 2);
    ctx.stroke();
    return dataUrlToUint8(canvas.toDataURL('image/png'));
  } catch {
    return raw.startsWith('data:image/') ? dataUrlToUint8(raw) : null;
  }
};

const normalizeDocxPortfolioUrl = (raw) => {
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

export const exportResumeDOCX = async (data, filename = "resume", templateId = "classic") => {
  if (!data) throw new Error("Resume data not provided");

  const style = DOCX_TEMPLATE_STYLES[templateId] || DOCX_TEMPLATE_STYLES.classic;
  const {
    profile = {},
    contact = {},
    work = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    interests = [],
  } = data;

  const [photoImg, qrImg] = await Promise.all([
    loadBrowserImageBytes(profile.profilePreviewUrl, style.bannerBg),
    (async () => {
      const validUrl = normalizeDocxPortfolioUrl(contact.portfolio);
      if (!validUrl) return null;
      try {
        const url = await QRCode.toDataURL(validUrl, { width: 160, margin: 1 });
        return dataUrlToUint8(url);
      } catch {
        return null;
      }
    })(),
  ]);

  const makeBanner = (title) =>
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 140, after: 80 },
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: style.bannerBg },
      children: [new TextRun({ text: `  ${title}  `, bold: true, size: 19, color: style.bannerText })],
    });

  const makeMainHeading = (title) =>
    new Paragraph({
      spacing: { before: 160, after: 70 },
      border: { bottom: { color: style.accent, space: 3, style: BorderStyle.SINGLE, size: 8 } },
      children: [new TextRun({ text: title, bold: true, size: 22, color: style.accent })],
    });

  const makeBullet = (text, colorHex = '374151', size = 18) =>
    new Paragraph({
      spacing: { after: 35 },
      indent: { left: 220, hanging: 140 },
      children: [
        new TextRun({ text: '•  ', bold: true, size, color: colorHex }),
        new TextRun({ text: String(text || '').trim().replace(/^[•\-*]\s*/, ''), size, color: colorHex }),
      ],
    });

  const contactEntries = [
    ['Phone', contact.phone],
    ['Email', contact.email],
    ['Address', contact.location],
    ['Portfolio', contact.portfolio],
    ['GitHub', contact.github],
    ['LinkedIn', contact.linkedin],
    ['Website', contact.website],
  ].filter(([, val]) => !isEmpty(val));

  const sidebarChildren = [];
  if (photoImg) {
    sidebarChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new ImageRun({ data: photoImg.data, type: photoImg.type, transformation: { width: 108, height: 108 } })],
      })
    );
  }
  if (contactEntries.length) {
    sidebarChildren.push(makeBanner('Contact Information'));
    contactEntries.forEach(([label, val]) => {
      sidebarChildren.push(
        new Paragraph({
          spacing: { after: 55 },
          children: [
            new TextRun({ text: `${label}: `, bold: true, size: 17, color: style.sidebarText }),
            new TextRun({ text: String(val), italics: true, size: 17, color: style.sidebarText }),
          ],
        })
      );
    });
  }
  if (!isEmpty(profile.summary)) {
    sidebarChildren.push(makeBanner('About me'));
    sidebarChildren.push(new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: profile.summary, size: 17, color: style.sidebarText })] }));
  }
  if (skills.length) {
    sidebarChildren.push(makeBanner('Professional Skills'));
    skills.forEach((s) => {
      const name = typeof s === 'string' ? s : s?.name || '';
      if (!isEmpty(name)) sidebarChildren.push(makeBullet(name, style.sidebarText, 17));
    });
  }
  if (interests.length) {
    sidebarChildren.push(makeBanner('Interests'));
    interests.forEach((item) => {
      const name = typeof item === 'string' ? item : item?.name || '';
      if (!isEmpty(name)) sidebarChildren.push(makeBullet(name, style.sidebarText, 17));
    });
  }
  if (qrImg) {
    sidebarChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 140, after: 40 },
        children: [new ImageRun({ data: qrImg.data, type: qrImg.type, transformation: { width: 72, height: 72 } })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'SCAN PORTFOLIO', bold: true, size: 14, color: style.sidebarText })],
      })
    );
  }

  const mainChildren = [];
  if (style.layout === 'sidebar-left') {
    mainChildren.push(
      new Paragraph({
        spacing: { after: 30 },
        children: [new TextRun({ text: (profile.fullName || 'Your Name').toUpperCase(), bold: true, size: 34, color: '111827' })],
      })
    );
    if (!isEmpty(profile.designation)) {
      mainChildren.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [new TextRun({ text: profile.designation.toUpperCase(), bold: true, size: 18, color: style.accent })],
        })
      );
    }
  } else if (!isEmpty(profile.summary)) {
    mainChildren.push(makeMainHeading('Profile / Summary'));
    mainChildren.push(new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: profile.summary, size: 18, color: '374151' })] }));
  }

  if (work.length) {
    mainChildren.push(makeMainHeading('Experience'));
    work.forEach((job) => {
      const dates = [job.startDate, job.endDate].filter(Boolean).join(' – ');
      mainChildren.push(
        new Paragraph({
          spacing: { before: 60, after: 30 },
          children: [
            new TextRun({ text: `${job.role || ''}${job.company ? ` — ${job.company}` : ''}`, bold: true, size: 19, color: '111827' }),
            ...(dates ? [new TextRun({ text: `   (${dates})`, italics: true, size: 17, color: '6B7280' })] : []),
          ],
        })
      );
      if (!isEmpty(job.description)) {
        job.description.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line) => mainChildren.push(makeBullet(line, '374151', 18)));
      }
    });
  }

  if (education.length) {
    mainChildren.push(makeMainHeading('Education'));
    education.forEach((ed) => {
      const dates = [ed.startDate, ed.endDate].filter(Boolean).join('-');
      const title = [ed.degree, ed.school, ed.description].filter((v) => !isEmpty(v)).join(' — ');
      if (title || dates) {
        mainChildren.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              ...(dates ? [new TextRun({ text: `${dates}: `, bold: true, size: 18, color: '111827' })] : []),
              new TextRun({ text: title, size: 18, color: '374151' }),
            ],
          })
        );
      }
    });
  }

  if (languages.length) {
    mainChildren.push(makeMainHeading('Languages'));
    const langRows = languages
      .map((l) => {
        const name = typeof l === 'string' ? l : l?.name || '';
        if (isEmpty(name)) return null;
        const pct = Math.max(20, Math.min(100, Number(l?.progress) || 80));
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
                    new TextRun({ text: name, bold: true, size: 18, color: '111827' }),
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
      })
      .filter(Boolean);
    if (langRows.length) {
      mainChildren.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: NO_BORDERS, rows: langRows }));
    }
  }

  if (projects.length) {
    mainChildren.push(makeMainHeading('Projects'));
    projects.forEach((proj) => {
      if (isEmpty(proj.title)) return;
      mainChildren.push(new Paragraph({ spacing: { before: 60, after: 25 }, children: [new TextRun({ text: proj.title, bold: true, size: 19, color: '111827' })] }));
      if (!isEmpty(proj.description)) {
        mainChildren.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: proj.description, size: 18, color: '374151' })] }));
      }
    });
  }

  const validCerts = certifications
    .map((c) => [c.title, c.issuer, c.year].filter((v) => !isEmpty(v)).join(' — '))
    .filter((v) => !isEmpty(v));
  if (validCerts.length) {
    mainChildren.push(makeMainHeading('Certifications'));
    validCerts.forEach((label) => mainChildren.push(makeBullet(label, '374151', 18)));
  }

  if (style.layout !== 'sidebar-left' && skills.length) {
    mainChildren.push(makeMainHeading('Skills'));
    skills.forEach((s) => {
      const name = typeof s === 'string' ? s : s?.name || '';
      if (!isEmpty(name)) mainChildren.push(makeBullet(name, '374151', 18));
    });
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
                        children: [new ImageRun({ data: photoImg.data, type: photoImg.type, transformation: { width: 84, height: 84 } })],
                      }),
                    ]
                  : []),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: (profile.fullName || 'Your Name').toUpperCase(), bold: true, size: 34, color: style.layout === 'minimal' ? '111827' : 'FFFFFF' })],
                }),
                ...(!isEmpty(profile.designation)
                  ? [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: profile.designation, size: 20, color: style.layout === 'minimal' ? '4B5563' : 'E5E7EB' })] })]
                  : []),
                ...(contactEntries.length
                  ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60 }, children: [new TextRun({ text: contactEntries.map(([, v]) => v).join('  |  '), size: 16, color: style.layout === 'minimal' ? '4B5563' : 'E5E7EB' })] })]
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

  const docBlob = await Packer.toBlob(doc);
  saveAs(docBlob, `${filename}.docx`);
};
