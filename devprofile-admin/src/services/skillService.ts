import { apiFetch } from './http';
import type { SaveSkillCategoryPayload, SkillCategory } from '../types/api';

export async function listSkills(): Promise<SkillCategory[]> {
    return apiFetch<SkillCategory[]>('/api/skills');
}

export async function createSkillCategory(
    payload: SaveSkillCategoryPayload
): Promise<{ ok: boolean; category: SkillCategory }> {
    return apiFetch('/api/skills', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function updateSkillCategory(
    id: number,
    payload: SaveSkillCategoryPayload
): Promise<{ ok: boolean; category: SkillCategory }> {
    return apiFetch(`/api/skills/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export async function deleteSkillCategory(
    id: number
): Promise<{ ok: boolean; deleted: number }> {
    return apiFetch(`/api/skills/${id}`, {
        method: 'DELETE',
    });
}