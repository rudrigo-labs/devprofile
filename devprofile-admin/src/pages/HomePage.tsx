import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Loader2, Save, Upload, Image as ImageIcon, CheckCircle2, Home } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { getHome, saveHome, uploadProfilePhoto } from '../services/homeService';

export function HomePage() {
    const [photoUrl, setPhotoUrl] = useState('');
    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const [description, setDescription] = useState('');

    const [isExisting, setIsExisting] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    useEffect(() => {
        getHome()
            .then((data) => {
                if (data) {
                    setPhotoUrl(data.photoUrl ?? '');
                    setTitle(data.title ?? '');
                    setSubtitle(data.subtitle ?? '');
                    setDescription(data.description ?? '');
                    setIsExisting(true);
                } else {
                    setIsExisting(false);
                }
            })
            .catch((err) => {
                setError(err instanceof Error ? err.message : 'Erro ao carregar dados da Home');
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    async function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        setError(null);
        setSuccessMsg(null);
        setUploadingPhoto(true);

        try {
            const res = await uploadProfilePhoto(file);
            setPhotoUrl(`${res.url}?v=${Date.now()}`);
            setSuccessMsg('Foto enviada para o Cloudinary! Clique em "Salvar Home" para gravar no banco.');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao enviar foto de perfil');
        } finally {
            setUploadingPhoto(false);
            e.target.value = '';
        }
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);
        setSaving(true);

        try {
            await saveHome({
                photoUrl: photoUrl.trim(),
                title: title.trim(),
                subtitle: subtitle.trim(),
                description: description.trim(),
            });
            setIsExisting(true);
            setSuccessMsg('Home salva com sucesso!');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao salvar Home');
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-16 text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin mr-2 text-indigo-400" />
                Carregando dados da Home...
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Home}
                title="Página Inicial (Home)"
                description={
                    isExisting
                        ? 'Editando o registro único atual da página inicial.'
                        : 'Nenhum registro encontrado — ao salvar, a Home será criada.'
                }
                action={
                    <span
                        className={[
                            'inline-flex text-xs font-medium px-3 py-1.5 rounded-full border',
                            isExisting
                                ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25'
                                : 'bg-amber-500/10 text-amber-300 border-amber-500/25',
                        ].join(' ')}
                    >
                        {isExisting ? 'Registro ativo' : 'Primeiro cadastro'}
                    </span>
                }
            />

            <form
                onSubmit={handleSubmit}
                className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 sm:p-6 shadow-lg space-y-6"
            >
                <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-800/80">
                    <div className="w-24 h-24 rounded-full bg-slate-950 border border-slate-700/80 overflow-hidden flex items-center justify-center shrink-0">
                        {photoUrl ? (
                            <img
                                src={photoUrl}
                                alt="Prévia da foto de perfil"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <ImageIcon className="w-8 h-8 text-slate-600" />
                        )}
                    </div>

                    <div className="flex-1 space-y-2.5">
                        <div>
                            <p className="text-sm font-medium text-slate-200">Foto de perfil</p>
                            <p className="text-xs text-slate-400">
                                O upload substitui sempre o arquivo <code className="text-indigo-300">profile</code> no Cloudinary (máx. 5 MB).
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 transition cursor-pointer">
                                {uploadingPhoto ? (
                                    <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                                ) : (
                                    <Upload className="w-4 h-4 text-indigo-400" />
                                )}
                                {uploadingPhoto ? 'Enviando...' : 'Enviar nova foto'}
                                <input
                                    type="file"
                                    accept="image/*"
                                    disabled={uploadingPhoto}
                                    onChange={handlePhotoChange}
                                    className="hidden"
                                />
                            </label>
                        </div>
                    </div>
                </div>

                <div>
                    <label htmlFor="photoUrl" className="block text-xs font-medium text-slate-300 mb-1.5">
                        URL da foto
                    </label>
                    <input
                        id="photoUrl"
                        type="text"
                        required
                        value={photoUrl}
                        onChange={(e) => setPhotoUrl(e.target.value)}
                        placeholder="https://res.cloudinary.com/.../profile.jpg"
                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="title" className="block text-xs font-medium text-slate-300 mb-1.5">
                            Título
                        </label>
                        <input
                            id="title"
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex.: Seu Nome Completo"
                            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                        />
                    </div>

                    <div>
                        <label htmlFor="subtitle" className="block text-xs font-medium text-slate-300 mb-1.5">
                            Subtítulo
                        </label>
                        <input
                            id="subtitle"
                            type="text"
                            required
                            value={subtitle}
                            onChange={(e) => setSubtitle(e.target.value)}
                            placeholder="Ex.: Desenvolvedor Full Stack"
                            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition"
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="description" className="block text-xs font-medium text-slate-300 mb-1.5">
                        Descrição
                    </label>
                    <textarea
                        id="description"
                        required
                        rows={5}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Escreva uma breve apresentação profissional..."
                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition resize-y"
                    />
                </div>

                {error && (
                    <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3">
                        {error}
                    </div>
                )}

                {successMsg && (
                    <div className="text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{successMsg}</span>
                    </div>
                )}

                <div className="flex justify-end pt-3 border-t border-slate-800/80">
                    <button
                        type="submit"
                        disabled={saving || uploadingPhoto}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white rounded-lg shadow-lg shadow-indigo-900/30 transition cursor-pointer"
                    >
                        {saving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Save className="w-4 h-4" />
                        )}
                        {saving ? 'Salvando...' : 'Salvar Home'}
                    </button>
                </div>
            </form>
        </div>
    );
}