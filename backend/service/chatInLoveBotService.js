import BotWebhookUpdate from '../model/botUpdateModel.js';
import { executeInteractiveResumeFlow } from './resumeBotFlowService.js';

const DEFAULT_API_BASE_URL = 'https://api.bot-3cc.workers.dev';
const DEFAULT_BOT_ID = 'f4a6044c-ac44-4885-bb82-b083854ecef7';
const OUTBOUND_RETRY_DELAYS_MS = [0, 500, 1_500];
const MAX_OUTBOUND_TEXT_LENGTH = 4_096;
const MAX_IDENTIFIER_LENGTH = 256;

let retryWorker;
let retryWorkerRunning = false;

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const parseBoundedInteger = (value, fallback, minimum, maximum) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= minimum && parsed <= maximum ? parsed : fallback;
};

const getConfig = () => ({
  apiBaseUrl: (process.env.CHATINLOVE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, ''),
  botToken: process.env.CHATINLOVE_BOT_TOKEN,
  botUserId: process.env.CHATINLOVE_BOT_USER_ID || DEFAULT_BOT_ID,
  resumeAppUrl: process.env.RESUME_APP_URL || 'http://localhost:5173',
  notificationChatId: normaliseIdentifier(process.env.CHATINLOVE_NOTIFICATION_CHAT_ID),
  outboundTimeoutMs: parseBoundedInteger(process.env.CHATINLOVE_OUTBOUND_TIMEOUT_MS, 8_000, 1_000, 30_000),
  maxProcessingAttempts: parseBoundedInteger(process.env.CHATINLOVE_MAX_PROCESSING_ATTEMPTS, 6, 1, 20),
  processingLeaseMs: parseBoundedInteger(process.env.CHATINLOVE_PROCESSING_LEASE_MS, 120_000, 30_000, 600_000),
  retryIntervalMs: parseBoundedInteger(process.env.CHATINLOVE_RETRY_INTERVAL_MS, 30_000, 5_000, 300_000),
});

const getErrorMessage = (error) => String(error?.message || error || 'Unknown bot error').slice(0, 500);

const normaliseIdentifier = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return null;
  }

  const normalized = String(value).trim();
  return normalized && normalized.length <= MAX_IDENTIFIER_LENGTH ? normalized : null;
};

const normaliseText = (value) => (typeof value === 'string' ? value.trim() : '');

const isUtcIsoTimestamp = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}T.*Z$/.test(value) &&
  !Number.isNaN(Date.parse(value));

const getBotApiError = async (response) => {
  const responseText = await response.text().catch(() => '');
  const error = new Error(
    `ChatInLove API request failed (${response.status})${responseText ? `: ${responseText.slice(0, 300)}` : ''}`,
  );
  error.status = response.status;

  const retryAfter = Number.parseFloat(response.headers.get('retry-after'));
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    error.retryAfterMs = Math.min(retryAfter * 1_000, 60_000);
  }

  return error;
};

const requestBotApi = async (path, options = {}) => {
  const { apiBaseUrl, botToken, outboundTimeoutMs } = getConfig();

  if (!botToken) {
    throw new Error('CHATINLOVE_BOT_TOKEN is not configured');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), outboundTimeoutMs);

  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'resume-chatinlove-bot/1.0',
        ...options.headers,
        // Set this last so all outbound calls always use the configured token.
        'X-Bot-Token': botToken,
      },
    });

    if (!response.ok) {
      throw await getBotApiError(response);
    }

    const contentType = response.headers.get('content-type') || '';
    return contentType.includes('application/json') ? response.json() : response.text();
  } finally {
    clearTimeout(timeout);
  }
};

const isRetryableRequestError = (error) =>
  !error?.status || error.status === 408 || error.status === 429 || error.status >= 500;

const withRetry = async (operation) => {
  let lastError;

  for (const delay of OUTBOUND_RETRY_DELAYS_MS) {
    if (delay) {
      await wait(lastError?.retryAfterMs || delay);
    }

    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (!isRetryableRequestError(error)) {
        throw error;
      }
    }
  }

  throw lastError;
};

