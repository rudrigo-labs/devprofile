import type { PortfolioProvider } from './portfolioProvider';
import type {
    ContactData,
    DocumentItem,
    HomeData,
    Project,
    SkillsData,
} from '../types/portfolio';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8787').replace(/\/+$/, '');

async function fetchApi<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);
    if (!response.ok) {
        throw new Error(`Erro ao consultar ${endpoint} (${response.status})`);
    }
    return response.json() as Promise<T>;
}

export const apiProvider: PortfolioProvider = {
    getHome: () => fetchApi<HomeData>('/api/home'),
    getProjects: () => fetchApi<Project[]>('/api/projects'),
    getSkills: () => fetchApi<SkillsData>('/api/skills'),
    getDocuments: () => fetchApi<DocumentItem[]>('/api/documents'),
    getContact: () => fetchApi<ContactData>('/api/contact'),
};