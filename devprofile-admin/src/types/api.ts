export type User = {
    id: number;
    email: string;
    createdAt?: string;
};

export type AuthMeResponse = {
    authenticated: boolean;
    user?: User;
    via?: string;
};

export type LoginPayload = {
    email: string;
    password: string;
};

export type SaveUserPayload = {
    email: string;
    password?: string;
};

export type HomeData = {
    photoUrl: string;
    title: string;
    subtitle: string;
    description: string;
};

export type MediaUploadResponse = {
    ok: boolean;
    publicId: string;
    url: string;
    size: number;
};

export type Project = {
    slug: string;
    title: string;
    subtitle: string;
    shortDescription: string;
    fullDescription: string;
    technologies: string[];
    githubUrl?: string;
    downloadUrl?: string;
    downloadLabel?: string;
    sortOrder?: number;
};

export type SaveProjectPayload = {
    slug?: string;
    title: string;
    subtitle?: string;
    shortDescription?: string;
    fullDescription?: string;
    technologies: string[];
    githubUrl?: string;
    downloadUrl?: string;
    downloadLabel?: string;
};

export type SkillCategory = {
    id: number;
    category: string;
    items: string[];
};

export type SaveSkillCategoryPayload = {
    category: string;
    items: string[];
};

export type DocumentItem = {
    slug: string;
    title: string;
    url: string;
    description?: string;
    sortOrder?: number;
};

export type SaveDocumentPayload = {
    slug?: string;
    title: string;
    url: string;
    description?: string;
};

export type DocUploadResponse = {
    ok: boolean;
    filename: string;
    publicId: string;
    url: string;
    size: number;
};

export type ContactItem = {
    id: number;
    type: string;
    value: string;
    sortOrder?: number;
};

export type SaveContactPayload = {
    type: string;
    value: string;
};