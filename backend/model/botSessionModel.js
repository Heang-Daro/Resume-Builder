import mongoose from 'mongoose';

const chatTurnSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    text: { type: String, required: true, maxlength: 2000 },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const botSessionSchema = new mongoose.Schema(
  {
    chatId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 256,
    },
    senderId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 256,
    },
    selectedTemplateId: {
      type: String,
      default: 'classic',
      trim: true,
      maxlength: 64,
    },
    templateSelected: {
      type: Boolean,
      default: false,
    },
    step: {
      type: String,
      enum: ['IDLE', 'AWAITING_TEMPLATE', 'AWAITING_INFO', 'CHATTING'],
      default: 'IDLE',
    },
    draftResume: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    chatHistory: {
      type: [chatTurnSchema],
      default: () => [],
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false },
);

// Automatically clean up idle bot conversation sessions after 7 days.
botSessionSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

export default mongoose.model('BotSession', botSessionSchema);
