const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const SYSTEM_PROMPT = `You are a structured CV/Resume data extractor.
Extract the user's resume information into STRICT JSON matching this exact schema (no markdown fences, JSON object only):
{
  "fullName": "string",
  "designation": "string (job title / target role)",
  "summary": "string (2-4 sentence professional summary)",
  "email": "string",
  "phone": "string",
  "location": "string",
  "linkedin": "string",
  "github": "string",
  "website": "string",
  "workExsperiences": [
    { "company": "string", "role": "string", "startDate": "string", "endDate": "string", "description": "string" }
  ],
  "education": [
    { "startDate": "string", "endDate": "string", "desctiption": "string (degree + school)" }
  ],
  "skills": [
    { "name": "string", "progress": 85 }
  ],
  "projects": [
    { "title": "string", "description": "string", "github": "string", "liveDemo": "string" }
  ],
  "certifications": [
    { "title": "string", "issuer": "string", "year": "string" }
  ],
  "languages": [
    { "name": "string", "progress": 90 }
  ],
  "interests": ["string"]
}
Leave unknown fields as empty string "" or empty array [].`;

const stripJsonFences = (raw) =>
  String(raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

const downloadFileBuffer = async (fileUrl) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(fileUrl, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Failed to download user file (${res.status})`);
    }
    const arrayBuf = await res.arrayBuffer();
    const contentType = res.headers.get('content-type') || 'application/octet-stream';
    return { buffer: Buffer.from(arrayBuf), contentType };
  } finally {
    clearTimeout(timeout);
  }
};

const callGeminiExtractor = async ({ text, filePart }) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const parts = [{ text: SYSTEM_PROMPT }];
  if (text) {
    parts.push({ text: `User provided resume details:\n${text}` });
  }
  if (filePart) {
    parts.push(filePart);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(DEFAULT_GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Gemini API failed (${response.status}): ${errText.slice(0, 200)}`);
    }

    const payload = await response.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return null;
    }
    return JSON.parse(stripJsonFences(rawText));
  } finally {
    clearTimeout(timeout);
  }
};

/**
 * Deterministic fallback parser when GEMINI_API_KEY is not configured.
 */
export const fallbackParseResumeText = (rawText, senderName = 'Candidate') => {
  const text = String(rawText || '').trim();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  const phoneMatch = text.match(/(?:\+?\d[\d\s\-()]{6,18}\d)/);
  const urlMatch = text.match(/https?:\/\/[^\s,]+/i);

  const fullName = lines[0] && lines[0].length <= 60 && !lines[0].includes('@')
    ? lines[0].replace(/^(name|full name)\s*[:\-]\s*/i, '')
    : senderName;

  const skillsLine = lines.find((l) => /^skills?\s*[:\-]/i.test(l));
  const skills = skillsLine
    ? skillsLine
        .replace(/^skills?\s*[:\-]\s*/i, '')
        .split(/[,;|]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12)
        .map((name) => ({ name, progress: 80 }))
    : [];

  const summaryLines = lines
    .filter((l) => l !== lines[0] && !/^skills?\s*[:\-]/i.test(l))
    .slice(0, 6);

  return {
    fullName: fullName || senderName,
    designation: lines[1] && lines[1].length <= 70 && !lines[1].includes('@') ? lines[1] : 'Professional',
    summary: summaryLines.join(' ') || text.slice(0, 500),
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0].trim() : '',
    location: '',
    linkedin: urlMatch && urlMatch[0].toLowerCase().includes('linkedin') ? urlMatch[0] : '',
    github: urlMatch && urlMatch[0].toLowerCase().includes('github') ? urlMatch[0] : '',
    website: urlMatch ? urlMatch[0] : '',
    workExsperiences: [],
    education: [],
    skills,
    projects: [],
    certifications: [],
    languages: [],
    interests: [],
  };
};

const MIME_BY_EXT = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.csv': 'text/csv',
  '.json': 'application/json',
  '.html': 'text/html',
};

const inferMimeType = (explicitMime, headerMime, fileName, fileUrl) => {
  const candidates = [explicitMime, headerMime]
    .map((m) => String(m || '').split(';')[0].trim().toLowerCase())
    .filter((m) => m && m !== 'application/octet-stream');
  if (candidates.length > 0) {
    return candidates[0];
  }
  const source = String(fileName || fileUrl || '').split('?')[0].toLowerCase();
  const dot = source.lastIndexOf('.');
  if (dot >= 0) {
    const ext = source.slice(dot);
    if (MIME_BY_EXT[ext]) {
      return MIME_BY_EXT[ext];
    }
  }
  return 'application/octet-stream';
};

export const extractStructuredResume = async ({ text, fileUrl, fileName, mimeType, senderName }) => {
  let resolvedText = text ? String(text).trim() : '';
  let filePart = null;

  if (fileUrl) {
    const { buffer, contentType } = await downloadFileBuffer(fileUrl);
    const effectiveMime = inferMimeType(mimeType, contentType, fileName, fileUrl);
    if (effectiveMime.startsWith('text/') || effectiveMime === 'application/json') {
      const fileText = buffer.toString('utf8');
      resolvedText = resolvedText ? `${resolvedText}\n\n${fileText}` : fileText;
    } else if (effectiveMime !== 'application/octet-stream') {
      // Supports application/pdf, image/png, image/jpeg, etc. via Gemini multimodal
      filePart = {
        inlineData: {
          mimeType: effectiveMime,
          data: buffer.toString('base64'),
        },
      };
    }
  }

  try {
    const aiResult = await callGeminiExtractor({ text: resolvedText, filePart });
    if (aiResult && typeof aiResult === 'object') {
      return aiResult;
    }
  } catch (err) {
    console.warn('[ResumeAI] Gemini extraction failed, falling back to text parser:', err.message);
  }

  return fallbackParseResumeText(resolvedText, senderName);
};
