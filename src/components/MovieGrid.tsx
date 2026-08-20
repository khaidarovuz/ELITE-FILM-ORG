import React from 'react';
import { Movie } from '../types';
import { MovieCard } from './MovieCard';
import { SearchX } from 'lucide-react';

interface MovieGridProps {
  movies: Movie[];
  title?: string;
  subtitle?: string;
  isLoading?: boolean;
  onSelectMovie: (movie: Movie) => void;
  emptyMessage?: string;
  onClearFilters?: () => void;
}

export const MovieGrid: React.FC<MovieGridProps> = ({
  movies,
  title,
  subtitle,
  isLoading = false,
  onSelectMovie,
  emptyMessage = 'KINO TOPILMADI',
  onClearFilters,
}) => {
  return (
    <div className="space-y-6">
      {/* Optional Section Header */}
      {title && (
        <div className="flex items-center justify-between gap-4 border-b border-[#1a1a1a] pb-3">
          <div>
            <h3 className="text-xs sm:text-sm font-black tracking-[0.25em] uppercase text-white flex items-center gap-2">
              <span>{title}</span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#111] border border-[#222] text-[#888]">
                {movies.length}
              </span>
            </h3>
            {subtitle && (
              <p className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#666] mt-1">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Loading Skeleton Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] bg-[#111] rounded-2xl overflow-hidden border border-[#222] animate-pulse p-4 flex flex-col justify-between">
              <div className="w-10 h-4 bg-[#222] rounded-full" />
              <div className="space-y-2">
                <div className="h-3 bg-[#222] rounded w-3/4" />
                <div className="h-2 bg-[#222] rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : movies.length === 0 ? (
        /* Empty State */
        <div className="py-16 px-4 text-center rounded-2xl border border-dashed border-[#222] bg-[#0a0a0a] max-w-lg mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#111] border border-[#222] flex items-center justify-center mx-auto text-[#666]">
            <SearchX className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xs font-black tracking-widest uppercase text-white">{emptyMessage}</h3>
            <p className="text-[10px] font-bold tracking-wider uppercase text-[#666]">
              Qidiruv so‘zini o‘zgartirib ko‘ring yoki barcha kinolar ro‘yxatini oching.
            </p>
          </div>
          {onClearFilters && (
            <button
              onClick={onClearFilters}
              className="px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase bg-white text-black hover:bg-neutral-200 transition-colors"
            >
              FILTRLARNI TOZALASH
            </button>
          )}
        </div>
      ) : (
        /* Movie Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id || movie.code}
              movie={movie}
              onSelect={onSelectMovie}
            />
          ))}
        </div>
      )}
    </div>
  );
};
