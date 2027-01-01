export interface HomeData {
  photoUrl: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface Project {
  title: string;
  subtitle: string;
  shortDescription: string;
  fullDescription: string;
  technologies: string[];
  downloadUrl?: string;
  downloadLabel?: string;
  githubUrl?: string;
  githubLabel?: string;
}

export interface DocumentItem {
  title: string;
  url: string;
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export type SkillsData = SkillCategory[];

export interface ContactItem {
  type: string;
  value: string;
}

export type ContactData = ContactItem[];