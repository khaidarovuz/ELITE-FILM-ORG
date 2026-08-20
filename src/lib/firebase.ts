import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { Movie, Genre } from '../types';
import { INITIAL_MOVIES, DEFAULT_GENRES } from '../data/mockSeed';
import firebaseConfigJson from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp({
  projectId: firebaseConfigJson.projectId,
  appId: firebaseConfigJson.appId,
  apiKey: firebaseConfigJson.apiKey,
  authDomain: firebaseConfigJson.authDomain,
  storageBucket: firebaseConfigJson.storageBucket,
  messagingSenderId: firebaseConfigJson.messagingSenderId,
});

// Initialize Firestore with specific databaseId if provided
export const db = firebaseConfigJson.firestoreDatabaseId && firebaseConfigJson.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfigJson.firestoreDatabaseId)
  : getFirestore(app);

const MOVIES_COLLECTION = 'movies';
const GENRES_COLLECTION = 'genres';
const SETTINGS_COLLECTION = 'settings';

// ==========================================
// 1. AUTO SEEDING HELPER
// ==========================================
let isSeeding = false;
export async function seedDatabaseIfEmpty(): Promise<void> {
  if (isSeeding) return;
  try {
    const moviesRef = collection(db, MOVIES_COLLECTION);
    const snap = await getDocs(moviesRef);
    
    if (snap.empty) {
      isSeeding = true;
      console.log('Firebase Firestore is empty. Initializing seed movies & genres...');
      
      // Seed Genres
      for (const genre of DEFAULT_GENRES) {
        const genreDoc = doc(db, GENRES_COLLECTION, genre.id);
        await setDoc(genreDoc, {
          name: genre.name,
          slug: genre.slug,
          created_at: new Date().toISOString(),
        });
      }

      // Seed Movies
      for (const movie of INITIAL_MOVIES) {
        const movieDoc = doc(db, MOVIES_COLLECTION, movie.id);
        await setDoc(movieDoc, {
          title: movie.title,
          slug: movie.slug,
          code: movie.code,
          poster_url: movie.poster_url,
          description: movie.description,
          year: movie.year,
          genre: movie.genre,
          country: movie.country || '',
          duration: movie.duration || '',
          rating: movie.rating,
          telegram_bot_url: movie.telegram_bot_url || `https://t.me/elitefilm_bot?start=${movie.code}`,
          telegram_channel_url: movie.telegram_channel_url || 'https://t.me/elitefilm_uz',
          is_new: movie.is_new,
          featured: movie.featured,
          created_at: movie.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
      console.log('Firestore seed completed successfully.');
    }
  } catch (err) {
    console.warn('Auto-seeding error (or using offline cache):', err);
  } finally {
    isSeeding = false;
  }
}

// ==========================================
// 2. MOVIES CRUD OPERATIONS
// ==========================================

export async function fetchMovies(): Promise<{ data: Movie[]; error: string | null }> {
  try {
    await seedDatabaseIfEmpty();
    const moviesRef = collection(db, MOVIES_COLLECTION);
    const snap = await getDocs(moviesRef);
    
    if (snap.empty) {
      return { data: INITIAL_MOVIES, error: null };
    }

    const movies: Movie[] = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        title: d.title || '',
        slug: d.slug || '',
        code: d.code || '',
        poster_url: d.poster_url || '',
        description: d.description || '',
        year: Number(d.year) || new Date().getFullYear(),
        genre: d.genre || '',
        country: d.country || '',
        duration: d.duration || '',
        rating: Number(d.rating) || 0,
        telegram_bot_url: d.telegram_bot_url || `https://t.me/elitefilm_bot?start=${d.code}`,
        telegram_channel_url: d.telegram_channel_url || 'https://t.me/elitefilm_uz',
        is_new: Boolean(d.is_new),
        featured: Boolean(d.featured),
        tier: (d.tier === 'premium' ? 'premium' : 'standard') as 'standard' | 'premium',
        created_at: d.created_at || new Date().toISOString(),
        updated_at: d.updated_at || new Date().toISOString(),
      };
    });

    // Sort by created_at descending
    movies.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return { data: movies, error: null };
  } catch (err: any) {
    console.error('fetchMovies error:', err);
    return { data: INITIAL_MOVIES, error: err.message };
  }
}

export function subscribeToMovies(callback: (payload: { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new?: Movie; old?: { id: string } }) => void): () => void {
  try {
    const moviesRef = collection(db, MOVIES_COLLECTION);
    const unsubscribe: Unsubscribe = onSnapshot(moviesRef, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        const d = change.doc.data();
        const movie: Movie = {
          id: change.doc.id,
          title: d.title || '',
          slug: d.slug || '',
          code: d.code || '',
          poster_url: d.poster_url || '',
          description: d.description || '',
          year: Number(d.year) || new Date().getFullYear(),
          genre: d.genre || '',
          country: d.country || '',
          duration: d.duration || '',
          rating: Number(d.rating) || 0,
          telegram_bot_url: d.telegram_bot_url || `https://t.me/elitefilm_bot?start=${d.code}`,
          telegram_channel_url: d.telegram_channel_url || 'https://t.me/elitefilm_uz',
          is_new: Boolean(d.is_new),
          featured: Boolean(d.featured),
          tier: (d.tier === 'premium' ? 'premium' : 'standard') as 'standard' | 'premium',
          created_at: d.created_at || new Date().toISOString(),
          updated_at: d.updated_at || new Date().toISOString(),
        };

        if (change.type === 'added') {
          callback({ eventType: 'INSERT', new: movie });
        } else if (change.type === 'modified') {
          callback({ eventType: 'UPDATE', new: movie });
        } else if (change.type === 'removed') {
          callback({ eventType: 'DELETE', old: { id: change.doc.id } });
        }
      });
    }, (err) => {
      console.warn('Firestore realtime subscription error:', err);
    });

    return () => unsubscribe();
  } catch (err) {
    console.warn('Failed to start Firestore onSnapshot:', err);
    return () => {};
  }
}

export async function createMovie(movieData: Omit<Movie, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: Movie | null; error: string | null }> {
  try {
    const now = new Date().toISOString();
    const docData = {
      ...movieData,
      created_at: now,
      updated_at: now,
    };

    const docRef = await addDoc(collection(db, MOVIES_COLLECTION), docData);
    const newMovie: Movie = {
      id: docRef.id,
      ...docData,
    };
    return { data: newMovie, error: null };
  } catch (err: any) {
    console.error('createMovie error:', err);
    return { data: null, error: err.message || 'Kino qo‘shishda xatolik yuz berdi' };
  }
}

export async function updateMovie(id: string, updates: Partial<Movie>): Promise<{ data: Movie | null; error: string | null }> {
  try {
    const docRef = doc(db, MOVIES_COLLECTION, id);
    const updateData = {
      ...updates,
      updated_at: new Date().toISOString(),
    };
    await updateDoc(docRef, updateData);
    
    // Fetch updated document
    const updatedSnap = await getDoc(docRef);
    if (updatedSnap.exists()) {
      return { data: { id: updatedSnap.id, ...(updatedSnap.data() as any) }, error: null };
    }
    return { data: null, error: null };
  } catch (err: any) {
    console.error('updateMovie error:', err);
    return { data: null, error: err.message || 'Kinoni yangilashda xatolik yuz berdi' };
  }
}

export async function deleteMovie(id: string, _posterUrl?: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const docRef = doc(db, MOVIES_COLLECTION, id);
    await deleteDoc(docRef);
    return { success: true, error: null };
  } catch (err: any) {
    console.error('deleteMovie error:', err);
    return { success: false, error: err.message || 'Kinoni o‘chirishda xatolik yuz berdi' };
  }
}

// ==========================================
// 3. GENRES OPERATIONS
// ==========================================

export async function fetchGenres(): Promise<{ data: Genre[]; error: string | null }> {
  try {
    const genresRef = collection(db, GENRES_COLLECTION);
    const snap = await getDocs(genresRef);
    
    if (snap.empty) {
      return { data: DEFAULT_GENRES, error: null };
    }

    const genres: Genre[] = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        name: d.name || '',
        slug: d.slug || '',
        created_at: d.created_at || new Date().toISOString(),
      };
    });

    return { data: genres, error: null };
  } catch (err: any) {
    console.error('fetchGenres error:', err);
    return { data: DEFAULT_GENRES, error: err.message };
  }
}

export async function addGenre(name: string): Promise<{ data: Genre | null; error: string | null }> {
  try {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const docData = {
      name,
      slug,
      created_at: new Date().toISOString(),
    };

    const docRef = await addDoc(collection(db, GENRES_COLLECTION), docData);
    return { data: { id: docRef.id, ...docData }, error: null };
  } catch (err: any) {
    console.error('addGenre error:', err);
    return { data: null, error: err.message || 'Janr qo‘shishda xatolik' };
  }
}

export async function deleteGenre(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    await deleteDoc(doc(db, GENRES_COLLECTION, id));
    return { success: true, error: null };
  } catch (err: any) {
    console.error('deleteGenre error:', err);
    return { success: false, error: err.message || 'Janrni o‘chirishda xatolik' };
  }
}

// ==========================================
// 4. ADMIN AUTHENTICATION
// ==========================================
const ADMIN_SESSION_KEY = 'elitefilm_admin_logged_in';
const ADMIN_CUSTOM_PASS_KEY = 'elitefilm_admin_custom_pass';

export function checkIsAdminLoggedIn(): boolean {
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export async function adminLogin(usernameOrEmail: string, pass: string): Promise<{ success: boolean; error: string | null }> {
  const customPass = localStorage.getItem(ADMIN_CUSTOM_PASS_KEY);
  const inputUser = usernameOrEmail.trim().toLowerCase();
  const inputPass = pass.trim();

  // Primary credentials
  const isValidUser = inputUser === 'adminelitefilm' || inputUser === 'adminelitefilm@gmail.com' || inputUser === 'admin@elitefilm.uz';
  const isValidPass = customPass ? (inputPass === customPass || inputPass === 'elitefilm8491') : inputPass === 'elitefilm8491';

  if (isValidUser && isValidPass) {
    localStorage.setItem(ADMIN_SESSION_KEY, 'true');
    return { success: true, error: null };
  }

  return { success: false, error: 'Login yoki parol noto‘g‘ri!' };
}

export async function adminLogout(): Promise<void> {
  try {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
}

export async function updateAdminPassword(newPass: string): Promise<{ success: boolean; error: string | null }> {
  try {
    if (newPass.length < 4) {
      return { success: false, error: 'Parol kamida 4 ta belgidan iborat bo‘lishi kerak' };
    }
    localStorage.setItem(ADMIN_CUSTOM_PASS_KEY, newPass);
    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
