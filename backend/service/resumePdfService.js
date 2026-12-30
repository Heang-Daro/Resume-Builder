import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_INDEX = path.resolve(__dirname, '../public/index.html');

const renderSectionHeading = (doc, title, primaryColor, accentColor, x, width) => {
  doc.moveDown(0.6);
  doc.fillColor(primaryColor).font('Helvetica-Bold').fontSize(12).text(title.toUpperCase(), x, doc.y, { width });
  const lineY = doc.y + 2;
  doc.moveTo(x, lineY).lineTo(x + width, lineY).lineWidth(1.2).strokeColor(accentColor).stroke();
  doc.moveDown(0.4);
};

/**
 * Renders the real React template served at `/bot-render` to A4 PDF using Puppeteer.
 * Supports full Tailwind styling, 2-column layouts, icons, and Khmer/Unicode fonts.
 */
const generateFrontendReactPdfBuffer = async (resumeData, template) => {
  if (!fs.existsSync(PUBLIC_INDEX)) {
    throw new Error('Frontend build (backend/public/index.html) not found');
  }

  const port = Number(process.env.PORT) || 4000;
  const templateId = encodeURIComponent(template?.id || 'classic');
  const targetUrl = `http://127.0.0.1:${port}/bot-render?template=${templateId}`;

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
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.evaluateOnNewDocument((payload) => {
      window.__BOT_RESUME_DATA__ = payload;
    }, resumeData);

    await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 25_000 });
    await page.waitForSelector('[data-bot-render-ready="true"]', { timeout: 10_000 });
    await page.evaluate(() => document.fonts?.ready);

    const pdfUint8 = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });
    return Buffer.from(pdfUint8);
  } finally {
    await browser.close();
  }
};

/**
 * Fallback pure-JS PDFKit renderer when Puppeteer/Chrome or frontend build is unavailable.
 */
