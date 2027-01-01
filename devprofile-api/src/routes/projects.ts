import { Hono } from 'hono';
import type { AppEnv, ProjectPayload } from '../types';
import { getDb } from '../lib/db';
import { slugify } from '../lib/slug';
import { requireAuth } from '../middleware/auth';

const projects = new Hono<AppEnv>();

async function getProjectBySlug(db: ReturnType<typeof getDb>, slug: string) {
    const { rows } = await db.execute({
        sql: `SELECT id, slug, title, subtitle, short_description AS shortDescription,
                 full_description AS fullDescription, github_url AS githubUrl,
                 download_url AS downloadUrl, download_label AS downloadLabel,
                 sort_order AS sortOrder
          FROM projects
          WHERE slug = ?`,
        args: [slug],
    });

    if (rows.length === 0) return null;

    const p = rows[0];
    const techRes = await db.execute({
        sql: 'SELECT name FROM project_technologies WHERE project_id = ? ORDER BY sort_order ASC, id ASC',
        args: [p.id],
    });

    const item: Record<string, unknown> = {
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        shortDescription: p.shortDescription,
        fullDescription: p.fullDescription,
        technologies: techRes.rows.map((t) => String(t.name)),
        sortOrder: Number(p.sortOrder ?? 0),
    };
    if (p.githubUrl) item.githubUrl = p.githubUrl;
    if (p.downloadUrl) item.downloadUrl = p.downloadUrl;
    if (p.downloadLabel) item.downloadLabel = p.downloadLabel;

    return item;
}

projects.get('/', async (c) => {
    const db = getDb(c.env);

    const projectsRes = await db.execute(
        `SELECT id, slug, title, subtitle, short_description AS shortDescription,
            full_description AS fullDescription, github_url AS githubUrl,
            download_url AS downloadUrl, download_label AS downloadLabel,
            sort_order AS sortOrder
     FROM projects
     ORDER BY sort_order ASC, id ASC`
    );

    const techRes = await db.execute(
        'SELECT project_id, name FROM project_technologies ORDER BY sort_order ASC, id ASC'
    );

    const techMap = new Map<number, string[]>();
    for (const row of techRes.rows) {
        const pid = Number(row.project_id);
        if (!techMap.has(pid)) techMap.set(pid, []);
        techMap.get(pid)!.push(String(row.name));
    }

    const result = projectsRes.rows.map((p) => {
        const item: Record<string, unknown> = {
            slug: p.slug,
            title: p.title,
            subtitle: p.subtitle,
            shortDescription: p.shortDescription,
            fullDescription: p.fullDescription,
            technologies: techMap.get(Number(p.id)) ?? [],
            sortOrder: Number(p.sortOrder ?? 0),
        };
        if (p.githubUrl) item.githubUrl = p.githubUrl;
        if (p.downloadUrl) item.downloadUrl = p.downloadUrl;
        if (p.downloadLabel) item.downloadLabel = p.downloadLabel;
        return item;
    });

    return c.json(result);
});

projects.get('/:slug', async (c) => {
    const db = getDb(c.env);
    const item = await getProjectBySlug(db, c.req.param('slug'));
    if (!item) {
        return c.json({ error: 'Projeto não encontrado' }, 404);
    }
    return c.json(item);
});

