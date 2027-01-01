import type { MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import { verify } from 'hono/jwt';
import { SESSION_COOKIE, type AppEnv } from '../types';

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
    const apiKey = c.req.header('X-API-Key');
    if (apiKey && apiKey === c.env.API_KEY) {
        await next();
        return;
    }

    const token = getCookie(c, SESSION_COOKIE);
    if (!token) {
        return c.json({ error: 'Não autorizado' }, 401);
    }

    try {
        const payload = await verify(token, c.env.JWT_SECRET, 'HS256');
        c.set('user', {
            id: Number(payload.sub),
            email: String(payload.email),
        });
        await next();
    } catch {
        return c.json({ error: 'Sessão inválida ou expirada' }, 401);
    }
};