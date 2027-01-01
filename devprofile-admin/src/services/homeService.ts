import { apiFetch, ApiError } from './http';
import type { HomeData, MediaUploadResponse } from '../types/api';

export async function getHome(): Promise<HomeData | null> {
    try {
        return await apiFetch<HomeData>('/api/home');
    } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
            return null;
        }
        throw err;
    }
}

export async function saveHome(payload: HomeData): Promise<{ ok: boolean }> {
    return apiFetch('/api/home', {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export async function uploadProfilePhoto(file: File): Promise<MediaUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return apiFetch<MediaUploadResponse>('/api/media/photo', {
        method: 'PUT',
        body: formData,
    });
}