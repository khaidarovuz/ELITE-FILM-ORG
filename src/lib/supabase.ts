import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Movie, Genre } from '../types';
import { INITIAL_MOVIES, DEFAULT_GENRES } from '../data/mockSeed';
import { slugify } from './utils';

// Read config from env or localStorage
const getSupabaseConfig = () => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const localUrl = typeof window !== 'undefined' ? localStorage.getItem('elite_supabase_url') : null;
  const localKey = typeof window !== 'undefined' ? localStorage.getItem('elite_supabase_anon_key') : null;

  const url = (localUrl && localUrl.trim() !== '') ? localUrl : envUrl;
  const key = (localKey && localKey.trim() !== '') ? localKey : envKey;

  const isConfigured = Boolean(
    url && 
    key && 
    !url.includes('your-project') && 
    !key.includes('your-supabase-anon-key')
  );

  return { url: url || 'https://placeholder.supabase.co', key: key || 'placeholder-key', isConfigured };
};

let supabaseClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  const { url, key } = getSupabaseConfig();
  if (!supabaseClient) {
    supabaseClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return supabaseClient;
}

export function resetSupabaseClient(url: string, key: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('elite_supabase_url', url);
    localStorage.setItem('elite_supabase_anon_key', key);
  }
  supabaseClient = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().isConfigured;
}

// Local cache store to keep the app 100% responsive and reactive
let localMoviesCache: Movie[] = (() => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('elite_movies_cache');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
  }
  return [...INITIAL_MOVIES];
})();

let localGenresCache: Genre[] = (() => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('elite_genres_cache');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
  }
  return [...DEFAULT_GENRES];
})();

function persistLocalCache() {
  if (typeof window !== 'undefined') {
    localStorage.setItem('elite_movies_cache', JSON.stringify(localMoviesCache));
    localStorage.setItem('elite_genres_cache', JSON.stringify(localGenresCache));
  }
}

// Real-time listener callback list
type RealtimeCallback = (payload: { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new?: Movie; old?: Partial<Movie> }) => void;
const subscribers: Set<RealtimeCallback> = new Set();

export function notifySubscribers(event: { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new?: Movie; old?: Partial<Movie> }) {
  subscribers.forEach((cb) => {
    try {
      cb(event);
    } catch (e) {
      console.error('Subscriber callback error:', e);
    }
  });
}

/**
 * Subscribe to real-time changes
 */
export function subscribeToMovies(callback: RealtimeCallback): () => void {
  subscribers.add(callback);

  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    const client = getSupabase();
    const channel = client
      .channel('public:movies')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'movies' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newMovie = payload.new as Movie;
            callback({ eventType: 'INSERT', new: newMovie });
          } else if (payload.eventType === 'UPDATE') {
            const updatedMovie = payload.new as Movie;
            callback({ eventType: 'UPDATE', new: updatedMovie });
          } else if (payload.eventType === 'DELETE') {
            callback({ eventType: 'DELETE', old: payload.old as Partial<Movie> });
          }
        }
      )
      .subscribe();

    return () => {
      subscribers.delete(callback);
      client.removeChannel(channel);
    };
  }

  return () => {
    subscribers.delete(callback);
  };
}

/**
 * Fetch all movies
 */
export async function fetchMovies(): Promise<{ data: Movie[]; error: string | null }> {
  const { isConfigured } = getSupabaseConfig();

  if (isConfigured) {
    try {
      const client = getSupabase();
      const { data, error } = await client
        .from('movies')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch error, fallback to local cache:', error.message);
        return { data: localMoviesCache, error: null };
      }

      if (data && data.length > 0) {
        localMoviesCache = data as Movie[];
        persistLocalCache();
        return { data: localMoviesCache, error: null };
      }
      // If table is empty on live database, fallback to seed
      return { data: localMoviesCache, error: null };
    } catch (err: any) {
      console.warn('Supabase fetch failed:', err);
      return { data: localMoviesCache, error: null };
    }
  }

  return { data: localMoviesCache, error: null };
}

/**
 * Fetch movie by slug or code
 */
export async function fetchMovieBySlug(slugOrCode: string): Promise<{ data: Movie | null; error: string | null }> {
  const { isConfigured } = getSupabaseConfig();

  if (isConfigured) {
    try {
      const client = getSupabase();
      const { data, error } = await client
        .from('movies')
        .select('*')
        .or(`slug.eq.${slugOrCode},code.eq.${slugOrCode}`)
        .maybeSingle();

      if (!error && data) {
        return { data: data as Movie, error: null };
      }
    } catch (e) {
      console.warn(e);
    }
  }

  const clean = slugOrCode.toLowerCase().replace('#', '').trim();
  const found = localMoviesCache.find(
    (m) => m.slug.toLowerCase() === clean || m.code.toLowerCase() === clean
  );
  return { data: found || null, error: found ? null : 'Kino topilmadi' };
}

/**
 * Fetch all genres
 */
