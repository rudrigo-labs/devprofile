import { Hono } from 'hono';
import type { AppEnv, SkillCategoryPayload } from '../types';
import { getDb } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const skills = new Hono<AppEnv>();

async function getSkillCategoryById(db: ReturnType<typeof getDb>, id: number) {
    const catRes = await db.execute({
        sql: 'SELECT id, name FROM skill_categories WHERE id = ?',
        args: [id],
    });
    if (catRes.rows.length === 0) return null;

    const skillRes = await db.execute({
        sql: 'SELECT name FROM skills WHERE category_id = ? ORDER BY sort_order ASC, id ASC',
        args: [id],
    });

    return {
        id: Number(catRes.rows[0].id),
        category: String(catRes.rows[0].name),
        items: skillRes.rows.map((s) => String(s.name)),
    };
}

skills.get('/', async (c) => {
    const db = getDb(c.env);
    const catRes = await db.execute(
        'SELECT id, name FROM skill_categories ORDER BY sort_order ASC, id ASC'
    );
    const skillRes = await db.execute(
        'SELECT category_id, name FROM skills ORDER BY sort_order ASC, id ASC'
    );

    const skillMap = new Map<number, string[]>();
    for (const row of skillRes.rows) {
        const cid = Number(row.category_id);
        if (!skillMap.has(cid)) skillMap.set(cid, []);
        skillMap.get(cid)!.push(String(row.name));
    }

    return c.json(
        catRes.rows.map((cat) => ({
            id: Number(cat.id),
            category: String(cat.name),
            items: skillMap.get(Number(cat.id)) ?? [],
        }))
    );
});

skills.post('/', requireAuth, async (c) => {
    const body = await c.req.json<SkillCategoryPayload>();
    const categoryName = body.category?.trim();

    if (!categoryName) {
        return c.json({ error: 'O nome da categoria é obrigatório' }, 400);
    }

    const db = getDb(c.env);

    const existing = await db.execute({
        sql: 'SELECT id FROM skill_categories WHERE LOWER(name) = LOWER(?)',
        args: [categoryName],
    });
    if (existing.rows.length > 0) {
        return c.json({ error: `Já existe uma categoria chamada "${categoryName}"` }, 409);
    }

    const maxRes = await db.execute(
        'SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM skill_categories'
    );
    const nextOrder = Number(maxRes.rows[0]?.maxOrder ?? 0) + 1;

    const res = await db.execute({
        sql: 'INSERT INTO skill_categories (name, sort_order) VALUES (?, ?)',
        args: [categoryName, nextOrder],
    });
    const catId = Number(res.lastInsertRowid);

    const items = (body.items ?? []).map((i) => i.trim()).filter(Boolean);
    for (let i = 0; i < items.length; i++) {
        await db.execute({
            sql: 'INSERT INTO skills (category_id, name, sort_order) VALUES (?, ?, ?)',
            args: [catId, items[i], i + 1],
        });
    }

    const created = await getSkillCategoryById(db, catId);
    return c.json({ ok: true, category: created }, 201);
});

skills.put('/:id', requireAuth, async (c) => {
    const id = Number(c.req.param('id'));
    if (!Number.isInteger(id) || id <= 0) {
        return c.json({ error: 'ID de categoria inválido' }, 400);
    }

    const body = await c.req.json<SkillCategoryPayload>();
    const categoryName = body.category?.trim();

    if (!categoryName) {
        return c.json({ error: 'O nome da categoria é obrigatório' }, 400);
    }

    const db = getDb(c.env);
    const existing = await db.execute({
        sql: 'SELECT id FROM skill_categories WHERE id = ?',
        args: [id],
    });
    if (existing.rows.length === 0) {
        return c.json({ error: 'Categoria não encontrada' }, 404);
    }

    const conflict = await db.execute({
        sql: 'SELECT id FROM skill_categories WHERE LOWER(name) = LOWER(?) AND id != ?',
        args: [categoryName, id],
    });
    if (conflict.rows.length > 0) {
        return c.json({ error: `Já existe outra categoria chamada "${categoryName}"` }, 409);
    }

    await db.execute({
        sql: 'UPDATE skill_categories SET name = ? WHERE id = ?',
        args: [categoryName, id],
    });

    await db.execute({
        sql: 'DELETE FROM skills WHERE category_id = ?',
        args: [id],
    });

    const items = (body.items ?? []).map((i) => i.trim()).filter(Boolean);
    for (let i = 0; i < items.length; i++) {
        await db.execute({
            sql: 'INSERT INTO skills (category_id, name, sort_order) VALUES (?, ?, ?)',
            args: [id, items[i], i + 1],
        });
    }

    const updated = await getSkillCategoryById(db, id);
    return c.json({ ok: true, category: updated });
});

skills.delete('/:id', requireAuth, async (c) => {
    const id = Number(c.req.param('id'));
    if (!Number.isInteger(id) || id <= 0) {
        return c.json({ error: 'ID de categoria inválido' }, 400);
    }

    const db = getDb(c.env);
    const existing = await db.execute({
        sql: 'SELECT id FROM skill_categories WHERE id = ?',
        args: [id],
    });
    if (existing.rows.length === 0) {
        return c.json({ error: 'Categoria não encontrada' }, 404);
    }

    await db.execute({ sql: 'DELETE FROM skills WHERE category_id = ?', args: [id] });
    await db.execute({ sql: 'DELETE FROM skill_categories WHERE id = ?', args: [id] });

    return c.json({ ok: true, deleted: id });
});

skills.put('/', requireAuth, async (c) => {
    const categories = await c.req.json<SkillCategoryPayload[]>();
    const db = getDb(c.env);

    await db.execute('DELETE FROM skills');
    await db.execute('DELETE FROM skill_categories');

    for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        const res = await db.execute({
            sql: 'INSERT INTO skill_categories (name, sort_order) VALUES (?, ?)',
            args: [cat.category, i + 1],
        });
        const catId = Number(res.lastInsertRowid);

        const items = cat.items ?? [];
        for (let j = 0; j < items.length; j++) {
            await db.execute({
                sql: 'INSERT INTO skills (category_id, name, sort_order) VALUES (?, ?, ?)',
                args: [catId, items[j], j + 1],
            });
        }
    }

    return c.json({ ok: true, count: categories.length });
});

export default skills;