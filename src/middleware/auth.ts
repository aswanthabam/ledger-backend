import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Session } from '../models/Session';
import { AppError } from '../utils/errors';

const SESSION_ACTIVITY_THROTTLE_MS = 60 * 1000; // 1 minute

interface JwtPayload {
    userId: string;
    sessionId: string;
}

export const authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            throw new AppError('No token provided', 401);
        }

        const token = authHeader.slice(7);
        const secret = process.env.JWT_SECRET;
        if (!secret) throw new Error('JWT_SECRET is not configured');

        let decoded: JwtPayload;
        try {
            decoded = jwt.verify(token, secret) as JwtPayload;
        } catch {
            throw new AppError('Invalid or expired token', 401);
        }

        const session = await Session.findById(decoded.sessionId);
        if (!session || !session.isActive) {
            throw new AppError('Session is no longer active', 401);
        }

        // Throttled lastActivityAt update — fire and forget, does not block the response
        const now = Date.now();
        const lastActivity = session.lastActivityAt.getTime();
        if (now - lastActivity > SESSION_ACTIVITY_THROTTLE_MS) {
            Session.updateOne(
                { _id: session._id },
                { $set: { lastActivityAt: new Date(now) } }
            ).catch((err) => console.error('Failed to update session activity:', err));
        }

        req.user = {
            userId: decoded.userId,
            sessionId: decoded.sessionId,
        };

        next();
    } catch (err) {
        next(err);
    }
};
