/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_SEED_STUDENT_PASSWORD?: string;
  readonly VITE_SEED_MENTOR_PASSWORD?: string;
  readonly VITE_SEED_ADMIN_PASSWORD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv & { PROD: boolean; DEV: boolean };
}
