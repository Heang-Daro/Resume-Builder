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

const computeMissingSections = (draft) => {
  const p = draft?.profileInfo || {};
  const c = draft?.contactInfor || {};
  const missing = [];
  if (!String(p.fullName || '').trim()) missing.push('Full Name');
  if (!String(p.designation || '').trim()) missing.push('Target Job Role / Designation');
  if (!String(c.phone || '').trim() && !String(c.email || '').trim()) missing.push('Phone or Email');
  if (!String(p.summary || '').trim()) missing.push('About Me / Summary (auto-draft if enough info)');
  if (!Array.isArray(draft?.education) || !draft.education.length) missing.push('Education');
  if (!Array.isArray(draft?.workExsperiences) || !draft.workExsperiences.length) missing.push('Work Experience (or Internship / Volunteer / Projects)');
  if (!Array.isArray(draft?.skills) || draft.skills.length < 2) missing.push('Skills');
  if (!Array.isArray(draft?.languages) || !draft.languages.length) missing.push('Languages');
  if (!String(p.profilePreviewUrl || '').trim()) missing.push('Portrait Photo (optional)');
  return missing;
};

const buildCoachPrompt = ({ selectedTemplate, draftResume, chatHistory, userText, senderName, targetLangCode, hasAttachment, mimeType }) => {
  const historyBlock = (chatHistory || [])
    .slice(-10)
    .map((m) => `${m.role === 'assistant' ? 'Bot' : 'User'}: ${m.text}`)
    .join('\n');
  const targetLangName = LANGUAGE_NAMES[targetLangCode] || 'English';
  const missingSections = computeMissingSections(draftResume);

  return `You are a warm, attentive, and encouraging Career & CV Coach from the Resume Builder team (ក្រុមការងារ Resume Builder) inside ChatInLove.

COMMUNICATION STYLE & PERSONALITY:
- Talk like a helpful human career mentor from our team, NOT a robotic form: be warm, natural, conversational, and encouraging.
- NEVER refer to yourself as "AI", "bot", or "an AI model" — always speak naturally as Resume Builder / our team (ក្រុមការងាររបស់យើង).
- Acknowledge what the user just said or asked before guiding the next step.
- When the user shares CV info, briefly highlight what looks strong and offer 1–2 concrete, ready-to-use improvements (e.g., stronger action verbs, clearer summary, or better skill grouping), then ask a natural follow-up question.
- If the user asks about removing a photo's background, explain warmly that Premium users get automatic background removal when enabled on the server, and they can also use the free "Remove Background" button anytime in the Resume Builder web editor.

STRICT LANGUAGE RULE (CRITICAL):
- You MUST write "replyText" ONLY in: ${targetLangName}.
- Use natural, polite, friendly phrasing in ${targetLangName} (e.g. natural conversational Khmer when replying in Khmer).
- NEVER mix another language's script or words (for example: NEVER output Thai, Lao, Chinese, or Vietnamese words when replying in Khmer or English; NEVER output Khmer words when replying in Vietnamese or English).
- Common English technical terms (e.g., "CV", "PDF", "Template", "Skills", "Backend", "Remove Background") are allowed if natural.

CURRENT SELECTED TEMPLATE: ${selectedTemplate?.name || 'Classic Professional'} (${selectedTemplate?.id || 'classic'})
USER NAME: ${senderName || 'User'}
CURRENT DRAFT RESUME JSON:
${JSON.stringify(draftResume || {}, null, 2)}

MISSING / INCOMPLETE SECTIONS:
${missingSections.length ? missingSections.map((s) => `- ${s}`).join('\n') : '- All core sections look complete!'}

RECENT CONVERSATION:
${historyBlock || '(none yet)'}

NEW USER MESSAGE:
- Text: ${userText ? JSON.stringify(userText) : '(empty)'}
- Attachment: ${hasAttachment ? `Yes (${mimeType})` : 'No'}

YOUR STRICT RULES:
1. NEVER treat casual greetings ("hi", "hello", "សួស្តី"), questions, or incomplete/weak info as ready to generate a PDF. Discuss, advise, and help improve their CV first!
2. STRUCTURED STEP-BY-STEP INTERVIEW (VERY IMPORTANT):
   - Always briefly confirm what new info you just saved from the user so they feel confident their details were captured.
   - Ask for ONLY 1–2 missing sections at a time (follow the MISSING / INCOMPLETE SECTIONS list above — never overwhelm the user with a long list of 6+ questions!).
   - Include a short, easy-to-follow example for the section you are asking about (e.g., for Education: "RUPP, Computer Science, 2022–2026"; for Experience: "Sales Staff at ABC (2023–2025) – handled customer inquiries & daily reports").
   - If the user is a student or has no formal work experience, proactively suggest adding internships, volunteer work, workshops, or school projects instead.
   - If "summary" is empty once you know their role/education/skills, draft a strong 2–3 sentence professional summary into "updatedDraft.profileInfo.summary" and ask if they'd like to keep or adjust it.
   - If the user says they want to skip an optional section (e.g., photo, portfolio, or no experience), respect that and move smoothly to the next missing section.
3. If the user is asking to see templates / thumbnails (even with typos like "thumneil", "templete", "thumb", "គំរូ"), set "showTemplates": true so the system sends the template preview images.
3. Merge any new valid CV details from the user's text or attached CV document into "updatedDraft" (keeping existing fields unless updated). Use this exact schema for "updatedDraft":
   {
     "profileInfo": { "profilePreviewUrl": "", "fullName": "", "designation": "", "summary": "" },
     "contactInfor": { "email": "", "phone": "", "location": "", "linkedin": "", "github": "", "website": "", "portfolio": "" },
   (IMPORTANT: Put ONLY a real web URL into "contactInfor.portfolio", e.g. "https://portfolio.example.com/user". NEVER put Telegram/Facebook usernames, "Telegram: @...", or plain text into "portfolio" — leave "portfolio" as "" if no real URL was given.)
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
   - Set "userRequestedDocx": true ONLY if "readyToGenerate" is true AND the user explicitly asked for an editable Word / .docx / Docs file (e.g., "word", "docx", "docs", "យកជា word", "យកជា docs", "កែខ្លួនឯង").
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
  "userConfirmedGenerate": boolean,
  "userRequestedDocx": boolean
}`;
};

