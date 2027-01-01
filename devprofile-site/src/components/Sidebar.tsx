import { FileCode } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { fixedTabs } from '../utils/editorTabs';

interface SidebarProps {
  onNavigate?: () => void;
}

const Sidebar = ({ onNavigate }: SidebarProps) => {
  const location = useLocation();
  const files = fixedTabs;

  const isFileActive = (path: string) => {
    if (path === '/') {
      return location.pathname === path;
    }

    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
      <div className="w-64 bg-vscode-sidebar flex flex-col h-full border-r border-black/20 text-sm">
        <div className="px-4 py-2 text-gray-400 text-xs font-bold tracking-wide uppercase">Explorer</div>

        <div className="flex flex-col">
          <div className="flex flex-col mt-1">
            {files.map((file) => (
                <Link
                    key={file.path}
                    to={file.path}
                    onClick={onNavigate}
                    className={clsx(
                        'flex items-center px-4 py-1 hover:bg-vscode-tab-inactive cursor-pointer gap-2',
                        isFileActive(file.path) && 'bg-vscode-tab-inactive text-white'
                    )}
                >
                  <FileCode className="w-4 h-4 text-blue-400" />
                  <span>{file.name}</span>
                </Link>
            ))}
          </div>
        </div>
      </div>
  );
};

export default Sidebar;