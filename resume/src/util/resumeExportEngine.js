import { toPng } from 'html-to-image'
import jsPDF from 'jspdf'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from "docx";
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

//
// ─────────────────────────────────────────────
// 4. DOCX EXPORT (NEW 🔥)
// ─────────────────────────────────────────────
// expects FULL resume object (not DOM node)





// expects the RESUME DATA OBJECT, not a DOM node


// expects the RESUME DATA OBJECT (the `data` from ResumeDataComponent), not a DOM node
export const exportResumeDOCX = async (data, filename = "resume") => {
  if (!data) throw new Error("Resume data not provided");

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

  const children = [];

  // ── Name + Designation ──
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.TITLE,
      children: [new TextRun({ text: profile.fullName || "Your Name", bold: true })],
    })
  );

  if (!isEmpty(profile.designation)) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: profile.designation, italics: true })],
      })
    );
  }

  // ── Contact line ──
  const contactLine = [
    contact.email,
    contact.phone,
    contact.location,
    contact.portfolio,
    contact.website,
    contact.linkedin,
    contact.github,
  ]
    .filter((v) => !isEmpty(v))
    .join("   |   ");

  if (contactLine) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: contactLine, size: 20 })],
      })
    );
  }

  // ── Summary ──
  if (!isEmpty(profile.summary)) {
    children.push(
      new Paragraph({ text: "Summary", heading: HeadingLevel.HEADING_2 }),
      new Paragraph({ text: profile.summary, spacing: { after: 200 } })
    );
  }

  // ── Work Experience ──
  if (work.length > 0) {
    children.push(new Paragraph({ text: "Experience", heading: HeadingLevel.HEADING_2 }));

    work.forEach((job) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: job.role || "", bold: true }),
            ...(!isEmpty(job.company)
              ? [new TextRun({ text: `  —  ${job.company}` })]
              : []),
          ],
        })
      );

      if (job.startDate || job.endDate) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `${job.startDate || ""} – ${job.endDate || "Present"}`,
                italics: true,
                size: 20,
              }),
            ],
          })
        );
      }

      if (!isEmpty(job.description)) {
        // split multi-line descriptions into separate paragraphs/bullets
        job.description
          .split(/\r?\n/)
          .map((line) => line.trim().replace(/^[•\-*]\s*/, ""))
          .filter(Boolean)
          .forEach((line) => {
            children.push(new Paragraph({ text: line, bullet: { level: 0 } }));
          });
      }

      children.push(new Paragraph({ text: "", spacing: { after: 100 } }));
    });
  }

  // ── Projects ──
  if (projects.length > 0) {
    children.push(new Paragraph({ text: "Projects", heading: HeadingLevel.HEADING_2 }));

    projects.forEach((p) => {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: p.title || "", bold: true })],
        })
      );

      const links = [
        !isEmpty(p.github) ? `Source: ${p.github}` : null,
        !isEmpty(p.liveDemo) ? `Live: ${p.liveDemo}` : null,
      ].filter(Boolean);

      if (links.length) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: links.join("   |   "), size: 20, italics: true })],
          })
        );
      }

      if (!isEmpty(p.description)) {
        children.push(new Paragraph({ text: p.description, spacing: { after: 100 } }));
      }
    });
  }

  // ── Education ──
  if (education.length > 0) {
    children.push(new Paragraph({ text: "Education", heading: HeadingLevel.HEADING_2 }));

    education.forEach((ed) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: ed.degree || "", bold: true }),
            ...(!isEmpty(ed.school) ? [new TextRun({ text: `  —  ${ed.school}` })] : []),
          ],
        })
      );

      if (ed.startDate || ed.endDate) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `${ed.startDate || ""} – ${ed.endDate || "Present"}`,
                italics: true,
                size: 20,
              }),
            ],
          })
        );
      }

      if (!isEmpty(ed.description)) {
        children.push(new Paragraph({ text: ed.description, spacing: { after: 100 } }));
      }
    });
  }

  // ── Certifications ──
  const validCerts = certifications
    .map((c) =>
      [c.title, c.issuer ? `(${c.issuer})` : null, c.year ? `– ${c.year}` : null]
        .filter((part) => !isEmpty(part))
        .join(" ")
    )
    .filter((label) => !isEmpty(label));

  if (validCerts.length > 0) {
    children.push(new Paragraph({ text: "Certifications", heading: HeadingLevel.HEADING_2 }));
    validCerts.forEach((label) => {
      children.push(new Paragraph({ text: label, bullet: { level: 0 } }));
    });
  }

  // ── Skills (array of objects: { name, progress }) ──
  if (skills.length > 0) {
    const skillNames = skills
      .map((s) => (typeof s === "string" ? s : s?.name || ""))
      .filter(Boolean);

    if (skillNames.length) {
      children.push(
        new Paragraph({ text: "Skills", heading: HeadingLevel.HEADING_2 }),
        new Paragraph({ text: skillNames.join(", "), spacing: { after: 100 } })
      );
    }
  }

  // ── Languages (array of objects: { name, progress }) ──
  if (languages.length > 0) {
    const langNames = languages
      .map((l) => (typeof l === "string" ? l : l?.name || ""))
      .filter(Boolean);

    if (langNames.length) {
      children.push(
        new Paragraph({ text: "Languages", heading: HeadingLevel.HEADING_2 }),
        new Paragraph({ text: langNames.join(", "), spacing: { after: 100 } })
      );
    }
  }

  // ── Interests (array of plain strings) ──
  if (interests.length > 0) {
    const interestNames = interests
      .map((i) => (typeof i === "string" ? i : i?.name || ""))
      .filter(Boolean);

    if (interestNames.length) {
      children.push(
        new Paragraph({ text: "Interests", heading: HeadingLevel.HEADING_2 }),
        new Paragraph({ text: interestNames.join(", ") })
      );
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 600, right: 680, bottom: 600, left: 680 },
          },
        },
        children,
      },
    ],
  });

  const docBlob = await Packer.toBlob(doc);
  saveAs(docBlob, `${filename}.docx`);
};