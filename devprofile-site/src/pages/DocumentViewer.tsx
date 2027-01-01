import { AlertCircle, ArrowDownToLine, ArrowLeft, Loader2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useDocuments } from '../hooks/useDocuments';
import { slugifyProjectTitle } from '../utils/projectSlug';

const getFileExtension = (url: string) => {
  const cleanUrl = url.split('?')[0].split('#')[0];
  const extension = cleanUrl.split('.').pop();

  return extension?.toLowerCase() || '';
};

const isImageExtension = (extension: string) =>
    ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'avif'].includes(extension);

const isPdfExtension = (extension: string) => extension === 'pdf';

const DocumentViewer = () => {
  const { slug } = useParams();
  const { data, loading, error } = useDocuments();

  if (loading) {
    return (
        <div className="flex items-center gap-2 text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Carregando documento...</span>
        </div>
    );
  }

  if (error || !data) {
    return (
        <div className="flex items-center gap-2 text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>Erro ao carregar documento.</span>
        </div>
    );
  }

  const document = data.find((item) => slugifyProjectTitle(item.title) === slug);

  if (!document) {
    return (
        <div className="max-w-3xl">
          <Link to="/documentos" className="inline-flex items-center gap-2 text-vscode-keyword hover:underline mb-6">
            <ArrowLeft className="w-4 h-4" />
            Voltar para Documentos
          </Link>

          <div className="bg-vscode-sidebar border border-gray-800 rounded-lg p-6 text-gray-300">
            Documento não encontrado.
          </div>
        </div>
    );
  }

  const extension = getFileExtension(document.url);
  const isPdf = isPdfExtension(extension);
  const isImage = isImageExtension(extension);

  return (
      <div className="animate-in fade-in duration-500 max-w-6xl">
        <div className="bg-vscode-sidebar border border-gray-800 rounded-lg p-6 md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-white">{document.title}</h1>

            <div className="flex flex-wrap gap-3">
              <a
                  href={document.url}
                  download
                  className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded bg-vscode-keyword text-white hover:bg-blue-600 transition-colors"
              >
                <ArrowDownToLine className="w-4 h-4" />
                Baixar
              </a>
              <Link
                  to="/documentos"
                  className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded bg-vscode-bg border border-gray-700 text-gray-300 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar para Documentos
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-gray-800 bg-vscode-bg overflow-hidden">
            {isPdf && (
                <iframe
                    src={document.url}
                    title={document.title}
                    className="w-full h-[75vh] bg-white"
                />
            )}

            {isImage && (
                <div className="p-4 md:p-6 flex justify-center bg-[#111]">
                  <img src={document.url} alt={document.title} className="max-w-full h-auto rounded shadow-2xl" />
                </div>
            )}

            {!isPdf && !isImage && (
                <div className="p-6 text-gray-300">
                  Este documento não pode ser visualizado diretamente aqui. Use o botão de download para acessar o arquivo.
                </div>
            )}
          </div>
        </div>
      </div>
  );
};

export default DocumentViewer;