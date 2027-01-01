import { apiFetch } from './http';
import type { DocumentItem, DocUploadResponse, SaveDocumentPayload } from '../types/api';

export async function listDocuments(): Promise<DocumentItem[]> {
    return apiFetch<DocumentItem[]>('/api/documents');
}

export async function createDocument(
    payload: SaveDocumentPayload
): Promise<{ ok: boolean; document: DocumentItem }> {
    return apiFetch('/api/documents', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function updateDocument(
    currentSlug: string,
    payload: SaveDocumentPayload
): Promise<{ ok: boolean; document: DocumentItem }> {
    return apiFetch(`/api/documents/${encodeURIComponent(currentSlug)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export async function deleteDocument(slug: string): Promise<{ ok: boolean; deleted: string }> {
    return apiFetch(`/api/documents/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
    });
}

export async function uploadDocumentFile(file: File): Promise<DocUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return apiFetch<DocUploadResponse>('/api/media/docs', {
        method: 'PUT',
        body: formData,
    });
}