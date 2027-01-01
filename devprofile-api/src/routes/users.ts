import { Hono } from 'hono';
import type { AppEnv } from '../types';
import { getDb } from '../lib/db';
import { hashPassword } from '../lib/auth';
import { requireAuth } from '../middleware/auth';

const users = new Hono<AppEnv>();

users.use('*', requireAuth);

users.get('/', async (c) => {
    const db = getDb(c.env);
    const { rows } = await db.execute(
        'SELECT id, email, created_at AS createdAt FROM users ORDER BY id ASC'
    );
    return c.json(rows);
});

users.post('/', async (c) => {
    const { email, password } = await c.req.json<{ email: string; password: string }>();

    if (!email || !password || password.length < 8) {
        return c.json(
            { error: 'Informe um e-mail válido e senha com no mínimo 8 caracteres' },
            400
        );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const db = getDb(c.env);

    const existing = await db.execute({
        sql: 'SELECT id FROM users WHERE email = ?',
        args: [normalizedEmail],
    });
    if (existing.rows.length > 0) {
        return c.json({ error: 'Já existe um usuário com este e-mail' }, 409);
    }

    const passwordHash = await hashPassword(password);
    const res = await db.execute({
        sql: 'INSERT INTO users (email, password_hash) VALUES (?, ?)',
        args: [normalizedEmail, passwordHash],
    });

    return c.json(
        {
            ok: true,
            user: {
                id: Number(res.lastInsertRowid),
                email: normalizedEmail,
            },
        },
        201
    );
});

users.put('/:id', async (c) => {
    const id = Number(c.req.param('id'));
    if (!Number.isInteger(id) || id <= 0) {
        return c.json({ error: 'ID de usuário inválido' }, 400);
    }

    const { email, password } = await c.req.json<{ email: string; password?: string }>();
    if (!email) {
        return c.json({ error: 'O e-mail é obrigatório' }, 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const db = getDb(c.env);

    if (password && password.trim().length > 0) {
        if (password.length < 8) {
            return c.json({ error: 'A nova senha deve ter no mínimo 8 caracteres' }, 400);
        }
        const passwordHash = await hashPassword(password);
        await db.execute({
            sql: 'UPDATE users SET email = ?, password_hash = ? WHERE id = ?',
            args: [normalizedEmail, passwordHash, id],
        });
    } else {
        await db.execute({
            sql: 'UPDATE users SET email = ? WHERE id = ?',
            args: [normalizedEmail, id],
        });
    }

    return c.json({ ok: true, user: { id, email: normalizedEmail } });
});

export default users;