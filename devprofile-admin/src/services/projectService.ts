import { apiFetch } from './http';
import type { Project, SaveProjectPayload } from '../types/api';

export async function listProjects(): Promise<Project[]> {
    return apiFetch<Project[]>('/api/projects');
}

export async function createProject(
    payload: SaveProjectPayload
): Promise<{ ok: boolean; project: Project }> {
    return apiFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function updateProject(
    currentSlug: string,
    payload: SaveProjectPayload
): Promise<{ ok: boolean; project: Project }> {
    return apiFetch(`/api/projects/${encodeURIComponent(currentSlug)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export async function deleteProject(slug: string): Promise<{ ok: boolean; deleted: string }> {
    return apiFetch(`/api/projects/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
    });
}

export async function reorderProjects(orderedSlugs: string[]): Promise<{ ok: boolean; count: number }> {
    return apiFetch('/api/projects/reorder', {
        method: 'PUT',
        body: JSON.stringify({ orderedSlugs }),
    });
}