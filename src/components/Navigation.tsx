import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Home, Moon, Sun, Trophy } from 'lucide-react';

interface NavigationProps {
  darkMode: boolean;
  onToggleDark: () => void;
}

export function Navigation({ darkMode, onToggleDark }: NavigationProps) {
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-orange-400 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <span className="text-white font-bold text-lg leading-none">汉</span>
          </div>
          <div className="hidden sm:block">
            <div className="font-bold text-gray-900 dark:text-white text-base leading-tight">HSK Study</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 leading-tight">汉语学习工具</div>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          <NavLink to="/" active={location.pathname === '/'} icon={<Home size={16} />} label="Home" />
          <NavLink to="/levels" active={isActive('/levels')} icon={<BookOpen size={16} />} label="Levels" />
          <NavLink to="/progress" active={isActive('/progress')} icon={<Trophy size={16} />} label="Progress" />

          <button
            onClick={onToggleDark}
            className="ml-2 p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Toggle dark mode"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ to, active, icon, label }: { to: string; active: boolean; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
        active
          ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
