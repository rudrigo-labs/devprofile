import { Hono } from 'hono';
import type { AppEnv, ContactPayload } from '../types';
import { getDb } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const contact = new Hono<AppEnv>();

contact.get('/', async (c) => {
    const db = getDb(c.env);
    const { rows } = await db.execute(
        'SELECT id, type, value, sort_order AS sortOrder FROM contacts ORDER BY sort_order ASC, id ASC'
    );

    return c.json(
        rows.map((row) => ({
            id: Number(row.id),
            type: String(row.type),
            value: String(row.value),
            sortOrder: Number(row.sortOrder ?? 0),
        }))
    );
});

contact.post('/', requireAuth, async (c) => {
    const body = await c.req.json<ContactPayload>();
    const type = body.type?.trim().toLowerCase();
    const value = body.value?.trim();

    if (!type) {
        return c.json({ error: 'O tipo de contato é obrigatório' }, 400);
    }
    if (!value) {
        return c.json({ error: 'O valor do contato é obrigatório' }, 400);
    }

    const db = getDb(c.env);
    const maxRes = await db.execute(
        'SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM contacts'
    );
    const nextOrder = Number(maxRes.rows[0]?.maxOrder ?? 0) + 1;

    const res = await db.execute({
        sql: 'INSERT INTO contacts (type, value, sort_order) VALUES (?, ?, ?)',
        args: [type, value, nextOrder],
    });

    return c.json(
        {
            ok: true,
            contact: {
                id: Number(res.lastInsertRowid),
                type,
                value,
                sortOrder: nextOrder,
            },
        },
        201
    );
});

contact.put('/:id', requireAuth, async (c) => {
    const id = Number(c.req.param('id'));
    if (!Number.isInteger(id) || id <= 0) {
        return c.json({ error: 'ID de contato inválido' }, 400);
    }

    const body = await c.req.json<ContactPayload>();
    const type = body.type?.trim().toLowerCase();
    const value = body.value?.trim();

    if (!type) {
        return c.json({ error: 'O tipo de contato é obrigatório' }, 400);
    }
    if (!value) {
        return c.json({ error: 'O valor do contato é obrigatório' }, 400);
    }

    const db = getDb(c.env);
    const existing = await db.execute({
        sql: 'SELECT id, sort_order AS sortOrder FROM contacts WHERE id = ?',
        args: [id],
    });
    if (existing.rows.length === 0) {
        return c.json({ error: 'Contato não encontrado' }, 404);
    }

    await db.execute({
        sql: 'UPDATE contacts SET type = ?, value = ? WHERE id = ?',
        args: [type, value, id],
    });

    return c.json({
        ok: true,
        contact: {
            id,
            type,
            value,
            sortOrder: Number(existing.rows[0].sortOrder ?? 0),
        },
    });
});

contact.delete('/:id', requireAuth, async (c) => {
    const id = Number(c.req.param('id'));
    if (!Number.isInteger(id) || id <= 0) {
        return c.json({ error: 'ID de contato inválido' }, 400);
    }

    const db = getDb(c.env);
    const existing = await db.execute({
        sql: 'SELECT id FROM contacts WHERE id = ?',
        args: [id],
    });
    if (existing.rows.length === 0) {
        return c.json({ error: 'Contato não encontrado' }, 404);
    }

    await db.execute({
        sql: 'DELETE FROM contacts WHERE id = ?',
        args: [id],
    });

    return c.json({ ok: true, deleted: id });
});

contact.put('/', requireAuth, async (c) => {
    const items = await c.req.json<ContactPayload[]>();
    const db = getDb(c.env);

    await db.execute('DELETE FROM contacts');
    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item.type?.trim() || !item.value?.trim()) continue;
        await db.execute({
            sql: 'INSERT INTO contacts (type, value, sort_order) VALUES (?, ?, ?)',
            args: [item.type.trim().toLowerCase(), item.value.trim(), i + 1],
        });
    }

    return c.json({ ok: true, count: items.length });
});

export default contact;