const normalizeButtons = (buttons) => {
  if (!Array.isArray(buttons) || buttons.length === 0) {
    return undefined;
  }

  if (buttons.length > 20) {
    throw new Error('Too many ChatInLove button rows');
  }

  return buttons.map((row) => {
    if (!Array.isArray(row) || row.length === 0 || row.length > 8) {
      throw new Error('Invalid ChatInLove button row');
    }

    return row.map((button) => {
      const text = normaliseText(button?.text);
      const callbackData = normaliseText(button?.callbackData);

      if (!text || text.length > 128 || !callbackData || callbackData.length > 256) {
        throw new Error('Invalid ChatInLove button');
      }

      return { text, callbackData };
    });
  });
};

export const getBotProfile = () => requestBotApi('/api/bot-api/getMe');

export const sendBotMessage = async ({ chatId, text, buttons }) => {
  const normalizedChatId = normaliseIdentifier(chatId);
  const normalizedText = normaliseText(text);

  if (!normalizedChatId || !normalizedText || normalizedText.length > MAX_OUTBOUND_TEXT_LENGTH) {
    throw new Error('A valid chatId and text are required to send a bot message');
  }

  const payload = { chatId: normalizedChatId, text: normalizedText };
  const normalizedButtons = normalizeButtons(buttons);
  if (normalizedButtons) {
    payload.buttons = normalizedButtons;
  }

  return withRetry(() =>
    requestBotApi('/api/bot-api/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
};

export const sendBotMedia = async ({
  chatId,
  buffer,
  fileName,
  mimeType,
  caption,
  messageType,
  buttons,
}) => {
  const normalizedChatId = normaliseIdentifier(chatId);
  if (!normalizedChatId || !buffer) {
    throw new Error('chatId and file buffer are required to send bot media');
  }

  const buildForm = () => {
    const form = new FormData();
    form.append('chatId', normalizedChatId);
    form.append('file', new Blob([buffer], { type: mimeType || 'application/octet-stream' }), fileName || 'file');
    if (caption) form.append('caption', normaliseText(caption));
    if (messageType) form.append('messageType', messageType);
    const normalizedButtons = normalizeButtons(buttons);
    if (normalizedButtons) {
      form.append('buttons', JSON.stringify(normalizedButtons));
    }
    return form;
  };

  return withRetry(() =>
    requestBotApi('/api/bot-api/sendMedia', {
      method: 'POST',
      body: buildForm(),
    }),
  );
};

export const getUserEntitlement = (userId) => {
  const normalizedUserId = normaliseIdentifier(userId);
  if (!normalizedUserId) {
    throw new Error('userId is required');
  }
  return withRetry(() => requestBotApi(`/api/bot-api/users/${encodeURIComponent(normalizedUserId)}/entitlement`));
};

export const consumeUserQuota = (userId) => {
  const normalizedUserId = normaliseIdentifier(userId);
  if (!normalizedUserId) {
    throw new Error('userId is required');
  }
  return requestBotApi(`/api/bot-api/users/${encodeURIComponent(normalizedUserId)}/consume-quota`, {
    method: 'POST',
  });
};

export const markBotRead = async (chatId) => {
  const normalizedChatId = normaliseIdentifier(chatId);
  if (!normalizedChatId) return null;
  try {
    return await requestBotApi('/api/bot-api/markRead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatId: normalizedChatId }),
    });
  } catch {
    return null;
  }
};

export const sendBotTyping = async (chatId, isTyping = true) => {
  const normalizedChatId = normaliseIdentifier(chatId);
  if (!normalizedChatId) return null;
  try {
    return await requestBotApi('/api/bot-api/sendChatAction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chatId: normalizedChatId,
        action: isTyping ? 'TYPING' : 'STOP_TYPING',
        isTyping: Boolean(isTyping),
      }),
    });
  } catch {
    return null;
  }
};

const notificationValue = (value, fallback = 'Not provided') => {
  const normalized = normaliseText(value).replace(/\s+/g, ' ');
  return (normalized || fallback).slice(0, 160);
};

/**
 * Sends an operational notification to the configured admin ChatInLove chat.
 * This is deliberately best-effort: a notification failure must never make a
 * registration, login, or resume save fail for the application user.
 */
