import React from 'react';
import { Film, Send, Radio, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onBrowseMovies: () => void;
  telegramBotUrl?: string;
  telegramChannelUrl?: string;
  totalMoviesCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBrowseMovies,
  telegramBotUrl = 'https://t.me/elitefilm_bot',
  telegramChannelUrl = 'https://t.me/elitefilm_uz',
  totalMoviesCount,
}) => {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-16 md:pb-24 border-b border-[#1a1a1a] bg-[#050505]">
      {/* Background subtle atmospheric lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none opacity-10">
        <div className="absolute -top-32 left-1/3 w-96 h-96 bg-white/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          {/* Tag badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111] border border-[#222] text-[10px] sm:text-xs font-black tracking-widest text-[#888] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            <span>Telegram Bot Web Katalogi</span>
            <span className="opacity-30">•</span>
            <span className="text-white">{totalMoviesCount}+ Film</span>
          </div>

          {/* Massive Display Title */}
          <div className="space-y-3">
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-black leading-[0.95] tracking-tighter text-white uppercase italic">
              Elite{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white/60 to-white/20">
                Film.
              </span>
            </h1>

            {/* Subtitle with tracking */}
            <p className="text-xs sm:text-sm font-bold tracking-[0.2em] text-[#888] uppercase max-w-xl mx-auto leading-relaxed pt-1">
              Sevimli filmlaringizni toping va Telegram botimiz orqali tomosha qiling.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={onBrowseMovies}
              className="bg-white hover:bg-neutral-200 text-black px-7 py-3.5 rounded-full text-xs font-black tracking-widest uppercase flex items-center gap-2.5 transition-all active:scale-95 shadow-lg shadow-white/10"
            >
              <Film className="w-4 h-4 stroke-[2.5]" />
              <span>KINOLARNI KO‘RISH</span>
            </button>

            <a
              href={telegramBotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#0088cc] hover:bg-[#0077bb] text-white px-6 py-3.5 rounded-full text-xs font-black tracking-widest uppercase flex items-center gap-2.5 transition-all active:scale-95 shadow-md shadow-[#0088cc]/20"
            >
              <Send className="w-4 h-4 stroke-[2.5]" />
              <span>TELEGRAM BOT</span>
            </a>

            <a
              href={telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#111] hover:bg-[#1a1a1a] text-white border border-[#222] hover:border-[#333] px-6 py-3.5 rounded-full text-xs font-black tracking-widest uppercase flex items-center gap-2.5 transition-all"
            >
              <Radio className="w-4 h-4 stroke-[2.5]" />
              <span>KANAL</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
