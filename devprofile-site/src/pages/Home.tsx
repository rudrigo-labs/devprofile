import { Link } from 'react-router-dom';
import { Loader2, AlertCircle } from 'lucide-react';
import { useHome } from '../hooks/useHome';

const Home = () => {
    const { data, loading, error } = useHome();

    if (loading) {
        return (
            <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Carregando...</span>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="flex items-center gap-2 text-red-400">
                <AlertCircle className="w-4 h-4" />
                <span>Erro: {error}</span>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in duration-500 max-w-4xl">
            <div className="flex flex-col md:flex-row md:items-center gap-6 mb-8">
                <div className="w-32 h-32 md:w-40 md:h-40 flex-shrink-0 rounded-full overflow-hidden border-2 border-vscode-keyword">
                    <img src={data.photoUrl} alt={data.title} className="w-full h-full object-cover" />
                </div>
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white">{data.title}</h1>
                    <div className="text-lg md:text-xl text-vscode-string mt-2">{data.subtitle}</div>
                </div>
            </div>

            <div className="space-y-4 text-gray-300 mb-10">
                {data.description.split('\n\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                ))}
            </div>

            <div className="flex gap-4">
                <Link to="/projetos" className="bg-vscode-status-bar text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors no-underline text-sm font-sans">
                    Projetos
                </Link>
                <Link to="/documentos" className="border border-white text-white px-4 py-2 rounded hover:bg-white/10 transition-colors no-underline text-sm font-sans">
                    Documentos
                </Link>
            </div>
        </div>
    );
};

export default Home;