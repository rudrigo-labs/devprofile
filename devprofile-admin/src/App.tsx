import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { getMe, logout } from './services/authService';
import { AdminLayout, type AdminSection } from './components/AdminLayout';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { LoginPage } from './pages/LoginPage';
import { UsersPage } from './pages/UsersPage';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SkillsPage } from './pages/SkillsPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { ContactsPage } from './pages/ContactsPage';
import type { User } from './types/api';

export function App() {
    const [user, setUser] = useState<User | null>(null);
    const [checkingSession, setCheckingSession] = useState(true);
    const [activeSection, setActiveSection] = useState<AdminSection>('home');
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);

    useEffect(() => {
        async function checkSession() {
            try {
                const res = await getMe();
                if (res.authenticated && res.user) {
                    setUser(res.user);
                } else {
                    setUser(null);
                }
            } catch {
                setUser(null);
            } finally {
                setCheckingSession(false);
            }
        }

        checkSession();
    }, []);

    async function handleLogout() {
        try {
            await logout();
        } finally {
            setPasswordModalOpen(false);
            setUser(null);
            setActiveSection('home');
        }
    }

    if (checkingSession) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0b1120] text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin mr-2 text-indigo-400" />
                Verificando sessão...
            </div>
        );
    }

    if (!user) {
        return <LoginPage onSuccess={(loggedUser) => setUser(loggedUser)} />;
    }

    return (
        <>
            <AdminLayout
                user={user}
                activeSection={activeSection}
                onSelectSection={setActiveSection}
                onLogout={handleLogout}
                onChangePassword={() => setPasswordModalOpen(true)}
            >
                {activeSection === 'home' && <HomePage />}
                {activeSection === 'users' && <UsersPage />}
                {activeSection === 'projects' && <ProjectsPage />}
                {activeSection === 'skills' && <SkillsPage />}
                {activeSection === 'documents' && <DocumentsPage />}
                {activeSection === 'contact' && <ContactsPage />}
            </AdminLayout>

            {passwordModalOpen && (
                <ChangePasswordModal
                    user={user}
                    onClose={() => setPasswordModalOpen(false)}
                />
            )}
        </>
    );
}

export default App;