export const sendActivityNotification = async ({ event, username, resumeTitle }) => {
  const { notificationChatId, botToken } = getConfig();
  if (!notificationChatId || !botToken) {
    return false;
  }

  const user = notificationValue(username, 'Unknown user');
  const occurredAt = new Date().toISOString();
  let text;

  switch (event) {
    case 'user_registered':
      text = `New Resume Builder registration\nUser: ${user}\nTime (UTC): ${occurredAt}`;
      break;
    case 'user_logged_in':
      text = `Resume Builder login\nUser: ${user}\nTime (UTC): ${occurredAt}`;
      break;
    case 'resume_created':
      text = `New resume created\nUser: ${user}\nResume: ${notificationValue(resumeTitle, 'Untitled resume')}\nTime (UTC): ${occurredAt}`;
      break;
    default:
      throw new Error(`Unsupported activity notification event: ${event}`);
  }

  await sendBotMessage({ chatId: notificationChatId, text });
  return true;
};

const mainMenu = () => [
  [{ text: 'Create a resume', callbackData: 'resume:create' }],
  [
    { text: 'Choose a template', callbackData: 'resume:templates' },
    { text: 'Help', callbackData: 'resume:help' },
  ],
];

export const buildBotReply = (message) => {
  const { resumeAppUrl } = getConfig();
  const text = normaliseText(message?.text).toLowerCase();
  const callbackData = normaliseText(message?.callbackData).toLowerCase();
  const senderName = normaliseText(message?.sender?.name).slice(0, 80) || 'there';

  if (text === '/start') {
    return {
      text: `Hi ${senderName}! I am Resume, your resume-building assistant. Choose an option to get started.`,
      buttons: mainMenu(),
    };
  }

  if (text === '/help' || callbackData === 'resume:help') {
    return {
      text: `I can help you start a resume, browse templates, and open the builder. Use /start to see the menu or visit ${resumeAppUrl}.`,
      buttons: mainMenu(),
    };
  }

  if (text === '/chatid') {
    const chatId = normaliseIdentifier(message?.conversationId) || normaliseIdentifier(message?.chatId);
    return {
      text: chatId
        ? `Your ChatInLove Chat ID is: ${chatId}\nUse this value for CHATINLOVE_NOTIFICATION_CHAT_ID.`
        : 'I could not find a ChatInLove Chat ID for this conversation.',
    };
  }

  if (callbackData === 'resume:create') {
    return {
      text: `Open ${resumeAppUrl} and choose "Create Resume" to begin. Your profile, experience, and selected template can be edited anytime.`,
      buttons: [[{ text: 'Choose a template', callbackData: 'resume:templates' }]],
    };
  }

  if (callbackData === 'resume:templates') {
    return {
      text: `Browse resume templates at ${resumeAppUrl}. Choose one that matches your field, then customize its colors, typography, and sections.`,
      buttons: [
        [{ text: 'Create a resume', callbackData: 'resume:create' }],
        [{ text: 'Help', callbackData: 'resume:help' }],
      ],
    };
  }

  return {
    text: 'I can help you build a polished resume. Send /start to open the menu.',
    buttons: mainMenu(),
  };
};

export const validateChatInLoveUpdate = (update) => {
  const updateId = normaliseIdentifier(update?.updateId);
  const message = update?.message;
  const messageId = normaliseIdentifier(message?.messageId);
  const senderId = normaliseIdentifier(message?.sender?.id);
  const chatId =
    normaliseIdentifier(message?.conversationId) ||
    normaliseIdentifier(message?.chatId) ||
    senderId;
  const text = message?.text == null ? '' : normaliseText(message.text);
  const callbackData = message?.callbackData == null ? '' : normaliseText(message.callbackData);
  const fileUrl = message?.fileUrl == null ? '' : normaliseText(message.fileUrl);

  if (!updateId || !message || typeof message !== 'object' || !messageId || !chatId || !senderId) {
    return { valid: false, error: 'updateId, message.messageId, sender.id, and chatId are required' };
  }

  if (typeof message.text !== 'undefined' && message.text !== null && typeof message.text !== 'string') {
    return { valid: false, error: 'message.text must be a string when supplied' };
  }

  if (typeof message.callbackData !== 'undefined' && message.callbackData !== null && typeof message.callbackData !== 'string') {
    return { valid: false, error: 'message.callbackData must be a string or null' };
  }

  if ((!text && !callbackData && !fileUrl) || text.length > 10_000 || callbackData.length > 256) {
    return { valid: false, error: 'message text, fileUrl, or callbackData is required and exceeds allowed length' };
  }

  if (message.sentAt && !isUtcIsoTimestamp(message.sentAt)) {
    return { valid: false, error: 'message.sentAt must be a UTC ISO-8601 timestamp' };
  }

  return {
    valid: true,
    value: {
      updateId,
      message: {
        ...message,
        text,
        callbackData: callbackData || null,
        sender: { ...message.sender, id: senderId },
      },
      chatId,
      senderId,
      sentAt: message.sentAt ? new Date(message.sentAt) : undefined,
    },
  };
};

