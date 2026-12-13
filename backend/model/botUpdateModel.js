import mongoose from 'mongoose';

const botReplySchema = new mongoose.Schema(
  {
    chatId: { type: String, required: true, maxlength: 256 },
    text: { type: String, required: true, maxlength: 4096 },
    buttons: { type: mongoose.Schema.Types.Mixed },
  },
  { _id: false },
);

const botUpdateSchema = new mongoose.Schema(
  {
    // ChatInLove update IDs are the idempotency key. Do not process one twice.
    updateId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      maxlength: 256,
    },
    status: {
      type: String,
      enum: ['processing', 'processed', 'ignored', 'failed'],
      default: 'processing',
      index: true,
    },
    attempts: { type: Number, default: 0, min: 0 },
    chatId: { type: String, maxlength: 256 },
    senderId: { type: String, maxlength: 256 },
    sentAt: Date,
    reply: botReplySchema,
    processingStartedAt: Date,
    leaseExpiresAt: Date,
    nextRetryAt: Date,
    processedAt: Date,
    lastError: { type: String, maxlength: 500 },
  },
  { timestamps: true, versionKey: false },
);

// The retry worker looks up failed and abandoned jobs by these fields.
botUpdateSchema.index({ status: 1, nextRetryAt: 1 });
botUpdateSchema.index({ status: 1, leaseExpiresAt: 1 });

// Retain only delivery metadata and the outbound reply long enough to handle
// webhook retries. Inbound message text is deliberately never persisted.
botUpdateSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 14 });

export default mongoose.models.BotWebhookUpdate ||
  mongoose.model('BotWebhookUpdate', botUpdateSchema);
