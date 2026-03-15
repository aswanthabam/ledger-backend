import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
    email: string;
    authProvider: 'google';
    providerId: string;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        authProvider: { type: String, enum: ['google'], required: true },
        providerId: { type: String, required: true, index: true },
    },
    { timestamps: true }
);

userSchema.index({ email: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
