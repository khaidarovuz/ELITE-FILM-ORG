import React, { useState } from 'react';
import { Sparkles, Flame, Crown } from 'lucide-react';
import { Movie } from '../types';
import { formatMovieCode } from '../lib/utils';

interface MovieCardProps {
  movie: Movie;
  onSelect: (movie: Movie) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, onSelect }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Fallback poster if broken link
  const posterSrc = imageError || !movie.poster_url
    ? 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=800&auto=format&fit=crop'
    : movie.poster_url;

  return (
    <div
      onClick={() => onSelect(movie)}
      className="group relative aspect-[4/5] bg-[#111] rounded-2xl overflow-hidden border border-[#222] hover:border-[#444] transition-all duration-300 cursor-pointer select-none"
    >
      {/* Background Poster Image */}
      {!imageLoaded && !imageError && (
        <div className="absolute inset-0 bg-[#161616] animate-pulse flex items-center justify-center">
          <span className="text-[10px] font-bold tracking-widest text-[#555] uppercase">...</span>
        </div>
      )}

      <img
        src={posterSrc}
        alt={movie.title}
        referrerPolicy="no-referrer"
        onLoad={() => setImageLoaded(true)}
        onError={() => {
          setImageError(true);
          setImageLoaded(true);
        }}
        className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        loading="lazy"
      />

      {/* Dark gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10 opacity-90 group-hover:opacity-95 transition-opacity" />

      {/* Top Badges */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
        {/* Code Badge */}
        <div className="bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-black tracking-tighter text-white border border-white/20 shadow-sm">
          #{movie.code}
        </div>

        {/* Status badges */}
        <div className="flex items-center gap-1">
          {movie.tier === 'premium' && (
            <span className="bg-gradient-to-r from-amber-400 to-amber-500 text-black px-2 py-0.5 rounded-full text-[8px] font-black tracking-widest uppercase shadow-sm flex items-center gap-0.5 border border-amber-300/40">
              <Crown className="w-2.5 h-2.5 fill-black" />
              PREMIUM
            </span>
          )}
          {movie.is_new && (
            <span className="bg-white text-black px-2 py-0.5 rounded-full text-[8px] font-black tracking-widest uppercase shadow-sm flex items-center gap-0.5">
              <Sparkles className="w-2 h-2" />
              YANGI
            </span>
          )}
          {movie.featured && (
            <span className="bg-amber-400 text-black px-2 py-0.5 rounded-full text-[8px] font-black tracking-widest uppercase shadow-sm flex items-center gap-0.5">
              <Flame className="w-2 h-2" />
              TOP
            </span>
          )}
        </div>
      </div>

      {/* Bottom Info Section */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 space-y-1">
        <h4 className="text-xs sm:text-sm font-black tracking-tight text-white uppercase truncate group-hover:text-white transition-colors">
          {movie.title}
        </h4>
        <div className="flex items-center justify-between">
          <span className="text-[9px] sm:text-[10px] font-bold text-[#888] uppercase tracking-wider truncate max-w-[65%]">
            {movie.genre?.split(' ')[0] || movie.genre} • {movie.year}
          </span>
          <span className="text-[10px] text-[#ffcc00] font-black italic shrink-0">
            ★ {movie.rating ? Number(movie.rating).toFixed(1) : '—'}
          </span>
        </div>
      </div>

      {/* Hover Action Overlay */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/60 backdrop-blur-xs z-30 pointer-events-none">
        <button
          type="button"
          className="bg-white text-black px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase shadow-lg transform translate-y-1 group-hover:translate-y-0 transition-transform"
        >
          BATAFSIL
        </button>
      </div>
    </div>
  );
};
