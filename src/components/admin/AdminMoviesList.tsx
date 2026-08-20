import React, { useState, useMemo } from 'react';
import { 
  PlusCircle, 
  Search, 
  Edit3, 
  Trash2, 
  Star, 
  Hash, 
  Sparkles, 
  Flame, 
  SlidersHorizontal,
  ArrowUpDown,
  ExternalLink,
  Crown
} from 'lucide-react';
import { Movie, Genre } from '../../types';
import { formatMovieCode } from '../../lib/utils';

interface AdminMoviesListProps {
  movies: Movie[];
  genres: Genre[];
  onAddNewMovie: () => void;
  onEditMovie: (movie: Movie) => void;
  onDeleteMovie: (movie: Movie) => void;
  onToggleNew: (movie: Movie) => void;
  onToggleFeatured: (movie: Movie) => void;
}

export const AdminMoviesList: React.FC<AdminMoviesListProps> = ({
  movies,
  genres,
  onAddNewMovie,
  onEditMovie,
  onDeleteMovie,
  onToggleNew,
  onToggleFeatured,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [sortBy, setSortBy] = useState<'created_at' | 'rating' | 'year' | 'code'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredMovies = useMemo(() => {
    let result = [...movies];

    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase().replace('#', '').trim();
      result = result.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.code.toLowerCase().includes(q) ||
          m.genre.toLowerCase().includes(q) ||
          String(m.year).includes(q)
      );
    }

    if (selectedGenre !== 'all') {
      result = result.filter((m) => m.genre.toLowerCase().includes(selectedGenre.toLowerCase()));
    }

    result.sort((a, b) => {
      let valA: any = a[sortBy];
      let valB: any = b[sortBy];

      if (sortBy === 'code') {
        valA = parseInt(a.code, 10) || 0;
        valB = parseInt(b.code, 10) || 0;
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [movies, searchTerm, selectedGenre, sortBy, sortOrder]);

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Kinolar ro‘yxati
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            Jami {movies.length} ta film mavjud (Real-time Firebase Firestore)
          </p>
        </div>

        <button
          onClick={onAddNewMovie}
          className="px-5 py-3 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>YANGI KINO QO‘SHISH</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nomi, kodi (105), janri yoki yili bo‘yicha qidirish..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-white text-xs sm:text-sm outline-none placeholder-neutral-600"
            />
          </div>

          {/* Genre Filter */}
          <div className="sm:col-span-3">
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-200 text-xs sm:text-sm outline-none"
            >
              <option value="all">Barcha janrlar</option>
              {genres.map((g) => (
                <option key={g.id || g.slug} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort selector */}
          <div className="sm:col-span-3 flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="flex-1 px-3 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-200 text-xs sm:text-sm outline-none"
            >
              <option value="created_at">Qo‘shilgan vaqti</option>
              <option value="rating">Reyting</option>
              <option value="year">Yili</option>
              <option value="code">Kino kodi</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-neutral-700 text-neutral-300 transition-colors"
              title="Tartibni o‘zgartirish"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Card List (Visible on mobile screens) */}
      <div className="md:hidden space-y-3">
        {filteredMovies.length === 0 ? (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 text-center text-neutral-400 text-xs">
            Kino topilmadi.
          </div>
        ) : (
          filteredMovies.map((movie) => (
            <div
              key={movie.id}
              className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3 shadow-lg"
            >
              <div className="flex gap-3">
                {/* Poster */}
                <div className="w-14 h-18 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 shrink-0">
                  <img
                    src={movie.poster_url}
                    alt={movie.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Title & Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="font-bold text-white text-sm truncate">{movie.title}</h4>
                    {movie.tier === 'premium' ? (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[9px] font-black uppercase flex items-center gap-0.5 shrink-0">
                        <Crown className="w-2.5 h-2.5 text-amber-400" />
                        VIP
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-400 text-[9px] font-bold uppercase shrink-0">
                        STD
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-neutral-400">
                    <span className="font-mono font-bold text-amber-400 bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-800">
                      {formatMovieCode(movie.code)}
                    </span>
                    <span>•</span>
                    <span className="truncate">{movie.genre}</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-0.5">
                    <span>{movie.year} {movie.country ? `• ${movie.country}` : ''}</span>
                    <span className="text-amber-400 font-bold flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400" />
                      {movie.rating}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status toggles & Action buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-neutral-800/80 gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleNew(movie)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                      movie.is_new
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-neutral-950 text-neutral-500 border border-neutral-800'
                    }`}
                  >
                    New
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFeatured(movie)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                      movie.featured
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        : 'bg-neutral-950 text-neutral-500 border border-neutral-800'
                    }`}
                  >
                    Top
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onEditMovie(movie)}
                    className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Tahrirlash</span>
                  </button>
                  <button
                    onClick={() => onDeleteMovie(movie)}
                    className="p-1.5 rounded-lg bg-rose-950/40 border border-rose-900/40 text-rose-400 transition-colors"
                    title="O‘chirish"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Movies Table (Desktop only) */}
      <div className="hidden md:block bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-neutral-950/80 text-neutral-400 border-b border-neutral-800 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 pl-4 sm:pl-6">Poster</th>
                <th className="py-3.5">Kino nomi</th>
                <th className="py-3.5">Kodi</th>
                <th className="py-3.5">Janr</th>
                <th className="py-3.5">Yil / Davlat</th>
                <th className="py-3.5">Reyting</th>
                <th className="py-3.5 text-center">Status</th>
                <th className="py-3.5 text-right pr-4 sm:pr-6">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filteredMovies.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-400">
                    Kino topilmadi.
                  </td>
                </tr>
              ) : (
                filteredMovies.map((movie) => (
                  <tr key={movie.id} className="hover:bg-neutral-800/30 transition-colors group">
                    {/* Poster */}
                    <td className="py-3 pl-4 sm:pl-6">
                      <div className="w-10 h-14 rounded-lg overflow-hidden bg-neutral-950 border border-neutral-800 shrink-0">
                        <img
                          src={movie.poster_url}
                          alt={movie.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>

                    {/* Title */}
                    <td className="py-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white text-sm group-hover:text-amber-400 transition-colors line-clamp-1 max-w-[180px]">
                            {movie.title}
                          </span>
                          {movie.tier === 'premium' ? (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[9px] font-black uppercase flex items-center gap-0.5 shrink-0">
                              <Crown className="w-2.5 h-2.5 text-amber-400" />
                              Premium
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-400 text-[9px] font-bold uppercase shrink-0">
                              Standard
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-neutral-500 truncate max-w-[200px]">
                          {movie.slug}
                        </div>
                      </div>
                    </td>

                    {/* Code */}
                    <td className="py-3">
                      <span className="font-mono font-bold text-amber-400 bg-neutral-950 px-2 py-1 rounded-md border border-neutral-800">
                        {formatMovieCode(movie.code)}
                      </span>
                    </td>

                    {/* Genre */}
                    <td className="py-3 text-neutral-300 max-w-[130px] truncate">
                      {movie.genre}
                    </td>

                    {/* Year / Country */}
                    <td className="py-3 text-neutral-400">
                      <div>{movie.year}</div>
                      <div className="text-[10px] text-neutral-500 truncate max-w-[100px]">{movie.country || '—'}</div>
                    </td>

                    {/* Rating */}
                    <td className="py-3">
                      <span className="inline-flex items-center gap-1 font-bold text-neutral-200">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{movie.rating}</span>
                      </span>
                    </td>

                    {/* Status Toggles (New / Featured) */}
                    <td className="py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleNew(movie)}
                          title="Yangi film statusi"
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase transition-all ${
                            movie.is_new
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-neutral-800 text-neutral-500 border border-transparent hover:text-neutral-300'
                          }`}
                        >
                          New
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFeatured(movie)}
                          title="Mashhur film statusi"
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase transition-all ${
                            movie.featured
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                              : 'bg-neutral-800 text-neutral-500 border border-transparent hover:text-neutral-300'
                          }`}
                        >
                          Top
                        </button>
                      </div>
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3 text-right pr-4 sm:pr-6">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onEditMovie(movie)}
                          className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white transition-colors"
                          title="Tahrirlash"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteMovie(movie)}
                          className="p-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-900/40 text-rose-400 hover:text-rose-200 transition-colors"
                          title="O‘chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
