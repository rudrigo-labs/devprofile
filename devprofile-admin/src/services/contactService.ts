import { apiFetch } from './http';
import type { ContactItem, SaveContactPayload } from '../types/api';

export async function listContacts(): Promise<ContactItem[]> {
    return apiFetch<ContactItem[]>('/api/contact');
}

export async function createContact(
    payload: SaveContactPayload
): Promise<{ ok: boolean; contact: ContactItem }> {
    return apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function updateContact(
    id: number,
    payload: SaveContactPayload
): Promise<{ ok: boolean; contact: ContactItem }> {
    return apiFetch(`/api/contact/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export async function deleteContact(id: number): Promise<{ ok: boolean; deleted: number }> {
    return apiFetch(`/api/contact/${id}`, {
        method: 'DELETE',
    });
}