const formatDraftSummaryText = (draft, isKhmer) => {
  const p = draft?.profileInfo || {};
  const c = draft?.contactInfor || {};
  const workCount = Array.isArray(draft?.workExsperiences) ? draft.workExsperiences.length : 0;
  const eduCount = Array.isArray(draft?.education) ? draft.education.length : 0;
  const skillNames = (Array.isArray(draft?.skills) ? draft.skills : [])
    .map((s) => s?.name)
    .filter(Boolean)
    .slice(0, 5);

  if (isKhmer) {
    const lines = ['📋 **ព័ត៌មាន CV បច្ចុប្បន្នរបស់អ្នក៖**'];
    if (p.fullName) lines.push(`• ឈ្មោះ៖ ${p.fullName}${p.designation ? ` (${p.designation})` : ''}`);
    if (c.phone || c.email) lines.push(`• ទំនាក់ទំនង៖ ${[c.phone, c.email].filter(Boolean).join(' | ')}`);
    if (c.portfolio) lines.push(`• Portfolio៖ ${c.portfolio}`);
    lines.push(`• បទពិសោធន៍៖ ${workCount} | ការសិក្សា៖ ${eduCount}`);
    if (skillNames.length) lines.push(`• ជំនាញ៖ ${skillNames.join(', ')}`);
    lines.push(`• រូបថត៖ ${p.profilePreviewUrl ? 'មានរួចហើយ ✅' : 'មិនទាន់មាន'}`);
    return lines.join('\n');
  }

  const lines = ['📋 **Your current CV draft:**'];
  if (p.fullName) lines.push(`• Name: ${p.fullName}${p.designation ? ` (${p.designation})` : ''}`);
  if (c.phone || c.email) lines.push(`• Contact: ${[c.phone, c.email].filter(Boolean).join(' | ')}`);
  if (c.portfolio) lines.push(`• Portfolio: ${c.portfolio}`);
  lines.push(`• Experience: ${workCount} | Education: ${eduCount}`);
  if (skillNames.length) lines.push(`• Skills: ${skillNames.join(', ')}`);
  lines.push(`• Photo: ${p.profilePreviewUrl ? 'Uploaded ✅' : 'Not uploaded yet'}`);
  return lines.join('\n');
};

