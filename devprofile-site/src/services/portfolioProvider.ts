import type {
    ContactData,
    DocumentItem,
    HomeData,
    Project,
    SkillsData,
} from '../types/portfolio';

export interface PortfolioProvider {
    getHome(): Promise<HomeData>;
    getProjects(): Promise<Project[]>;
    getSkills(): Promise<SkillsData>;
    getDocuments(): Promise<DocumentItem[]>;
    getContact(): Promise<ContactData>;
}