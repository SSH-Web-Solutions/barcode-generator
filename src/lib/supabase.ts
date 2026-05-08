import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export function getOrCreateSessionId(): string {
  const key = 'qr_session_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

const sessionId = getOrCreateSessionId();

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    headers: {
      'x-session-id': sessionId,
    },
  },
});

export interface QrCodeRecord {
  id: string;
  user_session: string;
  content: string;
  label: string;
  has_logo: boolean;
  fg_color: string;
  bg_color: string;
  error_correction: string;
  created_at: string;
}