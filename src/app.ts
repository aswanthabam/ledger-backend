import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import { connectDB } from './config/db';
import authRoutes from './routes/auth';
import categoryRoutes from './routes/categories';
import transactionRoutes from './routes/transactions';
import syncRoutes from './routes/sync';
import userRoutes from './routes/user';
import cors from 'cors';
import { AppError } from './utils/errors';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Connect DB before handling any request (cached on warm invocations)
app.use((_req: Request, _res: Response, next: NextFunction) => {
    connectDB().then(() => next()).catch(next);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/users', userRoutes);

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
});

// 404
app.use((_req: Request, _res: Response, next: NextFunction) => {
    next(new AppError('Route not found', 404));
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            status: 'error',
            message: err.message,
        });
        return;
    }

    console.error('Unhandled error:', err);
    res.status(500).json({
        status: 'error',
        message: 'Internal server error',
    });
});

export default app;
