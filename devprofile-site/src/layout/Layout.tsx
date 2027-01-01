import { Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import ActivityBar from '../components/ActivityBar';
import Sidebar from '../components/Sidebar';
import StatusBar from '../components/StatusBar';
import { X } from 'lucide-react';
import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { EditorTab, fixedTabs, resolveTabFromPath } from '../utils/editorTabs';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [lineCount, setLineCount] = useState(0);

  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [openTabs, setOpenTabs] = useState<EditorTab[]>([fixedTabs[0]]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const currentTab = resolveTabFromPath(location.pathname);
    if (!currentTab) {
      return;
    }

    setOpenTabs((prev) => {
      if (prev.find((tab) => tab.path === currentTab.path)) {
        return prev;
      }

      return [...prev, currentTab];
    });
  }, [location.pathname]);

  useEffect(() => {
    const updateLineCount = () => {
      if (contentRef.current && scrollContainerRef.current) {
        const contentHeight = contentRef.current.scrollHeight;
        const containerHeight = scrollContainerRef.current.clientHeight;
        const lineHeight = 24;

        const minLines = Math.ceil(containerHeight / lineHeight);
        const contentLines = Math.ceil(contentHeight / lineHeight);

        setLineCount(Math.max(minLines, contentLines) - 2);
      }
    };

    updateLineCount();

    const timeoutId = setTimeout(updateLineCount, 0);

    const resizeObserver = new ResizeObserver(updateLineCount);
    if (contentRef.current) {
      resizeObserver.observe(contentRef.current);
    }
    if (scrollContainerRef.current) {
      resizeObserver.observe(scrollContainerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
      clearTimeout(timeoutId);
    };
  }, [location.pathname]);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const closeTab = (e: React.MouseEvent, tabPath: string) => {
    e.preventDefault();
    e.stopPropagation();

    const newTabs = openTabs.filter((tab) => tab.path !== tabPath);
    setOpenTabs(newTabs);

    if (location.pathname === tabPath) {
      if (newTabs.length > 0) {
        navigate(newTabs[newTabs.length - 1].path);
      } else {
        navigate('/');
        if (!newTabs.find((tab) => tab.path === '/')) {
          setOpenTabs([fixedTabs[0]]);
        }
      }
    }
  };

  const currentTab =
      openTabs.find((tab) => tab.path === location.pathname) ||
      resolveTabFromPath(location.pathname) ||
      fixedTabs[0];

  return (
      <div className="flex flex-col h-dvh w-full bg-vscode-bg text-vscode-text overflow-hidden">
        <div className="flex flex-1 min-h-0 overflow-hidden relative">
          <ActivityBar onToggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />

          {isSidebarOpen && (
              <div
                  className="fixed inset-0 z-30 bg-black/40 md:hidden"
                  onClick={() => setIsSidebarOpen(false)}
              />
          )}

          <div
              className={clsx(
                  'bg-vscode-sidebar border-r border-black/20 transition-all duration-300 ease-in-out z-40 flex-shrink-0',
                  'absolute md:relative left-12 md:left-0 h-full',
                  isSidebarOpen
                      ? 'w-64 translate-x-0'
                      : 'w-0 -translate-x-full md:translate-x-0 md:w-0 overflow-hidden border-none'
              )}
          >
            <div className="w-64 h-full overflow-hidden">
              <Sidebar
                  onNavigate={() => {
                    if (window.innerWidth < 768) setIsSidebarOpen(false);
                  }}
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col bg-vscode-bg overflow-hidden min-w-0 min-h-0">
            <div className="flex shrink-0 bg-vscode-tab-inactive h-9 text-sm overflow-x-auto scrollbar-hide">
              {openTabs.map((tab) => (
                  <Link
                      key={tab.path}
                      to={tab.path}
                      className={clsx(
                          'flex items-center px-3 min-w-[110px] sm:min-w-[120px] justify-between cursor-pointer group border-r border-black/20 no-underline transition-colors shrink-0',
                          location.pathname === tab.path
                              ? 'bg-vscode-bg border-t-2 border-vscode-keyword text-white'
                              : 'bg-vscode-tab-inactive text-gray-500 hover:bg-vscode-bg/50'
                      )}
                  >
                    <span className="mr-2 truncate">{tab.name}</span>
                    <X
                        className="w-4 h-4 p-0.5 rounded-md hover:bg-gray-700 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0"
                        onClick={(e) => closeTab(e, tab.path)}
                    />
                  </Link>
              ))}
            </div>

            <div className="h-6 shrink-0 hidden md:flex items-center px-4 text-xs text-gray-500 bg-vscode-bg border-b border-black/10">
              src &gt; pages &gt; {currentTab.name}
            </div>

            <div
                className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-0 relative"
                id="scroll-container"
                ref={scrollContainerRef}
            >
              <div className="absolute left-0 top-0 min-h-full w-12 border-r border-gray-800 bg-vscode-bg text-right pr-3 pt-4 text-gray-600 select-none font-mono text-sm leading-6 z-0 hidden md:block">
                {Array.from({ length: Math.max(0, lineCount) }).map((_, i) => (
                    <div key={i}>{i + 1}</div>
                ))}
              </div>

              <div
                  ref={contentRef}
                  className="md:pl-16 pt-4 px-4 md:pr-8 pb-10 font-mono text-sm leading-6 z-10 relative"
              >
                <Outlet />
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0">
          <StatusBar />
        </div>
      </div>
  );
};

export default Layout;