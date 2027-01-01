import { AlertCircle, Loader2 } from 'lucide-react';
import { useSkills } from '../hooks/useSkills';

const Skills = () => {
    const { data, loading, error } = useSkills();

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
            <div className="text-gray-500 mb-6">{'// Competências'}</div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.map((group) => (
                    <div key={group.category} className="bg-vscode-sidebar border border-gray-800 rounded-lg p-6">
                        <h3 className="text-xl font-bold text-vscode-function mb-4">{group.category}</h3>

                        <div className="flex flex-wrap gap-2">
                            {group.items.map((item) => (
                                <span key={item} className="text-xs px-2 py-1 rounded border border-gray-700 bg-vscode-bg text-vscode-string">
                  {item}
                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Skills;