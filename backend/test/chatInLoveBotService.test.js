import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildBotReply,
  sendActivityNotification,
  sendBotMessage,
  validateChatInLoveUpdate,
} from '../service/chatInLoveBotService.js';

const sampleUpdate = {
  updateId: 'upd_12345',
  message: {
    messageId: 'msg_67890',
    chatId: 'conv_uuid',
    conversationId: 'conv_uuid',
    sender: {
      id: 'user_uuid',
      name: 'john_doe',
    },
    text: '/start',
    callbackData: null,
    sentAt: '2026-10-07T14:30:00Z',
  },
};

test('validates the documented ChatInLove webhook update', () => {
  const result = validateChatInLoveUpdate(sampleUpdate);

  assert.equal(result.valid, true);
  assert.equal(result.value.updateId, 'upd_12345');
  assert.equal(result.value.chatId, 'conv_uuid');
  assert.equal(result.value.senderId, 'user_uuid');
  assert.equal(result.value.sentAt.toISOString(), '2026-10-07T14:30:00.000Z');
});

test('rejects a non-UTC or incomplete webhook update', () => {
  const invalidTimestamp = structuredClone(sampleUpdate);
  invalidTimestamp.message.sentAt = '2026-10-07 14:30:00';
  assert.equal(validateChatInLoveUpdate(invalidTimestamp).valid, false);

  const missingMessageId = structuredClone(sampleUpdate);
  delete missingMessageId.message.messageId;
  assert.equal(validateChatInLoveUpdate(missingMessageId).valid, false);
});

test('builds the start menu reply', () => {
  const reply = buildBotReply(sampleUpdate.message);

  assert.match(reply.text, /Hi john_doe!/);
  assert.equal(reply.buttons[0][0].callbackData, 'resume:create');
});

test('returns the current conversation ID for the /chatid command', () => {
  const reply = buildBotReply({ ...sampleUpdate.message, text: '/chatid' });

  assert.match(reply.text, /conv_uuid/);
});

test('sends the required ChatInLove authentication header and payload', async () => {
  const originalFetch = globalThis.fetch;
  const originalToken = process.env.CHATINLOVE_BOT_TOKEN;
  const calls = [];

  process.env.CHATINLOVE_BOT_TOKEN = 'test-token';
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'content-type': 'application/json' },
    });
  };

  try {
    await sendBotMessage({
      chatId: 'conv_uuid',
      text: 'Hello world from AI Bot!',
      buttons: [[{ text: 'Option A', callbackData: 'btn_a' }]],
    });
  } finally {
    globalThis.fetch = originalFetch;
    if (originalToken === undefined) {
      delete process.env.CHATINLOVE_BOT_TOKEN;
    } else {
      process.env.CHATINLOVE_BOT_TOKEN = originalToken;
    }
  }

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://chartinlovebackend.onrender.com/api/bot-api/sendMessage');
  assert.equal(calls[0].options.headers['X-Bot-Token'], 'test-token');
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    chatId: 'conv_uuid',
    text: 'Hello world from AI Bot!',
    buttons: [[{ text: 'Option A', callbackData: 'btn_a' }]],
  });
});

test('sends application activity only to the configured admin chat', async () => {
  const originalFetch = globalThis.fetch;
  const originalToken = process.env.CHATINLOVE_BOT_TOKEN;
  const originalChatId = process.env.CHATINLOVE_NOTIFICATION_CHAT_ID;
  const calls = [];

  process.env.CHATINLOVE_BOT_TOKEN = 'test-token';
  process.env.CHATINLOVE_NOTIFICATION_CHAT_ID = 'admin_conversation';
  globalThis.fetch = async (_url, options) => {
    calls.push(options);
    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'content-type': 'application/json' },
    });
  };

  try {
    const sent = await sendActivityNotification({
      event: 'resume_created',
      username: 'John',
      resumeTitle: 'Developer CV',
    });
    assert.equal(sent, true);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalToken === undefined) delete process.env.CHATINLOVE_BOT_TOKEN;
    else process.env.CHATINLOVE_BOT_TOKEN = originalToken;
    if (originalChatId === undefined) delete process.env.CHATINLOVE_NOTIFICATION_CHAT_ID;
    else process.env.CHATINLOVE_NOTIFICATION_CHAT_ID = originalChatId;
  }

  const payload = JSON.parse(calls[0].body);
  assert.equal(payload.chatId, 'admin_conversation');
  assert.match(payload.text, /New resume created/);
  assert.match(payload.text, /Developer CV/);
});
