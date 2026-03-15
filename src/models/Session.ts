import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ISession extends Document {
    userId: Types.ObjectId;
    deviceToken?: string;
    deviceInfo: string;
    isActive: boolean;
    lastActivityAt: Date;
    createdAt: Date;
}

const sessionSchema = new Schema<ISession>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        deviceToken: { type: String },
        deviceInfo: { type: String, required: true },
        isActive: { type: Boolean, default: true },
        lastActivityAt: { type: Date, default: Date.now },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

export const Session = mongoose.model<ISession>('Session', sessionSchema);