const isBotOriginatedUpdate = (message, update) => {
  const { botUserId } = getConfig();
  const sender = message?.sender || {};

  return (
    String(sender.id) === String(botUserId) ||
    sender.isBot === true ||
    sender.type === 'bot' ||
    message?.isBot === true ||
    update?.isBot === true
  );
};

const recordIgnoredUpdate = async ({ updateId, chatId, senderId, sentAt }) => {
  await BotWebhookUpdate.updateOne(
    { updateId },
    {
      $setOnInsert: {
        updateId,
        chatId,
        senderId,
        sentAt,
        status: 'ignored',
        processedAt: new Date(),
      },
    },
    { upsert: true },
  );
};

const claimNewUpdate = async ({ updateId, chatId, senderId, sentAt, reply }) => {
  const { processingLeaseMs } = getConfig();
  const now = new Date();

  try {
    const result = await BotWebhookUpdate.updateOne(
      { updateId },
      {
        $setOnInsert: {
          updateId,
          chatId,
          senderId,
          sentAt,
          reply,
          status: 'processing',
          attempts: 1,
          processingStartedAt: now,
          leaseExpiresAt: new Date(now.getTime() + processingLeaseMs),
        },
      },
      { upsert: true },
    );

    return result.upsertedCount === 1;
  } catch (error) {
    // A concurrent delivery can race on the unique index. The other request
    // has claimed the update, so it is safe to acknowledge this duplicate.
    if (error?.code === 11000) {
      return false;
    }
    throw error;
  }
};

const getRetryDelayMs = (attempts) => Math.min(15 * 60_000, 5_000 * 2 ** Math.max(0, attempts - 1));

const markProcessed = (id) =>
  BotWebhookUpdate.updateOne(
    { _id: id, status: 'processing' },
    {
      $set: {
        status: 'processed',
        processedAt: new Date(),
        leaseExpiresAt: undefined,
        nextRetryAt: undefined,
        lastError: undefined,
      },
    },
  );

const markFailed = async (record, error) => {
  const { maxProcessingAttempts } = getConfig();
  const canRetry = record.attempts < maxProcessingAttempts;
  const nextRetryAt = canRetry ? new Date(Date.now() + getRetryDelayMs(record.attempts)) : undefined;

  await BotWebhookUpdate.updateOne(
    { _id: record._id, status: 'processing' },
    {
      $set: {
        status: 'failed',
        leaseExpiresAt: undefined,
        nextRetryAt,
        lastError: getErrorMessage(error),
      },
    },
  );

  console.error(
    `Failed to send ChatInLove reply for update ${record.updateId}: ${getErrorMessage(error)}${
      canRetry ? `; retry scheduled for ${nextRetryAt.toISOString()}` : '; retry limit reached'
    }`,
  );
};

const deliverReply = async (record) => {
  try {
    await sendBotMessage(record.reply);
    await markProcessed(record._id);
  } catch (error) {
    await markFailed(record, error);
  }
};

const claimRetry = async (record) => {
  const { processingLeaseMs, maxProcessingAttempts } = getConfig();
  const now = new Date();
  const canClaim =
    (record.status === 'failed' && record.nextRetryAt && record.nextRetryAt <= now) ||
    (record.status === 'processing' && record.leaseExpiresAt && record.leaseExpiresAt <= now);

  if (!canClaim || record.attempts >= maxProcessingAttempts) {
    return null;
  }

  return BotWebhookUpdate.findOneAndUpdate(
    {
      _id: record._id,
      status: record.status,
      ...(record.status === 'failed'
        ? { nextRetryAt: { $lte: now } }
        : { leaseExpiresAt: { $lte: now } }),
      attempts: { $lt: maxProcessingAttempts },
    },
    {
      $set: {
        status: 'processing',
        processingStartedAt: now,
        leaseExpiresAt: new Date(now.getTime() + processingLeaseMs),
        nextRetryAt: undefined,
      },
      $inc: { attempts: 1 },
    },
    { new: true },
  );
};

