import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';

const cleanText = (val) => String(val || '').trim();

const makeSectionHeading = (title, accentHex = '1E3A5F') =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 140, after: 60 },
    border: {
      bottom: {
        color: accentHex.replace('#', ''),
        space: 3,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 20,
        color: accentHex.replace('#', ''),
      }),
    ],
  });

const makeBullet = (text) =>
  new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 35 },
    children: [new TextRun({ text: cleanText(text).replace(/^[•\-*]\s*/, ''), size: 19, color: '374151' })],
  });

/**
 * Generates an editable Word (.docx) CV buffer from the session's draftResume.
 */
export const generateResumeDocxBuffer = async (draft = {}, template = {}) => {
  const accent = String(template?.primaryHex || '#1E3A5F').replace('#', '');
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

  const children = [];

  // Header: Full Name & Designation
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: cleanText(p.fullName || draft?.fullName || 'Your Name').toUpperCase(),
          bold: true,
          size: 36,
          color: accent,
        }),
      ],
    }),
  );

  if (cleanText(p.designation)) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: cleanText(p.designation),
            bold: true,
            size: 22,
            color: '4B5563',
          }),
        ],
      }),
    );
  }

  const contactLine = [
    c.phone && `Phone: ${cleanText(c.phone)}`,
    c.email && `Email: ${cleanText(c.email)}`,
    c.location && `Address: ${cleanText(c.location)}`,
    c.portfolio && `Portfolio: ${cleanText(c.portfolio)}`,
    c.github && `GitHub: ${cleanText(c.github)}`,
    c.linkedin && `LinkedIn: ${cleanText(c.linkedin)}`,
    c.website && `Website: ${cleanText(c.website)}`,
  ]
    .filter(Boolean)
    .join('  |  ');

  if (contactLine) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: contactLine, size: 18, color: '4B5563' })],
      }),
    );
  }

  // Summary
  if (cleanText(p.summary)) {
    children.push(makeSectionHeading('Profile / Summary', accent));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: cleanText(p.summary), size: 20, color: '374151' })],
      }),
    );
  }

  // Experience
  if (work.length) {
    children.push(makeSectionHeading('Work Experience', accent));
    for (const item of work) {
      const dates = [item.startDate, item.endDate].filter(Boolean).join(' – ');
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({
              text: `${cleanText(item.role || 'Role')}${item.company ? ` — ${cleanText(item.company)}` : ''}`,
              bold: true,
              size: 21,
              color: '111827',
            }),
            ...(dates
              ? [new TextRun({ text: `   (${dates})`, italics: true, size: 19, color: '6B7280' })]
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
          children.push(makeBullet(line));
        }
      }
    }
  }

  // Education
  if (edu.length) {
    children.push(makeSectionHeading('Education', accent));
    for (const item of edu) {
      const dates = [item.startDate, item.endDate].filter(Boolean).join(' – ');
      const title = [item.degree, item.school, item.description || item.desctiption]
        .map(cleanText)
        .filter(Boolean)
        .join(' — ');
      if (title || dates) {
        children.push(
          new Paragraph({
            spacing: { after: 80 },
            children: [
              ...(dates
                ? [new TextRun({ text: `${dates}: `, bold: true, size: 20, color: '111827' })]
                : []),
              new TextRun({ text: title, size: 20, color: '374151' }),
            ],
          }),
        );
      }
    }
  }

  // Skills
  if (skills.length) {
    children.push(makeSectionHeading('Skills', accent));
    for (const s of skills) {
      if (cleanText(s.name)) {
        children.push(makeBullet(s.name));
      }
    }
  }

  // Projects
  if (projects.length) {
    children.push(makeSectionHeading('Projects', accent));
    for (const proj of projects) {
      if (!cleanText(proj.title)) continue;
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [new TextRun({ text: cleanText(proj.title), bold: true, size: 21, color: '111827' })],
        }),
      );
      if (cleanText(proj.description)) {
        children.push(
          new Paragraph({
            spacing: { after: 80 },
            children: [new TextRun({ text: cleanText(proj.description), size: 20, color: '374151' })],
          }),
        );
      }
    }
  }

  // Certifications
  if (certs.length) {
    children.push(makeSectionHeading('Certifications', accent));
    for (const cert of certs) {
      const label = [cert.title, cert.issuer, cert.year].map(cleanText).filter(Boolean).join(' — ');
      if (label) children.push(makeBullet(label));
    }
  }

  // Languages
  if (languages.length) {
    children.push(makeSectionHeading('Languages', accent));
    for (const lang of languages) {
      if (cleanText(lang.name)) {
        const level = lang.progress ? `${lang.progress}%` : 'Fluent';
        children.push(makeBullet(`${cleanText(lang.name)} (${level})`));
      }
    }
  }

  // Interests
  if (interests.filter(cleanText).length) {
    children.push(makeSectionHeading('Interests', accent));
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: interests.map(cleanText).filter(Boolean).join(' • '),
            size: 20,
            color: '374151',
          }),
        ],
      }),
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 520, right: 560, bottom: 520, left: 560 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
};
