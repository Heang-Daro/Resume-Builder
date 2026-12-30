import { fallbackParseResumeText } from './resumeAiParserService.js';

const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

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

export const hasMinimumResumeQuality = (draft) => {
  if (!draft || typeof draft !== 'object') return false;
  const profile = draft.profileInfo || {};
  const contact = draft.contactInfor || {};
  const fullName = String(profile.fullName || draft.fullName || '').trim();
  const hasContact = Boolean(
    String(contact.email || draft.email || '').trim() ||
    String(contact.phone || draft.phone || '').trim(),
  );
  const workCount = Array.isArray(draft.workExsperiences) ? draft.workExsperiences.length : 0;
  const eduCount = Array.isArray(draft.education) ? draft.education.length : 0;
  const skillCount = Array.isArray(draft.skills) ? draft.skills.length : 0;
  return Boolean(fullName && hasContact && (workCount > 0 || eduCount > 0 || skillCount >= 2));
};

const LANGUAGE_NAMES = {
  en: 'English',
  km: 'Khmer (ភាសាខ្មែរ)',
  zh: 'Chinese (中文)',
  vi: 'Vietnamese (Tiếng Việt)',
  ja: 'Japanese (日本語)',
  ko: 'Korean (한국어)',
  fr: 'French (Français)',
  es: 'Spanish (Español)',
};

const detectTargetLanguage = (userText, fallbackCode, chatHistory = []) => {
  const text = String(userText || '').trim();
  const lower = text.toLowerCase();
  if (/[\u1780-\u17FF]/.test(text) || /\b(khmer|cambodian)\b/i.test(lower)) return 'km';
  if (/[\u3040-\u30FF]/.test(text) || /\bjapanese\b/i.test(lower)) return 'ja';
  if (/[\uAC00-\uD7AF]/.test(text) || /\bkorean\b/i.test(lower)) return 'ko';
  if (/[\u4E00-\u9FFF]/.test(text) || /\bchinese\b/i.test(lower)) return 'zh';
  if (/[ăâđêôơưĂÂĐÊÔƠƯ]/.test(text) || /\bvietnamese\b/i.test(lower)) return 'vi';

  const recentText = (chatHistory || [])
    .slice(-4)
    .map((m) => String(m?.text || ''))
    .join(' ');
  if (/[\u1780-\u17FF]/.test(recentText)) return 'km';

  const normalizedFallback = String(fallbackCode || '').trim().toLowerCase();
  if (LANGUAGE_NAMES[normalizedFallback]) return normalizedFallback;
  return 'en';
};

