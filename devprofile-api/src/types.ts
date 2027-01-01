export type Bindings = {
    TURSO_DATABASE_URL: string;
    TURSO_AUTH_TOKEN: string;
    API_KEY: string;
    JWT_SECRET: string;
    CLOUDINARY_CLOUD_NAME: string;
    CLOUDINARY_API_KEY: string;
    CLOUDINARY_API_SECRET: string;
    CLOUDINARY_APP_FOLDER: string;
    ALLOWED_CORS?: string;
};

export type Variables = {
    user?: {
        id: number;
        email: string;
    };
};

export type AppEnv = {
    Bindings: Bindings;
    Variables: Variables;
};

export const SESSION_COOKIE = 'profile_admin_session';

export type HomePayload = {
    photoUrl: string;
    title: string;
    subtitle: string;
    description: string;
};

export type ProjectPayload = {
    slug?: string;
    title: string;
    subtitle?: string;
    shortDescription?: string;
    fullDescription?: string;
    githubUrl?: string;
    downloadUrl?: string;
    downloadLabel?: string;
    technologies?: string[];
    sortOrder?: number;
};

export type SkillCategoryPayload = {
    category: string;
    items?: string[];
};

export type DocumentPayload = {
    slug?: string;
    title: string;
    url: string;
    description?: string;
};

export type ContactPayload = {
    type: string;
    value: string;
};