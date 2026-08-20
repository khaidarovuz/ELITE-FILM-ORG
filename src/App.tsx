/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Movie, 
  Genre, 
  ViewMode, 
  AdminTab, 
  ToastMessage 
} from './types';
import { 
  fetchMovies, 
  fetchGenres, 
  subscribeToMovies, 
  createMovie, 
  updateMovie, 
  deleteMovie, 
  addGenre, 
  deleteGenre, 
  checkIsAdminLoggedIn, 
  adminLogout 
} from './lib/firebase';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MovieGrid } from './components/MovieGrid';
import { MovieDetailModal } from './components/MovieDetailModal';
import { SearchBar } from './components/SearchBar';
import { GenreFilterBar } from './components/GenreFilterBar';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { MobileBottomNav } from './components/MobileBottomNav';

// Admin Components
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminMoviesList } from './components/admin/AdminMoviesList';
import { AdminMovieForm } from './components/admin/AdminMovieForm';
import { AdminGenres } from './components/admin/AdminGenres';
import { AdminSettings } from './components/admin/AdminSettings';

import { Sparkles, Flame, Film, Layers, ArrowRight } from 'lucide-react';

export default function App() {
  // Navigation State
  const [currentView, setCurrentView] = useState<ViewMode>('home');
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [isAdminAuth, setIsAdminAuth] = useState(checkIsAdminLoggedIn());

  // Data State
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Selected Movie for Detail Modal
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // Search & Filter state for user website
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');

  // Admin Edit / Delete Modal state
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [deletingMovie, setDeletingMovie] = useState<Movie | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `t_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Initial Load
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const [moviesRes, genresRes] = await Promise.all([
        fetchMovies(),
        fetchGenres(),
      ]);

      if (moviesRes.data) setMovies(moviesRes.data);
      if (genresRes.data) setGenres(genresRes.data);
      setIsLoading(false);
    }
    loadData();

    // Subscribe to Realtime PostgreSQL changes
    const unsubscribe = subscribeToMovies((payload) => {
      if (payload.eventType === 'INSERT' && payload.new) {
        setMovies((prev) => {
          if (prev.some((m) => m.id === payload.new!.id)) return prev;
          return [payload.new!, ...prev];
        });
        showToast(`Yangi film qo‘shildi: ${payload.new.title}`, 'info');
      } else if (payload.eventType === 'UPDATE' && payload.new) {
        setMovies((prev) =>
          prev.map((m) => (m.id === payload.new!.id ? payload.new! : m))
        );
      } else if (payload.eventType === 'DELETE' && payload.old) {
        setMovies((prev) => prev.filter((m) => m.id !== payload.old!.id));
      }
    });

    return () => {
      unsubscribe();
    };
  }, [showToast]);

  // Handle URL hash routing & deep links
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#movie=')) {
        const slugOrCode = hash.replace('#movie=', '');
        const found = movies.find((m) => m.slug === slugOrCode || m.code === slugOrCode);
        if (found) setSelectedMovie(found);
      } else if (hash === '#admin') {
        setCurrentView('admin');
      }
    };

    if (movies.length > 0) {
      handleHash();
    }
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [movies]);

  // Sync selected movie to hash
  const handleSelectMovie = (movie: Movie) => {
    setSelectedMovie(movie);
    window.location.hash = `movie=${movie.slug}`;
  };

  const handleCloseDetailModal = () => {
    setSelectedMovie(null);
    if (window.location.hash.startsWith('#movie=')) {
      history.replaceState(null, '', ' ');
    }
  };

  // Filtered movies for user website
  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      // Search filter
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase().replace('#', '').trim();
        const matchesTitle = movie.title.toLowerCase().includes(q);
        const matchesCode = movie.code.toLowerCase().includes(q);
        const matchesGenre = movie.genre.toLowerCase().includes(q);
        const matchesYear = String(movie.year).includes(q);
        const matchesCountry = (movie.country || '').toLowerCase().includes(q);

        if (!matchesTitle && !matchesCode && !matchesGenre && !matchesYear && !matchesCountry) {
          return false;
        }
      }

      // Genre filter
      if (selectedGenre !== 'all') {
        if (!movie.genre.toLowerCase().includes(selectedGenre.toLowerCase())) {
          return false;
        }
      }

      return true;
    });
  }, [movies, searchQuery, selectedGenre]);

  // Partition movies for home page
  const newMovies = useMemo(() => movies.filter((m) => m.is_new), [movies]);
  const featuredMovies = useMemo(() => movies.filter((m) => m.featured), [movies]);

  // Counts by genre
  const moviesCountByGenre = useMemo(() => {
    return genres.reduce((acc, g) => {
      acc[g.name] = movies.filter((m) => m.genre.toLowerCase().includes(g.name.toLowerCase())).length;
      return acc;
    }, {} as Record<string, number>);
  }, [genres, movies]);

  // Admin Actions
  const handleSaveMovie = async (movieData: Omit<Movie, 'id' | 'created_at' | 'updated_at'>, movieId?: string) => {
    setIsSubmittingForm(true);
    try {
      if (movieId) {
        // Update
        const { data, error } = await updateMovie(movieId, movieData);
        if (error) throw new Error(error);
        showToast('Kino muvaffaqiyatli yangilandi.', 'success');
      } else {
        // Create
        const { data, error } = await createMovie(movieData);
        if (error) throw new Error(error);
        showToast('Kino muvaffaqiyatli qo‘shildi.', 'success');
      }
      setEditingMovie(null);
      setAdminTab('movies');
    } catch (err: any) {
      showToast(err.message || 'Saqlashda xatolik yuz berdi.', 'error');
      throw err;
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingMovie) return;
    setIsDeleting(true);
    try {
      await deleteMovie(deletingMovie.id, deletingMovie.poster_url);
      showToast('Kino muvaffaqiyatli o‘chirildi.', 'info');
      setDeletingMovie(null);
    } catch (err: any) {
      showToast('O‘chirishda xatolik yuz berdi.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleNewStatus = async (movie: Movie) => {
    await updateMovie(movie.id, { is_new: !movie.is_new });
    showToast(`"${movie.title}" yangi statusi o‘zgartirildi.`, 'success');
  };

  const handleToggleFeaturedStatus = async (movie: Movie) => {
    await updateMovie(movie.id, { featured: !movie.featured });
    showToast(`"${movie.title}" mashhur statusi o‘zgartirildi.`, 'success');
  };

  const handleAddGenre = async (name: string) => {
    const { data, error } = await addGenre(name);
    if (error) throw new Error(error);
    if (data) {
      setGenres((prev) => [...prev, data]);
    }
  };

  const handleDeleteGenre = async (id: string) => {
    await deleteGenre(id);
    setGenres((prev) => prev.filter((g) => g.id !== id));
  };

  const handleAdminLogout = async () => {
    await adminLogout();
    setIsAdminAuth(false);
    setCurrentView('home');
    showToast('Admin tizimidan chiqildi.', 'info');
  };

  // Render Admin View
  if (currentView === 'admin') {
    if (!isAdminAuth) {
      return (
        <div className="min-h-screen bg-[#050505] text-[#e5e5e5] font-sans">
          <AdminLogin
            onLoginSuccess={() => {
              setIsAdminAuth(true);
              showToast('Admin tizimiga xush kelibsiz!', 'success');
            }}
            onBackToSite={() => setCurrentView('home')}
          />
          <Toast toasts={toasts} onDismiss={dismissToast} />
        </div>
      );
    }

    return (
      <AdminLayout
        activeTab={adminTab}
        onSelectTab={(tab) => {
          setAdminTab(tab);
          if (tab === 'add_movie') setEditingMovie(null);
        }}
        onLogout={handleAdminLogout}
        onViewSite={() => setCurrentView('home')}
      >
        {adminTab === 'dashboard' && (
          <AdminDashboard
            movies={movies}
            genres={genres}
            onNavigateTab={(tab) => {
              setAdminTab(tab);
              if (tab === 'add_movie') setEditingMovie(null);
            }}
            onEditMovie={(movie) => {
              setEditingMovie(movie);
              setAdminTab('add_movie');
            }}
            onViewSite={() => setCurrentView('home')}
          />
        )}

        {adminTab === 'movies' && (
          <AdminMoviesList
            movies={movies}
            genres={genres}
            onAddNewMovie={() => {
              setEditingMovie(null);
              setAdminTab('add_movie');
            }}
            onEditMovie={(movie) => {
              setEditingMovie(movie);
              setAdminTab('add_movie');
            }}
            onDeleteMovie={(movie) => setDeletingMovie(movie)}
            onToggleNew={handleToggleNewStatus}
            onToggleFeatured={handleToggleFeaturedStatus}
          />
        )}

        {adminTab === 'add_movie' && (
          <AdminMovieForm
            initialMovie={editingMovie}
            genres={genres}
            existingCodes={movies.map((m) => m.code)}
            isSubmitting={isSubmittingForm}
            onSave={handleSaveMovie}
            onCancel={() => {
              setEditingMovie(null);
              setAdminTab('movies');
            }}
            onShowToast={showToast}
          />
        )}

        {adminTab === 'genres' && (
          <AdminGenres
            genres={genres}
            movies={movies}
            onAddGenre={handleAddGenre}
            onDeleteGenre={handleDeleteGenre}
            onShowToast={showToast}
          />
        )}

        {adminTab === 'settings' && (
          <AdminSettings onShowToast={showToast} />
        )}

        {/* Delete Confirmation Modal */}
        <DeleteConfirmModal
          movie={deletingMovie}
          isOpen={Boolean(deletingMovie)}
          isDeleting={isDeleting}
          onCancel={() => setDeletingMovie(null)}
          onConfirm={handleConfirmDelete}
        />

        <Toast toasts={toasts} onDismiss={dismissToast} />
      </AdminLayout>
    );
  }

  // Render User Website with Bold Typography Styling
  return (
    <div className="min-h-screen bg-[#050505] text-[#e5e5e5] flex flex-col font-sans selection:bg-white selection:text-black">
      {/* Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          if (view === 'genres' || view === 'movies') {
            setSearchQuery('');
          }
        }}
        onOpenSearch={() => {
          setCurrentView('search');
        }}
      />

      <main className="flex-grow">
        {/* VIEW: HOME */}
        {currentView === 'home' && (
          <div className="space-y-12 sm:space-y-16 pb-16">
            {/* Hero Section */}
            <HeroSection
              onBrowseMovies={() => setCurrentView('movies')}
              totalMoviesCount={movies.length}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
              {/* Quick Search Bar directly on Home */}
              <div className="max-w-2xl mx-auto -mt-8 sm:-mt-10 relative z-20">
                <SearchBar
                  query={searchQuery}
                  onQueryChange={(q) => {
                    setSearchQuery(q);
                    if (q.trim() !== '') setCurrentView('search');
                  }}
                  onClear={() => setSearchQuery('')}
                />
              </div>

              {/* SECTION 1: YANGI QO‘SHILGAN KINOLAR */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] sm:text-xs tracking-[0.3em] font-black uppercase text-white flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Yangi Qo‘shilganlar</span>
                    </span>
                    <span className="text-[9px] font-bold text-[#666] uppercase tracking-widest">
                      ({newMovies.length > 0 ? String(newMovies.length).padStart(2, '0') : String(movies.slice(0, 6).length).padStart(2, '0')})
                    </span>
                  </div>

                  <div className="h-[1px] flex-1 mx-6 bg-[#1a1a1a] hidden sm:block"></div>

                  <button
                    onClick={() => setCurrentView('movies')}
                    className="text-[9px] sm:text-[10px] tracking-widest uppercase font-black text-[#888] hover:text-white transition-opacity flex items-center gap-1 cursor-pointer"
                  >
                    <span>Barchasi</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <MovieGrid
                  movies={newMovies.length > 0 ? newMovies : movies.slice(0, 6)}
                  isLoading={isLoading}
                  onSelectMovie={handleSelectMovie}
                />
              </section>

              {/* SECTION 2: MASHHUR KINOLAR */}
              <section className="space-y-4 pt-6 border-t border-[#1a1a1a]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] sm:text-xs tracking-[0.3em] font-black uppercase text-white flex items-center gap-2">
                      <Flame className="w-3.5 h-3.5" />
                      <span>Mashhur Kinolar</span>
                    </span>
                    <span className="text-[9px] font-bold text-[#666] uppercase tracking-widest">
                      ({featuredMovies.length > 0 ? String(featuredMovies.length).padStart(2, '0') : String(movies.slice(0, 6).length).padStart(2, '0')})
                    </span>
                  </div>

                  <div className="h-[1px] flex-1 mx-6 bg-[#1a1a1a] hidden sm:block"></div>

                  <button
                    onClick={() => setCurrentView('movies')}
                    className="text-[9px] sm:text-[10px] tracking-widest uppercase font-black text-[#888] hover:text-white transition-opacity flex items-center gap-1 cursor-pointer"
                  >
                    <span>Barchasi</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <MovieGrid
                  movies={featuredMovies.length > 0 ? featuredMovies : movies.slice(0, 6)}
                  isLoading={isLoading}
                  onSelectMovie={handleSelectMovie}
                />
              </section>

              {/* Genre Browse Teaser */}
              <section className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0a] border border-[#1a1a1a] text-center space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-black tracking-[0.25em] uppercase text-white">
                    Janrlar Bo‘yicha Filmlar
                  </h3>
                  <p className="text-[10px] font-bold tracking-widest uppercase text-[#666]">
                    Sevimli janringizni tanlang va bir zumda tomosha qiling
                  </p>
                </div>
                <GenreFilterBar
                  genres={genres}
                  selectedGenre={selectedGenre}
                  onSelectGenre={(g) => {
                    setSelectedGenre(g);
                    setCurrentView('genres');
                  }}
                  moviesCountByGenre={moviesCountByGenre}
                />
              </section>
            </div>
          </div>
        )}

        {/* VIEW: ALL MOVIES (/movies) */}
        {currentView === 'movies' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
            <div className="space-y-1 border-b border-[#1a1a1a] pb-5">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase italic flex items-center gap-2.5">
                <Film className="w-6 h-6 stroke-[2.5]" />
                <span>Barcha Kinolar Katalogi</span>
              </h1>
              <p className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#666]">
                Katalogdagi barcha {movies.length} ta film. Kodni oling va Telegram botda tomosha qiling.
              </p>
            </div>

            {/* Filter & Search Bar */}
            <div className="space-y-4">
              <SearchBar
                query={searchQuery}
                onQueryChange={setSearchQuery}
                onClear={() => setSearchQuery('')}
                resultCount={filteredMovies.length}
              />

              <GenreFilterBar
                genres={genres}
                selectedGenre={selectedGenre}
                onSelectGenre={setSelectedGenre}
                moviesCountByGenre={moviesCountByGenre}
              />
            </div>

            {/* Grid */}
            <MovieGrid
              movies={filteredMovies}
              isLoading={isLoading}
              onSelectMovie={handleSelectMovie}
              onClearFilters={() => {
                setSearchQuery('');
                setSelectedGenre('all');
              }}
            />
          </div>
        )}

        {/* VIEW: GENRES (/genres) */}
        {currentView === 'genres' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
            <div className="space-y-1 border-b border-[#1a1a1a] pb-5">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase italic flex items-center gap-2.5">
                <Layers className="w-6 h-6 stroke-[2.5]" />
                <span>Janrlar Bo‘yicha Filmlar</span>
              </h1>
              <p className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#666]">
                O‘zingizga yoqqan janrni tanlang va tegishli kinolarni toping.
              </p>
            </div>

            <GenreFilterBar
              genres={genres}
              selectedGenre={selectedGenre}
              onSelectGenre={setSelectedGenre}
              moviesCountByGenre={moviesCountByGenre}
            />

            <MovieGrid
              movies={filteredMovies}
              isLoading={isLoading}
              title={selectedGenre === 'all' ? 'Barcha Janrlar' : `${selectedGenre.toUpperCase()}`}
              onSelectMovie={handleSelectMovie}
              onClearFilters={() => setSelectedGenre('all')}
            />
          </div>
        )}

        {/* VIEW: SEARCH (/search) */}
        {currentView === 'search' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
            <div className="space-y-1 border-b border-[#1a1a1a] pb-5">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase italic">
                Tezkor Qidiruv
              </h1>
              <p className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#666]">
                Kino nomi, kodi (#105), janri yoki chiqarilgan yili bo‘yicha qidiring
              </p>
            </div>

            <SearchBar
              query={searchQuery}
              onQueryChange={setSearchQuery}
              onClear={() => setSearchQuery('')}
              resultCount={filteredMovies.length}
              autoFocus
            />

            <MovieGrid
              movies={filteredMovies}
              isLoading={isLoading}
              title={searchQuery ? `"${searchQuery.toUpperCase()}" NATIJALARI` : 'BARCHA KINOLAR'}
              onSelectMovie={handleSelectMovie}
              onClearFilters={() => setSearchQuery('')}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <div className="pb-16 md:pb-0">
        <Footer
          onNavigate={(view) => {
            setCurrentView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>

      {/* Mobile App-Style Bottom Navigation */}
      <MobileBottomNav
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          if (view === 'genres' || view === 'movies') {
            setSearchQuery('');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSearch={() => {
          setCurrentView('search');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Movie Detail Modal */}
      <MovieDetailModal
        movie={selectedMovie}
        onClose={handleCloseDetailModal}
        onShowToast={showToast}
      />

      {/* Global Toast System */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
