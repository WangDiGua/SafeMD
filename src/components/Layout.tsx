import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  HardDrive,
  Github,
  Settings,
  Download,
  LayoutTemplate,
  Library,
  LayoutPanelLeft,
} from "lucide-react";
import { cn } from "../lib/utils";
import { useAppStore } from "../lib/store";
import BackToTop from "./BackToTop";

export default function Layout() {
  const location = useLocation();
  const { settings } = useAppStore();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const isDark = 
      settings.theme === 'dark' || 
      (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  const navItems = [
    { name: "首页", path: "/", icon: null },
    {
      name: "工作台",
      path: "/workspace",
      icon: <LayoutPanelLeft className="w-4 h-4 mr-2" />,
    },
    {
      name: "模板",
      path: "/templates",
      icon: <LayoutTemplate className="w-4 h-4 mr-2" />,
    },
    {
      name: "知识库",
      path: "/knowledge",
      icon: <Library className="w-4 h-4 mr-2" />,
    },
    {
      name: "导出中心",
      path: "/export",
      icon: <Download className="w-4 h-4 mr-2" />,
    },
    {
      name: "设置",
      path: "/settings",
      icon: <Settings className="w-4 h-4 mr-2" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col pt-14 bg-nt-bg text-nt-text select-none" onContextMenu={(e) => e.preventDefault()}>
      <header className="fixed top-0 left-0 w-full h-14 bg-white/50 dark:bg-nt-bg/50 backdrop-blur-md border-b border-nt-border flex items-center justify-between px-8 z-50">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 bg-nt-primary rounded-lg flex items-center justify-center">
              <HardDrive className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">SafeMD</span>
          </Link>

          <nav className="flex items-center gap-6 text-sm font-medium text-nt-text-muted h-full">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "h-14 flex items-center border-b-2 transition-colors",
                  location.pathname === item.path
                    ? "text-nt-text border-nt-primary"
                    : "border-transparent hover:text-nt-text",
                )}
              >
                {item.icon}
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="p-2 hover:bg-nt-border rounded-full cursor-pointer transition-colors text-nt-text-muted"
          >
            <Github className="w-5 h-5" />
          </a>
        </div>
      </header>

      <main className="flex-1 flex flex-col relative w-full h-full">
        <Outlet />
      </main>
      
      <BackToTop />
    </div>
  );
}
