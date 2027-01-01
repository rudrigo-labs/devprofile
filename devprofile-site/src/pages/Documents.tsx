import { Link } from 'react-router-dom';
import { AlertCircle, FileText, Loader2 } from 'lucide-react';
import { useDocuments } from '../hooks/useDocuments';
import { slugifyProjectTitle } from '../utils/projectSlug';

const Documents = () => {
    const { data, loading, error } = useDocuments();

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
            <div className="text-gray-500 mb-6">{'// Documentos'}</div>

            <div className="flex flex-col gap-3">
                {data.map((document) => (
                    <Link
                        key={document.url}
                        to={`/documentos/${slugifyProjectTitle(document.title)}`}
                        className="flex items-center gap-3 bg-vscode-sidebar border border-gray-800 rounded-lg px-5 py-4 hover:border-vscode-keyword transition-all no-underline text-gray-200"
                    >
                        <FileText className="w-5 h-5 text-vscode-keyword" />
                        <span>{document.title}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Documents;