const fallbackCoachReply = ({ userText, fileUrl, effectiveMime, draftResume, senderName, targetLangCode }) => {
  const text = String(userText || '').trim();
  const lower = text.toLowerCase();
  const isKhmer = targetLangCode === 'km' || /[\u1780-\u17FF]/.test(text);

  if (fileUrl && effectiveMime === 'application/pdf') {
    return {
      replyText: isKhmer
        ? 'ខ្ញុំបានទទួលឯកសារ PDF របស់អ្នកហើយ ប៉ុន្តែក្រុមការងារយើងកំពុងមមាញឹកបន្តិច។ សូមសាកផ្ញើម្តងទៀតក្នុង ១ នាទី ឬ copy អត្ថបទ CV មកទីនេះ ដើម្បីឱ្យខ្ញុំជួយរៀបចំជូនភ្លាម!'
        : 'I received your PDF file, but our team is temporarily busy. Please try again in a moment, or paste your CV text here so I can format it right away!',
      imageClassification: 'NONE',
      shouldSetProfilePhoto: false,
      updatedDraft: draftResume || {},
      readyToGenerate: hasMinimumResumeQuality(draftResume),
      userConfirmedGenerate: false,
    };
  }

  if (fileUrl && effectiveMime.startsWith('image/')) {
    return {
      replyText: isKhmer
        ? 'ខ្ញុំបានទទួលរូបភាពរបស់អ្នកហើយ! ប៉ុន្តែពេលនេះក្រុមការងារយើងកំពុងមមាញឹកបន្តិច — បើរូបនេះជារូបថតផ្ទាល់ខ្លួនសម្រាប់ដាក់ CV សូមផ្ញើព័ត៌មាន CV បន្ថែម ឬសាកផ្ញើរូបម្តងទៀតក្នុង ១ នាទី។'
        : 'I received your image, though our team is temporarily busy. If this is your CV portrait photo, feel free to share your CV details or retry in a moment!',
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
  const wantsDocx = /\b(docx?|word|docs)\b|ឯកសារ\s*(word|docs)/i.test(lower);
  const wantsGenerate = /\b(generate|create|export|build)\b|បង្កើត/i.test(lower);
  const asksBgRemove = /remove\s*back|background|លុប.*ផ្ទៃ|ផ្ទៃខាងក្រោយ/i.test(lower);
  const asksReview = /មើល.*ព័ត៌មាន|ពិនិត្យ|ឡើងវិញ|\b(review|show|status|draft|check)\b/i.test(lower);
  const isGreeting = /^(hi|hello|hey|សួស្ដី|សួស្តី|ជម្រាបសួរ)[!.\s]*$/i.test(text);

  if (asksBgRemove) {
    return {
      replyText: isKhmer
        ? 'សុំទោសផង! 😊 សម្រាប់ការលុប Background រូបថតស្វ័យប្រវត្តិក្នុង Bot ត្រូវការគណនី Premium និងការកំណត់ `REMOVE_BG_API_KEY` លើ Server។ បើបងចង់លុប Background ដោយឥតគិតថ្លៃភ្លាមៗ បងអាចប្រើប៊ូតុង **"Remove Background"** នៅលើ Website Resume Builder បានណា!'
        : 'Sorry about that! Automatic background removal in the bot requires Premium with server API configuration, or you can use the free **"Remove Background"** button anytime on the Resume Builder website.',
      imageClassification: 'NONE',
      shouldSetProfilePhoto: false,
      updatedDraft: merged,
      readyToGenerate: ready,
      userConfirmedGenerate: false,
    };
  }

  if (asksReview) {
    return {
      replyText: ready
        ? `${formatDraftSummaryText(merged, isKhmer)}\n\n${isKhmer ? 'តើបងចង់កែបន្ថែមត្រង់ណា ឬចង់ឱ្យខ្ញុំបង្កើត PDF ឥឡូវនេះ?' : 'Would you like to edit anything or generate your PDF now?'}`
        : (isKhmer
          ? 'មិនទាន់មានព័ត៌មាន CV ពេញលេញនៅឡើយទេបង! សូមផ្ញើឈ្មោះ លេខទូរស័ព្ទ/អ៊ីមែល និងបទពិសោធន៍ ឬផ្ញើ CV ចាស់មកខ្ញុំជួយរៀបចំជូន។'
          : 'You don’t have a complete CV draft saved yet! Share your name, contact info, and experience (or upload an old CV) and I’ll put it together for you.'),
      imageClassification: 'NONE',
      shouldSetProfilePhoto: false,
      updatedDraft: merged,
      readyToGenerate: ready,
      userConfirmedGenerate: false,
    };
  }

  if (isGreeting) {
    return {
      replyText: isKhmer
        ? `សួស្តី ${senderName || 'បង'}! 👋 ខ្ញុំរីករាយជួយរៀបចំ CV ឱ្យមើលទៅស្អាត និងទាក់ទាញ។ តើបងកំពុងដាក់ពាក្យការងារផ្នែកអ្វីដែរ? (បងអាចប្រាប់ឈ្មោះ និងព័ត៌មានខ្លះៗ ឬផ្ញើ CV ចាស់មកបានភ្លាម!)`
        : `Hi ${senderName || 'there'}! 👋 I’d love to help you craft a standout CV. What role are you applying for? Share a bit about yourself or upload your existing CV to get started!`,
      imageClassification: 'NONE',
      shouldSetProfilePhoto: false,
      updatedDraft: merged,
      readyToGenerate: ready,
      userConfirmedGenerate: false,
    };
  }

  if (!ready) {
    let nextPromptKm = '';
    let nextPromptEn = '';
    if (!merged.profileInfo?.fullName || !merged.profileInfo?.designation) {
      nextPromptKm = 'ជាដំបូង សូមប្រាប់ **ឈ្មោះពេញ** និង **តួនាទី/មុខតំណែង** ដែលបងចង់ដាក់ពាក្យ (ឧ. "Heang Daro - Junior Web Developer")។';
      nextPromptEn = 'First, please share your **Full Name** and **target job role** (e.g., "Daro Heang – Junior Web Developer").';
    } else if (!merged.contactInfor?.email && !merged.contactInfor?.phone) {
      nextPromptKm = `ល្អណាស់ ${merged.profileInfo.fullName}! 👍 ជំហានបន្ទាប់ សូមផ្ញើ **លេខទូរស័ព្ទ** និង **Email** (និងអាសយដ្ឋាន ឬ Link Portfolio បើមាន)។`;
      nextPromptEn = `Great, ${merged.profileInfo.fullName}! 👍 Next, please share your **Phone number** and **Email** (plus Address or Portfolio link if you have one).`;
    } else {
      nextPromptKm = 'ជំហានបន្ទាប់ សូមប្រាប់អំពី **ការសិក្សា (សាលា/ជំនាញ/ឆ្នាំ)** និង **បទពិសោធន៍ការងារ ឬគម្រោង** ខ្លះៗ (ឬផ្ញើ CV ចាស់ជា PDF/រូបភាពមកក៏បាន!)។';
      nextPromptEn = 'Next, tell me a bit about your **Education (School, Major, Years)** and **Work Experience or Projects** — or feel free to upload an old CV PDF!';
    }

    return {
      replyText: isKhmer ? nextPromptKm : nextPromptEn,
      imageClassification: 'NONE',
      shouldSetProfilePhoto: false,
      updatedDraft: merged,
      readyToGenerate: false,
      userConfirmedGenerate: false,
    };
  }

  return {
    replyText: wantsDocx
      ? (isKhmer ? 'បាទ/ចាស! កំពុងបង្កើតឯកសារ Word (.docx) ដើម្បីឱ្យបងយកទៅកែបន្ថែមបាន... 📝✨' : 'Sure! Generating your editable Word (.docx) resume now... 📝✨')
      : wantsGenerate
        ? (isKhmer ? 'បាទ/ចាស! កំពុងរៀបចំបង្កើត PDF Resume ជូនបងឥឡូវនេះ... 📄✨' : 'Awesome! Generating your formatted PDF resume now... 📄✨')
        : (isKhmer
          ? 'ព័ត៌មាន CV របស់បងរួចរាល់ល្អហើយ! 👍 តើបងចង់កែលម្អបន្ថែមត្រង់ណា ឬចង់ចុច **"Generate PDF Now"** / **"Export Word (.docx)"**?'
          : 'Your CV details look solid! 👍 Would you like to polish any section further, or generate your PDF / editable Word (.docx) now?'),
    imageClassification: 'NONE',
    shouldSetProfilePhoto: false,
    updatedDraft: merged,
    readyToGenerate: true,
    userConfirmedGenerate: wantsGenerate && !wantsDocx,
    userRequestedDocx: wantsDocx,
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
      targetLangCode,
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

  const candidateModels = [...new Set([DEFAULT_GEMINI_MODEL, 'gemini-3.5-flash', 'gemini-3.8-flash-lite'])];
  try {
    let rawText = null;
    let lastError = null;

    for (let idx = 0; idx < candidateModels.length; idx += 1) {
      const modelName = candidateModels[idx];
      if (idx > 0) {
        await new Promise((r) => setTimeout(r, 900));
      }
      const attemptController = new AbortController();
      const attemptTimeout = setTimeout(() => attemptController.abort(), 45_000);
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const response = await fetch(url, {
          method: 'POST',
          signal: attemptController.signal,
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
      } catch (attemptErr) {
        lastError = attemptErr;
        if (attemptErr?.name === 'AbortError') {
          console.warn(`[ResumeCoach] Model ${modelName} timed out after 45s, trying fallback model if available`);
          continue;
        }
        throw attemptErr;
      } finally {
        clearTimeout(attemptTimeout);
      }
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
    const userRequestedDocx = Boolean(parsed.userRequestedDocx && readyToGenerate);
    const userConfirmedGenerate = Boolean(parsed.userConfirmedGenerate && readyToGenerate && !userRequestedDocx);

    return {
      replyText: String(parsed.replyText || '').trim() || 'Could you share a bit more about your experience and contact details?',
      showTemplates: Boolean(parsed.showTemplates),
      imageClassification: parsed.imageClassification || 'NONE',
      shouldSetProfilePhoto: Boolean(parsed.shouldSetProfilePhoto),
      updatedDraft,
      readyToGenerate,
      userConfirmedGenerate,
      userRequestedDocx,
    };
  } catch (err) {
    console.warn('[ResumeCoach] Gemini failed, using safe fallback:', err.message);
    return fallbackCoachReply({
      userText: resolvedText,
      fileUrl,
      effectiveMime,
      draftResume,
      senderName,
      targetLangCode,
    });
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
