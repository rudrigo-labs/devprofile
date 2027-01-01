import type { Bindings } from '../types';

export function getAppFolder(env: Bindings): string {
    return (env.CLOUDINARY_APP_FOLDER || 'profile').replace(/^\/+|\/+$/g, '');
}

async function signParams(params: Record<string, string>, apiSecret: string): Promise<string> {
    const sorted = Object.keys(params)
        .sort()
        .map((key) => `${key}=${params[key]}`)
        .join('&');

    const data = new TextEncoder().encode(`${sorted}${apiSecret}`);
    const hashBuffer = await crypto.subtle.digest('SHA-1', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export type CloudinaryUploadResult = {
    public_id: string;
    secure_url: string;
    bytes: number;
    format?: string;
    resource_type: string;
};

export async function uploadToCloudinary(
    env: Bindings,
    file: File,
    options: {
        folder: string;
        publicId: string;
        resourceType: 'image' | 'raw';
        overwrite?: boolean;
    }
): Promise<CloudinaryUploadResult> {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const overwrite = options.overwrite === false ? 'false' : 'true';

    const paramsToSign: Record<string, string> = {
        folder: options.folder,
        invalidate: 'true',
        overwrite,
        public_id: options.publicId,
        timestamp,
    };

    const signature = await signParams(paramsToSign, env.CLOUDINARY_API_SECRET);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', env.CLOUDINARY_API_KEY);
    formData.append('timestamp', timestamp);
    formData.append('folder', options.folder);
    formData.append('public_id', options.publicId);
    formData.append('overwrite', overwrite);
    formData.append('invalidate', 'true');
    formData.append('signature', signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${options.resourceType}/upload`;
    const res = await fetch(endpoint, { method: 'POST', body: formData });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Erro no upload para o Cloudinary (${res.status}): ${errText}`);
    }

    return (await res.json()) as CloudinaryUploadResult;
}

export async function deleteFromCloudinary(
    env: Bindings,
    publicId: string,
    resourceType: 'image' | 'raw'
): Promise<void> {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const paramsToSign: Record<string, string> = {
        invalidate: 'true',
        public_id: publicId,
        timestamp,
    };

    const signature = await signParams(paramsToSign, env.CLOUDINARY_API_SECRET);

    const formData = new FormData();
    formData.append('public_id', publicId);
    formData.append('api_key', env.CLOUDINARY_API_KEY);
    formData.append('timestamp', timestamp);
    formData.append('invalidate', 'true');
    formData.append('signature', signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/destroy`;
    const res = await fetch(endpoint, { method: 'POST', body: formData });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Erro ao remover do Cloudinary (${res.status}): ${errText}`);
    }
}