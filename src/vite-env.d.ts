/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_TELEGRAM_BOT_URL?: string;
  readonly VITE_TELEGRAM_CHANNEL_URL?: string;
  readonly VITE_ADMIN_DEFAULT_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
