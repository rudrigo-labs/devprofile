import { AlertCircle, ArrowLeft, Download, Github } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects';
import { slugifyProjectTitle } from '../utils/projectSlug';

const ProjectDetails = () => {
    const { slug } = useParams();
    const { data, loading, error } = useProjects();

    if (loading) {
        return <div className="text-gray-500">Carregando projeto...</div>;
    }

    if (error || !data) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-red-400 gap-2">
                <AlertCircle className="w-6 h-6" />
                <span>Erro ao carregar dados: {error || 'Projeto não encontrado'}</span>
            </div>
        );
    }

    const project = data.find((item) => slugifyProjectTitle(item.title) === slug);

    if (!project) {
        return (
            <div className="max-w-3xl">
                <Link to="/projetos" className="inline-flex items-center gap-2 text-vscode-keyword hover:underline mb-6">
                    <ArrowLeft className="w-4 h-4" />
                    Voltar para Projetos
                </Link>

                <div className="bg-vscode-sidebar border border-gray-800 rounded-lg p-6 text-gray-300">
                    Projeto não encontrado.
                </div>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in duration-500 max-w-4xl">
            <Link to="/projetos" className="inline-flex items-center gap-2 text-vscode-keyword hover:underline mb-6">
                <ArrowLeft className="w-4 h-4" />
                Voltar para Projetos
            </Link>

            <div className="bg-vscode-sidebar border border-gray-800 rounded-lg p-6 md:p-8">
                <h1 className="text-2xl md:text-3xl font-bold text-white">{project.title}</h1>
                <p className="text-vscode-string mt-3">{project.subtitle}</p>

                <div className="flex flex-wrap gap-2 mt-6 mb-8">
                    {project.technologies.map((technology, index) => (
                        <span key={`${technology}-${index}`} className="text-xs px-2 py-1 rounded border border-gray-700 bg-vscode-bg text-vscode-string">
              {technology}
            </span>
                    ))}
                </div>

                <div className="space-y-4 text-gray-300">
                    {project.fullDescription.split('\n\n').map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                    ))}
                </div>

                {(project.downloadUrl || project.githubUrl) && (
                    <div className="flex flex-wrap gap-3 mt-8">
                        {project.downloadUrl && (
                            <a
                                href={project.downloadUrl}
                                download
                                className="inline-flex items-center gap-2 bg-vscode-status-bar text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors no-underline text-sm font-sans"
                            >
                                <Download className="w-4 h-4" />
                                {project.downloadLabel || 'Baixar'}
                            </a>
                        )}

                        {project.githubUrl && (
                            <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 border border-white text-white px-4 py-2 rounded hover:bg-white/10 transition-colors no-underline text-sm font-sans"
                            >
                                <Github className="w-4 h-4" />
                                {project.githubLabel || 'GitHub'}
                            </a>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectDetails;