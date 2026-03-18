import { Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Session } from '../models/Session';
import { asyncHandler, AppError } from '../utils/errors';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const verifyAuth = asyncHandler(async (req: Request, res: Response) => {
    const { googleToken, deviceToken, deviceInfo } = req.body;

    // Verify the Google ID token
    const ticket = await googleClient.verifyIdToken({
        idToken: googleToken,
        // audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email || !payload.sub) {
        throw new AppError('Invalid Google token payload', 401);
    }

    const { email, sub: providerId, name, picture } = payload;

    // Upsert user
    const user = await User.findOneAndUpdate(
        { providerId },
        {
            $set: {
                email: email.toLowerCase(),
                name: name ?? email.split('@')[0],
                profilePicture: picture,
                authProvider: 'google',
                providerId,
            },
            $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true, new: true, runValidators: true }
    );

    // Create a new session
    const session = await Session.create({
        userId: user._id,
        deviceToken: deviceToken ?? undefined,
        deviceInfo,
        lastActivityAt: new Date(),
    });

    // Issue JWT
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not configured');

    const expiresIn = process.env.JWT_EXPIRES_IN ?? '90d';
    const token = jwt.sign(
        { userId: user._id.toString(), sessionId: session._id.toString() },
        secret,
        { expiresIn } as jwt.SignOptions
    );

    res.status(200).json({
        status: 'success',
        token,
        user: {
            _id: user._id,
            email: user.email,
            name: user.name,
            profilePicture: user.profilePicture,
        },
        sessionId: session._id,
    });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
    const { sessionId } = req.user!;
    await Session.updateOne({ _id: sessionId }, { $set: { isActive: false } });
    res.status(200).json({ status: 'success' });
});
