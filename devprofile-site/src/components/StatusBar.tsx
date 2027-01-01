import { GitBranch, Bell } from 'lucide-react';

const StatusBar = () => {
  return (
      <footer className="min-h-6 shrink-0 bg-vscode-status-bar text-white text-xs flex items-center justify-between px-3 py-0.5 select-none overflow-hidden">
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="flex items-center gap-1 hover:bg-white/20 px-1 cursor-pointer rounded-sm">
            <GitBranch className="w-3 h-3 shrink-0" />
            <span>main</span>
          </div>
          <div className="flex items-center gap-1 hover:bg-white/20 px-1 cursor-pointer rounded-sm">
            <div className="w-3 h-3 rounded-full border border-white flex items-center justify-center text-[8px]">
              x
            </div>
            <span>0</span>
            <div className="w-3 h-3 rounded-full border border-white flex items-center justify-center text-[8px]">
              !
            </div>
            <span>0</span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="hover:bg-white/20 px-1 cursor-pointer rounded-sm">UTF-8</div>
          <div className="hidden sm:block hover:bg-white/20 px-1 cursor-pointer rounded-sm">
            TypeScript React
          </div>
          <div className="hidden sm:block hover:bg-white/20 px-1 cursor-pointer rounded-sm">
            Prettier
          </div>
          <Bell className="w-3 h-3 hover:bg-white/20 cursor-pointer rounded-sm shrink-0" />
        </div>
      </footer>
  );
};

export default StatusBar;