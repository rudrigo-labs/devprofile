import { Hono } from 'hono';
import { setCookie, deleteCookie } from 'hono/cookie';
import { sign } from 'hono/jwt';
import { SESSION_COOKIE, type AppEnv } from '../types';
import { getDb } from '../lib/db';
import { hashPassword, verifyPassword } from '../lib/auth';
import { requireAuth } from '../middleware/auth';

const auth = new Hono<AppEnv>();

// Bloqueado após o primeiro usuário admin ser criado
auth.post('/setup', async (c) => {
    const db = getDb(c.env);
    const { rows } = await db.execute('SELECT COUNT(*) as total FROM users');
    const total = Number(rows[0]?.total ?? 0);

    if (total > 0) {
        return c.json({ error: 'Cadastro desabilitado: usuário admin já existe' }, 403);
    }

    const { email, password } = await c.req.json<{ email: string; password: string }>();
    if (!email || !password || password.length < 8) {
        return c.json(
            { error: 'Informe um e-mail válido e senha com no mínimo 8 caracteres' },
            400
        );
    }

    const passwordHash = await hashPassword(password);
    await db.execute({
        sql: 'INSERT INTO users (email, password_hash) VALUES (?, ?)',
        args: [email.trim().toLowerCase(), passwordHash],
    });

    return c.json({ ok: true, message: 'Usuário admin criado com sucesso' }, 201);
});

auth.post('/login', async (c) => {
    const { email, password } = await c.req.json<{ email: string; password: string }>();
    if (!email || !password) {
        return c.json({ error: 'E-mail e senha são obrigatórios' }, 400);
    }

    const db = getDb(c.env);
    const { rows } = await db.execute({
        sql: 'SELECT id, email, password_hash FROM users WHERE email = ?',
        args: [email.trim().toLowerCase()],
    });

    const user = rows[0];
    if (!user || !(await verifyPassword(password, String(user.password_hash)))) {
        return c.json({ error: 'E-mail ou senha inválidos' }, 401);
    }

    const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;
    const token = await sign(
        { sub: String(user.id), email: String(user.email), exp },
        c.env.JWT_SECRET,
        'HS256'
    );

    const isHttps = new URL(c.req.url).protocol === 'https:';
    setCookie(c, SESSION_COOKIE, token, {
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? 'None' : 'Lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
    });

    return c.json({ ok: true, user: { id: user.id, email: user.email } });
});

auth.post('/logout', (c) => {
    const isHttps = new URL(c.req.url).protocol === 'https:';
    deleteCookie(c, SESSION_COOKIE, {
        path: '/',
        secure: isHttps,
        sameSite: isHttps ? 'None' : 'Lax',
    });
    return c.json({ ok: true });
});

auth.get('/me', requireAuth, (c) => {
    const user = c.get('user');
    if (!user) return c.json({ authenticated: true, via: 'api-key' });
    return c.json({ authenticated: true, user });
});

export default auth;