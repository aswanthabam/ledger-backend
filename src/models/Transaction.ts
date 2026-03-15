import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITransaction extends Document {
    uuid: string;
    userId: Types.ObjectId;
    categoryUuid: string;
    type: 'expense' | 'asset';
    amount: number;
    note?: string;
    transactionDate: Date;
    isDeleted: boolean;
    serverUpdatedAt: number;
    createdAt: Date;
    updatedAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
    {
        uuid: { type: String, required: true, unique: true, index: true },
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        categoryUuid: { type: String, required: true },
        type: { type: String, enum: ['expense', 'asset'], required: true },
        amount: { type: Number, required: true, min: 0 },
        note: { type: String, trim: true },
        transactionDate: { type: Date, required: true },
        isDeleted: { type: Boolean, default: false },
        serverUpdatedAt: { type: Number, required: true, default: 0 },
    },
    { timestamps: true }
);

transactionSchema.index({ userId: 1, serverUpdatedAt: 1 });

export const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);