projects.post('/', requireAuth, async (c) => {
    const body = await c.req.json<ProjectPayload>();
    if (!body.title || !body.title.trim()) {
        return c.json({ error: 'O título do projeto é obrigatório' }, 400);
    }

    const slug = slugify(body.slug?.trim() || body.title);
    if (!slug) {
        return c.json({ error: 'Não foi possível gerar um slug válido' }, 400);
    }

    const db = getDb(c.env);

    const existing = await db.execute({
        sql: 'SELECT id FROM projects WHERE slug = ?',
        args: [slug],
    });
    if (existing.rows.length > 0) {
        return c.json({ error: `Já existe um projeto com o slug "${slug}"` }, 409);
    }

    const maxRes = await db.execute('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM projects');
    const nextOrder = Number(maxRes.rows[0]?.maxOrder ?? 0) + 1;

    const res = await db.execute({
        sql: `INSERT INTO projects
          (slug, title, subtitle, short_description, full_description, github_url, download_url, download_label, sort_order, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        args: [
            slug,
            body.title.trim(),
            body.subtitle?.trim() ?? '',
            body.shortDescription?.trim() ?? '',
            body.fullDescription?.trim() ?? '',
            body.githubUrl?.trim() || null,
            body.downloadUrl?.trim() || null,
            body.downloadLabel?.trim() || null,
            nextOrder,
        ],
    });

    const projectId = Number(res.lastInsertRowid);
    const techs = body.technologies ?? [];
    for (let i = 0; i < techs.length; i++) {
        await db.execute({
            sql: 'INSERT INTO project_technologies (project_id, name, sort_order) VALUES (?, ?, ?)',
            args: [projectId, techs[i].trim(), i + 1],
        });
    }

    const created = await getProjectBySlug(db, slug);
    return c.json({ ok: true, project: created }, 201);
});

projects.put('/reorder', requireAuth, async (c) => {
    const { orderedSlugs } = await c.req.json<{ orderedSlugs: string[] }>();

    if (!Array.isArray(orderedSlugs) || orderedSlugs.length === 0) {
        return c.json({ error: 'Lista de slugs inválida' }, 400);
    }

    const db = getDb(c.env);

    for (let i = 0; i < orderedSlugs.length; i++) {
        await db.execute({
            sql: 'UPDATE projects SET sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?',
            args: [i + 1, orderedSlugs[i]],
        });
    }

    return c.json({ ok: true, count: orderedSlugs.length });
});

projects.put('/:slug', requireAuth, async (c) => {
    const currentSlug = c.req.param('slug');
    const body = await c.req.json<ProjectPayload>();

    if (!body.title || !body.title.trim()) {
        return c.json({ error: 'O título do projeto é obrigatório' }, 400);
    }

    const db = getDb(c.env);
    const existing = await db.execute({
        sql: 'SELECT id FROM projects WHERE slug = ?',
        args: [currentSlug],
    });

    if (existing.rows.length === 0) {
        return c.json({ error: 'Projeto não encontrado' }, 404);
    }

    const projectId = Number(existing.rows[0].id);
    const newSlug = slugify(body.slug?.trim() || currentSlug);

    if (newSlug !== currentSlug) {
        const conflict = await db.execute({
            sql: 'SELECT id FROM projects WHERE slug = ? AND id != ?',
            args: [newSlug, projectId],
        });
        if (conflict.rows.length > 0) {
            return c.json({ error: `O slug "${newSlug}" já está em uso por outro projeto` }, 409);
        }
    }

    await db.execute({
        sql: `UPDATE projects SET
            slug = ?,
            title = ?,
            subtitle = ?,
            short_description = ?,
            full_description = ?,
            github_url = ?,
            download_url = ?,
            download_label = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?`,
        args: [
            newSlug,
            body.title.trim(),
            body.subtitle?.trim() ?? '',
            body.shortDescription?.trim() ?? '',
            body.fullDescription?.trim() ?? '',
            body.githubUrl?.trim() || null,
            body.downloadUrl?.trim() || null,
            body.downloadLabel?.trim() || null,
            projectId,
        ],
    });

    await db.execute({
        sql: 'DELETE FROM project_technologies WHERE project_id = ?',
        args: [projectId],
    });

    const techs = body.technologies ?? [];
    for (let i = 0; i < techs.length; i++) {
        await db.execute({
            sql: 'INSERT INTO project_technologies (project_id, name, sort_order) VALUES (?, ?, ?)',
            args: [projectId, techs[i].trim(), i + 1],
        });
    }

    const updated = await getProjectBySlug(db, newSlug);
    return c.json({ ok: true, project: updated });
});

projects.delete('/:slug', requireAuth, async (c) => {
    const slug = c.req.param('slug');
    const db = getDb(c.env);

    const existing = await db.execute({
        sql: 'SELECT id FROM projects WHERE slug = ?',
        args: [slug],
    });

    if (existing.rows.length === 0) {
        return c.json({ error: 'Projeto não encontrado' }, 404);
    }

    const projectId = Number(existing.rows[0].id);
    await db.execute({
        sql: 'DELETE FROM project_technologies WHERE project_id = ?',
        args: [projectId],
    });
    await db.execute({
        sql: 'DELETE FROM projects WHERE id = ?',
        args: [projectId],
    });

    return c.json({ ok: true, deleted: slug });
});

projects.put('/', requireAuth, async (c) => {
    const items = await c.req.json<ProjectPayload[]>();
    const db = getDb(c.env);

    await db.execute('DELETE FROM project_technologies');
    await db.execute('DELETE FROM projects');

    for (let i = 0; i < items.length; i++) {
        const p = items[i];
        const slug = p.slug || slugify(p.title);

        const res = await db.execute({
            sql: `INSERT INTO projects
            (slug, title, subtitle, short_description, full_description, github_url, download_url, download_label, sort_order, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
            args: [
                slug,
                p.title,
                p.subtitle ?? '',
                p.shortDescription ?? '',
                p.fullDescription ?? '',
                p.githubUrl ?? null,
                p.downloadUrl ?? null,
                p.downloadLabel ?? null,
                i + 1,
            ],
        });

        const projectId = Number(res.lastInsertRowid);
        const techs = p.technologies ?? [];
        for (let j = 0; j < techs.length; j++) {
            await db.execute({
                sql: 'INSERT INTO project_technologies (project_id, name, sort_order) VALUES (?, ?, ?)',
                args: [projectId, techs[j], j + 1],
            });
        }
    }

    return c.json({ ok: true, count: items.length });
});

export default projects;