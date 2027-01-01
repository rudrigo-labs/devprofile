import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type PageHeaderProps = {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
};

export function PageHeader({ icon: Icon, title, description, action }: PageHeaderProps) {
    return (
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                    <h1 className="text-lg font-semibold text-slate-100 leading-tight">
                        {title}
                    </h1>
                    <p className="text-sm text-slate-400 mt-0.5">
                        {description}
                    </p>
                </div>
            </div>

            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}