import React, { useState } from 'react';
import { Film, Search, Send, Shield, Menu, X, Radio } from 'lucide-react';
import { ViewMode } from '../types';

interface NavbarProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  onOpenSearch: () => void;
  telegramBotUrl?: string;
  telegramChannelUrl?: string;
  isRealtimeActive?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenSearch,
  telegramBotUrl = 'https://t.me/elitefilm_bot',
  telegramChannelUrl = 'https://t.me/elitefilm_uz',
  isRealtimeActive = true,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: ViewMode) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#050505]/85 backdrop-blur-md border-b border-[#1a1a1a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* Brand Logo */}
          <div
            onClick={() => handleNav('home')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center font-black group-hover:scale-105 transition-transform duration-200 shadow-sm">
              <Film className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-base sm:text-lg font-black tracking-widest text-white uppercase leading-none">
                ELITE <span className="text-white/60">FILM</span>
              </h1>
              <span className="text-[9px] font-bold tracking-[0.2em] text-[#666] uppercase mt-1">
                Kino Bot Klubi
              </span>
            </div>
          </div>

          {/* Desktop Navigation with bold uppercase tracking */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold tracking-widest uppercase">
            <button
              onClick={() => handleNav('home')}
              className={`transition-all py-1 cursor-pointer ${
                currentView === 'home'
                  ? 'text-white border-b-2 border-white opacity-100'
                  : 'text-[#888] hover:text-white opacity-70 hover:opacity-100'
              }`}
            >
              HOME
            </button>
            <button
              onClick={() => handleNav('movies')}
              className={`transition-all py-1 cursor-pointer ${
                currentView === 'movies'
                  ? 'text-white border-b-2 border-white opacity-100'
                  : 'text-[#888] hover:text-white opacity-70 hover:opacity-100'
              }`}
            >
              KINOLAR
            </button>
            <button
              onClick={() => handleNav('genres')}
              className={`transition-all py-1 cursor-pointer ${
                currentView === 'genres'
                  ? 'text-white border-b-2 border-white opacity-100'
                  : 'text-[#888] hover:text-white opacity-70 hover:opacity-100'
              }`}
            >
              JANRLAR
            </button>
            <button
              onClick={() => {
                handleNav('search');
                onOpenSearch();
              }}
              className={`flex items-center gap-1.5 transition-all py-1 cursor-pointer ${
                currentView === 'search'
                  ? 'text-white border-b-2 border-white opacity-100'
                  : 'text-[#888] hover:text-white opacity-70 hover:opacity-100'
              }`}
            >
              <Search className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>QIDIRUV</span>
            </button>
          </nav>

          {/* Action CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Real-time indicator */}
            {isRealtimeActive && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111] border border-[#222] text-[10px] font-bold tracking-wider text-[#888] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Live</span>
              </div>
            )}

            {/* Telegram Bot Button */}
            <a
              href={telegramBotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#0088cc] hover:bg-[#0077bb] text-white px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
            >
              <Send className="w-3 h-3 stroke-[2.5]" />
              <span>BOT</span>
            </a>

            {/* Telegram Channel Button */}
            <a
              href={telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white hover:bg-neutral-200 text-black px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase flex items-center gap-1.5 transition-all active:scale-95"
            >
              <Radio className="w-3 h-3 stroke-[2.5]" />
              <span>KANAL</span>
            </a>

            {/* Admin link */}
            <button
              onClick={() => handleNav('admin')}
              title="Admin Panel"
              className={`p-2 rounded-full text-[#666] hover:text-white hover:bg-[#111] border border-transparent hover:border-[#222] transition-colors ${
                currentView === 'admin' ? 'text-white bg-[#111] border-[#222]' : ''
              }`}
            >
              <Shield className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu & Search triggers */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => {
                handleNav('search');
                onOpenSearch();
              }}
              className="p-2.5 rounded-full bg-[#111] border border-[#222] text-[#aaa] hover:text-white active:scale-95 transition-all"
              aria-label="Qidiruv"
            >
              <Search className="w-4 h-4" />
            </button>

            <a
              href={telegramBotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-full bg-[#0088cc] text-white active:scale-95 transition-all shadow-sm"
              aria-label="Telegram Bot"
            >
              <Send className="w-4 h-4" />
            </a>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-full bg-[#111] border border-[#222] text-[#aaa] hover:text-white active:scale-95 transition-all"
              aria-label="Menyu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#050505] border-b border-[#1a1a1a] px-4 pt-3 pb-6 space-y-4 animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col gap-2 text-xs font-bold tracking-widest uppercase">
            <button
              onClick={() => handleNav('home')}
              className={`text-left px-4 py-3 rounded-xl transition-colors ${
                currentView === 'home' ? 'bg-white text-black font-black' : 'text-[#888] hover:bg-[#111] hover:text-white'
              }`}
            >
              HOME
            </button>
            <button
              onClick={() => handleNav('movies')}
              className={`text-left px-4 py-3 rounded-xl transition-colors ${
                currentView === 'movies' ? 'bg-white text-black font-black' : 'text-[#888] hover:bg-[#111] hover:text-white'
              }`}
            >
              KINOLAR
            </button>
            <button
              onClick={() => handleNav('genres')}
              className={`text-left px-4 py-3 rounded-xl transition-colors ${
                currentView === 'genres' ? 'bg-white text-black font-black' : 'text-[#888] hover:bg-[#111] hover:text-white'
              }`}
            >
              JANRLAR
            </button>
            <button
              onClick={() => {
                handleNav('search');
                onOpenSearch();
              }}
              className={`text-left px-4 py-3 rounded-xl transition-colors ${
                currentView === 'search' ? 'bg-white text-black font-black' : 'text-[#888] hover:bg-[#111] hover:text-white'
              }`}
            >
              QIDIRUV
            </button>
            <button
              onClick={() => handleNav('admin')}
              className={`text-left px-4 py-3 rounded-xl transition-colors ${
                currentView === 'admin' ? 'bg-white text-black font-black' : 'text-[#888] hover:bg-[#111] hover:text-white'
              }`}
            >
              ADMIN PANEL
            </button>
          </nav>

          <div className="pt-3 border-t border-[#1a1a1a] flex flex-col gap-2.5">
            <a
              href={telegramBotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#0088cc] hover:bg-[#0077bb] text-white py-3 rounded-full text-xs font-black tracking-widest uppercase flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>TELEGRAM BOTGA O‘TISH</span>
            </a>
            <a
              href={telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-white hover:bg-neutral-200 text-black py-3 rounded-full text-xs font-black tracking-widest uppercase flex items-center justify-center gap-2"
            >
              <Radio className="w-4 h-4" />
              <span>TELEGRAM KANAL</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