export async function fetchGenres(): Promise<{ data: Genre[]; error: string | null }> {
  const { isConfigured } = getSupabaseConfig();

  if (isConfigured) {
    try {
      const client = getSupabase();
      const { data, error } = await client.from('genres').select('*').order('name');
      if (!error && data && data.length > 0) {
        localGenresCache = data as Genre[];
        persistLocalCache();
        return { data: localGenresCache, error: null };
      }
    } catch (e) {
      console.warn('Genre fetch error:', e);
    }
  }

  return { data: localGenresCache, error: null };
}

/**
 * Upload poster image to Supabase Storage bucket 'movie-posters'
 */
export async function uploadPosterImage(file: File): Promise<{ url: string; error: string | null }> {
  // Validate file
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return { url: '', error: 'Faqat JPG, PNG yoki WEBP formatdagi rasmlar qabul qilinadi.' };
  }

  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return { url: '', error: 'Rasm hajmi 10MB dan oshmasligi kerak.' };
  }

  const { isConfigured } = getSupabaseConfig();

  if (isConfigured) {
    try {
      const client = getSupabase();
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `posters/${fileName}`;

      const { error: uploadError } = await client.storage
        .from('movie-posters')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) {
        console.error('Storage upload failed:', uploadError);
        // Fallback to local DataURL so user can still see and test their image
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({ url: reader.result as string, error: null });
          };
          reader.readAsDataURL(file);
        });
      }

      const { data: publicUrlData } = client.storage
        .from('movie-posters')
        .getPublicUrl(filePath);

      return { url: publicUrlData.publicUrl, error: null };
    } catch (err: any) {
      console.error('Storage error:', err);
    }
  }

  // Fallback to local DataURL for immediate live preview & testing
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve({ url: reader.result as string, error: null });
    };
    reader.onerror = () => {
      resolve({ url: '', error: 'Rasmni o‘qishda xatolik yuz berdi.' });
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Delete poster image from Supabase Storage
 */
export async function deletePosterImage(posterUrl: string): Promise<void> {
  const { isConfigured } = getSupabaseConfig();
  if (isConfigured && posterUrl.includes('movie-posters/')) {
    try {
      const client = getSupabase();
      const pathPart = posterUrl.split('movie-posters/')[1];
      if (pathPart) {
        await client.storage.from('movie-posters').remove([pathPart]);
      }
    } catch (e) {
      console.warn('Storage delete error:', e);
    }
  }
}

/**
 * Create a new movie
 */
export async function createMovie(movieData: Omit<Movie, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: Movie | null; error: string | null }> {
  // Check unique code
  const codeExists = localMoviesCache.some(
    (m) => m.code.toLowerCase().trim() === movieData.code.toLowerCase().trim()
  );
  if (codeExists) {
    return { data: null, error: 'Bu kino kodi allaqachon mavjud.' };
  }

  const generatedSlug = movieData.slug || `${slugify(movieData.title)}-${movieData.code}`;
  const newMovie: Movie = {
    ...movieData,
    id: `m_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    slug: generatedSlug,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    try {
      const client = getSupabase();
      const { data, error } = await client
        .from('movies')
        .insert([
          {
            title: newMovie.title,
            slug: newMovie.slug,
            code: newMovie.code,
            poster_url: newMovie.poster_url,
            description: newMovie.description,
            year: newMovie.year,
            genre: newMovie.genre,
            country: newMovie.country,
            duration: newMovie.duration,
            rating: newMovie.rating,
            telegram_bot_url: newMovie.telegram_bot_url,
            telegram_channel_url: newMovie.telegram_channel_url,
            is_new: newMovie.is_new,
            featured: newMovie.featured,
          },
        ])
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          return { data: null, error: 'Bu kino kodi allaqachon mavjud.' };
        }
        console.error('Supabase insert error:', error);
      } else if (data) {
        newMovie.id = data.id;
      }
    } catch (e: any) {
      console.error('Create error:', e);
    }
  }

  // Update local cache
  localMoviesCache = [newMovie, ...localMoviesCache];
  persistLocalCache();
  notifySubscribers({ eventType: 'INSERT', new: newMovie });

  return { data: newMovie, error: null };
}

/**
 * Update existing movie
 */
export async function updateMovie(id: string, movieData: Partial<Movie>): Promise<{ data: Movie | null; error: string | null }> {
  // Check code uniqueness with others
  if (movieData.code) {
    const codeConflict = localMoviesCache.some(
      (m) => m.id !== id && m.code.toLowerCase().trim() === movieData.code?.toLowerCase().trim()
    );
    if (codeConflict) {
      return { data: null, error: 'Bu kino kodi boshqa kinoda mavjud.' };
    }
  }

  const existingIndex = localMoviesCache.findIndex((m) => m.id === id);
  if (existingIndex === -1) {
    return { data: null, error: 'Kino topilmadi.' };
  }

  const existingMovie = localMoviesCache[existingIndex];
  const updated: Movie = {
    ...existingMovie,
    ...movieData,
    updated_at: new Date().toISOString(),
  };

  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    try {
      const client = getSupabase();
      const { error } = await client
        .from('movies')
        .update({
          title: updated.title,
          slug: updated.slug,
          code: updated.code,
          poster_url: updated.poster_url,
          description: updated.description,
          year: updated.year,
          genre: updated.genre,
          country: updated.country,
          duration: updated.duration,
          rating: updated.rating,
          telegram_bot_url: updated.telegram_bot_url,
          telegram_channel_url: updated.telegram_channel_url,
          is_new: updated.is_new,
          featured: updated.featured,
          updated_at: updated.updated_at,
        })
        .eq('id', id);

      if (error) {
        console.error('Supabase update error:', error);
      }
    } catch (e: any) {
      console.error('Update error:', e);
    }
  }

  localMoviesCache[existingIndex] = updated;
  persistLocalCache();
  notifySubscribers({ eventType: 'UPDATE', new: updated });

  return { data: updated, error: null };
}

/**
 * Delete movie
 */
export async function deleteMovie(id: string, posterUrl?: string): Promise<{ success: boolean; error: string | null }> {
  const movieToDelete = localMoviesCache.find((m) => m.id === id);

  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    try {
      const client = getSupabase();
      const { error } = await client.from('movies').delete().eq('id', id);
      if (error) {
        console.error('Supabase delete error:', error);
      }
    } catch (e: any) {
      console.error('Delete error:', e);
    }
  }

  if (posterUrl) {
    deletePosterImage(posterUrl);
  }

  localMoviesCache = localMoviesCache.filter((m) => m.id !== id);
  persistLocalCache();
  notifySubscribers({ eventType: 'DELETE', old: movieToDelete || { id } });

  return { success: true, error: null };
}

/**
 * Add a genre
 */
export async function addGenre(name: string): Promise<{ data: Genre | null; error: string | null }> {
  const genreSlug = slugify(name);
  const exists = localGenresCache.some((g) => g.slug === genreSlug || g.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    return { data: null, error: 'Bu janr allaqachon mavjud.' };
  }

  const newGenre: Genre = {
    id: `g_${Date.now()}`,
    name,
    slug: genreSlug,
    created_at: new Date().toISOString(),
  };

  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    try {
      const client = getSupabase();
      const { data, error } = await client
        .from('genres')
        .insert([{ name: newGenre.name, slug: newGenre.slug }])
        .select()
        .single();
      if (!error && data) {
        newGenre.id = data.id;
      }
    } catch (e) {
      console.error(e);
    }
  }

  localGenresCache = [...localGenresCache, newGenre];
  persistLocalCache();
  return { data: newGenre, error: null };
}

/**
 * Delete a genre
 */
export async function deleteGenre(id: string): Promise<{ success: boolean; error: string | null }> {
  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    try {
      const client = getSupabase();
      await client.from('genres').delete().eq('id', id);
    } catch (e) {
      console.error(e);
    }
  }

  localGenresCache = localGenresCache.filter((g) => g.id !== id);
  persistLocalCache();
  return { success: true, error: null };
}

/**
 * Admin Authentication Helpers
 */
export async function adminLogin(email: string, password: string): Promise<{ success: boolean; error: string | null }> {
  const { isConfigured } = getSupabaseConfig();

  // If Supabase is configured, use real Auth
  if (isConfigured) {
    try {
      const client = getSupabase();
      const { error } = await client.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message || 'Login yoki parol noto‘g‘ri' };
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('elite_admin_session', JSON.stringify({ email, timestamp: Date.now() }));
      }
      return { success: true, error: null };
    } catch (e: any) {
      return { success: false, error: e.message || 'Kirishda xatolik yuz berdi.' };
    }
  }

  // Demo Admin access mode when developing / setting up keys
  const defaultAdmin = import.meta.env.VITE_ADMIN_DEFAULT_EMAIL || 'admin@elitefilm.uz';
  if ((email === defaultAdmin || email === 'admin@elitefilm.uz' || email === 'admin') && password.length >= 6) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('elite_admin_session', JSON.stringify({ email, timestamp: Date.now() }));
    }
    return { success: true, error: null };
  }

  return { success: false, error: 'Login yoki parol noto‘g‘ri. (Standart: admin@elitefilm.uz / admin123)' };
}

export async function adminLogout(): Promise<void> {
  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    try {
      const client = getSupabase();
      await client.auth.signOut();
    } catch (e) {
      console.warn(e);
    }
  }
  if (typeof window !== 'undefined') {
    localStorage.removeItem('elite_admin_session');
  }
}

export function checkIsAdminLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  const session = localStorage.getItem('elite_admin_session');
  return Boolean(session);
}

export function getAdminEmail(): string {
  if (typeof window === 'undefined') return 'admin@elitefilm.uz';
  const session = localStorage.getItem('elite_admin_session');
  if (session) {
    try {
      const parsed = JSON.parse(session);
      return parsed.email || 'admin@elitefilm.uz';
    } catch {
      return 'admin@elitefilm.uz';
    }
  }
  return 'admin@elitefilm.uz';
}
