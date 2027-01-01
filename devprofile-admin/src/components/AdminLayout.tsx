import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
    Users,
    LogOut,
    ShieldCheck,
    Home,
    FolderKanban,
    Wrench,
    FileText,
    Mail,
    Menu,
    ChevronDown,
    Calendar,
    KeyRound,
    X,
} from 'lucide-react';
import type { User } from '../types/api';

export type AdminSection = 'users' | 'home' | 'projects' | 'skills' | 'documents' | 'contact';

type AdminLayoutProps = {
    user: User;
    activeSection: AdminSection;
    onSelectSection: (section: AdminSection) => void;
    onLogout: () => void;
    onChangePassword?: () => void;
    children: ReactNode;
};

type NavItem = {
    id: AdminSection;
    label: string;
    icon: typeof Users;
};

type NavGroup = {
    title?: string;
    items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
    {
        items: [
            { id: 'home', label: 'Home', icon: Home },
            { id: 'users', label: 'Usuários', icon: Users },
        ],
    },
    {
        title: 'Conteúdo do Portfólio',
        items: [
            { id: 'projects', label: 'Projetos', icon: FolderKanban },
            { id: 'skills', label: 'Competências', icon: Wrench },
            { id: 'documents', label: 'Documentos', icon: FileText },
        ],
    },
    {
        title: 'Comunicação',
        items: [
            { id: 'contact', label: 'Contato', icon: Mail },
        ],
    },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

function getInitial(email: string): string {
    return (email.trim()[0] || 'U').toUpperCase();
}

function getFormattedToday(): string {
    return new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());
}

