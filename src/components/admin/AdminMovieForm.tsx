import React, { useState, useEffect } from 'react';
import { Movie, Genre } from '../../types';
import { ImageUploader } from '../ImageUploader';
import { 
  ArrowLeft, 
  Save, 
  Sparkles, 
  Flame, 
  Hash, 
  Film, 
  AlertCircle, 
  CheckCircle,
  Calendar,
  Clock,
  Globe2,
  Star,
  Send,
  Radio,
  Crown
} from 'lucide-react';
import { slugify } from '../../lib/utils';

interface AdminMovieFormProps {
  initialMovie: Movie | null;
  genres: Genre[];
  existingCodes: string[];
  isSubmitting?: boolean;
  onSave: (movieData: Omit<Movie, 'id' | 'created_at' | 'updated_at'>, movieId?: string) => Promise<void>;
  onCancel: () => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminMovieForm: React.FC<AdminMovieFormProps> = ({
  initialMovie,
  genres,
  existingCodes,
  isSubmitting = false,
  onSave,
  onCancel,
  onShowToast,
}) => {
  const isEditing = Boolean(initialMovie);

  const [title, setTitle] = useState(initialMovie?.title || '');
  const [code, setCode] = useState(initialMovie?.code || '');
  const [slug, setSlug] = useState(initialMovie?.slug || '');
  const [posterUrl, setPosterUrl] = useState(initialMovie?.poster_url || '');
  const [description, setDescription] = useState(initialMovie?.description || '');
  const [year, setYear] = useState<number>(initialMovie?.year || new Date().getFullYear());
  const [genre, setGenre] = useState(initialMovie?.genre || (genres[0]?.name || 'Action (Jangari)'));
  const [country, setCountry] = useState(initialMovie?.country || 'AQSH');
  const [duration, setDuration] = useState(initialMovie?.duration || '2s 15m');
  const [rating, setRating] = useState<number>(initialMovie?.rating || 8.0);
  const [tier, setTier] = useState<'standard' | 'premium'>(initialMovie?.tier || 'standard');
  const [telegramBotUrl, setTelegramBotUrl] = useState(
    initialMovie?.telegram_bot_url || (initialMovie?.code ? `https://t.me/elitefilm_bot?start=${initialMovie.code}` : 'https://t.me/elitefilm_bot?start=')
  );
  const [telegramChannelUrl, setTelegramChannelUrl] = useState(
    initialMovie?.telegram_channel_url || 'https://t.me/elitefilm_uz'
  );
  const [isNew, setIsNew] = useState(initialMovie?.is_new ?? true);
  const [featured, setFeatured] = useState(initialMovie?.featured ?? false);

  const [formError, setFormError] = useState('');

  // Update slug and Telegram Bot URL automatically when title or code changes
  useEffect(() => {
    const cleanCode = code.trim().replace('#', '');
    if (!isEditing && title) {
      const generated = `${slugify(title)}-${cleanCode || 'new'}`;
      setSlug(generated);
    }
    if (!isEditing) {
      setTelegramBotUrl(`https://t.me/elitefilm_bot?start=${cleanCode}`);
      if (!telegramChannelUrl) {
        setTelegramChannelUrl('https://t.me/elitefilm_uz');
      }
    }
  }, [title, code, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validations
    if (!title.trim()) {
      setFormError('Kino nomini kiritish majburiy.');
      return;
    }

    if (!code.trim()) {
      setFormError('Kino kodini kiritish majburiy.');
      return;
    }

    // Check duplicate code
    const cleanCode = code.trim().replace('#', '');
    const isDuplicate = existingCodes.some(
      (c) => c.toLowerCase() === cleanCode.toLowerCase() && (!isEditing || c.toLowerCase() !== initialMovie?.code.toLowerCase())
    );

    if (isDuplicate) {
      setFormError('Bu kino kodi allaqachon mavjud.');
      return;
    }

    if (!posterUrl.trim()) {
      setFormError('Iltimos, film poster rasmini yuklang.');
      return;
    }

    if (!description.trim()) {
      setFormError('Film tavsifini kiritish majburiy.');
      return;
    }

    if (!year || year < 1900 || year > 2100) {
      setFormError('Iltimos, to‘g‘ri chiqarilgan yilni kiriting.');
      return;
    }

    if (rating < 0 || rating > 10) {
      setFormError('Reyting 0 dan 10 gacha bo‘lishi kerak.');
      return;
    }

    const finalSlug = slug.trim() || `${slugify(title)}-${cleanCode}`;
    const botUrl = telegramBotUrl.trim() || `https://t.me/elitefilm_bot?start=${cleanCode}`;
    const channelUrl = telegramChannelUrl.trim() || 'https://t.me/elitefilm_uz';

    try {
      await onSave(
        {
          title: title.trim(),
          slug: finalSlug,
          code: cleanCode,
          poster_url: posterUrl,
          description: description.trim(),
          year: Number(year),
          genre,
          country: country.trim(),
          duration: duration.trim(),
          rating: Number(rating),
          telegram_bot_url: botUrl,
          telegram_channel_url: channelUrl,
          is_new: isNew,
          featured,
          tier,
        },
        initialMovie?.id
      );
    } catch (err: any) {
      setFormError(err.message || 'Saqlashda xatolik yuz berdi.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kinolar ro‘yxatiga qaytish</span>
        </button>

        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
          {isEditing ? 'Kinoni tahrirlash' : 'Yangi kino qo‘shish'}
        </h2>
      </div>

      {/* Error Alert */}
      {formError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-center gap-3 animate-in fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
          <span>{formError}</span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          {/* Section 1: Poster Upload */}
          <div className="border-b border-neutral-800/80 pb-6">
            <ImageUploader
              currentPosterUrl={posterUrl}
              onUploadSuccess={(url) => {
                setPosterUrl(url);
                onShowToast('Rasm muvaffaqiyatli yuklandi.', 'success');
              }}
              onRemove={() => setPosterUrl('')}
              onError={(err) => {
                setFormError(err);
                onShowToast(err, 'error');
              }}
            />
          </div>

          {/* Section 2: Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
            {/* Title */}
            <div className="sm:col-span-8 space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Kino nomi <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masalan: Interstellar"
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-white text-sm outline-none placeholder-neutral-600 font-medium"
                required
              />
            </div>

            {/* Movie Code */}
            <div className="sm:col-span-4 space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Kino Kodi <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400">
                  <Hash className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="105"
                  className="w-full pl-9 pr-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-amber-400 text-sm font-mono font-bold outline-none placeholder-neutral-600"
                  required
                />
              </div>
            </div>

            {/* Genre */}
            <div className="sm:col-span-6 space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Janr <span className="text-rose-400">*</span>
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-white text-sm outline-none"
              >
                {genres.map((g) => (
                  <option key={g.id || g.slug} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Movie Tier (Standard vs Premium) */}
            <div className="sm:col-span-6 space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Kino Turi / Toifasi <span className="text-rose-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTier('standard')}
                  className={`px-4 py-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    tier === 'standard'
                      ? 'bg-neutral-800 border-white text-white shadow-md'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  <Film className="w-4 h-4" />
                  <span>Standard</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTier('premium')}
                  className={`px-4 py-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    tier === 'premium'
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300 shadow-md shadow-amber-500/10'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  <Crown className="w-4 h-4 text-amber-400" />
                  <span>Premium ★</span>
                </button>
              </div>
            </div>

            {/* Year */}
            <div className="sm:col-span-3 space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Yili <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                min={1920}
                max={2035}
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-white text-sm outline-none"
                required
              />
            </div>

            {/* Rating */}
            <div className="sm:col-span-3 space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Reyting (0-10)
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full pl-9 pr-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-white text-sm font-semibold outline-none"
                />
              </div>
            </div>

            {/* Country */}
            <div className="sm:col-span-6 space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Mamlakat
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="AQSH, Buyuk Britaniya"
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-white text-sm outline-none placeholder-neutral-600"
              />
            </div>

            {/* Duration */}
            <div className="sm:col-span-6 space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Davomiyligi
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="2s 49m"
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-white text-sm outline-none placeholder-neutral-600"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-12 space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Film tavsifi <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Film syujeti haqida qisqacha ma'lumot yozing..."
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-white text-sm outline-none placeholder-neutral-600 leading-relaxed"
                required
              />
            </div>
          </div>

          {/* Section 3: Telegram Links & Status Switches */}
          <div className="border-t border-neutral-800/80 pt-6 space-y-5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Telegram va Ko‘rsatilish statuslari
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-neutral-400">
                  Maxsus Telegram Bot havolasi
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500">
                    <Send className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <input
                    type="url"
                    value={telegramBotUrl}
                    onChange={(e) => setTelegramBotUrl(e.target.value)}
                    placeholder="https://t.me/elitefilm_bot?start=105"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-xs text-white outline-none placeholder-neutral-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-neutral-400">
                  Telegram Kanal havolasi
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500">
                    <Radio className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <input
                    type="url"
                    value={telegramChannelUrl}
                    onChange={(e) => setTelegramChannelUrl(e.target.value)}
                    placeholder="https://t.me/elitefilm_uz"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-xs text-white outline-none placeholder-neutral-600"
                  />
                </div>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isNew}
                  onChange={(e) => setIsNew(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 bg-neutral-950 border-neutral-800 focus:ring-amber-500"
                />
                <span className="text-xs font-semibold text-neutral-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>"Yangi qo‘shilganlar" bo‘limida ko‘rsatish (is_new)</span>
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 bg-neutral-950 border-neutral-800 focus:ring-amber-500"
                />
                <span className="text-xs font-semibold text-neutral-200 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>"Mashhur kinolar" bo‘limida ko‘rsatish (featured)</span>
                </span>
              </label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="border-t border-neutral-800 pt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl text-xs sm:text-sm font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors text-center cursor-pointer"
            >
              BEKOR QILISH
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Saqlanmoqda...' : isEditing ? 'O‘ZGARISHLARNI SAQLASH' : 'KINONI QO‘SHISH'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
