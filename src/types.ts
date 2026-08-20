export interface Movie {
  id: string;
  title: string;
  slug: string;
  code: string; // e.g. "105"
  poster_url: string;
  description: string;
  year: number;
  genre: string;
  country?: string;
  duration?: string; // e.g. "2s 49m" or "169 min"
  rating: number; // e.g. 8.7
  telegram_bot_url?: string;
  telegram_channel_url?: string;
  is_new: boolean;
  featured: boolean;
  tier?: 'standard' | 'premium';
  created_at: string;
  updated_at?: string;
}

export interface Genre {
  id: string;
  name: string;
  slug: string;
  created_at?: string;
}

export interface AdminProfile {
  id: string;
  user_id: string;
  role: 'admin' | 'superadmin';
  created_at?: string;
}

export interface DashboardStats {
  totalMovies: number;
  todayMovies: number;
  newMovies: number;
  featuredMovies: number;
  totalGenres: number;
}

export type ViewMode = 'home' | 'movies' | 'genres' | 'search' | 'admin';

export type AdminTab = 'dashboard' | 'movies' | 'add_movie' | 'genres' | 'settings';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