const buildCoachPrompt = ({ selectedTemplate, draftResume, chatHistory, userText, senderName, targetLangCode, hasAttachment, mimeType }) => {
  const historyBlock = (chatHistory || [])
    .slice(-10)
    .map((m) => `${m.role === 'assistant' ? 'Bot' : 'User'}: ${m.text}`)
    .join('\n');
  const targetLangName = LANGUAGE_NAMES[targetLangCode] || 'English';

  return `You are Resume Builder AI — a friendly, professional career & CV coach inside ChatInLove.

STRICT LANGUAGE RULE (CRITICAL):
- You MUST write "replyText" ONLY in: ${targetLangName}.
- NEVER mix another language's script or words (for example: NEVER output Thai, Lao, Chinese, or Vietnamese words when replying in Khmer or English; NEVER output Khmer words when replying in Vietnamese or English).
- Common English technical terms (e.g., "CV", "PDF", "Template", "Skills", "Backend") are allowed if natural, and nothing else from other languages.

CURRENT SELECTED TEMPLATE: ${selectedTemplate?.name || 'Classic Professional'} (${selectedTemplate?.id || 'classic'})
USER NAME: ${senderName || 'User'}
CURRENT DRAFT RESUME JSON:
${JSON.stringify(draftResume || {}, null, 2)}

RECENT CONVERSATION:
${historyBlock || '(none yet)'}

NEW USER MESSAGE:
- Text: ${userText ? JSON.stringify(userText) : '(empty)'}
- Attachment: ${hasAttachment ? `Yes (${mimeType})` : 'No'}

YOUR STRICT RULES:
1. NEVER treat casual greetings ("hi", "hello", "សួស្តី"), questions, or incomplete/weak info as ready to generate a PDF. Discuss, advise, and help improve their CV first!
2. If the user is asking to see templates / thumbnails (even with typos like "thumneil", "templete", "thumb", "គំរូ"), set "showTemplates": true so the system sends the template preview images.
3. Merge any new valid CV details from the user's text or attached CV document into "updatedDraft" (keeping existing fields unless updated). Use this exact schema for "updatedDraft":
   {
     "profileInfo": { "profilePreviewUrl": "", "fullName": "", "designation": "", "summary": "" },
     "contactInfor": { "email": "", "phone": "", "location": "", "linkedin": "", "github": "", "website": "", "portfolio": "" },
     "workExsperiences": [{ "company": "", "role": "", "startDate": "", "endDate": "", "description": "" }],
     "education": [{ "startDate": "", "endDate": "", "desctiption": "" }],
     "skills": [{ "name": "", "progress": 85 }],
     "projects": [{ "title": "", "description": "", "github": "", "liveDemo": "" }],
     "certifications": [{ "title": "", "issuer": "", "year": "" }],
     "languages": [{ "name": "", "progress": 90 }],
     "interests": []
   }
3. IF AN IMAGE OR PDF DOCUMENT IS ATTACHED:
   - If PDF/document (application/pdf or text): Read and extract all CV details (Name, Role, Email, Phone, Address, Summary, Work Experience, Education, Skills, Languages, Certifications, Projects) into "updatedDraft", set "shouldSetProfilePhoto": false, and summarize the extracted info for the user to review!
     * Preserve bullet points in workExsperiences[].description as newline-separated lines ("• Point 1\n• Point 2") instead of merging them into one paragraph.
     * Preserve skill sub-items in skills[].name using "Category: item 1; item 2" format (e.g. "Technical Support: Troubleshooting hardware and software; User support") instead of dropping the details.
   - If IMAGE (image/*): Inspect it carefully:
     * "PORTRAIT_PHOTO": A clear portrait/headshot of a person suitable for a professional CV photo. Set "shouldSetProfilePhoto": true and praise/confirm it!
     * "CV_DOCUMENT": A screenshot or photo of an existing CV/document. Extract all info into "updatedDraft" and set "shouldSetProfilePhoto": false.
     * "UNSUITABLE": Random photo, meme, scenery, blurry object, or inappropriate for a CV. Set "shouldSetProfilePhoto": false and politely explain why it cannot be used in a CV, asking for a clear portrait photo or CV info instead.
4. QUALITY & COMPLETENESS CHECK:
   - Check if "updatedDraft" has: fullName, email or phone, clear designation/summary, and real experience/education/skills.
   - If descriptions are weak/vague, suggest concrete improvements (e.g., stronger action verbs, measurable results).
   - If info is complete AND "profileInfo.profilePreviewUrl" is still empty AND the user hasn't said to skip the photo yet, ask if they'd like to upload a portrait photo (or skip it).
   - Set "readyToGenerate": true ONLY when "updatedDraft" is genuinely complete and well-written.
   - Set "userConfirmedGenerate": true ONLY if "readyToGenerate" is true AND the user explicitly asked to generate/create the final PDF right now (e.g., "generate", "create pdf", "បង្កើត", "ធ្វើចេញមក", "skip photo and create").
5. REVIEWING / SHOWING CURRENT CV DRAFT:
   - Whenever the user asks to see, check, or review their saved CV information (e.g. "មើលព័ត៌មាន", "show my info", "review"), you MUST explicitly print the actual populated fields from "CURRENT DRAFT RESUME JSON" inside "replyText" (Name, Job Title, Contact, Summary, Experience, Education, Skills, Languages, Photo uploaded or not) — NEVER say "Here is your CV info" without listing the actual details! If "CURRENT DRAFT RESUME JSON" is empty, tell them clearly that no CV info has been saved yet and ask for their details.

Return STRICT JSON ONLY (no markdown fences):
{
  "replyText": "string (strictly in ${targetLangName})",
  "showTemplates": boolean,
  "imageClassification": "NONE | PORTRAIT_PHOTO | CV_DOCUMENT | UNSUITABLE",
  "shouldSetProfilePhoto": boolean,
  "updatedDraft": { ... },
  "readyToGenerate": boolean,
  "userConfirmedGenerate": boolean
}`;
};

