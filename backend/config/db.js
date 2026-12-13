import mongoose from 'mongoose'; 



export const connectDB = async () => {
  const mongoUri = process.env.MONGOOSE_DB;

  if (!mongoUri) {
    throw new Error('MONGOOSE_DB is not configured');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected');
};
