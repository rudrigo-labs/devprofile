import { Files } from 'lucide-react';
import clsx from 'clsx';

interface ActivityBarProps {
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
}

const ActivityBar = ({ onToggleSidebar, isSidebarOpen }: ActivityBarProps) => {
  return (
    <div className="w-12 min-w-[3rem] bg-vscode-activity-bar flex flex-col items-center py-4 justify-between h-full border-r border-black/20 z-50">
      <div className="flex flex-col gap-6">
        <div 
          title="Explorer (Toggle Menu)" 
          className="cursor-pointer"
          onClick={onToggleSidebar}
        >
          <Files 
            className={clsx(
              "w-6 h-6 transition-colors hover:text-white", 
              isSidebarOpen ? "text-white" : "text-gray-500"
            )} 
          />
        </div>
      </div>
    </div>
  );
};

export default ActivityBar;
