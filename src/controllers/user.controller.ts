import { Request, Response } from 'express';
import { User } from '../models/User';
import { asyncHandler, AppError } from '../utils/errors';

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.user!.userId).select('-__v');
    if (!user) {
        throw new AppError('User not found', 404);
    }

    res.status(200).json({
        status: 'success',
        data: {
            _id: user._id,
            email: user.email,
            name: user.name,
            profilePicture: user.profilePicture,
            preferences: user.preferences,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        },
    });
});

export const updatePreferences = asyncHandler(async (req: Request, res: Response) => {
    const { preferences } = req.body;

    const user = await User.findByIdAndUpdate(
        req.user!.userId,
        { $set: { preferences } },
        { new: true, runValidators: true }
    ).select('-__v');

    if (!user) {
        throw new AppError('User not found', 404);
    }

    res.status(200).json({
        status: 'success',
        data: {
            _id: user._id,
            email: user.email,
            name: user.name,
            profilePicture: user.profilePicture,
            preferences: user.preferences,
            updatedAt: user.updatedAt,
        },
    });
});
