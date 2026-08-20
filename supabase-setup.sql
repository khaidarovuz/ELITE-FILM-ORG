-- ==============================================================================
-- ELITE FILM — FULL SUPABASE POSTGRESQL SCHEMA & CONFIGURATION
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. MOVIES TABLE
CREATE TABLE IF NOT EXISTS public.movies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE,
    poster_url TEXT NOT NULL,
    description TEXT NOT NULL,
    year INTEGER NOT NULL,
    genre TEXT NOT NULL,
    country TEXT,
    duration TEXT,
    rating NUMERIC(3,1) DEFAULT 7.5,
    telegram_bot_url TEXT,
    telegram_channel_url TEXT,
    is_new BOOLEAN DEFAULT false,
    featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. GENRES TABLE
CREATE TABLE IF NOT EXISTS public.genres (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. ADMIN PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. INDEXES FOR HIGH PERFORMANCE SEARCH & FILTERING
CREATE INDEX IF NOT EXISTS idx_movies_code ON public.movies(code);
CREATE INDEX IF NOT EXISTS idx_movies_slug ON public.movies(slug);
CREATE INDEX IF NOT EXISTS idx_movies_genre ON public.movies(genre);
CREATE INDEX IF NOT EXISTS idx_movies_year ON public.movies(year);
CREATE INDEX IF NOT EXISTS idx_movies_is_new ON public.movies(is_new);
CREATE INDEX IF NOT EXISTS idx_movies_featured ON public.movies(featured);
CREATE INDEX IF NOT EXISTS idx_movies_created_at ON public.movies(created_at DESC);

-- 6. AUTOMATIC UPDATED_AT TRIGGER
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS set_movies_updated_at ON public.movies;
CREATE TRIGGER set_movies_updated_at
BEFORE UPDATE ON public.movies
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 7. ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

-- 8. RLS POLICIES FOR MOVIES
-- Public can view all movies
CREATE POLICY "Allow public read access on movies"
ON public.movies FOR SELECT
USING (true);

-- Authenticated admins can insert movies
CREATE POLICY "Allow authenticated users to insert movies"
ON public.movies FOR INSERT
TO authenticated
WITH CHECK (true);

-- Authenticated admins can update movies
CREATE POLICY "Allow authenticated users to update movies"
ON public.movies FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Authenticated admins can delete movies
CREATE POLICY "Allow authenticated users to delete movies"
ON public.movies FOR DELETE
TO authenticated
USING (true);

-- 9. RLS POLICIES FOR GENRES
-- Public can view genres
CREATE POLICY "Allow public read access on genres"
ON public.genres FOR SELECT
USING (true);

-- Authenticated admins can insert genres
CREATE POLICY "Allow authenticated users to insert genres"
ON public.genres FOR INSERT
TO authenticated
WITH CHECK (true);

-- Authenticated admins can delete genres
CREATE POLICY "Allow authenticated users to delete genres"
ON public.genres FOR DELETE
TO authenticated
USING (true);

-- 10. RLS POLICIES FOR ADMIN PROFILES
CREATE POLICY "Allow authenticated users to view admin profiles"
ON public.admin_profiles FOR SELECT
TO authenticated
USING (true);

-- 11. SUPABASE STORAGE BUCKET SETUP (movie-posters)
-- Note: Create bucket 'movie-posters' with Public=true in Supabase dashboard
INSERT INTO storage.buckets (id, name, public)
VALUES ('movie-posters', 'movie-posters', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage policies
CREATE POLICY "Public Read Access for movie-posters"
ON storage.objects FOR SELECT
USING (bucket_id = 'movie-posters');

CREATE POLICY "Authenticated Uploads for movie-posters"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'movie-posters');

CREATE POLICY "Authenticated Updates for movie-posters"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'movie-posters');

CREATE POLICY "Authenticated Deletions for movie-posters"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'movie-posters');

-- 12. ENABLE REALTIME
ALTER PUBLICATION supabase_realtime ADD TABLE public.movies;
ALTER PUBLICATION supabase_realtime ADD TABLE public.genres;

