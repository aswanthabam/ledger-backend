import mongoose, { Document, Schema, Types } from 'mongoose';

interface ITheme {
    bgLight: string;
    bgDark: string;
    fgLight: string;
    fgDark: string;
}

export interface ICategory extends Document {
    uuid: string;
    userId: Types.ObjectId | null;
    name: string;
    type: 'expense' | 'asset';
    icon: string;
    iconType: string;
    theme: ITheme;
    isDefault: boolean;
    isDeleted: boolean;
    serverUpdatedAt: number;
    createdAt: Date;
    updatedAt: Date;
}

const themeSchema = new Schema<ITheme>(
    {
        bgLight: { type: String, required: true },
        bgDark: { type: String, required: true },
        fgLight: { type: String, required: true },
        fgDark: { type: String, required: true },
    },
    { _id: false }
);

const categorySchema = new Schema<ICategory>(
    {
        uuid: { type: String, required: true, unique: true, index: true },
        userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
        name: { type: String, required: true, trim: true },
        type: { type: String, enum: ['expense', 'asset'], required: true },
        icon: { type: String, required: true },
        iconType: { type: String, required: true },
        theme: { type: themeSchema, required: true },
        isDefault: { type: Boolean, default: false },
        isDeleted: { type: Boolean, default: false },
        serverUpdatedAt: { type: Number, required: true, default: 0 },
    },
    { timestamps: true }
);

categorySchema.index({ userId: 1, serverUpdatedAt: 1 });

export const Category = mongoose.model<ICategory>('Category', categorySchema);
