import mongoose from 'mongoose';

let cached: typeof mongoose | null = null;

export const connectDB = async (): Promise<typeof mongoose> => {
    if (cached) return cached;

    const uri = process.env.MONGODB_URI;
    console.log("MONGODB_URI", uri);
    if (!uri) throw new Error('MONGODB_URI environment variable is not set');

    cached = await mongoose.connect(uri, {
        bufferCommands: false,
    });

    console.log('MongoDB connected');
    return cached;
};
