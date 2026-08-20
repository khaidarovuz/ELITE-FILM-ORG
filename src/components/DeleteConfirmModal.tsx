import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { Movie } from '../types';

interface DeleteConfirmModalProps {
  movie: Movie | null;
  isOpen: boolean;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  movie,
  isOpen,
  isDeleting = false,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen || !movie) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={!isDeleting ? onCancel : undefined} />

      <div className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-2xl z-10 space-y-5">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="p-1 rounded-lg text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white">
            Bu kinoni o‘chirishni xohlaysizmi?
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
            <strong className="text-white font-semibold">{movie.title}</strong> (Kodi: #{movie.code}) ma'lumotlar bazasi va Supabase Storage'dan butunlay o‘chiriladi. Ushbu amalni ortga qaytarib bo‘lmaydi.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
          >
            BEKOR QILISH
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-950/40 flex items-center gap-2 transition-all active:scale-95"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isDeleting ? 'O‘chirilmoqda...' : 'O‘CHIRISH'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