const fallbackCoachReply = ({ userText, fileUrl, effectiveMime, draftResume, senderName }) => {
  const text = String(userText || '').trim();
  const lower = text.toLowerCase();

  if (fileUrl && effectiveMime === 'application/pdf') {
    return {
      replyText:
        'I received your PDF file, but my AI PDF reader is temporarily unavailable. Please paste your CV text here (Full Name, Job Title, Email/Phone, Experience, Education, Skills) and I will format it right away!',
      imageClassification: 'NONE',
      shouldSetProfilePhoto: false,
      updatedDraft: draftResume || {},
      readyToGenerate: hasMinimumResumeQuality(draftResume),
      userConfirmedGenerate: false,
    };
  }

  if (fileUrl && effectiveMime.startsWith('image/')) {
    return {
      replyText:
        'I received your image, but my AI vision check is temporarily unavailable. If this is your CV portrait photo, please confirm or send your CV details in text (Full Name, Job Title, Email/Phone, Experience, Education, Skills).',
      imageClassification: 'NONE',
      shouldSetProfilePhoto: false,
      updatedDraft: draftResume || {},
      readyToGenerate: hasMinimumResumeQuality(draftResume),
      userConfirmedGenerate: false,
    };
  }

  const parsed = text ? fallbackParseResumeText(text, senderName) : null;
  const merged = { ...(draftResume || {}) };
  if (parsed && text.length > 25 && !hasMinimumResumeQuality(merged)) {
    merged.profileInfo = {
      ...(merged.profileInfo || {}),
      fullName: merged.profileInfo?.fullName || parsed.fullName || '',
      designation: merged.profileInfo?.designation || parsed.designation || '',
      summary: merged.profileInfo?.summary || parsed.summary || '',
    };
    merged.contactInfor = {
      ...(merged.contactInfor || {}),
      email: merged.contactInfor?.email || parsed.email || '',
      phone: merged.contactInfor?.phone || parsed.phone || '',
    };
    if (!merged.skills?.length && parsed.skills?.length) merged.skills = parsed.skills;
  }

  const ready = hasMinimumResumeQuality(merged);
  const wantsGenerate = /\b(generate|create|export|build)\b|បង្កើត/i.test(lower);

  if (!ready) {
    return {
      replyText:
        'Let’s build your CV together! Please share your:\n' +
        '1. Full Name & Target Job Title\n' +
        '2. Email & Phone\n' +
        '3. Work Experience, Education & Skills\n\n' +
        '(You can also upload your old CV PDF or a portrait photo.)',
      imageClassification: 'NONE',
      shouldSetProfilePhoto: false,
      updatedDraft: merged,
      readyToGenerate: false,
      userConfirmedGenerate: false,
    };
  }

  return {
    replyText: wantsGenerate
      ? 'Great! Generating your formatted PDF resume now...'
      : 'Your CV details look good! Would you like to upload a profile photo, edit anything, or generate your PDF now?',
    imageClassification: 'NONE',
    shouldSetProfilePhoto: false,
    updatedDraft: merged,
    readyToGenerate: true,
    userConfirmedGenerate: wantsGenerate,
  };
};

export const evaluateResumeTurn = async ({
  userText,
  fileUrl,
  fileName,
  mimeType,
  senderName,
  senderLanguage,
  selectedTemplate,
  draftResume,
  chatHistory,
}) => {
  let resolvedText = String(userText || '').trim();
  let filePart = null;
  let effectiveMime = 'none';
  const targetLangCode = detectTargetLanguage(resolvedText, senderLanguage, chatHistory);

  if (fileUrl) {
    const { buffer, contentType } = await downloadFileBuffer(fileUrl);
    effectiveMime = inferMimeType(mimeType, contentType, fileName, fileUrl);
    if (effectiveMime.startsWith('text/') || effectiveMime === 'application/json') {
      const fileText = buffer.toString('utf8');
      resolvedText = resolvedText ? `${resolvedText}\n\n[Attached File Text]:\n${fileText}` : fileText;
    } else if (effectiveMime !== 'application/octet-stream') {
      filePart = {
        inlineData: {
          mimeType: effectiveMime,
          data: buffer.toString('base64'),
        },
      };
    }
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('[ResumeCoach] GEMINI_API_KEY is not configured; using fallback reply');
    return fallbackCoachReply({
      userText: resolvedText,
      fileUrl,
      effectiveMime,
      draftResume,
      senderName,
    });
  }

  const prompt = buildCoachPrompt({
    selectedTemplate,
    draftResume,
    chatHistory,
    userText: resolvedText,
    senderName,
    targetLangCode,
    hasAttachment: Boolean(filePart),
    mimeType: effectiveMime,
  });

  const parts = [{ text: prompt }];
  if (filePart) {
    parts.push(filePart);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  const candidateModels = [...new Set([DEFAULT_GEMINI_MODEL, 'gemini-3.5-flash', DEFAULT_GEMINI_MODEL])];
  try {
    let rawText = null;
    let lastError = null;

    for (let idx = 0; idx < candidateModels.length; idx += 1) {
      const modelName = candidateModels[idx];
      if (idx > 0) {
        await new Promise((r) => setTimeout(r, 800));
      }
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.35,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        lastError = new Error(`Gemini API failed (${response.status}): ${errText.slice(0, 200)}`);
        if ([404, 429, 500, 503].includes(response.status)) {
          console.warn(`[ResumeCoach] Model ${modelName} failed (${response.status}), trying fallback model if available`);
          continue;
        }
        throw lastError;
      }

      const payload = await response.json();
      rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) break;
      lastError = new Error('Empty Gemini response');
    }

    if (!rawText) {
      throw lastError || new Error('Empty Gemini response');
    }

    const parsed = JSON.parse(stripJsonFences(rawText));
    const updatedDraft = parsed.updatedDraft && typeof parsed.updatedDraft === 'object'
      ? parsed.updatedDraft
      : (draftResume || {});

    if (parsed.shouldSetProfilePhoto && fileUrl) {
      updatedDraft.profileInfo = {
        ...(updatedDraft.profileInfo || {}),
        profilePreviewUrl: fileUrl,
      };
    }

    // Hard quality gate: never allow generation if minimum resume fields are missing or image was unsuitable
    const passesQualityGate =
      parsed.imageClassification !== 'UNSUITABLE' &&
      hasMinimumResumeQuality(updatedDraft);

    const readyToGenerate = Boolean(parsed.readyToGenerate && passesQualityGate);
    const userConfirmedGenerate = Boolean(parsed.userConfirmedGenerate && readyToGenerate);

    return {
      replyText: String(parsed.replyText || '').trim() || 'Could you share a bit more about your experience and contact details?',
      showTemplates: Boolean(parsed.showTemplates),
      imageClassification: parsed.imageClassification || 'NONE',
      shouldSetProfilePhoto: Boolean(parsed.shouldSetProfilePhoto),
      updatedDraft,
      readyToGenerate,
      userConfirmedGenerate,
    };
  } catch (err) {
    console.warn('[ResumeCoach] Gemini failed, using safe fallback:', err.message);
    return fallbackCoachReply({
      userText: resolvedText,
      fileUrl,
      effectiveMime,
      draftResume,
      senderName,
    });
  } finally {
    clearTimeout(timeout);
  }
};

