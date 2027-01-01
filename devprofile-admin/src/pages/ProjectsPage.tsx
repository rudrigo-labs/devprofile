import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
    Plus,
    Pencil,
    Trash2,
    X,
    Loader2,
    FolderKanban,
    ExternalLink,
    ArrowLeft,
    ArrowUp,
    ArrowDown,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Pagination } from '../components/Pagination';
import {
    createProject,
    deleteProject,
    listProjects,
    reorderProjects,
    updateProject,
} from '../services/projectService';
import type { Project } from '../types/api';

function previewSlug(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

export function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [view, setView] = useState<'list' | 'form'>('list');
    const [editingSlug, setEditingSlug] = useState<string | null>(null);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [slugTouched, setSlugTouched] = useState(false);
    const [subtitle, setSubtitle] = useState('');
    const [shortDescription, setShortDescription] = useState('');
    const [fullDescription, setFullDescription] = useState('');
    const [githubUrl, setGithubUrl] = useState('');
    const [downloadUrl, setDownloadUrl] = useState('');
    const [downloadLabel, setDownloadLabel] = useState('');
    const [technologies, setTechnologies] = useState<string[]>([]);
    const [techInput, setTechInput] = useState('');

    const [saving, setSaving] = useState(false);
    const [reordering, setReordering] = useState(false);
    const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);

    async function loadProjects() {
        setLoading(true);
        setError(null);
        try {
            const data = await listProjects();
            setProjects(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao carregar projetos');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadProjects();
    }, []);

    function openCreateForm() {
        setEditingSlug(null);
        setTitle('');
        setSlug('');
        setSlugTouched(false);
        setSubtitle('');
        setShortDescription('');
        setFullDescription('');
        setGithubUrl('');
        setDownloadUrl('');
        setDownloadLabel('');
        setTechnologies([]);
        setTechInput('');
        setFormError(null);
        setView('form');
    }

    function openEditForm(project: Project) {
        setEditingSlug(project.slug);
        setTitle(project.title);
        setSlug(project.slug);
        setSlugTouched(true);
        setSubtitle(project.subtitle ?? '');
        setShortDescription(project.shortDescription ?? '');
        setFullDescription(project.fullDescription ?? '');
        setGithubUrl(project.githubUrl ?? '');
        setDownloadUrl(project.downloadUrl ?? '');
        setDownloadLabel(project.downloadLabel ?? '');
        setTechnologies(project.technologies ?? []);
        setTechInput('');
        setFormError(null);
        setView('form');
    }

    function backToList() {
        setFormError(null);
        setView('list');
    }

    function handleTitleChange(value: string) {
        setTitle(value);
        if (!slugTouched) {
            setSlug(previewSlug(value));
        }
    }

    function addTechnology() {
        const clean = techInput.trim();
        if (!clean) return;
        if (!technologies.some((t) => t.toLowerCase() === clean.toLowerCase())) {
            setTechnologies((prev) => [...prev, clean]);
        }
        setTechInput('');
    }

    function handleTechKeyDown(e: KeyboardEvent<HTMLInputElement>) {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTechnology();
        }
    }

    function removeTechnology(tech: string) {
        setTechnologies((prev) => prev.filter((t) => t !== tech));
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setFormError(null);
        setSaving(true);

        const payload = {
            title: title.trim(),
            slug: slug.trim() || undefined,
            subtitle: subtitle.trim(),
            shortDescription: shortDescription.trim(),
            fullDescription: fullDescription.trim(),
            technologies,
            githubUrl: githubUrl.trim() || undefined,
            downloadUrl: downloadUrl.trim() || undefined,
            downloadLabel: downloadLabel.trim() || undefined,
        };

        try {
            if (editingSlug) {
                await updateProject(editingSlug, payload);
            } else {
                await createProject(payload);
            }
            setView('list');
            await loadProjects();
        } catch (err) {
            setFormError(err instanceof Error ? err.message : 'Erro ao salvar projeto');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(project: Project) {
        const confirmed = window.confirm(`Deseja realmente excluir o projeto "${project.title}"?`);
        if (!confirmed) return;

        setDeletingSlug(project.slug);
        setError(null);
        try {
            await deleteProject(project.slug);
            await loadProjects();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao excluir projeto');
        } finally {
            setDeletingSlug(null);
        }
    }

    async function handleMove(slug: string, direction: 'up' | 'down') {
        const index = projects.findIndex((p) => p.slug === slug);
        const targetIndex = direction === 'up' ? index - 1 : index + 1;

        if (index < 0 || targetIndex < 0 || targetIndex >= projects.length) return;

        const updated = [...projects];
        const [moved] = updated.splice(index, 1);
        updated.splice(targetIndex, 0, moved);

        const withNewOrder = updated.map((p, idx) => ({ ...p, sortOrder: idx + 1 }));
        setProjects(withNewOrder);

        setReordering(true);
        setError(null);
        try {
            await reorderProjects(withNewOrder.map((p) => p.slug));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao reordenar projetos');
            await loadProjects();
        } finally {
            setReordering(false);
        }
    }

    const totalPages = Math.max(1, Math.ceil(projects.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const paginatedProjects = projects.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    if (view === 'form') {
        return (
            <div className="space-y-6">
                <PageHeader
                    icon={FolderKanban}
                    title={editingSlug ? 'Editar projeto' : 'Novo projeto'}
                    description={
                        editingSlug
                            ? `Editando o projeto /${editingSlug}.`
                            : 'Preencha os dados para publicar um novo projeto no portfólio.'
                    }
                    action={
                        <button
                            type="button"
                            onClick={backToList}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium px-4 py-2.5 rounded-lg transition cursor-pointer"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Voltar
                        </button>
                    }
                />

                <form
                    onSubmit={handleSubmit}
                    className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 sm:p-6 shadow-lg space-y-5"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                Título *
                            </label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => handleTitleChange(e.target.value)}
                                placeholder="Ex.: Meu Projeto"
                                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                Slug (URL)
                            </label>
                            <input
                                type="text"
                                value={slug}
                                onChange={(e) => {
                                    setSlugTouched(true);
                                    setSlug(e.target.value);
                                }}
                                placeholder="meu-projeto"
                                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Subtítulo
                        </label>
                        <input
                            type="text"
                            value={subtitle}
                            onChange={(e) => setSubtitle(e.target.value)}
                            placeholder="Resumo curto em uma linha"
                            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Descrição curta
                        </label>
                        <textarea
                            rows={2}
                            value={shortDescription}
                            onChange={(e) => setShortDescription(e.target.value)}
                            placeholder="Exibida nos cards da listagem de projetos..."
                            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition resize-y"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Descrição completa
                        </label>
                        <textarea
                            rows={5}
                            value={fullDescription}
                            onChange={(e) => setFullDescription(e.target.value)}
                            placeholder="Exibida na página de detalhes do projeto..."
                            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition resize-y"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Tecnologias
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <input
                                type="text"
                                value={techInput}
                                onChange={(e) => setTechInput(e.target.value)}
                                onKeyDown={handleTechKeyDown}
                                placeholder="Digite uma tecnologia e pressione Enter"
                                className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                            />
                            <button
                                type="button"
                                onClick={addTechnology}
                                className="px-3.5 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 transition cursor-pointer shrink-0"
                            >
                                Adicionar
                            </button>
                        </div>

                        {technologies.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                                {technologies.map((tech) => (
                                    <span
                                        key={tech}
                                        className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-200"
                                    >
                                        {tech}
                                        <button
                                            type="button"
                                            onClick={() => removeTechnology(tech)}
                                            className="text-indigo-300 hover:text-white cursor-pointer"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                URL do GitHub (opcional)
                            </label>
                            <input
                                type="url"
                                value={githubUrl}
                                onChange={(e) => setGithubUrl(e.target.value)}
                                placeholder="https://github.com/..."
                                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                URL de Download (opcional)
                            </label>
                            <input
                                type="text"
                                value={downloadUrl}
                                onChange={(e) => setDownloadUrl(e.target.value)}
                                placeholder="https://... ou /files/app.zip"
                                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                Rótulo do download (opcional)
                            </label>
                            <input
                                type="text"
                                value={downloadLabel}
                                onChange={(e) => setDownloadLabel(e.target.value)}
                                placeholder="Ex.: Baixar instalador (.zip)"
                                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                            />
                        </div>
                    </div>

                    {formError && (
                        <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3">
                            {formError}
                        </div>
                    )}

                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-slate-800/80">
                        <button
                            type="button"
                            onClick={backToList}
                            className="px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 rounded-lg transition cursor-pointer"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white rounded-lg shadow-lg shadow-indigo-900/30 transition cursor-pointer"
                        >
                            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                            {saving ? 'Salvando...' : editingSlug ? 'Atualizar projeto' : 'Cadastrar projeto'}
                        </button>
                    </div>
                </form>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <PageHeader
                icon={FolderKanban}
                title="Projetos"
                description="Cadastre, edite e organize os projetos exibidos no seu portfólio."
                action={
                    <button
                        type="button"
                        onClick={openCreateForm}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg shadow-indigo-900/30 transition cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Novo projeto
                    </button>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center shrink-0">
                        <FolderKanban className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400">Total de projetos</p>
                        <p className="text-xl font-bold text-slate-100">{loading ? '-' : projects.length}</p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3">
                    {error}
                </div>
            )}

            <div className="bg-slate-900/80 rounded-xl border border-slate-800/80 overflow-hidden shadow-lg">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800/80 text-xs uppercase tracking-wider">
                        <tr>
                            <th className="px-4 sm:px-5 py-3.5 font-medium w-24">Ordem</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium">Projeto</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium">Tecnologias</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium text-right">Ações</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-10 text-center text-slate-400">
                                    <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-indigo-400" />
                                    Carregando projetos...
                                </td>
                            </tr>
                        ) : projects.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                                    Nenhum projeto cadastrado ainda.
                                </td>
                            </tr>
                        ) : (
                            paginatedProjects.map((p) => {
                                const globalIndex = projects.findIndex((item) => item.slug === p.slug);
                                const isFirst = globalIndex === 0;
                                const isLast = globalIndex === projects.length - 1;

                                return (
                                    <tr key={p.slug} className="hover:bg-slate-800/40 transition-colors">
                                        <td className="px-4 sm:px-5 py-4 align-top whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                    <span className="w-7 text-center text-xs font-mono font-semibold text-slate-300 bg-slate-950 border border-slate-800 rounded py-1">
                                                        {p.sortOrder ?? globalIndex + 1}
                                                    </span>
                                                <div className="flex flex-col gap-0.5">
                                                    <button
                                                        type="button"
                                                        disabled={isFirst || reordering}
                                                        onClick={() => handleMove(p.slug, 'up')}
                                                        title="Subir na ordenação"
                                                        className="p-0.5 rounded text-slate-400 hover:text-indigo-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                                                    >
                                                        <ArrowUp className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isLast || reordering}
                                                        onClick={() => handleMove(p.slug, 'down')}
                                                        title="Descer na ordenação"
                                                        className="p-0.5 rounded text-slate-400 hover:text-indigo-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                                                    >
                                                        <ArrowDown className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 sm:px-5 py-4 align-top min-w-[200px]">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-slate-100">{p.title}</span>
                                                {p.githubUrl && (
                                                    <a
                                                        href={p.githubUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        title="Abrir repositório"
                                                        className="text-slate-500 hover:text-indigo-400 transition"
                                                    >
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-400 mt-0.5">{p.subtitle}</p>
                                            <p className="text-[11px] font-mono text-slate-500 mt-1">/{p.slug}</p>
                                        </td>

                                        <td className="px-4 sm:px-5 py-4 align-top min-w-[180px]">
                                            <div className="flex flex-wrap gap-1.5">
                                                {p.technologies.slice(0, 4).map((tech) => (
                                                    <span
                                                        key={tech}
                                                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/70 text-slate-300"
                                                    >
                                                            {tech}
                                                        </span>
                                                ))}
                                                {p.technologies.length > 4 && (
                                                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-400">
                                                            +{p.technologies.length - 4}
                                                        </span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="px-4 sm:px-5 py-4 align-top text-right whitespace-nowrap space-x-2">
                                            <button
                                                type="button"
                                                onClick={() => openEditForm(p)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition cursor-pointer"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                disabled={deletingSlug === p.slug}
                                                onClick={() => handleDelete(p)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 disabled:opacity-50 transition cursor-pointer"
                                            >
                                                {deletingSlug === p.slug ? (
                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                ) : (
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                )}
                                                Excluir
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {!loading && projects.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalItems={projects.length}
                    pageSize={pageSize}
                    onPageChange={setPage}
                    pageSizeOptions={[5, 10, 20]}
                    onPageSizeChange={(newSize) => {
                        setPageSize(newSize);
                        setPage(1);
                    }}
                />
            )}
        </div>
    );
}