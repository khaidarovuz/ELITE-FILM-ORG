import React from 'react';
import { Film, Sparkles, Flame, Layers, PlusCircle, Database, Calendar, Eye, ArrowUpRight, TrendingUp } from 'lucide-react';
import { Movie, Genre } from '../../types';
import { AdminTab } from '../../types';
import { formatMovieCode } from '../../lib/utils';

interface AdminDashboardProps {
  movies: Movie[];
  genres: Genre[];
  onNavigateTab: (tab: AdminTab) => void;
  onEditMovie: (movie: Movie) => void;
  onViewSite: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  movies,
  genres,
  onNavigateTab,
  onEditMovie,
  onViewSite,
}) => {
  // Calculate statistics
  const totalMovies = movies.length;
  
  // Today's movies (added in the last 24h)
  const todayMovies = movies.filter((m) => {
    const created = new Date(m.created_at).getTime();
    const oneDayAgo = Date.now() - 24 * 3600 * 1000;
    return created >= oneDayAgo;
  }).length;

  const newMovies = movies.filter((m) => m.is_new).length;
  const featuredMovies = movies.filter((m) => m.featured).length;
  const totalGenres = genres.length;

  const recentMovies = [...movies].slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Top Welcome & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-neutral-900/60 border border-neutral-800 p-6 rounded-3xl">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Xush kelibsiz, Admin! 🎬
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            ELITE FILM katalogi va Telegram boti boshqaruv markazi.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigateTab('add_movie')}
            className="px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-md shadow-amber-500/20 flex items-center gap-2 active:scale-95 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>YANGI KINO QO‘SHISH</span>
          </button>
          <button
            onClick={onViewSite}
            className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-neutral-800 hover:bg-neutral-700 text-white transition-colors flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Saytni ko‘rish</span>
          </button>
        </div>
      </div>

      {/* 5 Key Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {/* Total Movies */}
        <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900 border border-neutral-800/80 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              JAMI KINOLAR
            </span>
            <div className="w-8 h-8 rounded-xl bg-neutral-800 text-amber-400 flex items-center justify-center">
              <Film className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">{totalMovies}</div>
          <span className="text-[10px] text-neutral-500 block">Katalogdagi barcha filmlar</span>
        </div>

        {/* Today's Movies */}
        <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900 border border-neutral-800/80 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              BUGUN QO‘SHILGAN
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400">{todayMovies}</div>
          <span className="text-[10px] text-neutral-500 block">So‘nggi 24 soat ichida</span>
        </div>

        {/* New Movies */}
        <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900 border border-neutral-800/80 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              YANGI KINOLAR
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-950/60 border border-sky-800/50 text-sky-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-sky-400">{newMovies}</div>
          <span className="text-[10px] text-neutral-500 block">is_new = true statusida</span>
        </div>

        {/* Featured Movies */}
        <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900 border border-neutral-800/80 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              MASHHUR KINOLAR
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-950/60 border border-amber-800/50 text-amber-400 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-400">{featuredMovies}</div>
          <span className="text-[10px] text-neutral-500 block">featured = true statusida</span>
        </div>

        {/* Total Genres */}
        <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900 border border-neutral-800/80 space-y-2 relative overflow-hidden col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              JANRLAR SONI
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-950/60 border border-purple-800/50 text-purple-400 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-purple-400">{totalGenres}</div>
          <span className="text-[10px] text-neutral-500 block">Mavjud kino janrlari</span>
        </div>
      </div>

      {/* Recent Movies Table & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent movies table */}
        <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Film className="w-4 h-4 text-amber-400" />
              <span>Oxirgi qo‘shilgan filmlar</span>
            </h3>
            <button
              onClick={() => onNavigateTab('movies')}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              <span>Barchasini ko‘rish</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-neutral-400 border-b border-neutral-800 font-semibold">
                  <th className="pb-3 pl-1">Poster</th>
                  <th className="pb-3">Film nomi</th>
                  <th className="pb-3">Kodi</th>
                  <th className="pb-3">Janr</th>
                  <th className="pb-3">Reyting</th>
                  <th className="pb-3 text-right pr-1">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {recentMovies.map((movie) => (
                  <tr key={movie.id} className="hover:bg-neutral-800/40 transition-colors">
                    <td className="py-2.5 pl-1">
                      <img
                        src={movie.poster_url}
                        alt={movie.title}
                        referrerPolicy="no-referrer"
                        className="w-8 h-12 object-cover rounded-lg bg-neutral-800"
                      />
                    </td>
                    <td className="py-2.5 font-bold text-white max-w-[150px] truncate">
                      {movie.title}
                    </td>
                    <td className="py-2.5 font-mono text-amber-400 font-bold">
                      {formatMovieCode(movie.code)}
                    </td>
                    <td className="py-2.5 text-neutral-400 max-w-[120px] truncate">
                      {movie.genre}
                    </td>
                    <td className="py-2.5 font-semibold text-neutral-200">
                      ⭐ {movie.rating}
                    </td>
                    <td className="py-2.5 text-right pr-1">
                      <button
                        onClick={() => onEditMovie(movie)}
                        className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-medium"
                      >
                        Tahrirlash
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Management Box */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-400" />
              <span>Boshqaruv vositalari</span>
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Kino katalogini kengaytiring, yangi janrlar yarating va Supabase PostgreSQL sozlamalarini tekshiring.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => onNavigateTab('add_movie')}
              className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-neutral-950 flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-500/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>YANGI FILM QO‘SHISH</span>
            </button>

            <button
              onClick={() => onNavigateTab('genres')}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-200 flex items-center justify-center gap-2 transition-colors"
            >
              <Layers className="w-4 h-4" />
              <span>JANRLARNI BOSHQARISH</span>
            </button>

            <button
              onClick={() => onNavigateTab('settings')}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 flex items-center justify-center gap-2 transition-colors"
            >
              <Database className="w-4 h-4 text-amber-400" />
              <span>SUPABASE VA SQL SOZLAMALARI</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
