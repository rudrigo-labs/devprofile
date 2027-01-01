import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Wrench } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Pagination } from '../components/Pagination';
import {
    createSkillCategory,
    deleteSkillCategory,
    listSkills,
    updateSkillCategory,
} from '../services/skillService';
import type { SkillCategory } from '../types/api';

export function SkillsPage() {
    const [categories, setCategories] = useState<SkillCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(6);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [categoryName, setCategoryName] = useState('');
    const [items, setItems] = useState<string[]>([]);
    const [itemInput, setItemInput] = useState('');

    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [formError, setFormError] = useState<string | null>(null);

    async function loadSkills() {
        setLoading(true);
        setError(null);
        try {
            const data = await listSkills();
            setCategories(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao carregar competências');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadSkills();
    }, []);

    function openCreateModal() {
        setEditingId(null);
        setCategoryName('');
        setItems([]);
        setItemInput('');
        setFormError(null);
        setModalOpen(true);
    }

    function openEditModal(cat: SkillCategory) {
        setEditingId(cat.id);
        setCategoryName(cat.category);
        setItems(cat.items ?? []);
        setItemInput('');
        setFormError(null);
        setModalOpen(true);
    }

    function addItem() {
        const clean = itemInput.trim();
        if (!clean) return;
        if (!items.some((i) => i.toLowerCase() === clean.toLowerCase())) {
            setItems((prev) => [...prev, clean]);
        }
        setItemInput('');
    }

    function handleItemKeyDown(e: KeyboardEvent<HTMLInputElement>) {
        if (e.key === 'Enter') {
            e.preventDefault();
            addItem();
        }
    }

    function removeItem(item: string) {
        setItems((prev) => prev.filter((i) => i !== item));
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setFormError(null);
        setSaving(true);

        const payload = {
            category: categoryName.trim(),
            items,
        };

        try {
            if (editingId !== null) {
                await updateSkillCategory(editingId, payload);
            } else {
                await createSkillCategory(payload);
            }
            setModalOpen(false);
            await loadSkills();
        } catch (err) {
            setFormError(err instanceof Error ? err.message : 'Erro ao salvar categoria');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(cat: SkillCategory) {
        const confirmed = window.confirm(
            `Deseja realmente excluir a categoria "${cat.category}" e todas as suas competências?`
        );
        if (!confirmed) return;

        setDeletingId(cat.id);
        setError(null);
        try {
            await deleteSkillCategory(cat.id);
            await loadSkills();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao excluir categoria');
        } finally {
            setDeletingId(null);
        }
    }

    const totalItems = categories.reduce((acc, cat) => acc + cat.items.length, 0);

    const totalPages = Math.max(1, Math.ceil(categories.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const paginatedCategories = categories.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Wrench}
                title="Competências"
                description="Organize suas habilidades por categoria para exibir no portfólio."
                action={
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg shadow-indigo-900/30 transition cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Nova categoria
                    </button>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center shrink-0">
                        <Wrench className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400">Categorias / Competências</p>
                        <p className="text-xl font-bold text-slate-100">
                            {loading ? '-' : `${categories.length} / ${totalItems}`}
                        </p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center py-14 text-slate-400">
                    <Loader2 className="w-5 h-5 animate-spin mr-2 text-indigo-400" />
                    Carregando competências...
                </div>
            ) : categories.length === 0 ? (
                <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-10 text-center text-slate-500">
                    Nenhuma categoria cadastrada ainda.
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {paginatedCategories.map((cat) => (
                            <div
                                key={cat.id}
                                className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 sm:p-5 shadow-lg flex flex-col gap-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h3 className="text-base font-semibold text-slate-100 truncate">{cat.category}</h3>
                                        <p className="text-xs text-slate-500">
                                            {cat.items.length} {cat.items.length === 1 ? 'item' : 'itens'}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(cat)}
                                            title="Editar categoria"
                                            className="p-1.5 rounded-lg text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={deletingId === cat.id}
                                            onClick={() => handleDelete(cat)}
                                            title="Excluir categoria"
                                            className="p-1.5 rounded-lg text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 disabled:opacity-50 transition cursor-pointer"
                                        >
                                            {deletingId === cat.id ? (
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            ) : (
                                                <Trash2 className="w-3.5 h-3.5" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {cat.items.length === 0 ? (
                                        <span className="text-xs text-slate-500 italic">Nenhum item adicionado</span>
                                    ) : (
                                        cat.items.map((item) => (
                                            <span
                                                key={item}
                                                className="text-xs px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700/70 text-slate-200"
                                            >
                                                {item}
                                            </span>
                                        ))
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <Pagination
                        currentPage={currentPage}
                        totalItems={categories.length}
                        pageSize={pageSize}
                        onPageChange={setPage}
                        pageSizeOptions={[4, 6, 10]}
                        onPageSizeChange={(newSize) => {
                            setPageSize(newSize);
                            setPage(1);
                        }}
                    />
                </>
            )}

            {modalOpen && (
                <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-lg font-semibold text-slate-100">
                                {editingId !== null ? 'Editar categoria' : 'Nova categoria'}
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
                            <div>
                                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                    Nome da categoria *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={categoryName}
                                    onChange={(e) => setCategoryName(e.target.value)}
                                    placeholder="Ex.: Plataforma .NET"
                                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                    Competências
                                </label>
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <input
                                        type="text"
                                        value={itemInput}
                                        onChange={(e) => setItemInput(e.target.value)}
                                        onKeyDown={handleItemKeyDown}
                                        placeholder="Digite uma skill e pressione Enter"
                                        className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                                    />
                                    <button
                                        type="button"
                                        onClick={addItem}
                                        className="px-3.5 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 transition cursor-pointer shrink-0"
                                    >
                                        Adicionar
                                    </button>
                                </div>

                                {items.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                                        {items.map((item) => (
                                            <span
                                                key={item}
                                                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-200"
                                            >
                                                {item}
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item)}
                                                    className="text-indigo-300 hover:text-white cursor-pointer"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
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
                                    disabled={saving}
                                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white rounded-lg shadow-lg shadow-indigo-900/30 transition cursor-pointer"
                                >
                                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {saving ? 'Salvando...' : editingId !== null ? 'Atualizar' : 'Cadastrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}