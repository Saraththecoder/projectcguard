import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ScanSearch, History, FileText } from 'lucide-react';
import { Logo } from './Logo';
import { cn } from '../lib/utils';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Scan Message', path: '/scan', icon: ScanSearch },
  { name: 'History', path: '/history', icon: History },
  { name: 'Reports', path: '/reports', icon: FileText },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <div className="w-64 bg-[#1A3673] min-h-screen text-white flex flex-col">
      <div className="p-6">
        <Logo className="scale-75 origin-left" />
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-8">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium",
                isActive 
                  ? "bg-[#4361EE] text-white" 
                  : "text-blue-100 hover:bg-white/10"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
