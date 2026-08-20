import React, { useState } from 'react';
import { Genre, Movie } from '../../types';
import { Layers, Plus, Trash2, Tag, AlertCircle, CheckCircle } from 'lucide-react';

interface AdminGenresProps {
  genres: Genre[];
  movies: Movie[];
  onAddGenre: (name: string) => Promise<void>;
  onDeleteGenre: (id: string) => Promise<void>;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminGenres: React.FC<AdminGenresProps> = ({
  genres,
  movies,
  onAddGenre,
  onDeleteGenre,
  onShowToast,
}) => {
  const [newGenreName, setNewGenreName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const countByGenre = genres.reduce((acc, g) => {
    acc[g.name] = movies.filter((m) => m.genre.toLowerCase().includes(g.name.toLowerCase())).length;
    return acc;
  }, {} as Record<string, number>);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGenreName.trim()) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await onAddGenre(newGenreName.trim());
      setNewGenreName('');
      onShowToast('Yangi janr muvaffaqiyatli qo‘shildi.', 'success');
    } catch (err: any) {
      setErrorMessage(err.message || 'Janr qo‘shishda xatolik yuz berdi.');
      onShowToast('Janr qo‘shishda xatolik yuz berdi.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (genre: Genre) => {
    const count = countByGenre[genre.name] || 0;
    if (count > 0) {
      if (!window.confirm(`Ushbu janrga (${genre.name}) tegishli ${count} ta film mavjud. O‘chirishni xohlaysizmi?`)) {
        return;
      }
    }

    try {
      await onDeleteGenre(genre.id);
      onShowToast('Janr o‘chirildi.', 'info');
    } catch (err: any) {
      onShowToast('Janrni o‘chirishda xatolik.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
          Janrlarni boshqarish
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400">
          Kino katalogidagi barcha janrlarni ko‘rish, yangisini qo‘shish va o‘chirish
        </p>
      </div>

      {/* Add Genre Form */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Yangi janr qo‘shish</span>
        </h3>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Tag className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={newGenreName}
              onChange={(e) => setNewGenreName(e.target.value)}
              placeholder="Masalan: Tarixiy (Historical) yoki Anime"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-white text-sm outline-none placeholder-neutral-600"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !newGenreName.trim()}
            className="px-6 py-3 rounded-xl font-bold text-xs sm:text-sm bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-md shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{isSubmitting ? 'Qo‘shilmoqda...' : 'QO‘SHISH'}</span>
          </button>
        </form>
      </div>

      {/* Genres Grid */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <span>Mavjud janrlar ro‘yxati ({genres.length})</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {genres.map((g) => {
            const count = countByGenre[g.name] || 0;
            return (
              <div
                key={g.id || g.slug}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800/80 hover:border-neutral-700 transition-colors"
              >
                <div className="space-y-0.5 max-w-[70%]">
                  <span className="text-xs sm:text-sm font-bold text-white block truncate">
                    {g.name}
                  </span>
                  <span className="text-[11px] text-neutral-400">
                    {count} ta film
                  </span>
                </div>

                <button
                  onClick={() => handleDelete(g)}
                  className="p-2 rounded-xl text-neutral-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                  title="Janrni o‘chirish"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
