import crypto from 'crypto';
import express, { Router } from 'express';
import mongoose from 'mongoose';
import { processChatInLoveUpdate, validateChatInLoveUpdate } from '../service/chatInLoveBotService.js';

const chatInLoveBotRouter = Router();
const WEBHOOK_BODY_LIMIT = process.env.CHATINLOVE_WEBHOOK_BODY_LIMIT || '128kb';

const safelyMatches = (provided, expected) => {
  if (!provided || !expected) {
    return false;
  }

  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return (
    providedBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  );
};

const isAuthorizedWebhook = (request) => {
  const webhookSecret = process.env.CHATINLOVE_WEBHOOK_SECRET;

  // ChatInLove's supplied webhook schema does not mandate a signature header.
  // When both sides are configured with this shared secret, require it without
  // leaking comparison timing. Keep it optional for platform setups that do
  // not support custom headers.
  return !webhookSecret || safelyMatches(request.get('X-Webhook-Secret'), webhookSecret);
};

// The webhook is parsed separately and tightly capped before the application's
// larger JSON parser is reached.
chatInLoveBotRouter.use(express.json({ limit: WEBHOOK_BODY_LIMIT, strict: true }));

chatInLoveBotRouter.post('/chatinlove', (request, response) => {
  if (!isAuthorizedWebhook(request)) {
    response.status(401).json({ ok: false, error: 'Unauthorized webhook' });
    return;
  }

  const validation = validateChatInLoveUpdate(request.body);
  if (!validation.valid) {
    response.status(400).json({ ok: false, error: validation.error });
    return;
  }

  const { updateId } = validation.value;

  // ChatInLove requires an HTTP 200 response within five seconds. The durable
  // delivery work runs after the acknowledgement and uses updateId idempotency.
  response.status(200).json({ ok: true, updateId });

  setImmediate(() => {
    processChatInLoveUpdate(request.body).catch((error) => {
      console.error(`Unhandled ChatInLove webhook error for ${updateId}: ${error.message}`);
    });
  });
});

chatInLoveBotRouter.get('/health', (_request, response) => {
  response.status(200).json({
    ok: true,
    botConfigured: Boolean(process.env.CHATINLOVE_BOT_TOKEN),
    databaseReady: mongoose.connection.readyState === 1,
    checkedAt: new Date().toISOString(),
  });
});

// Keep malformed JSON and request-body-limit errors JSON shaped as well.
chatInLoveBotRouter.use((error, _request, response, next) => {
  if (error?.type === 'entity.too.large') {
    response.status(413).json({ ok: false, error: 'Webhook payload too large' });
    return;
  }

  if (error instanceof SyntaxError && 'body' in error) {
    response.status(400).json({ ok: false, error: 'Invalid JSON webhook body' });
    return;
  }

  next(error);
});

export default chatInLoveBotRouter;
