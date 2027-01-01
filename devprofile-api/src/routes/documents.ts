import { Hono } from 'hono';
import type { AppEnv, DocumentPayload } from '../types';
import { getDb } from '../lib/db';
import { slugify } from '../lib/slug';
import { requireAuth } from '../middleware/auth';

const documents = new Hono<AppEnv>();

async function getDocumentBySlug(db: ReturnType<typeof getDb>, slug: string) {
    const { rows } = await db.execute({
        sql: `SELECT id, slug, title, url, description, sort_order AS sortOrder
          FROM documents
          WHERE slug = ?`,
        args: [slug],
    });

    if (rows.length === 0) return null;
    const d = rows[0];
    return {
        slug: String(d.slug),
        title: String(d.title),
        url: String(d.url),
        description: d.description ? String(d.description) : '',
        sortOrder: Number(d.sortOrder ?? 0),
    };
}

documents.get('/', async (c) => {
    const db = getDb(c.env);
    const { rows } = await db.execute(
        `SELECT slug, title, url, description, sort_order AS sortOrder
     FROM documents
     ORDER BY sort_order ASC, id ASC`
    );

    return c.json(
        rows.map((d) => ({
            slug: String(d.slug),
            title: String(d.title),
            url: String(d.url),
            description: d.description ? String(d.description) : '',
            sortOrder: Number(d.sortOrder ?? 0),
        }))
    );
});

documents.get('/:slug', async (c) => {
    const db = getDb(c.env);
    const doc = await getDocumentBySlug(db, c.req.param('slug'));
    if (!doc) {
        return c.json({ error: 'Documento não encontrado' }, 404);
    }
    return c.json(doc);
});

documents.post('/', requireAuth, async (c) => {
    const body = await c.req.json<DocumentPayload>();
    const title = body.title?.trim();
    const url = body.url?.trim();

    if (!title) {
        return c.json({ error: 'O título do documento é obrigatório' }, 400);
    }
    if (!url) {
        return c.json({ error: 'A URL do documento é obrigatória (faça upload ou informe o link)' }, 400);
    }

    const slug = slugify(body.slug?.trim() || title);
    if (!slug) {
        return c.json({ error: 'Não foi possível gerar um slug válido' }, 400);
    }

    const db = getDb(c.env);
    const existing = await db.execute({
        sql: 'SELECT id FROM documents WHERE slug = ?',
        args: [slug],
    });
    if (existing.rows.length > 0) {
        return c.json({ error: `Já existe um documento com o slug "${slug}"` }, 409);
    }

    const maxRes = await db.execute(
        'SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM documents'
    );
    const nextOrder = Number(maxRes.rows[0]?.maxOrder ?? 0) + 1;

    await db.execute({
        sql: `INSERT INTO documents (slug, title, url, description, sort_order, updated_at)
          VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        args: [slug, title, url, body.description?.trim() ?? '', nextOrder],
    });

    const created = await getDocumentBySlug(db, slug);
    return c.json({ ok: true, document: created }, 201);
});

documents.put('/:slug', requireAuth, async (c) => {
    const currentSlug = c.req.param('slug');
    const body = await c.req.json<DocumentPayload>();
    const title = body.title?.trim();
    const url = body.url?.trim();

    if (!title) {
        return c.json({ error: 'O título do documento é obrigatório' }, 400);
    }
    if (!url) {
        return c.json({ error: 'A URL do documento é obrigatória' }, 400);
    }

    const db = getDb(c.env);
    const existing = await db.execute({
        sql: 'SELECT id FROM documents WHERE slug = ?',
        args: [currentSlug],
    });
    if (existing.rows.length === 0) {
        return c.json({ error: 'Documento não encontrado' }, 404);
    }

    const docId = Number(existing.rows[0].id);
    const newSlug = slugify(body.slug?.trim() || currentSlug);

    if (newSlug !== currentSlug) {
        const conflict = await db.execute({
            sql: 'SELECT id FROM documents WHERE slug = ? AND id != ?',
            args: [newSlug, docId],
        });
        if (conflict.rows.length > 0) {
            return c.json({ error: `O slug "${newSlug}" já está em uso por outro documento` }, 409);
        }
    }

    await db.execute({
        sql: `UPDATE documents SET
            slug = ?,
            title = ?,
            url = ?,
            description = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?`,
        args: [newSlug, title, url, body.description?.trim() ?? '', docId],
    });

    const updated = await getDocumentBySlug(db, newSlug);
    return c.json({ ok: true, document: updated });
});

documents.delete('/:slug', requireAuth, async (c) => {
    const slug = c.req.param('slug');
    const db = getDb(c.env);

    const existing = await db.execute({
        sql: 'SELECT id FROM documents WHERE slug = ?',
        args: [slug],
    });
    if (existing.rows.length === 0) {
        return c.json({ error: 'Documento não encontrado' }, 404);
    }

    await db.execute({
        sql: 'DELETE FROM documents WHERE slug = ?',
        args: [slug],
    });

    return c.json({ ok: true, deleted: slug });
});

documents.put('/', requireAuth, async (c) => {
    const items = await c.req.json<DocumentPayload[]>();
    const db = getDb(c.env);

    await db.execute('DELETE FROM documents');
    for (let i = 0; i < items.length; i++) {
        const d = items[i];
        const slug = d.slug || slugify(d.title);
        await db.execute({
            sql: `INSERT INTO documents (slug, title, url, description, sort_order, updated_at)
            VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
            args: [slug, d.title, d.url, d.description ?? '', i + 1],
        });
    }

    return c.json({ ok: true, count: items.length });
});

export default documents;