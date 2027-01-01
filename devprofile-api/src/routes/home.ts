import { Hono } from 'hono';
import type { AppEnv, HomePayload } from '../types';
import { getDb } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const home = new Hono<AppEnv>();

home.get('/', async (c) => {
    const db = getDb(c.env);
    const { rows } = await db.execute(
        'SELECT photo_url AS photoUrl, title, subtitle, description FROM home WHERE id = 1'
    );

    if (rows.length === 0) {
        return c.json({ error: 'Home não encontrada' }, 404);
    }

    return c.json(rows[0]);
});

home.put('/', requireAuth, async (c) => {
    const body = await c.req.json<HomePayload>();
    const db = getDb(c.env);

    await db.execute({
        sql: `INSERT INTO home (id, photo_url, title, subtitle, description, updated_at)
              VALUES (1, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                  ON CONFLICT(id) DO UPDATE SET
            photo_url = excluded.photo_url,
                                         title = excluded.title,
                                         subtitle = excluded.subtitle,
                                         description = excluded.description,
                                         updated_at = CURRENT_TIMESTAMP`,
        args: [body.photoUrl, body.title, body.subtitle, body.description],
    });

    return c.json({ ok: true });
});

export default home;