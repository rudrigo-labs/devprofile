import { apiFetch } from './http';
import type { AuthMeResponse, LoginPayload, User } from '../types/api';

export async function getMe(): Promise<AuthMeResponse> {
    return apiFetch<AuthMeResponse>('/api/auth/me');
}

export async function login(payload: LoginPayload): Promise<{ ok: boolean; user: User }> {
    return apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function logout(): Promise<{ ok: boolean }> {
    return apiFetch('/api/auth/logout', { method: 'POST' });
}