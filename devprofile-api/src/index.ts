import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { AppEnv } from './types';

import authRoutes from './routes/auth';
import homeRoutes from './routes/home';
import projectsRoutes from './routes/projects';
import skillsRoutes from './routes/skills';
import documentsRoutes from './routes/documents';
import contactRoutes from './routes/contact';
import mediaRoutes from './routes/media';
import usersRoutes from './routes/users';
import healthRoutes from './routes/health';

const app = new Hono<AppEnv>();

const DEFAULT_DEV_ORIGINS = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
];

app.use('/api/*', async (c, next) => {
    const rawOrigins = c.env.ALLOWED_CORS ?? '';
    const parsedOrigins = rawOrigins
        .split(',')
        .map((origin) => origin.trim().replace(/\/+$/, ''))
        .filter(Boolean);

    const allowedOrigins = parsedOrigins.length > 0 ? parsedOrigins : DEFAULT_DEV_ORIGINS;

    const middleware = cors({
        origin: allowedOrigins,
        allowMethods: ['GET', 'PUT', 'POST', 'DELETE', 'OPTIONS'],
        allowHeaders: ['Content-Type', 'X-API-Key'],
        credentials: true,
    });

    return middleware(c, next);
});

app.route('/api/auth', authRoutes);
app.route('/api/home', homeRoutes);
app.route('/api/projects', projectsRoutes);
app.route('/api/skills', skillsRoutes);
app.route('/api/documents', documentsRoutes);
app.route('/api/contact', contactRoutes);
app.route('/api/media', mediaRoutes);
app.route('/api/users', usersRoutes);
app.route('/api/health', healthRoutes);

app.notFound((c) => {
    return c.json({ error: 'Rota não encontrada' }, 404);
});

app.onError((err, c) => {
    console.error('[devprofile-api] Erro não tratado:', err);
    return c.json({ error: 'Erro interno do servidor' }, 500);
});

export default app;