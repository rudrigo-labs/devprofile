// Usa "/web" (Fetch API) para compatibilidade com Cloudflare Workers
import { createClient, type Client } from '@libsql/client/web';
import type { Bindings } from '../types';

export function getDb(env: Bindings): Client {
    return createClient({
        url: env.TURSO_DATABASE_URL,
        authToken: env.TURSO_AUTH_TOKEN,
    });
}