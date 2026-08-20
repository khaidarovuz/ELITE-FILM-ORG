import React, { useState, useEffect } from 'react';
import { Movie } from '../types';
import { 
  X, 
  Copy, 
  Check, 
  Star, 
  Send, 
  Radio, 
  Clock, 
  Globe2, 
  Calendar, 
  Sparkles, 
  Flame, 
  Share2,
  Crown
} from 'lucide-react';
import { formatMovieCode } from '../lib/utils';
import confetti from 'canvas-confetti';

interface MovieDetailModalProps {
  movie: Movie | null;
  onClose: () => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  telegramBotDefaultUrl?: string;
  telegramChannelDefaultUrl?: string;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  movie,
  onClose,
  onShowToast,
  telegramBotDefaultUrl = 'https://t.me/elitefilm_bot',
  telegramChannelDefaultUrl = 'https://t.me/elitefilm_uz',
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!movie) return null;

  const movieCodeFormatted = formatMovieCode(movie.code);
  const botUrl = movie.telegram_bot_url || `${telegramBotDefaultUrl}?start=${movie.code}`;
  const channelUrl = movie.telegram_channel_url || telegramChannelDefaultUrl;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(movie.code);
      setCopied(true);
      onShowToast(`Kino kodi nusxalandi: ${movieCodeFormatted}`, 'success');
      
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#ffffff', '#888888', '#0088cc'],
      });

      setTimeout(() => setCopied(false), 2500);
    } catch {
      onShowToast('Kodni nusxalashda xatolik yuz berdi', 'error');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${movie.title} | ELITE FILM`,
          text: `${movie.title} filmi kino kodi: ${movie.code}. Telegram bot orqali tomosha qiling!`,
          url: window.location.href,
        });
      } catch {
        // ignore share cancellation
      }
    } else {
      handleCopyCode();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      {/* Backdrop click to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative w-full max-w-3xl bg-[#0e0e0e] border-t sm:border border-[#222] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden z-10 max-h-[94vh] sm:max-h-[92vh] flex flex-col">
        {/* Mobile Pull Bar Indicator */}
        <div className="w-12 h-1.5 bg-[#333] rounded-full mx-auto mt-3 sm:hidden" />

        {/* Top Floating Controls */}
        <div className="absolute top-3.5 right-4 z-20 flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2.5 rounded-full bg-[#161616]/90 hover:bg-[#222] text-[#aaa] hover:text-white backdrop-blur-md border border-[#262626] transition-all active:scale-95 cursor-pointer"
            title="Ulashish"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-[#161616]/90 hover:bg-[#222] text-[#aaa] hover:text-white backdrop-blur-md border border-[#262626] transition-all active:scale-95 cursor-pointer"
            title="Yopish (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
            {/* Left: Poster */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="relative w-full max-w-[260px] md:max-w-none aspect-[4/5] rounded-2xl overflow-hidden border border-[#222] shadow-2xl bg-[#111]">
                <img
                  src={movie.poster_url || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=800&auto=format&fit=crop'}
                  alt={movie.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Rating Badge */}
                <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-xs font-black text-[#ffcc00] italic shadow-lg">
                  <Star className="w-3.5 h-3.5 fill-[#ffcc00] text-[#ffcc00]" />
                  <span>{movie.rating ? Number(movie.rating).toFixed(1) : '—'}</span>
                  <span className="text-[9px] text-[#888] font-normal not-italic">/ 10</span>
                </div>
              </div>
            </div>

            {/* Right: Detailed Metadata */}
            <div className="md:col-span-7 space-y-5">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2">
                {movie.tier === 'premium' ? (
                  <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-black text-[9px] tracking-widest uppercase flex items-center gap-1 shadow-md border border-amber-300/40">
                    <Crown className="w-3 h-3 fill-black" />
                    PREMIUM FILM
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-neutral-800 text-neutral-300 font-bold text-[9px] tracking-widest uppercase">
                    STANDARD
                  </span>
                )}
                <span className="px-3 py-1 rounded-full bg-[#161616] border border-[#222] text-[#aaa] font-bold text-[10px] tracking-widest uppercase">
                  {movie.genre}
                </span>
                {movie.is_new && (
                  <span className="px-3 py-1 rounded-full bg-white text-black font-black text-[9px] tracking-widest uppercase flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" />
                    YANGI
                  </span>
                )}
                {movie.featured && (
                  <span className="px-3 py-1 rounded-full bg-amber-400 text-black font-black text-[9px] tracking-widest uppercase flex items-center gap-1">
                    <Flame className="w-2.5 h-2.5" />
                    TOP
                  </span>
                )}
              </div>

              {/* Title */}
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase italic leading-tight">
                  {movie.title}
                </h2>
                <p className="text-[10px] font-bold tracking-widest uppercase text-[#666] mt-1">
                  ELITE FILM Web Katalogi
                </p>
              </div>

              {/* Movie Code Highlight Box */}
              <div className="p-4 rounded-2xl bg-[#111] border border-[#222] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-inner">
                <div>
                  <span className="text-[9px] font-black text-[#666] uppercase tracking-[0.2em] block">
                    KINO KODI
                  </span>
                  <div className="text-2xl font-black text-white tracking-tight flex items-center gap-1 mt-0.5">
                    <span className="text-[#888]">#</span>
                    <span>{movie.code}</span>
                  </div>
                </div>

                <button
                  onClick={handleCopyCode}
                  className={`px-5 py-2.5 rounded-full font-black text-xs tracking-widest uppercase flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
                    copied
                      ? 'bg-emerald-400 text-black'
                      : 'bg-white hover:bg-neutral-200 text-black shadow-md'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>NUSXALANDI!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>KODNI NUSXALASH</span>
                    </>
                  )}
                </button>
              </div>

              {/* Specs Pills */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="p-2.5 rounded-xl bg-[#111] border border-[#222] flex flex-col">
                  <span className="text-[9px] font-bold text-[#666] uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#888]" />
                    YILI
                  </span>
                  <span className="text-xs font-black text-white mt-0.5">{movie.year}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#111] border border-[#222] flex flex-col">
                  <span className="text-[9px] font-bold text-[#666] uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#888]" />
                    VAQTI
                  </span>
                  <span className="text-xs font-black text-white mt-0.5 truncate">{movie.duration || 'Noma\'lum'}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#111] border border-[#222] flex flex-col">
                  <span className="text-[9px] font-bold text-[#666] uppercase tracking-wider flex items-center gap-1">
                    <Globe2 className="w-3 h-3 text-[#888]" />
                    DAVLAT
                  </span>
                  <span className="text-xs font-black text-white mt-0.5 truncate">{movie.country || 'Xalqaro'}</span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5 pt-1">
                <h3 className="text-[10px] font-black text-[#888] uppercase tracking-[0.2em]">
                  Film tavsifi
                </h3>
                <p className="text-xs text-[#aaa] leading-relaxed max-h-32 overflow-y-auto pr-1">
                  {movie.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[#1a1a1a] flex flex-col sm:flex-row gap-3">
                <a
                  href={botUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-4 rounded-full font-black text-xs tracking-widest uppercase bg-[#0088cc] hover:bg-[#0077bb] text-white flex items-center justify-center gap-2 active:scale-98 transition-all text-center shadow-md shadow-[#0088cc]/20"
                >
                  <Send className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>BOTDA TOMOSHA QILISH</span>
                </a>

                <a
                  href={channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-5 rounded-full font-black text-xs tracking-widest uppercase bg-white hover:bg-neutral-200 text-black flex items-center justify-center gap-2 transition-colors text-center"
                >
                  <Radio className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>KANAL</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