export const retryPendingChatInLoveUpdates = async () => {
  if (retryWorkerRunning || !process.env.CHATINLOVE_BOT_TOKEN) {
    return;
  }

  retryWorkerRunning = true;
  try {
    const now = new Date();
    const { maxProcessingAttempts } = getConfig();
    const records = await BotWebhookUpdate.find({
      attempts: { $lt: maxProcessingAttempts },
      reply: { $exists: true },
      $or: [
        { status: 'failed', nextRetryAt: { $lte: now } },
        { status: 'processing', leaseExpiresAt: { $lte: now } },
      ],
    })
      .sort({ nextRetryAt: 1, leaseExpiresAt: 1 })
      .limit(20)
      .lean();

    for (const record of records) {
      const claimed = await claimRetry(record);
      if (claimed) {
        await deliverReply(claimed);
      }
    }
  } catch (error) {
    console.error(`ChatInLove retry worker failed: ${getErrorMessage(error)}`);
  } finally {
    retryWorkerRunning = false;
  }
};

export const startChatInLoveRetryWorker = () => {
  if (retryWorker || !process.env.CHATINLOVE_BOT_TOKEN) {
    return;
  }

  const { retryIntervalMs } = getConfig();
  retryWorker = setInterval(() => {
    void retryPendingChatInLoveUpdates();
  }, retryIntervalMs);
  retryWorker.unref?.();
  void retryPendingChatInLoveUpdates();
};

export const processChatInLoveUpdate = async (update) => {
  const validation = validateChatInLoveUpdate(update);
  if (!validation.valid) {
    console.warn(`Ignored malformed ChatInLove webhook update: ${validation.error}`);
    return;
  }

  const { value } = validation;
  if (isBotOriginatedUpdate(value.message, update)) {
    await recordIgnoredUpdate(value);
    console.info(`Ignored bot-originated ChatInLove update ${value.updateId}`);
    return;
  }

  const reply = { chatId: value.chatId, ...buildBotReply(value.message) };
  const isNewUpdate = await claimNewUpdate({ ...value, reply });
  if (!isNewUpdate) {
    console.info(`Ignored duplicate ChatInLove update ${value.updateId}`);
    return;
  }

  const record = await BotWebhookUpdate.findOne({ updateId: value.updateId });
  if (!record) {
    return;
  }

  void markBotRead(value.chatId);
  void sendBotTyping(value.chatId, true);
  const typingTimer = setInterval(() => {
    void sendBotTyping(value.chatId, true);
  }, 4_000);
  typingTimer.unref?.();

  try {
    await executeInteractiveResumeFlow({
      message: value.message,
      chatId: value.chatId,
      senderId: value.senderId,
      sendBotMessage,
      sendBotMedia,
      getUserEntitlement,
      consumeUserQuota,
      buildFallbackReply: buildBotReply,
    });
    await markProcessed(record._id);
  } catch (error) {
    await markFailed(record, error);
  } finally {
    clearInterval(typingTimer);
    void sendBotTyping(value.chatId, false);
  }
};

export const verifyChatInLoveBot = async () => {
  const { botToken, botUserId } = getConfig();

  if (!botToken) {
    console.warn('ChatInLove bot disabled: CHATINLOVE_BOT_TOKEN is not configured');
    return;
  }

  try {
    const profile = await getBotProfile();
    const profileId = profile?.botUserId || profile?.user?.id || profile?.id || profile?.bot?.id;

    if (profileId && String(profileId) !== String(botUserId)) {
      console.warn('ChatInLove bot profile ID does not match CHATINLOVE_BOT_USER_ID');
      return;
    }

    console.info('ChatInLove bot profile verified');
  } catch (error) {
    console.error(`ChatInLove bot profile verification failed: ${getErrorMessage(error)}`);
  }
};
