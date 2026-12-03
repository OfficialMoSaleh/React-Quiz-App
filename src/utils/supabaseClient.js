import { createClient } from '@supabase/supabase-js';

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

const SUPABASE_URL =
  env.VITE_SUPABASE_URL || 'https://wplmlpnfqbnsiszywjcg.supabase.co';

const SUPABASE_PUBLISHABLE_KEY =
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_aPlHvLNBSttBrhxzcAiMvQ_skPL7r3B';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
