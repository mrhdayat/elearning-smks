import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kazyctqopikqdjxewpht.supabase.co' // Ganti dengan URL Project Anda
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImthenljdHFvcGlrcWRqeGV3cGh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NTY2NzgsImV4cCI6MjA2OTUzMjY3OH0.QHhn8WSPBGcjJk_7uyc4dVeNNvJWYiWuUjdC7bzMjsU'  // Ganti dengan Anon Key Anda

// Konfigurasi client dengan optimasi performa
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  },
  global: {
    headers: {
      'x-client-info': 'supabase-js-web'
    }
  },
  db: {
    schema: 'public'
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})