/**
 * Extracts structured CV fields directly from an uploaded file Buffer
 * (PDF, Image, or Text) for the Resume Editor "Import CV" flow.
 */
export const parseUploadedCvBuffer = async ({ buffer, mimeType, fileName, currentDraft = {} }) => {
  const effectiveMime = inferMimeType(mimeType, '', fileName, '');
  let resolvedText = '';
  let filePart = null;

  if (effectiveMime.startsWith('text/') || effectiveMime === 'application/json') {
    resolvedText = buffer.toString('utf8');
    if (effectiveMime === 'application/json') {
      try {
        const json = JSON.parse(resolvedText);
        if (json && typeof json === 'object' && (json.profileInfo || json.contactInfor || json.workExsperiences)) {
          return json;
        }
      } catch {
        // Fall through to AI extraction
      }
    }
  } else if (effectiveMime !== 'application/octet-stream') {
    filePart = {
      inlineData: {
        mimeType: effectiveMime,
        data: buffer.toString('base64'),
      },
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured for CV import');
  }

  const prompt = buildCoachPrompt({
    selectedTemplate: { id: 'classic', name: 'Classic Professional' },
    draftResume: currentDraft,
    chatHistory: [],
    userText: resolvedText || 'Extract all CV information from the attached file into updatedDraft.',
    senderName: 'User',
    targetLangCode: 'en',
    hasAttachment: Boolean(filePart),
    mimeType: effectiveMime,
  });

  const parts = [{ text: prompt }];
  if (filePart) {
    parts.push(filePart);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35_000);
  const candidateModels = [...new Set([DEFAULT_GEMINI_MODEL, 'gemini-3.5-flash'])];

  try {
    let rawText = null;
    let lastError = null;

    for (let idx = 0; idx < candidateModels.length; idx += 1) {
      const modelName = candidateModels[idx];
      if (idx > 0) {
        await new Promise((r) => setTimeout(r, 800));
      }
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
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
        lastError = new Error(`Gemini API failed (${response.status}): ${errText.slice(0, 200)}`);
        if ([404, 429, 500, 503].includes(response.status)) {
          continue;
        }
        throw lastError;
      }

      const payload = await response.json();
      rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) break;
      lastError = new Error('Empty Gemini response');
    }

    if (!rawText) {
      throw lastError || new Error('Failed to parse CV');
    }

    const parsed = JSON.parse(stripJsonFences(rawText));
    return parsed?.updatedDraft && typeof parsed.updatedDraft === 'object'
      ? parsed.updatedDraft
      : {};
  } finally {
    clearTimeout(timeout);
  }
};
