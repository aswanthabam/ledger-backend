import mongoose, { Document, Schema } from 'mongoose';

export interface IUserPreferences {
    currency: string;
}

export interface IUser extends Document {
    email: string;
    name: string;
    profilePicture?: string;
    authProvider: 'google';
    providerId: string;
    preferences: IUserPreferences;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        name: { type: String, required: true, trim: true },
        profilePicture: { type: String, default: undefined },
        authProvider: { type: String, enum: ['google'], required: true },
        providerId: { type: String, required: true, index: true },
        preferences: {
            currency: {
                type: String,
                default: 'INR',
                uppercase: true,
                trim: true,
                match: [/^[A-Z]{3}$/, 'Currency must be a valid 3-letter ISO code'],
            },
        },
    },
    { timestamps: true }
);

userSchema.index({ email: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
