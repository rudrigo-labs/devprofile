import { ChevronLeft, ChevronRight } from 'lucide-react';

type PaginationProps = {
    currentPage: number;
    totalItems: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    pageSizeOptions?: number[];
    onPageSizeChange?: (size: number) => void;
};

export function Pagination({
                               currentPage,
                               totalItems,
                               pageSize,
                               onPageChange,
                               pageSizeOptions,
                               onPageSizeChange,
                           }: PaginationProps) {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);

    if (totalItems === 0) return null;

    const startItem = (safePage - 1) * pageSize + 1;
    const endItem = Math.min(safePage * pageSize, totalItems);

    return (
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
                <span>
                    Exibindo <strong className="text-slate-200">{startItem}</strong>–
                    <strong className="text-slate-200">{endItem}</strong> de{' '}
                    <strong className="text-slate-200">{totalItems}</strong>
                </span>

                {pageSizeOptions && onPageSizeChange && (
                    <label className="inline-flex items-center gap-1.5">
                        <span>Por página:</span>
                        <select
                            value={pageSize}
                            onChange={(e) => onPageSizeChange(Number(e.target.value))}
                            className="bg-slate-950 border border-slate-700/80 rounded-md px-2 py-1 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                        >
                            {pageSizeOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => onPageChange(safePage - 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700/80 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Anterior
                </button>

                <span className="px-2 text-slate-300 font-medium">
                    Página {safePage} de {totalPages}
                </span>

                <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => onPageChange(safePage + 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700/80 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                    Próxima
                    <ChevronRight className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}