export const generatePdfKitFallbackBuffer = (resumeData, template) =>
  new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const primary = template?.primaryHex || '#1E3A5F';
      const accent = template?.accentHex || '#3B82F6';
      const pageWidth = doc.page.width;
      const contentX = 42;
      const contentWidth = pageWidth - 84;

      const fullName = resumeData.fullName || 'Candidate Resume';
      const designation = resumeData.designation || '';
      const contactParts = [
        resumeData.email,
        resumeData.phone,
        resumeData.location,
        resumeData.linkedin,
        resumeData.github,
        resumeData.website,
      ].filter((v) => typeof v === 'string' && v.trim());

      if (template?.layout === 'banner' || template?.layout === 'top-bar' || template?.layout === 'sidebar-left') {
        const bannerHeight = 96;
        doc.rect(0, 0, pageWidth, bannerHeight).fill(primary);
        doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(22).text(fullName, contentX, 24, {
          width: contentWidth,
        });
        if (designation) {
          doc.fillColor('#E2E8F0').font('Helvetica').fontSize(12).text(designation, contentX, doc.y + 2, {
            width: contentWidth,
          });
        }
        if (contactParts.length > 0) {
          doc.fillColor('#CBD5E1').font('Helvetica').fontSize(9).text(contactParts.join('  |  '), contentX, doc.y + 6, {
            width: contentWidth,
          });
        }
        doc.y = bannerHeight + 16;
      } else {
        doc.fillColor(primary).font('Helvetica-Bold').fontSize(22).text(fullName, contentX, 36, {
          width: contentWidth,
        });
        if (designation) {
          doc.fillColor(accent).font('Helvetica').fontSize(12).text(designation, contentX, doc.y + 2, {
            width: contentWidth,
          });
        }
        if (contactParts.length > 0) {
          doc.fillColor('#475569').font('Helvetica').fontSize(9).text(contactParts.join('  |  '), contentX, doc.y + 6, {
            width: contentWidth,
          });
        }
        doc.moveTo(contentX, doc.y + 8).lineTo(contentX + contentWidth, doc.y + 8).lineWidth(1.5).strokeColor(primary).stroke();
        doc.y += 16;
      }

      if (resumeData.summary) {
        renderSectionHeading(doc, 'Professional Summary', primary, accent, contentX, contentWidth);
        doc.fillColor('#1E293B').font('Helvetica').fontSize(10).text(resumeData.summary, contentX, doc.y, {
          width: contentWidth,
          lineGap: 2,
        });
      }

      if (Array.isArray(resumeData.workExsperiences) && resumeData.workExsperiences.length > 0) {
        renderSectionHeading(doc, 'Work Experience', primary, accent, contentX, contentWidth);
        for (const exp of resumeData.workExsperiences) {
          const roleLine = [exp.role, exp.company].filter(Boolean).join(' — ');
          const dateLine = [exp.startDate, exp.endDate].filter(Boolean).join(' - ');
          doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(10.5).text(roleLine || 'Experience', contentX, doc.y, {
            width: contentWidth,
          });
          if (dateLine) {
            doc.fillColor('#64748B').font('Helvetica-Oblique').fontSize(9).text(dateLine, contentX, doc.y, {
              width: contentWidth,
            });
          }
          if (exp.description) {
            doc.fillColor('#334155').font('Helvetica').fontSize(9.5).text(exp.description, contentX, doc.y + 2, {
              width: contentWidth,
              lineGap: 1.5,
            });
          }
          doc.moveDown(0.4);
        }
      }

      if (Array.isArray(resumeData.education) && resumeData.education.length > 0) {
        renderSectionHeading(doc, 'Education', primary, accent, contentX, contentWidth);
        for (const edu of resumeData.education) {
          const dateLine = [edu.startDate, edu.endDate].filter(Boolean).join(' - ');
          if (edu.desctiption) {
            doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(10).text(edu.desctiption, contentX, doc.y, {
              width: contentWidth,
            });
          }
          if (dateLine) {
            doc.fillColor('#64748B').font('Helvetica').fontSize(9).text(dateLine, contentX, doc.y, {
              width: contentWidth,
            });
          }
          doc.moveDown(0.3);
        }
      }

      if (Array.isArray(resumeData.skills) && resumeData.skills.length > 0) {
        renderSectionHeading(doc, 'Skills', primary, accent, contentX, contentWidth);
        const skillNames = resumeData.skills.map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean);
        doc.fillColor('#1E293B').font('Helvetica').fontSize(10).text(skillNames.join('  •  '), contentX, doc.y, {
          width: contentWidth,
          lineGap: 2,
        });
      }

      if (Array.isArray(resumeData.projects) && resumeData.projects.length > 0) {
        renderSectionHeading(doc, 'Projects', primary, accent, contentX, contentWidth);
        for (const proj of resumeData.projects) {
          if (proj.title) {
            doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(10).text(proj.title, contentX, doc.y, {
              width: contentWidth,
            });
          }
          if (proj.description) {
            doc.fillColor('#334155').font('Helvetica').fontSize(9.5).text(proj.description, contentX, doc.y, {
              width: contentWidth,
            });
          }
          doc.moveDown(0.3);
        }
      }

      if (Array.isArray(resumeData.certifications) && resumeData.certifications.length > 0) {
        renderSectionHeading(doc, 'Certifications', primary, accent, contentX, contentWidth);
        for (const cert of resumeData.certifications) {
          const line = [cert.title, cert.issuer, cert.year].filter(Boolean).join(' — ');
          if (line) {
            doc.fillColor('#1E293B').font('Helvetica').fontSize(9.5).text(`• ${line}`, contentX, doc.y, {
              width: contentWidth,
            });
          }
        }
      }

      if (Array.isArray(resumeData.languages) && resumeData.languages.length > 0) {
        renderSectionHeading(doc, 'Languages', primary, accent, contentX, contentWidth);
        const langs = resumeData.languages.map((l) => (typeof l === 'string' ? l : l?.name)).filter(Boolean);
        doc.fillColor('#1E293B').font('Helvetica').fontSize(10).text(langs.join('  •  '), contentX, doc.y, {
          width: contentWidth,
        });
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });

export const generateResumePdfBuffer = async (resumeData, template) => {
  try {
    return await generateFrontendReactPdfBuffer(resumeData, template);
  } catch (err) {
    console.warn('[ResumePDF] Puppeteer render failed, falling back to PDFKit:', err.message);
    return generatePdfKitFallbackBuffer(resumeData, template);
  }
};
