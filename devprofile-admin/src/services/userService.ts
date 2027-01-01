import { apiFetch } from './http';
import type { SaveUserPayload, User } from '../types/api';

export async function listUsers(): Promise<User[]> {
    return apiFetch<User[]>('/api/users');
}

export async function createUser(payload: SaveUserPayload): Promise<{ ok: boolean; user: User }> {
    return apiFetch('/api/users', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function updateUser(
    id: number,
    payload: SaveUserPayload
): Promise<{ ok: boolean; user: User }> {
    return apiFetch(`/api/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export async function deleteUser(id: number): Promise<{ ok: boolean }> {
    return apiFetch(`/api/users/${id}`, {
        method: 'DELETE',
    });
}