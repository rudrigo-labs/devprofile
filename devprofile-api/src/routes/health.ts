import { Hono } from 'hono';
import type { AppEnv } from '../types';
import { getDb } from '../lib/db';

const health = new Hono<AppEnv>();

health.get('/', async (c) => {
    try {
        const db = getDb(c.env);
        await db.execute('SELECT 1');

        return c.json({
            status: 'ok',
            service: 'devprofile-api',
            database: 'ok',
            timestamp: new Date().toISOString(),
        });
    } catch (err) {
        console.error('[devprofile-api] Falha no health check do banco:', err);

        return c.json(
            {
                status: 'degraded',
                service: 'devprofile-api',
                database: 'error',
                timestamp: new Date().toISOString(),
            },
            503
        );
    }
});

export default health;