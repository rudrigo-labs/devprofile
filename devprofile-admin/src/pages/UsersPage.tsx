import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, X, Loader2, Users as UsersIcon } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Pagination } from '../components/Pagination';
import { createUser, listUsers, updateUser } from '../services/userService';
import type { User } from '../types/api';

function getInitial(email: string): string {
    return (email.trim()[0] || 'U').toUpperCase();
}

export function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    async function loadUsers() {
        setLoading(true);
        setError(null);
        try {
            const data = await listUsers();
            setUsers(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao carregar usuários');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUsers();
    }, []);

    function openCreateModal() {
        setEditingUser(null);
        setEmail('');
        setPassword('');
        setFormError(null);
        setModalOpen(true);
    }

    function openEditModal(user: User) {
        setEditingUser(user);
        setEmail(user.email);
        setPassword('');
        setFormError(null);
        setModalOpen(true);
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setFormError(null);
        setSaving(true);

        try {
            if (editingUser) {
                await updateUser(editingUser.id, {
                    email: email.trim(),
                    password: password.trim() || undefined,
                });
            } else {
                await createUser({
                    email: email.trim(),
                    password,
                });
            }
            setModalOpen(false);
            await loadUsers();
        } catch (err) {
            setFormError(err instanceof Error ? err.message : 'Erro ao salvar usuário');
        } finally {
            setSaving(false);
        }
    }

    const totalPages = Math.max(1, Math.ceil(users.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const paginatedUsers = users.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    return (
        <div className="space-y-6">
            <PageHeader
                icon={UsersIcon}
                title="Usuários do painel"
                description="Gerencie quem tem acesso ao DevProfile Admin."
                action={
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg shadow-indigo-900/30 transition cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Novo usuário
                    </button>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center shrink-0">
                        <UsersIcon className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400">Total cadastrados</p>
                        <p className="text-xl font-bold text-slate-100">{loading ? '-' : users.length}</p>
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
                            <th className="px-4 sm:px-5 py-3.5 font-medium">ID</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium">Usuário</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium whitespace-nowrap">Criado em</th>
                            <th className="px-4 sm:px-5 py-3.5 font-medium text-right">Ações</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-10 text-center text-slate-400">
                                    <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-indigo-400" />
                                    Carregando usuários...
                                </td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                                    Nenhum usuário encontrado.
                                </td>
                            </tr>
                        ) : (
                            paginatedUsers.map((u) => (
                                <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="px-4 sm:px-5 py-3.5 text-slate-500 font-mono text-xs whitespace-nowrap">#{u.id}</td>
                                    <td className="px-4 sm:px-5 py-3.5 min-w-[200px]">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-indigo-500/15 border border-indigo-500/25 text-indigo-300 text-xs font-semibold flex items-center justify-center shrink-0">
                                                {getInitial(u.email)}
                                            </div>
                                            <span className="font-medium text-slate-100 break-all">{u.email}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 sm:px-5 py-3.5 text-slate-400 whitespace-nowrap">
                                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString('pt-BR') : '-'}
                                    </td>
                                    <td className="px-4 sm:px-5 py-3.5 text-right whitespace-nowrap">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(u)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Editar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {!loading && users.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalItems={users.length}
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
                                {editingUser ? 'Editar usuário' : 'Novo usuário'}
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
                                    E-mail
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                    {editingUser ? 'Nova senha (deixe em branco para manter)' : 'Senha'}
                                </label>
                                <input
                                    type="password"
                                    required={!editingUser}
                                    minLength={editingUser ? undefined : 8}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Mínimo 8 caracteres"
                                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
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
                                    {saving ? 'Salvando...' : 'Salvar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}