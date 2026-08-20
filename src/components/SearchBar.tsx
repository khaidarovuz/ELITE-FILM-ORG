import React, { useRef, useEffect } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  onClear: () => void;
  resultCount?: number;
  autoFocus?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  onQueryChange,
  onClear,
  resultCount,
  autoFocus = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const quickSamples = ['105', 'Interstellar', '2024', 'Sci-Fi', 'Action'];

  return (
    <div className="w-full space-y-3">
      {/* Search Input Bar with Bold Typography & Rounded-Full Styling */}
      <div className="relative flex items-center">
        <div className="absolute left-5 pointer-events-none text-[#666]">
          <Search className="w-4 h-4 stroke-[2.5]" />
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="KINO QIDIRISH (NOMI, #105, JANR, YIL)..."
          className="w-full pl-12 pr-12 py-3.5 sm:py-4 rounded-full bg-[#111] border border-[#222] focus:border-[#555] focus:outline-none text-white placeholder-[#555] text-xs sm:text-sm font-bold tracking-wider uppercase transition-all shadow-xl"
        />

        {query ? (
          <button
            onClick={() => {
              onClear();
              inputRef.current?.focus();
            }}
            className="absolute right-4 p-1.5 rounded-full bg-[#222] text-[#888] hover:text-white transition-colors"
            title="Tozalash"
          >
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        ) : null}
      </div>

      {/* Quick Search Chips */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[10px] font-black tracking-[0.2em] text-[#555] uppercase flex items-center gap-1.5 mr-1">
          <SlidersHorizontal className="w-3 h-3" />
          Tezkor:
        </span>
        {quickSamples.map((sample) => (
          <button
            key={sample}
            onClick={() => onQueryChange(sample)}
            className="px-3 py-1 rounded-full bg-[#111] hover:bg-[#1a1a1a] border border-[#222] hover:border-[#444] text-[10px] font-bold tracking-widest text-[#888] hover:text-white uppercase transition-all"
          >
            {sample}
          </button>
        ))}
      </div>
    </div>
  );
};
