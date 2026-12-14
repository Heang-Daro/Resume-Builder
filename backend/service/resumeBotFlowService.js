import BotSession from '../model/botSessionModel.js';
import {
  findTemplateById,
  getTemplatesByTier,
  getTemplateThumbnailBuffer,
} from './resumeTemplateCatalog.js';
import { extractStructuredResume } from './resumeAiParserService.js';
import { generateResumePdfBuffer } from './resumePdfService.js';

const sanitizeFileName = (name) =>
  String(name || 'Resume')
    .replace(/[^A-Za-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || 'Resume';

/**
 * Orchestrates the interactive @resume_bot flow:
 * 1. Show 3 FREE template thumbnails (+ Premium templates if upgraded)
 * 2. Handle template selection (`tpl:<id>`)
 * 3. Consume monthly free quota (or unlimited for PREMIUM) and parse text/file into a PDF resume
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
      { $set: { senderId, step: 'AWAITING_TEMPLATE', updatedAt: new Date() } },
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
        : `🆓 Plan: FREE (${entitlement ? `${entitlement.remainingThisMonth}/${entitlement.monthlyLimit}` : '3/3'} free CVs left this month)`;

    await sendBotMessage({
      chatId,
      text: `Hi ${senderName}! 👋 Welcome to Resume Builder.\n${quotaBanner}\n\nChoose 1 of the 3 FREE templates below (or unlock Premium templates):`,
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

    await BotSession.findOneAndUpdate(
      { chatId },
      {
        $set: {
          senderId,
          selectedTemplateId: tpl.id,
          step: 'AWAITING_INFO',
          updatedAt: new Date(),
        },
      },
      { upsert: true },
    );

    await sendBotMessage({
      chatId,
      text:
        `✅ Selected template: *${tpl.name}*\n\n` +
        'Now send me your CV details as **Text** (Full Name, Job Title, Experience, Education, Skills, Contact) ' +
        'OR **upload your existing CV file** (PDF / TXT / Image), and I will generate your formatted PDF resume!',
    });
    return;
  }

  // 4. User sends Text or File to generate Resume PDF
  const session = await BotSession.findOne({ chatId }).lean();
  if (session?.step === 'AWAITING_INFO' && (text || message?.fileUrl)) {
    const tpl = findTemplateById(session.selectedTemplateId) || getTemplatesByTier('FREE')[0];

    try {
      await consumeUserQuota(senderId);
    } catch (err) {
      if (err?.status === 429) {
        await sendBotMessage({
          chatId,
          text:
            '⚠️ You have reached your Free monthly Resume limit (3/3).\n' +
            'Upgrade to ChatInLove Premium for unlimited CV generations and all designer templates!',
        });
        return;
      }
      throw err;
    }

    const structuredResume = await extractStructuredResume({
      text,
      fileUrl: message?.fileUrl,
      fileName: message?.fileName,
      mimeType: message?.mimeType,
      senderName,
    });

    const pdfBuffer = await generateResumePdfBuffer(structuredResume, tpl);
    const pdfName = `${sanitizeFileName(structuredResume.fullName || senderName)}_${tpl.id}_Resume.pdf`;

    await sendBotMedia({
      chatId,
      buffer: pdfBuffer,
      fileName: pdfName,
      mimeType: 'application/pdf',
      messageType: 'FILE',
      caption: `🎉 Your "${tpl.name}" resume is ready!`,
      buttons: [[{ text: '🔄 Create Another Resume', callbackData: 'resume:templates' }]],
    });

    await BotSession.updateOne({ chatId }, { $set: { step: 'IDLE', updatedAt: new Date() } });
    return;
  }

  // Fallback menu
  await sendBotMessage({ chatId, ...buildFallbackReply(message) });
};
