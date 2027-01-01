import { Link } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';
import { slugifyProjectTitle } from '../utils/projectSlug';

const Projects = () => {
    const { data, loading, error } = useProjects();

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
            <div className="text-gray-500 mb-6">{'// Projetos'}</div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.map((project) => (
                    <Link
                        key={project.title}
                        to={`/projetos/${slugifyProjectTitle(project.title)}`}
                        className="bg-vscode-sidebar border border-gray-800 rounded-lg p-6 hover:border-vscode-keyword transition-all group no-underline"
                    >
                        <h3 className="text-xl font-bold text-vscode-function group-hover:text-vscode-keyword transition-colors">
                            {project.title}
                        </h3>
                        <div className="text-sm text-vscode-string mt-1 mb-4">{project.subtitle}</div>
                        <p className="text-gray-400">{project.shortDescription}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Projects;