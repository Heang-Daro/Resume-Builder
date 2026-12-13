import mongoose from 'mongoose';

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
    step: {
      type: String,
      enum: ['IDLE', 'AWAITING_TEMPLATE', 'AWAITING_INFO'],
      default: 'IDLE',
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
