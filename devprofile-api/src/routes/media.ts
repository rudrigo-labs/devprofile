import { Hono } from 'hono';
import type { AppEnv } from '../types';
import { requireAuth } from '../middleware/auth';
import { slugify } from '../lib/slug';
import {
    deleteFromCloudinary,
    getAppFolder,
    uploadToCloudinary,
} from '../lib/cloudinary';

const media = new Hono<AppEnv>();

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_DOC_BYTES = 15 * 1024 * 1024;

function sanitizeDocFilename(rawName: string): string {
    const lastDot = rawName.lastIndexOf('.');
    if (lastDot === -1) return `${slugify(rawName)}.pdf`;

    const base = slugify(rawName.slice(0, lastDot)) || 'documento';
    const ext = rawName.slice(lastDot + 1).toLowerCase().replace(/[^a-z0-9]/g, '');
    return `${base}.${ext || 'pdf'}`;
}

media.put('/photo', requireAuth, async (c) => {
    const body = await c.req.parseBody();
    const file = body['file'];

    if (!(file instanceof File)) {
        return c.json({ error: 'Envie o arquivo no campo multipart "file"' }, 400);
    }
    if (file.size > MAX_PHOTO_BYTES) {
        return c.json({ error: 'A imagem deve ter no máximo 5 MB' }, 400);
    }
    if (!file.type.startsWith('image/')) {
        return c.json({ error: 'Apenas arquivos de imagem são permitidos' }, 400);
    }

    const appFolder = getAppFolder(c.env);
    const result = await uploadToCloudinary(c.env, file, {
        folder: `${appFolder}/photo`,
        publicId: 'profile',
        resourceType: 'image',
        overwrite: true,
    });

    return c.json({
        ok: true,
        publicId: result.public_id,
        url: result.secure_url,
        size: result.bytes,
    });
});

media.put('/docs', requireAuth, async (c) => {
    const body = await c.req.parseBody();
    const file = body['file'];

    if (!(file instanceof File)) {
        return c.json({ error: 'Envie o arquivo no campo multipart "file"' }, 400);
    }
    if (file.size > MAX_DOC_BYTES) {
        return c.json({ error: 'O documento deve ter no máximo 15 MB' }, 400);
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        return c.json({ error: 'Formato inválido. Envie PDF ou imagem (JPG, PNG, WebP)' }, 400);
    }

    const appFolder = getAppFolder(c.env);
    const safeName = sanitizeDocFilename(file.name);
    const isPdf = file.type === 'application/pdf';

    const result = await uploadToCloudinary(c.env, file, {
        folder: `${appFolder}/docs`,
        publicId: safeName,
        resourceType: isPdf ? 'raw' : 'image',
        overwrite: true,
    });

    return c.json({
        ok: true,
        filename: safeName,
        publicId: result.public_id,
        url: result.secure_url,
        size: result.bytes,
    });
});

media.delete('/docs/:filename', requireAuth, async (c) => {
    const appFolder = getAppFolder(c.env);
    const filename = sanitizeDocFilename(c.req.param('filename'));
    const isPdf = filename.endsWith('.pdf');
    const publicId = `${appFolder}/docs/${filename}`;

    await deleteFromCloudinary(c.env, publicId, isPdf ? 'raw' : 'image');
    return c.json({ ok: true, deleted: publicId });
});

export default media;