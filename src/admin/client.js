import { createClient } from '@supabase/supabase-js';

// The admin has its own Supabase project (VITE_UBD_SUPABASE_*). Every table is locked by RLS
// to the ubd_admin role with 2FA, so the public anon key alone reads nothing.
const url = import.meta.env.VITE_UBD_SUPABASE_URL;
const anonKey = import.meta.env.VITE_UBD_SUPABASE_ANON_KEY;

export const isConfigured = Boolean(url && anonKey);

export const db = isConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'ubd-admin-auth' },
    })
  : null;

export const ADMIN_ROLE = 'ubd_admin';
