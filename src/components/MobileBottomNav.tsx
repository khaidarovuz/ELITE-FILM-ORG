import React from 'react';
import { Home, Film, Layers, Search, Shield } from 'lucide-react';
import { ViewMode } from '../types';

interface MobileBottomNavProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  onOpenSearch: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onNavigate,
  onOpenSearch,
}) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#080808]/95 backdrop-blur-xl border-t border-[#1e1e1e] px-2 py-1.5 safe-area-pb shadow-2xl">
      <div className="grid grid-cols-5 items-center justify-around max-w-md mx-auto">
        {/* Home */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all active:scale-95 ${
            currentView === 'home'
              ? 'text-white'
              : 'text-[#666] hover:text-[#aaa]'
          }`}
        >
          <div className={`p-1 rounded-lg ${currentView === 'home' ? 'bg-white/10' : ''}`}>
            <Home className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">Asosiy</span>
        </button>

        {/* Movies */}
        <button
          type="button"
          onClick={() => onNavigate('movies')}
          className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all active:scale-95 ${
            currentView === 'movies'
              ? 'text-white'
              : 'text-[#666] hover:text-[#aaa]'
          }`}
        >
          <div className={`p-1 rounded-lg ${currentView === 'movies' ? 'bg-white/10' : ''}`}>
            <Film className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">Kinolar</span>
        </button>

        {/* Search */}
        <button
          type="button"
          onClick={() => {
            onNavigate('search');
            onOpenSearch();
          }}
          className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all active:scale-95 ${
            currentView === 'search'
              ? 'text-white'
              : 'text-[#666] hover:text-[#aaa]'
          }`}
        >
          <div className={`p-1 rounded-lg ${currentView === 'search' ? 'bg-white/10' : ''}`}>
            <Search className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">Qidiruv</span>
        </button>

        {/* Genres */}
        <button
          type="button"
          onClick={() => onNavigate('genres')}
          className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all active:scale-95 ${
            currentView === 'genres'
              ? 'text-white'
              : 'text-[#666] hover:text-[#aaa]'
          }`}
        >
          <div className={`p-1 rounded-lg ${currentView === 'genres' ? 'bg-white/10' : ''}`}>
            <Layers className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">Janrlar</span>
        </button>

        {/* Admin */}
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all active:scale-95 ${
            currentView === 'admin'
              ? 'text-white'
              : 'text-[#666] hover:text-[#aaa]'
          }`}
        >
          <div className={`p-1 rounded-lg ${currentView === 'admin' ? 'bg-white/10' : ''}`}>
            <Shield className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">Admin</span>
        </button>
      </div>
    </div>
  );
};
