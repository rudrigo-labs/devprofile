import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Mail, ExternalLink } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Pagination } from '../components/Pagination';
import {
    createContact,
    deleteContact,
    listContacts,
    updateContact,
} from '../services/contactService';
import type { ContactItem } from '../types/api';

const CONTACT_TYPES = [
    { value: 'email', label: 'E-mail', placeholder: 'nome@exemplo.com', inputType: 'email' },
    { value: 'whatsapp', label: 'WhatsApp', placeholder: '(31) 99999-9999', inputType: 'tel' },
    { value: 'phone', label: 'Celular', placeholder: '(31) 98888-8888', inputType: 'tel' },
    { value: 'linkedin', label: 'LinkedIn', placeholder: 'https://www.linkedin.com/in/usuario', inputType: 'url' },
    { value: 'github', label: 'GitHub', placeholder: 'https://github.com/usuario', inputType: 'url' },
    { value: 'gitlab', label: 'GitLab', placeholder: 'https://gitlab.com/usuario', inputType: 'url' },
    { value: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/usuario', inputType: 'url' },
    { value: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/usuario', inputType: 'url' },
    { value: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/usuario', inputType: 'url' },
    { value: 'x', label: 'X (Twitter)', placeholder: 'https://x.com/usuario', inputType: 'url' },
    { value: 'youtube', label: 'YouTube', placeholder: 'https://www.youtube.com/@canal', inputType: 'url' },
    { value: 'twitch', label: 'Twitch', placeholder: 'https://twitch.tv/usuario', inputType: 'url' },
    { value: 'dribbble', label: 'Dribbble', placeholder: 'https://dribbble.com/usuario', inputType: 'url' },
] as const;

const KNOWN_TYPE_VALUES = new Set<string>(CONTACT_TYPES.map((t) => t.value));

function getTypeLabel(type: string): string {
    const found = CONTACT_TYPES.find((t) => t.value === type.toLowerCase());
    return found ? found.label : type;
}

export function ContactsPage() {
    const [contacts, setContacts] = useState<ContactItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [selectedType, setSelectedType] = useState<string>('email');
    const [customType, setCustomType] = useState('');
    const [value, setValue] = useState('');

    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [formError, setFormError] = useState<string | null>(null);

    async function loadContacts() {
        setLoading(true);
        setError(null);
        try {
            const data = await listContacts();
            setContacts(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao carregar contatos');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadContacts();
    }, []);

    function openCreateModal() {
        setEditingId(null);
        setSelectedType('email');
        setCustomType('');
        setValue('');
        setFormError(null);
        setModalOpen(true);
    }

    function openEditModal(item: ContactItem) {
        setEditingId(item.id);
        if (KNOWN_TYPE_VALUES.has(item.type)) {
            setSelectedType(item.type);
            setCustomType('');
        } else {
            setSelectedType('custom');
            setCustomType(item.type);
        }
        setValue(item.value);
        setFormError(null);
        setModalOpen(true);
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setFormError(null);

        const finalType = selectedType === 'custom' ? customType.trim().toLowerCase() : selectedType;
        if (!finalType) {
            setFormError('Informe o nome do tipo customizado.');
            return;
        }

        setSaving(true);
        const payload = { type: finalType, value: value.trim() };

        try {
            if (editingId !== null) {
                await updateContact(editingId, payload);
            } else {
                await createContact(payload);
            }
            setModalOpen(false);
            await loadContacts();
        } catch (err) {
            setFormError(err instanceof Error ? err.message : 'Erro ao salvar contato');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(item: ContactItem) {
        const confirmed = window.confirm(
            `Deseja realmente excluir o contato "${getTypeLabel(item.type)}" (${item.value})?`
        );
        if (!confirmed) return;

        setDeletingId(item.id);
        setError(null);
        try {
            await deleteContact(item.id);
            await loadContacts();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao excluir contato');
        } finally {
            setDeletingId(null);
        }
    }

    const totalPages = Math.max(1, Math.ceil(contacts.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const paginatedContacts = contacts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const currentTypeMeta = CONTACT_TYPES.find((t) => t.value === selectedType);

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Mail}
                title="Contatos"
                description="Gerencie e-mail, WhatsApp, telefone e redes sociais exibidos no portfólio."
                action={
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg shadow-indigo-900/30 transition cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Novo contato
                    </button>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center shrink-0">
                        <Mail className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400">Total de contatos</p>
                        <p className="text-xl font-bold text-slate-100">{loading ? '-' : contacts.length}</p>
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
                            <th className="px-4 sm:px-5 py-3.5 font-medium">Tipo</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium">Valor</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium text-right">Ações</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                        {loading ? (
                            <tr>
                                <td colSpan={3} className="px-5 py-10 text-center text-slate-400">
                                    <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-indigo-400" />
                                    Carregando contatos...
                                </td>
                            </tr>
                        ) : contacts.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="px-5 py-10 text-center text-slate-500">
                                    Nenhum contato cadastrado ainda.
                                </td>
                            </tr>
                        ) : (
                            paginatedContacts.map((item) => {
                                const isUrl = item.value.startsWith('http://') || item.value.startsWith('https://');
                                return (
                                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                                        <td className="px-4 sm:px-5 py-4 whitespace-nowrap">
                                                <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700/70 text-indigo-300">
                                                    {getTypeLabel(item.type)}
                                                </span>
                                        </td>

                                        <td className="px-4 sm:px-5 py-4 text-slate-200 min-w-[200px]">
                                            {isUrl ? (
                                                <a
                                                    href={item.value}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 text-slate-200 hover:text-indigo-300 transition break-all"
                                                >
                                                    {item.value}
                                                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                                                </a>
                                            ) : (
                                                <span className="break-all">{item.value}</span>
                                            )}
                                        </td>

                                        <td className="px-4 sm:px-5 py-4 text-right whitespace-nowrap space-x-2">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(item)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition cursor-pointer"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                disabled={deletingId === item.id}
                                                onClick={() => handleDelete(item)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 disabled:opacity-50 transition cursor-pointer"
                                            >
                                                {deletingId === item.id ? (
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

            {!loading && contacts.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalItems={contacts.length}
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
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-lg font-semibold text-slate-100">
                                {editingId !== null ? 'Editar contato' : 'Novo contato'}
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
                                    Tipo *
                                </label>
                                <select
                                    value={selectedType}
                                    onChange={(e) => setSelectedType(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                                >
                                    {CONTACT_TYPES.map((t) => (
                                        <option key={t.value} value={t.value}>
                                            {t.label}
                                        </option>
                                    ))}
                                    <option value="custom">Outro (customizado)</option>
                                </select>
                            </div>

                            {selectedType === 'custom' && (
                                <div>
                                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                        Nome do tipo *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={customType}
                                        onChange={(e) => setCustomType(e.target.value)}
                                        placeholder="Ex.: telegram, tiktok"
                                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                    Valor *
                                </label>
                                <input
                                    type={currentTypeMeta?.inputType ?? 'text'}
                                    required
                                    value={value}
                                    onChange={(e) => setValue(e.target.value)}
                                    placeholder={currentTypeMeta?.placeholder ?? 'Texto ou URL completa'}
                                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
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