export function AdminLayout({
                                user,
                                activeSection,
                                onSelectSection,
                                onLogout,
                                onChangePassword,
                                children,
                            }: AdminLayoutProps) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const currentItem = ALL_ITEMS.find((i) => i.id === activeSection) ?? ALL_ITEMS[0];
    const username = user.email.split('@')[0];

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    function handleSelectSection(section: AdminSection) {
        onSelectSection(section);
        setMobileMenuOpen(false);
    }

    function handleChangePasswordClick() {
        setMenuOpen(false);
        if (onChangePassword) {
            onChangePassword();
        } else {
            onSelectSection('users');
        }
    }

    function handleLogoutClick() {
        setMenuOpen(false);
        setMobileMenuOpen(false);
        onLogout();
    }

    const isCollapsed = collapsed && !mobileMenuOpen;

    return (
        <div className="h-screen overflow-hidden flex bg-[#0b1120] text-slate-200">
            {mobileMenuOpen && (
                <div
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-30 lg:hidden"
                />
            )}

            <aside
                className={[
                    'fixed inset-y-0 left-0 z-40 h-full bg-[#111827] border-r border-slate-800/80 flex flex-col shrink-0 transition-all duration-200 ease-out',
                    'lg:static lg:translate-x-0',
                    mobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64',
                    collapsed ? 'lg:w-18' : 'lg:w-64',
                ].join(' ')}
            >
                <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800/80 bg-[#0f1623] shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                            <ShieldCheck className="w-4 h-4" />
                        </div>
                        {!isCollapsed && (
                            <span className="text-sm font-semibold tracking-tight text-slate-100 truncate">
                                DevProfile Admin
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Fechar menu"
                        className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>

                    {!isCollapsed && <ChevronDown className="hidden lg:block w-4 h-4 text-slate-500 shrink-0" />}
                </div>

                {!isCollapsed && (
                    <div className="relative overflow-hidden border-b border-slate-800/80 px-4 py-5 bg-linear-to-br from-indigo-950/90 via-slate-900 to-slate-950 shrink-0">
                        <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-indigo-500/15 blur-2xl pointer-events-none" />
                        <div className="relative flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-indigo-500/25 border-2 border-indigo-400/40 text-indigo-200 text-sm font-bold flex items-center justify-center shrink-0">
                                {getInitial(user.email)}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-white truncate" title={user.email}>
                                    {username}
                                </p>
                                <p className="text-[11px] text-indigo-200/75 truncate">
                                    {user.email}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-5">
                    {NAV_GROUPS.map((group, groupIndex) => (
                        <div key={group.title ?? groupIndex} className="space-y-1">
                            {group.title && !isCollapsed && (
                                <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                                    {group.title}
                                </p>
                            )}
                            {group.items.map(({ id, label, icon: Icon }) => {
                                const isActive = activeSection === id;
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        title={isCollapsed ? label : undefined}
                                        onClick={() => handleSelectSection(id)}
                                        className={[
                                            'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer',
                                            isCollapsed ? 'justify-center px-2' : '',
                                            isActive
                                                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm'
                                                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent',
                                        ].join(' ')}
                                    >
                                        <Icon
                                            className={[
                                                'w-4 h-4 shrink-0',
                                                isActive ? 'text-indigo-400' : 'text-slate-500',
                                            ].join(' ')}
                                        />
                                        {!isCollapsed && <span className="truncate">{label}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                <div className="p-3 border-t border-slate-800/80 bg-[#0f1623] shrink-0">
                    <button
                        type="button"
                        onClick={handleLogoutClick}
                        title={isCollapsed ? 'Sair' : undefined}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-red-500/15 hover:text-red-300 hover:border-red-500/30 border border-slate-700/60 text-slate-300 transition cursor-pointer"
                    >
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        {!isCollapsed && <span>Sair do painel</span>}
                    </button>
                </div>
            </aside>

            <div className="flex-1 h-full flex flex-col min-w-0 overflow-hidden">
                <header className="h-14 bg-[#111827]/95 backdrop-blur border-b border-slate-800/80 px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0 z-20">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Abrir menu"
                            className="lg:hidden w-9 h-9 rounded-lg border border-slate-700/80 bg-slate-900 hover:bg-slate-800 text-slate-300 flex items-center justify-center transition cursor-pointer shrink-0"
                        >
                            <Menu className="w-4 h-4" />
                        </button>

                        <button
                            type="button"
                            onClick={() => setCollapsed((prev) => !prev)}
                            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
                            className="hidden lg:flex w-9 h-9 rounded-lg border border-slate-700/80 bg-slate-900 hover:bg-slate-800 text-slate-300 items-center justify-center transition cursor-pointer shrink-0"
                        >
                            <Menu className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setMenuOpen((prev) => !prev)}
                            title={user.email}
                            className="w-9 h-9 rounded-full bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-sm font-semibold flex items-center justify-center transition cursor-pointer"
                        >
                            {getInitial(user.email)}
                        </button>

                        {menuOpen && (
                            <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl overflow-hidden bg-slate-900 border border-slate-700/80 shadow-2xl z-30">
                                <div className="px-4 py-4 bg-linear-to-r from-indigo-600 to-blue-600 flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-full bg-white/20 border-2 border-white/40 text-white text-base font-bold flex items-center justify-center shrink-0">
                                        {getInitial(user.email)}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-white truncate">
                                            {username}
                                        </p>
                                        <p className="text-xs text-indigo-100/90 truncate">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="py-1.5 divide-y divide-slate-800/80">
                                    <div className="py-1">
                                        <button
                                            type="button"
                                            onClick={handleChangePasswordClick}
                                            className="w-full px-4 py-2.5 flex items-center gap-3 text-sm text-slate-200 hover:bg-slate-800 transition cursor-pointer"
                                        >
                                            <KeyRound className="w-4 h-4 text-slate-400" />
                                            <span>Alterar senha</span>
                                        </button>
                                    </div>

                                    <div className="py-1">
                                        <button
                                            type="button"
                                            onClick={handleLogoutClick}
                                            className="w-full px-4 py-2.5 flex items-center justify-between text-sm text-slate-200 hover:bg-red-500/15 hover:text-red-300 transition cursor-pointer group"
                                        >
                                            <span className="flex items-center gap-3 font-medium">
                                                <LogOut className="w-4 h-4 text-slate-400 group-hover:text-red-400" />
                                                Sair
                                            </span>
                                            <span className="text-xs text-slate-500 group-hover:text-red-300/70 truncate max-w-30">
                                                @{username}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </header>

                <div className="px-4 sm:px-6 py-3 border-b border-slate-800/60 bg-[#0d1424] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                    <div className="flex items-center gap-2 text-slate-400">
                        <span className="text-indigo-400 font-medium">DevProfile Admin</span>
                        <span className="text-slate-600">/</span>
                        <span className="text-slate-200 font-medium">{currentItem.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-400 capitalize">
                        <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{getFormattedToday()}</span>
                    </div>
                </div>

                <main className="flex-1 overflow-y-auto p-4 sm:p-6">
                    <div className="max-w-6xl w-full space-y-6">
                        {children}
                    </div>
                </main>

                <footer className="h-11 px-4 sm:px-6 bg-[#111827] border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500 shrink-0">
                    <span>© {new Date().getFullYear()} DevProfile Admin</span>
                    <span className="hidden sm:inline">Painel de gerenciamento do portfólio</span>
                </footer>
            </div>
        </div>
    );
}