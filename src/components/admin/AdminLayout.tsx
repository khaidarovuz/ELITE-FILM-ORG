import React, { useState } from 'react';
import { 
  Film, 
  LayoutDashboard, 
  Film as FilmIcon, 
  PlusCircle, 
  Layers, 
  Settings, 
  LogOut, 
  Eye, 
  Menu, 
  X, 
  Shield, 
  Radio
} from 'lucide-react';
import { AdminTab } from '../../types';
import { getAdminEmail } from '../../lib/supabase';

interface AdminLayoutProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onLogout: () => void;
  onViewSite: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeTab,
  onSelectTab,
  onLogout,
  onViewSite,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const adminEmail = getAdminEmail();

  const navItems = [
    { id: 'dashboard' as AdminTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'movies' as AdminTab, label: 'Kinolar ro‘yxati', icon: FilmIcon },
    { id: 'add_movie' as AdminTab, label: 'Yangi kino qo‘shish', icon: PlusCircle },
    { id: 'genres' as AdminTab, label: 'Janrlar', icon: Layers },
    { id: 'settings' as AdminTab, label: 'Sozlamalar & SQL', icon: Settings },
  ];

  const handleTabClick = (tab: AdminTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col md:flex-row text-neutral-100">
      {/* Mobile Top bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-neutral-900 border-b border-neutral-800 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-neutral-950 font-black">
            <Film className="w-4 h-4" />
          </div>
          <span className="font-bold text-white text-sm">ELITE ADMIN</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onViewSite}
            className="p-2 rounded-lg bg-neutral-800 text-xs text-neutral-300 hover:text-white"
            title="Saytni ko‘rish"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg bg-neutral-800 text-neutral-300"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar (Desktop + Mobile Drawer) */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-neutral-900 border-r border-neutral-800 p-5 flex flex-col justify-between z-40 transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="space-y-6">
          {/* Brand header */}
          <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Shield className="w-5 h-5 text-neutral-950 stroke-[2.5]" />
              </div>
              <div>
                <h1 className="font-black tracking-wider text-white text-base">
                  ELITE<span className="text-amber-400">ADMIN</span>
                </h1>
                <p className="text-[10px] text-neutral-400 font-mono">v1.0 • Control Panel</p>
              </div>
            </div>
            {mobileOpen && (
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-white md:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                      : 'text-neutral-300 hover:text-white hover:bg-neutral-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-neutral-950' : 'text-neutral-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="space-y-4 pt-4 border-t border-neutral-800">
          {/* Current Admin Tag */}
          <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800/80 space-y-1">
            <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block">
              Tizim Admini
            </span>
            <p className="text-xs font-mono text-amber-400 truncate">{adminEmail}</p>
          </div>

          {/* Actions: View Site & Logout */}
          <div className="space-y-1.5">
            <button
              onClick={onViewSite}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
            >
              <Eye className="w-4 h-4 text-sky-400" />
              <span>Saytga qaytish</span>
            </button>

            <button
              onClick={onLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Chiqish</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 overflow-y-auto max-w-7xl">
        {children}
      </main>
    </div>
  );
};
