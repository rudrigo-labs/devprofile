import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
    Plus,
    Pencil,
    Trash2,
    X,
    Loader2,
    FileText,
    Upload,
    ExternalLink,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Pagination } from '../components/Pagination';
import {
    createDocument,
    deleteDocument,
    listDocuments,
    updateDocument,
    uploadDocumentFile,
} from '../services/documentService';
import type { DocumentItem } from '../types/api';

function previewSlug(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

export function DocumentsPage() {
    const [documents, setDocuments] = useState<DocumentItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingSlug, setEditingSlug] = useState<string | null>(null);
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [slugTouched, setSlugTouched] = useState(false);
    const [url, setUrl] = useState('');
    const [description, setDescription] = useState('');

    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);

    async function loadDocuments() {
        setLoading(true);
        setError(null);
        try {
            const data = await listDocuments();
            setDocuments(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao carregar documentos');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDocuments();
    }, []);

    function openCreateModal() {
        setEditingSlug(null);
        setTitle('');
        setSlug('');
        setSlugTouched(false);
        setUrl('');
        setDescription('');
        setFormError(null);
        setModalOpen(true);
    }

    function openEditModal(doc: DocumentItem) {
        setEditingSlug(doc.slug);
        setTitle(doc.title);
        setSlug(doc.slug);
        setSlugTouched(true);
        setUrl(doc.url);
        setDescription(doc.description ?? '');
        setFormError(null);
        setModalOpen(true);
    }

    function handleTitleChange(value: string) {
        setTitle(value);
        if (!slugTouched) {
            setSlug(previewSlug(value));
        }
    }

    async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        setFormError(null);
        setUploading(true);
        try {
            const res = await uploadDocumentFile(file);
            setUrl(res.url);
            if (!title.trim()) {
                const suggested = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
                setTitle(suggested);
                if (!slugTouched) setSlug(previewSlug(suggested));
            }
        } catch (err) {
            setFormError(err instanceof Error ? err.message : 'Erro ao enviar arquivo');
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setFormError(null);
        setSaving(true);

        const payload = {
            title: title.trim(),
            slug: slug.trim() || undefined,
            url: url.trim(),
            description: description.trim(),
        };

        try {
            if (editingSlug) {
                await updateDocument(editingSlug, payload);
            } else {
                await createDocument(payload);
            }
            setModalOpen(false);
            await loadDocuments();
        } catch (err) {
            setFormError(err instanceof Error ? err.message : 'Erro ao salvar documento');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(doc: DocumentItem) {
        const confirmed = window.confirm(`Deseja realmente excluir o documento "${doc.title}"?`);
        if (!confirmed) return;

        setDeletingSlug(doc.slug);
        setError(null);
        try {
            await deleteDocument(doc.slug);
            await loadDocuments();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao excluir documento');
        } finally {
            setDeletingSlug(null);
        }
    }

    const totalPages = Math.max(1, Math.ceil(documents.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const paginatedDocuments = documents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    return (
        <div className="space-y-6">
            <PageHeader
                icon={FileText}
                title="Documentos"
                description="Gerencie currículos, certificados e outros arquivos públicos (PDF ou imagem)."
                action={
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg shadow-indigo-900/30 transition cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Novo documento
                    </button>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400">Total de documentos</p>
                        <p className="text-xl font-bold text-slate-100">{loading ? '-' : documents.length}</p>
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
                            <th className="px-4 sm:px-5 py-3.5 font-medium">Documento</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium">Arquivo</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium text-right">Ações</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                        {loading ? (
                            <tr>
                                <td colSpan={3} className="px-5 py-10 text-center text-slate-400">
                                    <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-indigo-400" />
                                    Carregando documentos...
                                </td>
                            </tr>
                        ) : documents.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="px-5 py-10 text-center text-slate-500">
                                    Nenhum documento cadastrado ainda.
                                </td>
                            </tr>
                        ) : (
                            paginatedDocuments.map((doc) => (
                                <tr key={doc.slug} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="px-4 sm:px-5 py-4 min-w-[200px]">
                                        <p className="font-semibold text-slate-100">{doc.title}</p>
                                        {doc.description && (
                                            <p className="text-xs text-slate-400 mt-0.5">{doc.description}</p>
                                        )}
                                        <p className="text-[11px] font-mono text-slate-500 mt-1">/{doc.slug}</p>
                                    </td>

                                    <td className="px-4 sm:px-5 py-4 whitespace-nowrap">
                                        <a
                                            href={doc.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 text-xs text-indigo-300 hover:text-indigo-200 underline underline-offset-2"
                                        >
                                            Abrir arquivo
                                            <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                    </td>

                                    <td className="px-4 sm:px-5 py-4 text-right whitespace-nowrap space-x-2">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(doc)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Editar
                                        </button>

                                        <button
                                            type="button"
                                            disabled={deletingSlug === doc.slug}
                                            onClick={() => handleDelete(doc)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 disabled:opacity-50 transition cursor-pointer"
                                        >
                                            {deletingSlug === doc.slug ? (
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            ) : (
                                                <Trash2 className="w-3.5 h-3.5" />
                                            )}
                                            Excluir
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {!loading && documents.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalItems={documents.length}
                    pageSize={pageSize}
                    onPageChange={setPage}
                    pageSizeOptions={[5, 10, 20]}
                    onPageSizeChange={(newSize) => {
                        setPageSize(newSize);
                        setPage(1);
                    }}
                />
            )}

            {modalOpen && (
                <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-lg font-semibold text-slate-100">
                                {editingSlug ? 'Editar documento' : 'Novo documento'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-200">Arquivo (PDF ou imagem)</p>
                                    <p className="text-[11px] text-slate-500">Enviado direto para o Cloudinary (máx. 15 MB).</p>
                                </div>

                                <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 transition cursor-pointer shrink-0">
                                    {uploading ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                                    ) : (
                                        <Upload className="w-3.5 h-3.5 text-indigo-400" />
                                    )}
                                    {uploading ? 'Enviando...' : 'Fazer upload'}
                                    <input
                                        type="file"
                                        accept="application/pdf,image/jpeg,image/png,image/webp"
                                        disabled={uploading}
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>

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
                                        placeholder="Ex.: Currículo 2026"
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
                                        placeholder="curriculo-2026"
                                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                    URL do arquivo *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder="https://res.cloudinary.com/..."
                                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                    Descrição (opcional)
                                </label>
                                <textarea
                                    rows={2}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Breve observação sobre o documento..."
                                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition resize-y"
                                />
                            </div>

                            {formError && (
                                <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                                    {formError}
                                </div>
                            )}

                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800/80">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 rounded-lg transition cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving || uploading}
                                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white rounded-lg shadow-lg shadow-indigo-900/30 transition cursor-pointer"
                                >
                                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {saving ? 'Salvando...' : editingSlug ? 'Atualizar' : 'Cadastrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}