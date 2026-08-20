import React from 'react';
import { Genre } from '../types';
import { Layers } from 'lucide-react';

interface GenreFilterBarProps {
  genres: Genre[];
  selectedGenre: string;
  onSelectGenre: (genreName: string) => void;
  moviesCountByGenre?: Record<string, number>;
}

export const GenreFilterBar: React.FC<GenreFilterBarProps> = ({
  genres,
  selectedGenre,
  onSelectGenre,
  moviesCountByGenre = {},
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none no-scrollbar">
        {/* All option */}
        <button
          onClick={() => onSelectGenre('all')}
          className={`shrink-0 px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
            selectedGenre === 'all'
              ? 'bg-white text-black shadow-md'
              : 'bg-[#111] hover:bg-[#1a1a1a] text-[#888] hover:text-white border border-[#222]'
          }`}
        >
          <Layers className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>BARCHASI</span>
        </button>

        {/* Dynamic Genre list */}
        {genres.map((genre) => {
          const isSelected = selectedGenre.toLowerCase() === genre.name.toLowerCase();
          const count = moviesCountByGenre[genre.name];

          return (
            <button
              key={genre.id || genre.slug}
              onClick={() => onSelectGenre(genre.name)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                isSelected
                  ? 'bg-white text-black shadow-md'
                  : 'bg-[#111] hover:bg-[#1a1a1a] text-[#888] hover:text-white border border-[#222]'
              }`}
            >
              <span>{genre.name.split(' ')[0]}</span>
              {typeof count === 'number' && count > 0 && (
                <span
                  className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                    isSelected ? 'bg-black/20 text-black' : 'bg-[#222] text-[#666]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