-- 13. SEED INITIAL GENRES
INSERT INTO public.genres (name, slug) VALUES
('Action (Jangari)', 'action'),
('Sci-Fi (Ilmiy-fantastika)', 'sci-fi'),
('Drama (Drama)', 'drama'),
('Thriller (Triller)', 'thriller'),
('Comedy (Komediya)', 'comedy'),
('Adventure (Sarguzasht)', 'adventure'),
('Crime (Jinoyat)', 'crime'),
('Horror (Qo‘rqinchli)', 'horror'),
('Fantasy (Fantastika)', 'fantasy'),
('Animation (Multfilm)', 'animation'),
('Mystery (Detektiv)', 'mystery'),
('Romance (Melodrama)', 'romance'),
('Documentary (Hujjatli)', 'documentary')
ON CONFLICT (name) DO NOTHING;

-- 14. SEED INITIAL MOVIES
INSERT INTO public.movies (
    title, slug, code, poster_url, description, year, genre, country, duration, rating, telegram_bot_url, telegram_channel_url, is_new, featured
) VALUES
(
    'Interstellar',
    'interstellar-105',
    '105',
    'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=800&auto=format&fit=crop',
    'Insoniyat kelajagi xavf ostida qolgan paytda, bir guruh tadqiqotchilar insoniyat uchun yangi yashash makoni topish maqsadida koinotning noma''lum tublariga yo‘l oladilar.',
    2014,
    'Sci-Fi (Ilmiy-fantastika)',
    'AQSH, Buyuk Britaniya',
    '2s 49m',
    8.7,
    'https://t.me/elitefilm_bot?start=105',
    'https://t.me/elitefilm_channel',
    true,
    true
),
(
    'Oppenheimer',
    'oppenheimer-106',
    '106',
    'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=800&auto=format&fit=crop',
    'Amerikalik olim J. Robert Oppenxaymerning hayoti va uning atom bombasini yaratish loyihasi (Manxetten loyihasi)dagi yetakchi roli haqida epik biografik drama.',
    2023,
    'Drama (Drama)',
    'AQSH, Buyuk Britaniya',
    '3s 00m',
    8.9,
    'https://t.me/elitefilm_bot?start=106',
    'https://t.me/elitefilm_channel',
    true,
    true
),
(
    'Inception (Muqaddima)',
    'inception-107',
    '107',
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=800&auto=format&fit=crop',
    'Dom Kobb – o‘g‘rilikning eng xavfli turiga ixtisoslashgan mohir mutaxassis: u inson uxlab yotganda uning ong ostidan eng qimmatli sirlarni o‘g‘irlaydi.',
    2010,
    'Sci-Fi (Ilmiy-fantastika)',
    'AQSH, Buyuk Britaniya',
    '2s 28m',
    8.8,
    'https://t.me/elitefilm_bot?start=107',
    'https://t.me/elitefilm_channel',
    false,
    true
),
(
    'The Dark Knight (Qorong‘u ritsar)',
    'the-dark-knight-108',
    '108',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
    'Gotem shahrida yangi shafqatsiz yovuz paydo bo‘ladi – Joker. Betmen unga qarshi kurashda nafaqat kuchini, balki o‘z prinsiplarini ham sinovdan o‘tkazishga majbur bo‘ladi.',
    2008,
    'Action (Jangari)',
    'AQSH',
    '2s 32m',
    9.0,
    'https://t.me/elitefilm_bot?start=108',
    'https://t.me/elitefilm_channel',
    false,
    true
),
(
    'Dune: Part Two (Dyuna 2)',
    'dune-part-two-109',
    '109',
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800&auto=format&fit=crop',
    'Pol Atreydes Chani va Fremenlar bilan birlashib, uning oilasini yo‘q qilgan fitnachilardan qasos olish uchun shonli yo‘lga chiqadi.',
    2024,
    'Sci-Fi (Ilmiy-fantastika)',
    'AQSH, Kanada',
    '2s 46m',
    8.6,
    'https://t.me/elitefilm_bot?start=109',
    'https://t.me/elitefilm_channel',
    true,
    true
)
ON CONFLICT (code) DO NOTHING;
