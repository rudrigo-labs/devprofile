import type { PortfolioProvider } from './portfolioProvider';
import type {
    ContactData,
    DocumentItem,
    HomeData,
    Project,
    SkillsData,
} from '../types/portfolio';

async function fetchJson<T>(path: string): Promise<T> {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Erro ao carregar ${path} (${response.status})`);
    }
    return response.json() as Promise<T>;
}

export const jsonProvider: PortfolioProvider = {
    getHome: () => fetchJson<HomeData>('/data/home.json'),
    getProjects: () => fetchJson<Project[]>('/data/projects.json'),
    getSkills: () => fetchJson<SkillsData>('/data/skills.json'),
    getDocuments: () => fetchJson<DocumentItem[]>('/data/documents.json'),
    getContact: () => fetchJson<ContactData>('/data/contact.json'),
};