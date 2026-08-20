import React from 'react';
import { Film, Send, Radio, Shield } from 'lucide-react';
import { ViewMode } from '../types';

interface FooterProps {
  onNavigate: (view: ViewMode) => void;
  telegramBotUrl?: string;
  telegramChannelUrl?: string;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  telegramBotUrl = 'https://t.me/elitefilm_bot',
  telegramChannelUrl = 'https://t.me/elitefilm_uz',
}) => {
  return (
    <footer className="w-full bg-[#050505] border-t border-[#1a1a1a] pt-12 pb-8 text-[#888]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          {/* Col 1: Brand */}
          <div className="md:col-span-2 space-y-4">
            <div
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 cursor-pointer group w-fit select-none"
            >
              <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-black">
                <Film className="w-4 h-4 stroke-[2.5]" />
              </div>
              <span className="text-base font-black tracking-widest text-white uppercase">
                ELITE <span className="text-white/60">FILM</span>
              </span>
            </div>

            <p className="text-xs text-[#666] font-bold tracking-wider uppercase max-w-md leading-relaxed">
              ELITE FILM — sevimli filmlaringizni topish, kino kodini olish va Telegram botimiz orqali tomosha qilish uchun mo‘ljallangan rasmiy kino katalogi.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href={telegramBotUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full bg-[#0088cc] hover:bg-[#0077bb] text-white text-[10px] font-black tracking-widest uppercase transition-colors flex items-center gap-1.5"
              >
                <Send className="w-3 h-3 stroke-[2.5]" />
                <span>TELEGRAM BOT</span>
              </a>
              <a
                href={telegramChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full bg-white hover:bg-neutral-200 text-black text-[10px] font-black tracking-widest uppercase transition-colors flex items-center gap-1.5"
              >
                <Radio className="w-3 h-3 stroke-[2.5]" />
                <span>TELEGRAM KANAL</span>
              </a>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.25em]">
              Bo‘limlar
            </h4>
            <ul className="space-y-2 text-xs font-bold tracking-wider uppercase text-[#666]">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  BOSH SAHIFA
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('movies')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  KINOLAR KATALOGI
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('genres')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  JANRLAR
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('search')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  QIDIRUV
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Admin & Info */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.25em]">
              Boshqaruv
            </h4>
            <ul className="space-y-2 text-xs font-bold tracking-wider uppercase text-[#666]">
              <li>
                <button
                  onClick={() => onNavigate('admin')}
                  className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>ADMIN PANEL</span>
                </button>
              </li>
              <li className="text-[9px] font-bold text-[#555] pt-2 uppercase leading-relaxed tracking-wider">
                Saytda video fayllar saqlanmaydi. Barcha filmlar Telegram bot orqali taqdim etiladi.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-[#1a1a1a] flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] font-bold tracking-widest uppercase text-[#555]">
          <p>© {new Date().getFullYear()} ELITE FILM. BARCHA HUQUQLAR HIMOYALANGAN.</p>
          <p className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>SUPABASE REALTIME & POSTGRESQL</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
