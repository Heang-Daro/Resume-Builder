import BotSession from '../model/botSessionModel.js';
import {
  findTemplateById,
  getTemplatesByTier,
  getTemplateThumbnailBuffer,
} from './resumeTemplateCatalog.js';
import { evaluateResumeTurn, hasMinimumResumeQuality } from './resumeAiCoachService.js';
import {
  isBackgroundRemovalConfigured,
  removeImageBackgroundFromUrl,
} from './backgroundRemovalService.js';
import { generateResumePdfBuffer } from './resumePdfService.js';
import { generateResumeDocxBuffer } from './resumeDocxService.js';

const sanitizeFileName = (name) =>
  String(name || 'Resume')
    .replace(/[^A-Za-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || 'Resume';

const appendHistory = (history, role, text) => {
  const clean = String(text || '').trim().slice(0, 1900);
  if (!clean) return history || [];
  const next = [...(Array.isArray(history) ? history : []), { role, text: clean, at: new Date() }];
  return next.slice(-16);
};

const isLikelyKhmer = (text) => /[\u1780-\u17FF]/.test(String(text || ''));

const buildQuotaExhaustedMessage = (sampleText) => {
  if (isLikelyKhmer(sampleText)) {
    return (
      '⚠️ គណនី Free របស់អ្នកបានប្រើអស់ 3/3 ដងសម្រាប់ខែនេះហើយ។\n\n' +
      '• ព័ត៌មាន CV របស់អ្នកត្រូវបានរក្សាទុករួចហើយ (មិនបាត់បង់ទេ)។\n' +
      '• អ្នកអាចរង់ចាំខែក្រោយដើម្បីទទួលបាន 3 ដងបន្ថែម ឬដំឡើងទៅ **ChatInLove Premium** ដើម្បីបង្កើត PDF មិនកំណត់ និងប្រើ Templates ស្អាតៗទាំងអស់!'
    );
  }
  return (
    '⚠️ You have used all 3/3 Free Resume generations for this month.\n\n' +
    '• Your CV draft is safely saved.\n' +
    '• Upgrade to **ChatInLove Premium** for unlimited PDF generations & all designer templates, or wait until next month for your free quota to reset.'
  );
};

const maybeRemoveBackgroundForPremium = async ({
  draftResume,
  senderId,
  message,
  getUserEntitlement,
}) => {
  const photoUrl = String(draftResume?.profileInfo?.profilePreviewUrl || '').trim();
  if (!photoUrl || !/^https?:\/\//i.test(photoUrl) || !isBackgroundRemovalConfigured()) {
    return draftResume;
  }
  let isPremium = String(message?.sender?.plan || '').toUpperCase() === 'PREMIUM';
  try {
    const ent = await getUserEntitlement(senderId);
    if (ent?.plan) {
      isPremium = ent.plan === 'PREMIUM';
    }
  } catch {
    // Fallback to webhook sender.plan
  }
  if (!isPremium) {
    return draftResume;
  }
  const cutoutDataUrl = await removeImageBackgroundFromUrl(photoUrl);
  if (!cutoutDataUrl) {
    return draftResume;
  }
  return {
    ...draftResume,
    profileInfo: {
      ...(draftResume.profileInfo || {}),
      profilePreviewUrl: cutoutDataUrl,
    },
  };
};

const generateAndSendResumePdf = async ({
  chatId,
  senderId,
  senderName,
  sampleText,
  draftResume,
  tpl,
  sendBotMessage,
  sendBotMedia,
  consumeUserQuota,
  getUserEntitlement,
  message,
}) => {
  try {
    await consumeUserQuota(senderId);
  } catch (err) {
    if (err?.status === 429) {
      await sendBotMessage({
        chatId,
        text: buildQuotaExhaustedMessage(sampleText),
        buttons: [[{ text: '⭐ Upgrade to Premium', callbackData: 'resume:upgrade_info' }]],
      });
      return false;
    }
    throw err;
  }

  const finalDraft = getUserEntitlement
    ? await maybeRemoveBackgroundForPremium({ draftResume, senderId, message, getUserEntitlement })
    : draftResume;
  const pdfBuffer = await generateResumePdfBuffer(finalDraft, tpl);
  const fullName = draftResume?.profileInfo?.fullName || draftResume?.fullName || senderName;
  const pdfName = `${sanitizeFileName(fullName)}_${tpl.id}_Resume.pdf`;

  await sendBotMedia({
    chatId,
    buffer: pdfBuffer,
    fileName: pdfName,
    mimeType: 'application/pdf',
    messageType: 'FILE',
    caption: `🎉 Your "${tpl.name}" resume is ready!`,
    buttons: [
      [
        { text: '📝 Export Word (.docx)', callbackData: 'resume:export_docx' },
        { text: '🔄 Try Another Template', callbackData: 'resume:templates' },
      ],
      [{ text: '✏️ Edit Info', callbackData: 'resume:edit_more' }],
    ],
  });
  return true;
};

const generateAndSendResumeDocx = async ({
  chatId,
  senderId,
  senderName,
  sampleText,
  draftResume,
  tpl,
  sendBotMessage,
  sendBotMedia,
  consumeUserQuota,
}) => {
  try {
    await consumeUserQuota(senderId);
  } catch (err) {
    if (err?.status === 429) {
      await sendBotMessage({
        chatId,
        text: buildQuotaExhaustedMessage(sampleText),
        buttons: [[{ text: '⭐ Upgrade to Premium', callbackData: 'resume:upgrade_info' }]],
      });
      return false;
    }
    throw err;
  }

  const docxBuffer = await generateResumeDocxBuffer(draftResume, tpl);
  const fullName = draftResume?.profileInfo?.fullName || draftResume?.fullName || senderName;
  const docxName = `${sanitizeFileName(fullName)}_${tpl.id}_Resume.docx`;

  await sendBotMedia({
    chatId,
    buffer: docxBuffer,
    fileName: docxName,
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    messageType: 'FILE',
    caption: `📝 Your editable Word (.docx) resume is ready! You can open and edit it in Microsoft Word or Google Docs.`,
    buttons: [
      [
        { text: '🔄 Try Another Template', callbackData: 'resume:templates' },
        { text: '✏️ Edit Info', callbackData: 'resume:edit_more' },
      ],
    ],
  });
  return true;
};

/**
 * Orchestrates the conversational AI @resume_bot flow:
 * 1. Browse & select templates (3 FREE + 4 PREMIUM thumbnails)
 * 2. Multi-turn AI conversation to collect, review, and improve CV info & portrait photo
 * 3. Quality gate -> consume quota ONLY on actual PDF generation -> render React template PDF
 */
export const executeInteractiveResumeFlow = async ({
  message,
  chatId,
  senderId,
  sendBotMessage,
  sendBotMedia,
  getUserEntitlement,
  consumeUserQuota,
  buildFallbackReply,
}) => {
  const text = String(message?.text || '').trim();
  const lowerText = text.toLowerCase();
  const callbackData = String(message?.callbackData || '').trim();
  const lowerCallback = callbackData.toLowerCase();
  const senderName = String(message?.sender?.name || 'there').trim().slice(0, 80);

  if (lowerText === '/chatid' || lowerText === '/help' || lowerCallback === 'resume:help') {
    await sendBotMessage({ chatId, ...buildFallbackReply(message) });
    return;
  }

  // 1. Start / Browse Free Templates
  if (
    lowerText === '/start' ||
    lowerText === '/resume' ||
    lowerCallback === 'resume:create' ||
    lowerCallback === 'resume:templates'
  ) {
    await BotSession.findOneAndUpdate(
      { chatId },
      { $set: { senderId, step: 'CHATTING', updatedAt: new Date() } },
      { upsert: true },
    );

    let entitlement = null;
    try {
      entitlement = await getUserEntitlement(senderId);
    } catch {
      entitlement = null;
    }

    const plan = entitlement?.plan || String(message?.sender?.plan || 'FREE').toUpperCase();
    const quotaBanner =
      plan === 'PREMIUM'
        ? '⭐ Plan: PREMIUM (Unlimited CV generations & all templates unlocked)'
        : `🆓 Plan: FREE (${entitlement ? `${entitlement.remainingThisMonth}/${entitlement.monthlyLimit}` : '3/3'} free CVs left this month — chatting with our team is always free!)`;

    await sendBotMessage({
      chatId,
      text:
        `Hi ${senderName}! 👋 I'm your Resume Builder Coach.\n${quotaBanner}\n\n` +
        'First, pick a template below (or just tell me about yourself and we will build your CV together!):',
      buttons: [
        [{ text: '⭐ Browse Premium Templates', callbackData: 'resume:premium' }],
        [{ text: '❓ Help', callbackData: 'resume:help' }],
      ],
    });

    const freeTemplates = getTemplatesByTier('FREE');
    for (const tpl of freeTemplates) {
      const thumbPng = getTemplateThumbnailBuffer(tpl);
      await sendBotMedia({
        chatId,
        buffer: thumbPng,
        fileName: `${tpl.id}-preview.png`,
        mimeType: 'image/png',
        messageType: 'IMAGE',
        caption: `📄 ${tpl.name} (FREE)\n${tpl.description}`,
        buttons: [[{ text: `✅ Use ${tpl.name}`, callbackData: `tpl:${tpl.id}` }]],
      });
    }
    return;
  }

  // 2. Browse Premium Templates
  if (lowerCallback === 'resume:premium') {
    let entitlement = null;
    try {
      entitlement = await getUserEntitlement(senderId);
    } catch {
      entitlement = null;
    }
    const isPremium =
      entitlement?.plan === 'PREMIUM' || String(message?.sender?.plan || '').toUpperCase() === 'PREMIUM';

    const premiumTemplates = getTemplatesByTier('PREMIUM');
    for (const tpl of premiumTemplates) {
      const thumbPng = getTemplateThumbnailBuffer(tpl);
      await sendBotMedia({
        chatId,
        buffer: thumbPng,
        fileName: `${tpl.id}-preview.png`,
        mimeType: 'image/png',
        messageType: 'IMAGE',
        caption: `✨ ${tpl.name} (PREMIUM)\n${tpl.description}`,
        buttons: [
          isPremium
            ? [{ text: `✅ Use ${tpl.name}`, callbackData: `tpl:${tpl.id}` }]
            : [{ text: '🔒 Premium Only (Upgrade in In Love)', callbackData: 'resume:upgrade_info' }],
        ],
      });
    }
    return;
  }

  if (lowerCallback === 'resume:upgrade_info') {
    await sendBotMessage({
      chatId,
      text: '⭐ Upgrade to ChatInLove Premium to unlock all 7 designer CV templates and unlimited PDF generations!',
      buttons: [[{ text: '🆓 View 3 Free Templates', callbackData: 'resume:templates' }]],
    });
    return;
  }

  // 3. Template Selected (`tpl:<id>`)
  if (lowerCallback.startsWith('tpl:')) {
    const templateId = callbackData.slice(4).trim();
    const tpl = findTemplateById(templateId);
    if (!tpl) {
      await sendBotMessage({
        chatId,
        text: 'Template not found. Send /start to browse available templates.',
      });
      return;
    }

    let entitlement = null;
    try {
      entitlement = await getUserEntitlement(senderId);
    } catch {
      entitlement = null;
    }
    const isPremium =
      entitlement?.plan === 'PREMIUM' || String(message?.sender?.plan || '').toUpperCase() === 'PREMIUM';

    if (tpl.tier === 'PREMIUM' && !isPremium) {
      await sendBotMessage({
        chatId,
        text: `🔒 "${tpl.name}" is a Premium template. Please upgrade to ChatInLove Premium or pick one of the 3 FREE templates.`,
        buttons: [[{ text: '🆓 Choose Free Template', callbackData: 'resume:templates' }]],
      });
      return;
    }

    const existingSession = await BotSession.findOne({ chatId }).lean();
    const hasDraft = hasMinimumResumeQuality(existingSession?.draftResume);

    await BotSession.findOneAndUpdate(
      { chatId },
      {
        $set: {
          senderId,
          selectedTemplateId: tpl.id,
          templateSelected: true,
          step: 'CHATTING',
          updatedAt: new Date(),
        },
      },
      { upsert: true },
    );

    if (hasDraft) {
      await sendBotMessage({
        chatId,
        text: `✅ Switched template to *${tpl.name}*!\nYour CV info is already saved — would you like to generate the PDF or Word (.docx) now, or edit more details?`,
        buttons: [
          [
            { text: '✅ Generate PDF Now', callbackData: 'resume:confirm_generate' },
            { text: '📝 Export Word (.docx)', callbackData: 'resume:export_docx' },
          ],
        ],
      });
    } else {
      await sendBotMessage({
        chatId,
        text:
          `✅ Selected template: *${tpl.name}*\n\n` +
          'Let’s build your resume together! Tell me about yourself (Name, Job Role, Email/Phone, Experience, Education, Skills) — ' +
          'or upload your old CV (PDF/Image/Text) and a clear portrait photo. I’ll review and help polish everything before generating your PDF!',
      });
    }
    return;
  }

  // Helper to prompt user to pick a template before spending a generation
  const promptTemplateSelectionFirst = async () => {
    await sendBotMessage({
      chatId,
      text: isLikelyKhmer(text)
        ? '🎨 មុននឹងបង្កើតឯកសារ CV សូមជ្រើសរើស **Template** ដែលអ្នកពេញចិត្តខាងក្រោមជាមុនសិន (ដើម្បីកុំឱ្យខាតចំនួនបង្កើតលើ Template ដែលមិនត្រូវចិត្ត)៖'
        : '🎨 Before we generate your CV, please pick a **Template** below first so you don’t waste a generation on a layout you don’t love:',
      buttons: [[{ text: '⭐ Browse Premium Templates', callbackData: 'resume:premium' }]],
    });
    const freeTemplates = getTemplatesByTier('FREE');
    for (const freeTpl of freeTemplates) {
      const thumbPng = getTemplateThumbnailBuffer(freeTpl);
      await sendBotMedia({
        chatId,
        buffer: thumbPng,
        fileName: `${freeTpl.id}-preview.png`,
        mimeType: 'image/png',
        messageType: 'IMAGE',
        caption: `📄 ${freeTpl.name} (FREE)\n${freeTpl.description}`,
        buttons: [[{ text: `✅ Use ${freeTpl.name}`, callbackData: `tpl:${freeTpl.id}` }]],
      });
    }
  };

  // 4. Explicit Confirm Generate Button (`resume:confirm_generate`)
  if (lowerCallback === 'resume:confirm_generate') {
    const session = await BotSession.findOne({ chatId }).lean();
    const tpl = findTemplateById(session?.selectedTemplateId) || getTemplatesByTier('FREE')[0];
    if (!hasMinimumResumeQuality(session?.draftResume)) {
      await sendBotMessage({
        chatId,
        text: 'Your CV is still missing some essential info (Full Name, Email/Phone, and Experience/Education/Skills). Tell me a bit more first!',
      });
      return;
    }
    if (!session?.templateSelected) {
      await promptTemplateSelectionFirst();
      return;
    }
    await generateAndSendResumePdf({
      chatId,
      senderId,
      senderName,
      sampleText: text,
      draftResume: session.draftResume,
      tpl,
      sendBotMessage,
      sendBotMedia,
      consumeUserQuota,
      getUserEntitlement,
      message,
    });
    return;
  }

  // 4b. Explicit Export Word (.docx) Button (`resume:export_docx`)
  if (lowerCallback === 'resume:export_docx') {
    const session = await BotSession.findOne({ chatId }).lean();
    const tpl = findTemplateById(session?.selectedTemplateId) || getTemplatesByTier('FREE')[0];
    if (!hasMinimumResumeQuality(session?.draftResume)) {
      await sendBotMessage({
        chatId,
        text: 'Your CV is still missing some essential info (Full Name, Email/Phone, and Experience/Education/Skills). Tell me a bit more first!',
      });
      return;
    }
    if (!session?.templateSelected) {
      await promptTemplateSelectionFirst();
      return;
    }
    await generateAndSendResumeDocx({
      chatId,
      senderId,
      senderName,
      sampleText: text,
      draftResume: session.draftResume,
      tpl,
      sendBotMessage,
      sendBotMedia,
      consumeUserQuota,
    });
    return;
  }

  if (lowerCallback === 'resume:edit_more') {
    await sendBotMessage({
      chatId,
      text: 'Sure! Tell me what you want to add or change (e.g., new job experience, skills, summary, or upload a new portrait photo).',
    });
    return;
  }

  // 5. Conversational AI Coach Turn (Text or File/Image)
  if (text || message?.fileUrl) {
    const session =
      (await BotSession.findOne({ chatId }).lean()) || {
        chatId,
        senderId,
        selectedTemplateId: 'classic',
        draftResume: {},
        chatHistory: [],
      };
    const tpl = findTemplateById(session.selectedTemplateId) || getTemplatesByTier('FREE')[0];

    const userTurnNote = text || `[Uploaded ${message?.messageType || 'file'}: ${message?.fileName || 'attachment'}]`;
    const ai = await evaluateResumeTurn({
      userText: text,
      fileUrl: message?.fileUrl,
      fileName: message?.fileName,
      mimeType: message?.mimeType,
      senderName,
      selectedTemplate: tpl,
      draftResume: session.draftResume || {},
      chatHistory: session.chatHistory || [],
    });

    let replyText = ai.replyText;
    if (ai.shouldSetProfilePhoto && message?.fileUrl) {
      let isPremium = String(message?.sender?.plan || '').toUpperCase() === 'PREMIUM';
      try {
        const ent = await getUserEntitlement(senderId);
        if (ent?.plan) {
          isPremium = ent.plan === 'PREMIUM';
        }
      } catch {
        // Fallback to webhook sender.plan
      }

      if (isPremium && isBackgroundRemovalConfigured()) {
        const cutoutDataUrl = await removeImageBackgroundFromUrl(message.fileUrl);
        if (cutoutDataUrl) {
          ai.updatedDraft.profileInfo = {
            ...(ai.updatedDraft.profileInfo || {}),
            profilePreviewUrl: cutoutDataUrl,
          };
          replyText += isLikelyKhmer(replyText)
            ? '\n\n✨ (Premium: បានលុប Background រូបភាពដោយស្វ័យប្រវត្តិរួចរាល់!)'
            : '\n\n✨ (Premium: Photo background automatically removed for a clean CV!)';
        }
      } else if (!isPremium) {
        replyText += isLikelyKhmer(replyText)
          ? '\n\n💡 គន្លឹះ៖ ChatInLove Premium អាចលុប Background រូបថត CV ដោយស្វ័យប្រវត្តិ!'
          : '\n\n💡 Tip: ChatInLove Premium automatically removes photo backgrounds for studio-clean CV portraits!';
      }
    }

    let nextHistory = appendHistory(session.chatHistory, 'user', userTurnNote);
    nextHistory = appendHistory(nextHistory, 'assistant', replyText);

    await BotSession.findOneAndUpdate(
      { chatId },
      {
        $set: {
          senderId,
          selectedTemplateId: tpl.id,
          step: 'CHATTING',
          draftResume: ai.updatedDraft,
          chatHistory: nextHistory,
          updatedAt: new Date(),
        },
      },
      { upsert: true },
    );

    if ((ai.userRequestedDocx || ai.userConfirmedGenerate) && ai.readyToGenerate && !session?.templateSelected) {
      await sendBotMessage({
        chatId,
        text: isLikelyKhmer(replyText || text)
          ? '🎨 ព័ត៌មាន CV របស់អ្នករួចរាល់ហើយ! មុននឹងបង្កើតឯកសារ សូមជ្រើសរើស **Template** ដែលអ្នកពេញចិត្តខាងក្រោមជាមុនសិន៖'
          : '🎨 Your CV details are ready! Please pick a **Template** below first before generating your file:',
        buttons: [[{ text: '⭐ Browse Premium Templates', callbackData: 'resume:premium' }]],
      });
      const freeTemplates = getTemplatesByTier('FREE');
      for (const freeTpl of freeTemplates) {
        const thumbPng = getTemplateThumbnailBuffer(freeTpl);
        await sendBotMedia({
          chatId,
          buffer: thumbPng,
          fileName: `${freeTpl.id}-preview.png`,
          mimeType: 'image/png',
          messageType: 'IMAGE',
          caption: `📄 ${freeTpl.name} (FREE)\n${freeTpl.description}`,
          buttons: [[{ text: `✅ Use ${freeTpl.name}`, callbackData: `tpl:${freeTpl.id}` }]],
        });
      }
      return;
    }

    if (ai.userRequestedDocx && ai.readyToGenerate) {
      await generateAndSendResumeDocx({
        chatId,
        senderId,
        senderName,
        sampleText: text,
        draftResume: ai.updatedDraft,
        tpl,
        sendBotMessage,
        sendBotMedia,
        consumeUserQuota,
      });
      return;
    }

    if (ai.userConfirmedGenerate && ai.readyToGenerate) {
      await generateAndSendResumePdf({
        chatId,
        senderId,
        senderName,
        sampleText: text,
        draftResume: ai.updatedDraft,
        tpl,
        sendBotMessage,
        sendBotMedia,
        consumeUserQuota,
        getUserEntitlement,
        message,
      });
      return;
    }

    let quotaExhausted = false;
    if (ai.readyToGenerate) {
      try {
        const ent = await getUserEntitlement(senderId);
        if (ent && ent.plan === 'FREE' && ent.remainingThisMonth <= 0) {
          quotaExhausted = true;
        }
      } catch {
        // Best-effort check; server still enforces on consume-quota
      }
    }

    if (quotaExhausted) {
      await sendBotMessage({
        chatId,
        text: `${replyText}\n\n${buildQuotaExhaustedMessage(text)}`,
        buttons: [[{ text: '⭐ Upgrade to Premium', callbackData: 'resume:upgrade_info' }]],
      });
      return;
    }

    const buttons = ai.readyToGenerate
      ? session?.templateSelected
        ? [
            [
              { text: '✅ Generate PDF Now', callbackData: 'resume:confirm_generate' },
              { text: '📝 Export Word (.docx)', callbackData: 'resume:export_docx' },
            ],
            [{ text: '🎨 Change Template', callbackData: 'resume:templates' }],
          ]
        : [[{ text: '🎨 Choose Template First', callbackData: 'resume:templates' }]]
      : undefined;

    await sendBotMessage({
      chatId,
      text: replyText,
      buttons,
    });

    if (ai.showTemplates) {
      const freeTemplates = getTemplatesByTier('FREE');
      for (const freeTpl of freeTemplates) {
        const thumbPng = getTemplateThumbnailBuffer(freeTpl);
        await sendBotMedia({
          chatId,
          buffer: thumbPng,
          fileName: `${freeTpl.id}-preview.png`,
          mimeType: 'image/png',
          messageType: 'IMAGE',
          caption: `📄 ${freeTpl.name} (FREE)\n${freeTpl.description}`,
          buttons: [[{ text: `✅ Use ${freeTpl.name}`, callbackData: `tpl:${freeTpl.id}` }]],
        });
      }
    }
    return;
  }

  await sendBotMessage({ chatId, ...buildFallbackReply(message) });
};
